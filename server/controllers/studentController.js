/**
 * PolyLib - Student Module Controller
 * Handles student dashboard summary, book borrowing, renewals, returns, reservations,
 * wishlist, fine management & payments, book reviews, reading progress, and notifications.
 * Supports both MongoDB Native Driver connection and resilient in-memory fallback.
 */

import { ObjectId } from 'mongodb';
import { getCollection, getDb } from '../config/database.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { MOCK_BOOKS } from '../../src/data/mockData.js';

/**
 * Helper to construct MongoDB ObjectId or return string ID query
 */
const makeIdQuery = (id) => {
  if (ObjectId.isValid(id)) {
    return { $or: [{ _id: new ObjectId(id) }, { id }] };
  }
  return { id };
};

// In-memory fallback state for offline / non-DB mode
const memBorrows = [];
const memReservations = [];
const memWishlist = [];
const memNotifications = [];
const memReviews = [];
const memPayments = [];

function findMockBook(bookId) {
  if (!bookId) return null;
  const strId = bookId.toString();
  return MOCK_BOOKS.find((b) => b.id === strId || b._id === strId) || null;
}

/**
 * Get Student Dashboard Summary Stats
 */
export const getDashboardSummary = asyncHandler(async (req, res) => {
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  let activeBorrowsCount = 0;
  let totalHistoryCount = 0;
  let activeReservationsCount = 0;
  let wishlistCount = 0;
  let totalUnpaidFines = 0;
  let activeBorrows = [];
  let recentNotifications = [];

  if (db) {
    const borrowsColl = getCollection('borrow_records');
    const reservationsColl = getCollection('reservations');
    const wishlistColl = getCollection('wishlist');
    const notifsColl = getCollection('notifications');

    const rawActive = await borrowsColl.find({
      userEmail,
      status: 'borrowed'
    }).sort({ borrowDate: -1 }).toArray();

    activeBorrowsCount = rawActive.length;

    const now = new Date();
    activeBorrows = rawActive.map((b) => {
      const dueDate = new Date(b.dueDate);
      const isOverdue = now > dueDate;
      let calculatedFine = b.fineAmount || 0;

      if (isOverdue && b.status === 'borrowed') {
        const diffDays = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
        calculatedFine = Math.max(calculatedFine, diffDays * 0.50);
      }

      if (!b.finePaid) {
        totalUnpaidFines += calculatedFine;
      }

      return {
        ...b,
        id: b._id ? b._id.toString() : b.id,
        isOverdue,
        currentFine: calculatedFine
      };
    });

    totalHistoryCount = await borrowsColl.countDocuments({ userEmail });
    activeReservationsCount = await reservationsColl.countDocuments({ userEmail, status: 'pending' });
    wishlistCount = await wishlistColl.countDocuments({ userEmail });

    const pastUnpaid = await borrowsColl.find({
      userEmail,
      status: 'returned',
      finePaid: false,
      fineAmount: { $gt: 0 }
    }).toArray();

    pastUnpaid.forEach((p) => {
      totalUnpaidFines += (p.fineAmount || 0);
    });

    recentNotifications = await notifsColl.find({ userEmail })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();
  } else {
    // In-memory fallback
    const userBorrows = memBorrows.filter((b) => b.userEmail === userEmail);
    const activeRaw = userBorrows.filter((b) => b.status === 'borrowed');
    activeBorrowsCount = activeRaw.length;
    totalHistoryCount = userBorrows.length;

    const now = new Date();
    activeBorrows = activeRaw.map((b) => {
      const dueDate = new Date(b.dueDate);
      const isOverdue = now > dueDate;
      let calculatedFine = b.fineAmount || 0;
      if (isOverdue) {
        const diffDays = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
        calculatedFine = Math.max(calculatedFine, diffDays * 0.50);
      }
      if (!b.finePaid) totalUnpaidFines += calculatedFine;

      return {
        ...b,
        isOverdue,
        currentFine: calculatedFine
      };
    });

    activeReservationsCount = memReservations.filter((r) => r.userEmail === userEmail && r.status === 'pending').length;
    wishlistCount = memWishlist.filter((w) => w.userEmail === userEmail).length;
    recentNotifications = memNotifications.filter((n) => n.userEmail === userEmail).slice(-5).reverse();
  }

  return ApiResponse.success(
    res,
    {
      stats: {
        activeBorrowsCount,
        totalHistoryCount,
        activeReservationsCount,
        wishlistCount,
        totalUnpaidFines: Number(totalUnpaidFines.toFixed(2))
      },
      activeBorrows,
      recentNotifications
    },
    'Student dashboard summary retrieved successfully.'
  );
});

/**
 * Get Student Borrow Records & History
 */
export const getBorrows = asyncHandler(async (req, res) => {
  const userEmail = req.user.email.toLowerCase().trim();
  const { status = 'all' } = req.query;
  const db = getDb();

  if (!db) {
    let list = memBorrows.filter((b) => b.userEmail === userEmail);
    if (status !== 'all') {
      list = list.filter((b) => b.status === status);
    }
    return ApiResponse.success(res, { borrows: list }, 'Borrow history retrieved.');
  }

  const borrowsColl = getCollection('borrow_records');
  const filter = { userEmail };

  if (status !== 'all') {
    filter.status = status;
  }

  const rawBorrows = await borrowsColl.find(filter).sort({ borrowDate: -1 }).toArray();
  const now = new Date();

  const borrows = rawBorrows.map((b) => {
    const dueDate = new Date(b.dueDate);
    const isOverdue = b.status === 'borrowed' && now > dueDate;
    let pendingFine = b.fineAmount || 0;

    if (isOverdue) {
      const diffDays = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
      pendingFine = Math.max(pendingFine, diffDays * 0.50);
    }

    return {
      ...b,
      id: b._id ? b._id.toString() : b.id,
      isOverdue,
      pendingFine: Number(pendingFine.toFixed(2))
    };
  });

  return ApiResponse.success(res, { borrows }, 'Borrow records retrieved.');
});

/**
 * Borrow a Book
 */
export const borrowBook = asyncHandler(async (req, res) => {
  const { bookId } = req.body;
  const userEmail = req.user.email.toLowerCase().trim();
  const userName = req.user.displayName || userEmail.split('@')[0];

  if (!bookId) {
    return ApiResponse.error(res, 'Book ID is required to process borrow request.', 400);
  }

  const db = getDb();

  if (!db) {
    const targetBook = findMockBook(bookId);
    if (!targetBook) {
      return ApiResponse.error(res, 'Target book not found in catalog.', 404);
    }

    const existingActive = memBorrows.find((b) => b.userEmail === userEmail && (b.bookId === bookId || b.bookId === targetBook.id) && b.status === 'borrowed');
    if (existingActive) {
      return ApiResponse.error(res, `You have already borrowed an active copy of '${targetBook.title}'.`, 400);
    }

    if ((targetBook.availableCopies || 0) <= 0) {
      return ApiResponse.error(res, `'${targetBook.title}' is currently unavailable.`, 400);
    }

    targetBook.availableCopies -= 1;

    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    const receiptId = `RCPT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const newBorrow = {
      id: `mem_borrow_${Date.now()}`,
      receiptId,
      userEmail,
      userName,
      userId: req.user.uid || req.user.id,
      bookId: targetBook.id,
      bookTitle: targetBook.title,
      bookAuthor: targetBook.author,
      bookIsbn: targetBook.isbn || 'N/A',
      bookCoverImage: targetBook.coverImage,
      borrowDate,
      dueDate,
      returnDate: null,
      status: 'borrowed',
      renewalCount: 0,
      maxRenewals: 2,
      fineAmount: 0,
      finePaid: true,
      createdAt: borrowDate,
      updatedAt: borrowDate
    };

    memBorrows.unshift(newBorrow);
    memNotifications.unshift({
      id: `mem_notif_${Date.now()}`,
      userEmail,
      title: 'Book Borrowed Successfully',
      message: `You borrowed '${targetBook.title}'. Due date is ${dueDate.toLocaleDateString()}. Receipt #${receiptId}`,
      type: 'borrow',
      read: false,
      createdAt: new Date()
    });

    return ApiResponse.success(
      res,
      { borrowRecord: newBorrow, updatedBook: targetBook },
      `Successfully borrowed '${targetBook.title}'. Return by ${dueDate.toLocaleDateString()}.`,
      201
    );
  }

  const booksColl = getCollection('books');
  const borrowsColl = getCollection('borrow_records');
  const notifsColl = getCollection('notifications');

  const queryBook = makeIdQuery(bookId);
  const targetBook = await booksColl.findOne(queryBook);

  if (!targetBook) {
    return ApiResponse.error(res, 'Target book not found in catalog.', 404);
  }

  const existingActiveBorrow = await borrowsColl.findOne({
    userEmail,
    $or: [{ bookId: targetBook._id.toString() }, { bookId: targetBook.id || bookId }],
    status: 'borrowed'
  });

  if (existingActiveBorrow) {
    return ApiResponse.error(
      res,
      `You have already borrowed an active copy of '${targetBook.title}'. Please return your current copy before borrowing again.`,
      400
    );
  }

  if ((targetBook.availableCopies || 0) <= 0) {
    return ApiResponse.error(
      res,
      `'${targetBook.title}' is currently unavailable (0 available copies). You can reserve it instead.`,
      400
    );
  }

  const updateResult = await booksColl.findOneAndUpdate(
    { _id: targetBook._id, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1 } },
    { returnDocument: 'after' }
  );

  if (!updateResult) {
    return ApiResponse.error(
      res,
      `Failed to borrow '${targetBook.title}'. The book just became unavailable.`,
      400
    );
  }

  const borrowDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 14);

  const receiptId = `RCPT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  const newBorrowDoc = {
    receiptId,
    userEmail,
    userName,
    userId: req.user.uid || req.user.id,
    bookId: targetBook._id.toString(),
    bookTitle: targetBook.title,
    bookAuthor: targetBook.author,
    bookIsbn: targetBook.isbn || 'N/A',
    bookCoverImage: targetBook.coverImage,
    borrowDate,
    dueDate,
    returnDate: null,
    status: 'borrowed',
    renewalCount: 0,
    maxRenewals: 2,
    fineAmount: 0,
    finePaid: true,
    createdAt: borrowDate,
    updatedAt: borrowDate
  };

  const insertRes = await borrowsColl.insertOne(newBorrowDoc);
  newBorrowDoc._id = insertRes.insertedId.toString();
  newBorrowDoc.id = insertRes.insertedId.toString();

  await notifsColl.insertOne({
    userEmail,
    title: 'Book Borrowed Successfully',
    message: `You borrowed '${targetBook.title}'. Due date is ${dueDate.toLocaleDateString()}. Receipt #${receiptId}`,
    type: 'borrow',
    read: false,
    createdAt: new Date()
  });

  return ApiResponse.success(
    res,
    { borrowRecord: newBorrowDoc, updatedBook: updateResult },
    `Successfully borrowed '${targetBook.title}'. Please return by ${dueDate.toLocaleDateString()}.`,
    201
  );
});

/**
 * Renew Borrow Period
 */
export const renewBorrow = asyncHandler(async (req, res) => {
  const { borrowId } = req.params;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const record = memBorrows.find((b) => b.id === borrowId && b.userEmail === userEmail);
    if (!record) return ApiResponse.error(res, 'Borrow record not found.', 404);
    if (record.status !== 'borrowed') return ApiResponse.error(res, 'Only active borrowed books can be renewed.', 400);
    if (record.renewalCount >= (record.maxRenewals || 2)) {
      return ApiResponse.error(res, `Maximum renewal limit (${record.maxRenewals || 2}) reached.`, 400);
    }
    const newDueDate = new Date(record.dueDate);
    newDueDate.setDate(newDueDate.getDate() + 7);
    record.dueDate = newDueDate;
    record.renewalCount += 1;
    record.updatedAt = new Date();

    return ApiResponse.success(res, { borrowRecord: record }, `Borrow renewed! New due date: ${newDueDate.toLocaleDateString()}.`);
  }

  const borrowsColl = getCollection('borrow_records');
  const borrowQuery = makeIdQuery(borrowId);

  const record = await borrowsColl.findOne({ ...borrowQuery, userEmail });
  if (!record) {
    return ApiResponse.error(res, 'Borrow record not found or access denied.', 404);
  }

  if (record.status !== 'borrowed') {
    return ApiResponse.error(res, 'Only active borrowed books can be renewed.', 400);
  }

  if (record.renewalCount >= (record.maxRenewals || 2)) {
    return ApiResponse.error(res, `Maximum renewal limit (${record.maxRenewals || 2}) reached for this book.`, 400);
  }

  const newDueDate = new Date(record.dueDate);
  newDueDate.setDate(newDueDate.getDate() + 7);

  await borrowsColl.updateOne(borrowQuery, {
    $set: {
      dueDate: newDueDate,
      updatedAt: new Date()
    },
    $inc: { renewalCount: 1 }
  });

  const updatedRecord = await borrowsColl.findOne(borrowQuery);

  return ApiResponse.success(
    res,
    { borrowRecord: { ...updatedRecord, id: updatedRecord._id.toString() } },
    `Borrow renewed successfully! New due date: ${newDueDate.toLocaleDateString()}.`
  );
});

/**
 * Return Borrowed Book
 */
export const returnBook = asyncHandler(async (req, res) => {
  const { borrowId } = req.params;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const record = memBorrows.find((b) => b.id === borrowId && b.userEmail === userEmail);
    if (!record) return ApiResponse.error(res, 'Borrow record not found.', 404);
    if (record.status === 'returned') return ApiResponse.error(res, 'This book has already been returned.', 400);

    const returnDate = new Date();
    const dueDate = new Date(record.dueDate);
    let fineAmount = 0;
    let finePaid = true;

    if (returnDate > dueDate) {
      const overdueDays = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
      fineAmount = Number((overdueDays * 0.50).toFixed(2));
      finePaid = fineAmount === 0;
    }

    record.status = 'returned';
    record.returnDate = returnDate;
    record.fineAmount = fineAmount;
    record.finePaid = finePaid;
    record.updatedAt = returnDate;

    const targetBook = findMockBook(record.bookId);
    if (targetBook) {
      targetBook.availableCopies = (targetBook.availableCopies || 0) + 1;
    }

    memNotifications.unshift({
      id: `mem_notif_${Date.now()}`,
      userEmail,
      title: 'Book Returned',
      message: `You returned '${record.bookTitle}'. ${fineAmount > 0 ? `Fine: $${fineAmount.toFixed(2)}` : 'Returned on time!'}`,
      type: 'return',
      read: false,
      createdAt: new Date()
    });

    return ApiResponse.success(
      res,
      { borrowRecord: record, fineCharged: fineAmount },
      `'${record.bookTitle}' returned successfully!`
    );
  }

  const borrowsColl = getCollection('borrow_records');
  const booksColl = getCollection('books');
  const notifsColl = getCollection('notifications');
  const borrowQuery = makeIdQuery(borrowId);

  const record = await borrowsColl.findOne({ ...borrowQuery, userEmail });
  if (!record) {
    return ApiResponse.error(res, 'Borrow record not found or access denied.', 404);
  }

  if (record.status === 'returned') {
    return ApiResponse.error(res, 'This book has already been returned.', 400);
  }

  const returnDate = new Date();
  const dueDate = new Date(record.dueDate);
  let fineAmount = 0;
  let finePaid = true;

  if (returnDate > dueDate) {
    const overdueDays = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
    fineAmount = Number((overdueDays * 0.50).toFixed(2));
    finePaid = fineAmount === 0;
  }

  await borrowsColl.updateOne(borrowQuery, {
    $set: {
      status: 'returned',
      returnDate,
      fineAmount,
      finePaid,
      updatedAt: returnDate
    }
  });

  if (record.bookId) {
    const bookQuery = makeIdQuery(record.bookId);
    await booksColl.updateOne(bookQuery, { $inc: { availableCopies: 1 } });
  }

  await notifsColl.insertOne({
    userEmail,
    title: 'Book Returned',
    message: `You returned '${record.bookTitle}'. ${fineAmount > 0 ? `An overdue fine of $${fineAmount.toFixed(2)} was charged.` : 'Thank you for returning on time!'}`,
    type: 'return',
    read: false,
    createdAt: new Date()
  });

  const updatedRecord = await borrowsColl.findOne(borrowQuery);

  return ApiResponse.success(
    res,
    {
      borrowRecord: { ...updatedRecord, id: updatedRecord._id.toString() },
      fineCharged: fineAmount
    },
    `'${record.bookTitle}' returned successfully! ${fineAmount > 0 ? `Overdue fine: $${fineAmount.toFixed(2)}` : ''}`
  );
});

/**
 * Reserve Book
 */
export const reserveBook = asyncHandler(async (req, res) => {
  const { bookId } = req.body;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const book = findMockBook(bookId);
    if (!book) return ApiResponse.error(res, 'Book not found.', 404);

    const existing = memReservations.find((r) => r.userEmail === userEmail && r.bookId === book.id && r.status === 'pending');
    if (existing) return ApiResponse.error(res, `You already reserved '${book.title}'.`, 400);

    const newRes = {
      id: `mem_res_${Date.now()}`,
      userEmail,
      userName: req.user.displayName || userEmail.split('@')[0],
      bookId: book.id,
      bookTitle: book.title,
      bookCoverImage: book.coverImage,
      status: 'pending',
      reservedAt: new Date()
    };
    memReservations.unshift(newRes);

    return ApiResponse.success(res, { reservation: newRes }, `Reservation confirmed for '${book.title}'.`);
  }

  const booksColl = getCollection('books');
  const reservationsColl = getCollection('reservations');

  const book = await booksColl.findOne(makeIdQuery(bookId));
  if (!book) {
    return ApiResponse.error(res, 'Book not found.', 404);
  }

  const existingRes = await reservationsColl.findOne({
    userEmail,
    bookId: book._id.toString(),
    status: 'pending'
  });

  if (existingRes) {
    return ApiResponse.error(res, `You already have an active reservation for '${book.title}'.`, 400);
  }

  const newReservation = {
    userEmail,
    userName: req.user.displayName || userEmail.split('@')[0],
    bookId: book._id.toString(),
    bookTitle: book.title,
    bookCoverImage: book.coverImage,
    status: 'pending',
    reservedAt: new Date()
  };

  const insertRes = await reservationsColl.insertOne(newReservation);
  newReservation._id = insertRes.insertedId.toString();
  newReservation.id = insertRes.insertedId.toString();

  return ApiResponse.success(
    res,
    { reservation: newReservation },
    `Reservation confirmed for '${book.title}'. We will notify you when it is available for pickup.`
  );
});

/**
 * Get Student Reservations
 */
export const getReservations = asyncHandler(async (req, res) => {
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const list = memReservations.filter((r) => r.userEmail === userEmail);
    return ApiResponse.success(res, { reservations: list }, 'Reservations retrieved.');
  }

  const reservationsColl = getCollection('reservations');
  const list = await reservationsColl.find({ userEmail }).sort({ reservedAt: -1 }).toArray();

  return ApiResponse.success(
    res,
    { reservations: list.map((r) => ({ ...r, id: r._id.toString() })) },
    'Reservations list retrieved.'
  );
});

/**
 * Cancel Reservation
 */
export const cancelReservation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const record = memReservations.find((r) => r.id === id && r.userEmail === userEmail && r.status === 'pending');
    if (!record) return ApiResponse.error(res, 'Pending reservation not found.', 404);
    record.status = 'cancelled';
    record.updatedAt = new Date();
    return ApiResponse.success(res, { cancelledId: id }, 'Reservation cancelled successfully.');
  }

  const reservationsColl = getCollection('reservations');
  const resQuery = makeIdQuery(id);

  const result = await reservationsColl.updateOne(
    { ...resQuery, userEmail, status: 'pending' },
    { $set: { status: 'cancelled', updatedAt: new Date() } }
  );

  if (result.matchedCount === 0) {
    return ApiResponse.error(res, 'Pending reservation not found or access denied.', 404);
  }

  return ApiResponse.success(res, { cancelledId: id }, 'Reservation cancelled successfully.');
});

/**
 * Wishlist Management
 */
export const getWishlist = asyncHandler(async (req, res) => {
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const list = memWishlist.filter((w) => w.userEmail === userEmail);
    return ApiResponse.success(res, { wishlist: list }, 'Wishlist retrieved.');
  }

  const wishlistColl = getCollection('wishlist');
  const list = await wishlistColl.find({ userEmail }).sort({ createdAt: -1 }).toArray();

  return ApiResponse.success(
    res,
    { wishlist: list.map((w) => ({ ...w, id: w._id.toString() })) },
    'Wishlist items retrieved.'
  );
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { bookId } = req.body;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const book = findMockBook(bookId);
    if (!book) return ApiResponse.error(res, 'Book not found.', 404);
    const existing = memWishlist.find((w) => w.userEmail === userEmail && w.bookId === book.id);
    if (existing) return ApiResponse.error(res, `'${book.title}' is already in your wishlist.`, 400);

    const wishDoc = {
      id: `mem_wish_${Date.now()}`,
      userEmail,
      bookId: book.id,
      title: book.title,
      author: book.author,
      category: book.category,
      coverImage: book.coverImage,
      createdAt: new Date()
    };
    memWishlist.unshift(wishDoc);
    return ApiResponse.success(res, { item: wishDoc }, `'${book.title}' added to wishlist.`, 201);
  }

  const booksColl = getCollection('books');
  const wishlistColl = getCollection('wishlist');

  const book = await booksColl.findOne(makeIdQuery(bookId));
  if (!book) return ApiResponse.error(res, 'Book not found.', 404);

  const existing = await wishlistColl.findOne({ userEmail, bookId: book._id.toString() });
  if (existing) {
    return ApiResponse.error(res, `'${book.title}' is already in your wishlist.`, 400);
  }

  const wishDoc = {
    userEmail,
    bookId: book._id.toString(),
    title: book.title,
    author: book.author,
    category: book.category,
    coverImage: book.coverImage,
    createdAt: new Date()
  };

  const insert = await wishlistColl.insertOne(wishDoc);
  wishDoc.id = insert.insertedId.toString();

  return ApiResponse.success(res, { item: wishDoc }, `'${book.title}' added to your wishlist.`, 201);
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const idx = memWishlist.findIndex((w) => (w.id === id || w.bookId === id) && w.userEmail === userEmail);
    if (idx !== -1) memWishlist.splice(idx, 1);
    return ApiResponse.success(res, { removedId: id }, 'Item removed from wishlist.');
  }

  const wishlistColl = getCollection('wishlist');
  await wishlistColl.deleteOne({ ...makeIdQuery(id), userEmail });

  return ApiResponse.success(res, { removedId: id }, 'Item removed from wishlist.');
});

/**
 * Fine Management & Payment
 */
export const getFines = asyncHandler(async (req, res) => {
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const userBorrows = memBorrows.filter((b) => b.userEmail === userEmail);
    const now = new Date();
    let totalUnpaid = 0;
    const finesList = [];

    userBorrows.forEach((r) => {
      let amt = r.fineAmount || 0;
      let isPaid = r.finePaid;

      if (r.status === 'borrowed') {
        const dueDate = new Date(r.dueDate);
        if (now > dueDate) {
          const days = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
          amt = Number((days * 0.50).toFixed(2));
          isPaid = false;
        }
      }

      if (amt > 0) {
        if (!isPaid) totalUnpaid += amt;
        finesList.push({
          id: r.id,
          borrowId: r.id,
          bookTitle: r.bookTitle,
          dueDate: r.dueDate,
          returnDate: r.returnDate,
          amount: amt,
          paid: isPaid,
          reason: r.status === 'borrowed' ? 'Current Overdue Loan' : 'Late Book Return Fine'
        });
      }
    });

    return ApiResponse.success(res, { fines: finesList, totalUnpaid: Number(totalUnpaid.toFixed(2)) }, 'Fines retrieved.');
  }

  const borrowsColl = getCollection('borrow_records');
  const rawRecords = await borrowsColl.find({
    userEmail,
    $or: [{ fineAmount: { $gt: 0 } }, { status: 'borrowed' }]
  }).toArray();

  const now = new Date();
  let totalUnpaid = 0;
  const finesList = [];

  rawRecords.forEach((r) => {
    let amt = r.fineAmount || 0;
    let isPaid = r.finePaid;

    if (r.status === 'borrowed') {
      const dueDate = new Date(r.dueDate);
      if (now > dueDate) {
        const days = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
        amt = Number((days * 0.50).toFixed(2));
        isPaid = false;
      }
    }

    if (amt > 0) {
      if (!isPaid) totalUnpaid += amt;

      finesList.push({
        id: r._id.toString(),
        borrowId: r._id.toString(),
        bookTitle: r.bookTitle,
        dueDate: r.dueDate,
        returnDate: r.returnDate,
        amount: amt,
        paid: isPaid,
        reason: r.status === 'borrowed' ? 'Current Overdue Loan' : 'Late Book Return Fine'
      });
    }
  });

  return ApiResponse.success(
    res,
    { fines: finesList, totalUnpaid: Number(totalUnpaid.toFixed(2)) },
    'Fine details retrieved.'
  );
});

export const payFine = asyncHandler(async (req, res) => {
  const { borrowId, paymentMethod = 'Credit Card' } = req.body;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  const transactionId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  if (!db) {
    if (borrowId) {
      const record = memBorrows.find((b) => b.id === borrowId && b.userEmail === userEmail);
      if (record) {
        record.finePaid = true;
        record.fineAmount = 0;
        record.updatedAt = new Date();
      }
    } else {
      memBorrows.forEach((b) => {
        if (b.userEmail === userEmail) {
          b.finePaid = true;
          b.fineAmount = 0;
          b.updatedAt = new Date();
        }
      });
    }

    memPayments.push({ transactionId, userEmail, paymentMethod, paidAt: new Date() });
    memNotifications.unshift({
      id: `mem_notif_${Date.now()}`,
      userEmail,
      title: 'Fine Payment Received',
      message: `Fine payment processed via ${paymentMethod}. Transaction #${transactionId}`,
      type: 'payment',
      read: false,
      createdAt: new Date()
    });

    return ApiResponse.success(res, { transactionId, paymentMethod }, 'Fines cleared successfully.');
  }

  const borrowsColl = getCollection('borrow_records');
  const paymentsColl = getCollection('payments');
  const notifsColl = getCollection('notifications');

  let record = null;
  if (borrowId) {
    record = await borrowsColl.findOne({ ...makeIdQuery(borrowId), userEmail });
  }

  if (record) {
    const amt = record.fineAmount || 1.50;
    await borrowsColl.updateOne(makeIdQuery(borrowId), {
      $set: { finePaid: true, fineAmount: 0, updatedAt: new Date() }
    });

    await paymentsColl.insertOne({
      transactionId,
      userEmail,
      borrowId: record._id.toString(),
      amount: amt,
      paymentMethod,
      status: 'completed',
      paidAt: new Date()
    });

    await notifsColl.insertOne({
      userEmail,
      title: 'Fine Payment Received',
      message: `Payment of $${amt.toFixed(2)} received via ${paymentMethod}. Transaction #${transactionId}`,
      type: 'payment',
      read: false,
      createdAt: new Date()
    });

    return ApiResponse.success(
      res,
      { transactionId, amountPaid: amt, paymentMethod },
      `Payment of $${amt.toFixed(2)} processed successfully via ${paymentMethod}. Fine cleared!`
    );
  }

  await borrowsColl.updateMany(
    { userEmail, finePaid: false },
    { $set: { finePaid: true, fineAmount: 0, updatedAt: new Date() } }
  );

  return ApiResponse.success(
    res,
    { transactionId, paymentMethod },
    'All outstanding fines cleared successfully via payment gateway.'
  );
});

/**
 * Book Reviews & Rating
 */
export const addBookReview = asyncHandler(async (req, res) => {
  const { bookId, rating, comment } = req.body;
  const userEmail = req.user.email.toLowerCase().trim();
  const userName = req.user.displayName || userEmail.split('@')[0];
  const db = getDb();

  if (!bookId || !rating) return ApiResponse.error(res, 'Book ID and rating (1-5) are required.', 400);

  if (!db) {
    const book = findMockBook(bookId);
    if (!book) return ApiResponse.error(res, 'Book not found.', 404);

    const reviewDoc = {
      id: `mem_rev_${Date.now()}`,
      bookId: book.id,
      userEmail,
      userName,
      rating: Math.min(5, Math.max(1, parseInt(rating, 10))),
      comment: comment ? comment.trim() : '',
      createdAt: new Date()
    };
    memReviews.push(reviewDoc);

    const bookRevs = memReviews.filter((r) => r.bookId === book.id);
    const avgRating = bookRevs.reduce((acc, c) => acc + c.rating, 0) / bookRevs.length;
    book.rating = Number(avgRating.toFixed(1));

    return ApiResponse.success(res, { review: reviewDoc, newBookRating: book.rating }, 'Review submitted successfully!');
  }

  const booksColl = getCollection('books');
  const reviewsColl = getCollection('reviews');

  const book = await booksColl.findOne(makeIdQuery(bookId));
  if (!book) return ApiResponse.error(res, 'Book not found.', 404);

  const reviewDoc = {
    bookId: book._id.toString(),
    userEmail,
    userName,
    rating: Math.min(5, Math.max(1, parseInt(rating, 10))),
    comment: comment ? comment.trim() : '',
    createdAt: new Date()
  };

  await reviewsColl.updateOne(
    { bookId: book._id.toString(), userEmail },
    { $set: reviewDoc },
    { upsert: true }
  );

  const allReviews = await reviewsColl.find({ bookId: book._id.toString() }).toArray();
  const avgRating = allReviews.reduce((acc, curr) => acc + curr.rating, 0) / allReviews.length;

  await booksColl.updateOne(makeIdQuery(bookId), {
    $set: { rating: Number(avgRating.toFixed(1)) }
  });

  return ApiResponse.success(res, { review: reviewDoc, newBookRating: Number(avgRating.toFixed(1)) }, 'Review submitted successfully!');
});

export const getBookReviews = asyncHandler(async (req, res) => {
  const { bookId } = req.params;
  const db = getDb();

  if (!db) {
    const list = memReviews.filter((r) => r.bookId === bookId);
    return ApiResponse.success(res, { reviews: list }, 'Book reviews retrieved.');
  }

  const reviewsColl = getCollection('reviews');
  const list = await reviewsColl.find({ bookId }).sort({ createdAt: -1 }).toArray();

  return ApiResponse.success(res, { reviews: list.map((r) => ({ ...r, id: r._id.toString() })) }, 'Book reviews retrieved.');
});

/**
 * Student Notifications
 */
export const getNotifications = asyncHandler(async (req, res) => {
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const list = memNotifications.filter((n) => n.userEmail === userEmail);
    return ApiResponse.success(res, { notifications: list }, 'Notifications retrieved.');
  }

  const notifsColl = getCollection('notifications');
  const list = await notifsColl.find({ userEmail }).sort({ createdAt: -1 }).limit(20).toArray();

  return ApiResponse.success(res, { notifications: list.map((n) => ({ ...n, id: n._id.toString() })) }, 'Notifications retrieved.');
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const notif = memNotifications.find((n) => n.id === id && n.userEmail === userEmail);
    if (notif) notif.read = true;
    return ApiResponse.success(res, { readId: id }, 'Notification marked as read.');
  }

  const notifsColl = getCollection('notifications');
  await notifsColl.updateOne({ ...makeIdQuery(id), userEmail }, { $set: { read: true } });

  return ApiResponse.success(res, { readId: id }, 'Notification marked as read.');
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  if (!db) {
    const idx = memNotifications.findIndex((n) => n.id === id && n.userEmail === userEmail);
    if (idx !== -1) memNotifications.splice(idx, 1);
    return ApiResponse.success(res, { deletedId: id }, 'Notification deleted.');
  }

  const notifsColl = getCollection('notifications');
  await notifsColl.deleteOne({ ...makeIdQuery(id), userEmail });

  return ApiResponse.success(res, { deletedId: id }, 'Notification deleted.');
});

/**
 * Reading Progress Tracking
 */
export const updateReadingProgress = asyncHandler(async (req, res) => {
  const { borrowId } = req.params;
  const { pagesRead, totalPages, progressNotes } = req.body;
  const userEmail = req.user.email.toLowerCase().trim();
  const db = getDb();

  const readCount = Math.max(0, parseInt(pagesRead, 10) || 0);
  const totalCount = Math.max(1, parseInt(totalPages, 10) || 100);
  const percentage = Math.min(100, Math.round((readCount / totalCount) * 100));

  if (!db) {
    const record = memBorrows.find((b) => b.id === borrowId && b.userEmail === userEmail);
    if (!record) return ApiResponse.error(res, 'Borrow record not found.', 404);
    record.pagesRead = readCount;
    record.totalPages = totalCount;
    record.progressPercentage = percentage;
    record.progressNotes = progressNotes || '';
    record.updatedAt = new Date();
    return ApiResponse.success(res, { borrowRecord: record }, `Reading progress updated to ${percentage}% (${readCount}/${totalCount} pages).`);
  }

  const borrowsColl = getCollection('borrow_records');
  const borrowQuery = makeIdQuery(borrowId);

  const record = await borrowsColl.findOne({ ...borrowQuery, userEmail });
  if (!record) {
    return ApiResponse.error(res, 'Borrow record not found or access denied.', 404);
  }

  await borrowsColl.updateOne(borrowQuery, {
    $set: {
      pagesRead: readCount,
      totalPages: totalCount,
      progressPercentage: percentage,
      progressNotes: progressNotes || '',
      updatedAt: new Date()
    }
  });

  const updatedRecord = await borrowsColl.findOne(borrowQuery);

  return ApiResponse.success(
    res,
    { borrowRecord: { ...updatedRecord, id: updatedRecord._id.toString() } },
    `Reading progress updated to ${percentage}% (${readCount}/${totalCount} pages).`
  );
});
