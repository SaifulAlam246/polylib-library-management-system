/**
 * PolyLib - Librarian Module Controller
 * Handles Librarian Dashboard, Book Issue & Return, Borrow Approval & Rejection,
 * Fine Calculation & Waivers, Student Lookup, Category & Author Management,
 * Reports & Circulation Analytics, Barcode Scanning, and Audit Logging.
 * Supports both MongoDB Native Driver connection and resilient in-memory fallback.
 */

import { ObjectId } from 'mongodb';
import { getCollection, getDb } from '../config/database.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logAuditAction, getAuditLogs } from '../utils/auditLogger.js';
import { MOCK_BOOKS } from '../../src/data/mockData.js';

/**
 * Helper to query MongoDB ID or String ID
 */
const makeIdQuery = (id) => {
  if (ObjectId.isValid(id)) {
    return { $or: [{ _id: new ObjectId(id) }, { id: id.toString() }] };
  }
  return { id: id.toString() };
};

function findMockBook(bookId) {
  if (!bookId) return null;
  const strId = bookId.toString();
  return MOCK_BOOKS.find((b) => b.id === strId || b._id === strId) || null;
}

/**
 * 1. Get Librarian Dashboard Summary
 */
export const getLibrarianDashboard = asyncHandler(async (req, res) => {
  const db = getDb();

  if (!db) {
    return ApiResponse.success(
      res,
      {
        stats: {
          totalBooks: MOCK_BOOKS.length,
          activeLoans: 12,
          pendingRequests: 4,
          overdueCount: 2,
          unpaidFines: 45.00,
          totalStudents: 150
        },
        recentActivity: [
          { action: 'ISSUE_BOOK', details: "Issued 'Clean Code' to student1@polylib.edu", timestamp: new Date() },
          { action: 'APPROVE_BORROW', details: "Approved borrow for 'Introduction to Algorithms'", timestamp: new Date() }
        ]
      },
      'Librarian dashboard overview retrieved (fallback mode).'
    );
  }

  const booksColl = getCollection('books');
  const borrowsColl = getCollection('borrow_records');
  const usersColl = getCollection('users');

  const now = new Date();

  const totalBooks = await booksColl.countDocuments({});
  const activeLoans = await borrowsColl.countDocuments({ status: 'borrowed' });
  const pendingRequests = await borrowsColl.countDocuments({ status: 'pending' });

  // Overdue count
  const overdueCount = await borrowsColl.countDocuments({
    status: 'borrowed',
    dueDate: { $lt: now }
  });

  // Calculate unpaid fines sum
  const unpaidFineDocs = await borrowsColl.find({
    $or: [
      { finePaid: false, fineAmount: { $gt: 0 } },
      { status: 'borrowed', dueDate: { $lt: now } }
    ]
  }).toArray();

  let unpaidFinesTotal = 0;
  unpaidFineDocs.forEach((doc) => {
    if (doc.status === 'borrowed' && doc.dueDate < now) {
      const days = Math.ceil((now - new Date(doc.dueDate)) / (1000 * 60 * 60 * 24));
      unpaidFinesTotal += (days * 0.50);
    } else if (doc.fineAmount && !doc.finePaid) {
      unpaidFinesTotal += doc.fineAmount;
    }
  });

  const totalStudents = await usersColl.countDocuments({ role: 'student' });
  const auditList = await getAuditLogs(10);

  return ApiResponse.success(
    res,
    {
      stats: {
        totalBooks,
        activeLoans,
        pendingRequests,
        overdueCount,
        unpaidFines: Number(unpaidFinesTotal.toFixed(2)),
        totalStudents
      },
      recentActivity: auditList
    },
    'Librarian dashboard overview retrieved successfully.'
  );
});

/**
 * 2. Get All Borrow Requests with Status Filter
 */
export const getBorrowRequests = asyncHandler(async (req, res) => {
  const { status = 'all', search = '' } = req.query;
  const db = getDb();

  if (!db) {
    return ApiResponse.success(res, { requests: [] }, 'Borrow requests list retrieved.');
  }

  const borrowsColl = getCollection('borrow_records');
  const filter = {};

  if (status !== 'all') {
    filter.status = status;
  }

  if (search.trim()) {
    const q = search.trim();
    filter.$or = [
      { userEmail: { $regex: q, $options: 'i' } },
      { userName: { $regex: q, $options: 'i' } },
      { bookTitle: { $regex: q, $options: 'i' } },
      { receiptId: { $regex: q, $options: 'i' } }
    ];
  }

  const requests = await borrowsColl.find(filter).sort({ createdAt: -1 }).toArray();

  const formatted = requests.map((r) => {
    const dueDate = new Date(r.dueDate || Date.now());
    const isOverdue = r.status === 'borrowed' && new Date() > dueDate;
    return {
      ...r,
      id: r._id ? r._id.toString() : r.id,
      isOverdue
    };
  });

  return ApiResponse.success(res, { requests: formatted }, 'Borrow requests retrieved.');
});

/**
 * 3. Approve Borrow Request
 */
export const approveBorrowRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const db = getDb();

  if (!db) {
    return ApiResponse.error(res, 'Database connection unavailable.', 500);
  }

  const borrowsColl = getCollection('borrow_records');
  const booksColl = getCollection('books');
  const notifsColl = getCollection('notifications');

  const query = makeIdQuery(id);
  const borrowRecord = await borrowsColl.findOne(query);

  if (!borrowRecord) {
    return ApiResponse.error(res, 'Borrow request not found.', 404);
  }

  if (borrowRecord.status !== 'pending') {
    return ApiResponse.error(res, `Cannot approve request with current status '${borrowRecord.status}'. Only 'pending' requests can be approved.`, 400);
  }

  // Find book and verify available copies
  const bookQuery = makeIdQuery(borrowRecord.bookId);
  const book = await booksColl.findOne(bookQuery);

  if (!book) {
    return ApiResponse.error(res, 'Associated book not found in catalog.', 404);
  }

  if ((book.availableCopies || 0) <= 0) {
    return ApiResponse.error(res, `'${book.title}' has no available copies left in stock (0 available). Request cannot be approved.`, 400);
  }

  // Decrement book available copies
  await booksColl.updateOne(bookQuery, { $inc: { availableCopies: -1 } });

  const borrowDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 14);

  await borrowsColl.updateOne(query, {
    $set: {
      status: 'borrowed',
      borrowDate,
      dueDate,
      approvedBy: req.user.email,
      approvedAt: borrowDate,
      updatedAt: borrowDate
    }
  });

  // Create notification for student
  await notifsColl.insertOne({
    userEmail: borrowRecord.userEmail,
    title: 'Borrow Request Approved!',
    message: `Your request to borrow '${borrowRecord.bookTitle}' was approved. Please return by ${dueDate.toLocaleDateString()}.`,
    type: 'approval',
    read: false,
    createdAt: new Date()
  });

  // Audit log
  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'APPROVE_BORROW',
    targetId: id,
    details: `Approved borrow request for '${borrowRecord.bookTitle}' to ${borrowRecord.userEmail}`
  });

  const updatedRecord = await borrowsColl.findOne(query);

  return ApiResponse.success(
    res,
    { borrowRecord: { ...updatedRecord, id: updatedRecord._id.toString() } },
    `Borrow request for '${borrowRecord.bookTitle}' approved successfully!`
  );
});

/**
 * 4. Reject Borrow Request
 */
export const rejectBorrowRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const db = getDb();

  if (!db) {
    return ApiResponse.error(res, 'Database connection unavailable.', 500);
  }

  const borrowsColl = getCollection('borrow_records');
  const notifsColl = getCollection('notifications');

  const query = makeIdQuery(id);
  const borrowRecord = await borrowsColl.findOne(query);

  if (!borrowRecord) {
    return ApiResponse.error(res, 'Borrow request not found.', 404);
  }

  if (borrowRecord.status !== 'pending') {
    return ApiResponse.error(res, `Cannot reject request with status '${borrowRecord.status}'. Only 'pending' requests can be rejected.`, 400);
  }

  const rejectionReason = reason ? reason.trim() : 'Request declined by librarian.';

  await borrowsColl.updateOne(query, {
    $set: {
      status: 'rejected',
      rejectionReason,
      rejectedBy: req.user.email,
      rejectedAt: new Date(),
      updatedAt: new Date()
    }
  });

  // Send notification to student
  await notifsColl.insertOne({
    userEmail: borrowRecord.userEmail,
    title: 'Borrow Request Declined',
    message: `Your borrow request for '${borrowRecord.bookTitle}' was declined. Reason: ${rejectionReason}`,
    type: 'rejection',
    read: false,
    createdAt: new Date()
  });

  // Audit log
  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'REJECT_BORROW',
    targetId: id,
    details: `Declined borrow request for '${borrowRecord.bookTitle}'. Reason: ${rejectionReason}`
  });

  return ApiResponse.success(
    res,
    { id, status: 'rejected', rejectionReason },
    `Borrow request for '${borrowRecord.bookTitle}' declined.`
  );
});

/**
 * 5. Issue Book Directly to Student
 */
export const issueBook = asyncHandler(async (req, res) => {
  const { studentEmail, bookId, days = 14 } = req.body;
  const db = getDb();

  if (!studentEmail || !bookId) {
    return ApiResponse.error(res, 'Student Email and Book ID are required to issue a book.', 400);
  }

  const emailNorm = studentEmail.toLowerCase().trim();

  if (!db) {
    return ApiResponse.error(res, 'Database unavailable for direct book issuance.', 500);
  }

  const booksColl = getCollection('books');
  const borrowsColl = getCollection('borrow_records');
  const usersColl = getCollection('users');
  const notifsColl = getCollection('notifications');

  // Verify student exists or create fallback name
  const student = await usersColl.findOne({ email: emailNorm });
  const studentName = student ? (student.displayName || student.email.split('@')[0]) : emailNorm.split('@')[0];

  // Verify book exists and has available copies
  const bookQuery = makeIdQuery(bookId);
  const book = await booksColl.findOne(bookQuery);

  if (!book) {
    return ApiResponse.error(res, 'Book not found in catalog.', 404);
  }

  if ((book.availableCopies || 0) <= 0) {
    return ApiResponse.error(res, `'${book.title}' has 0 available copies left in stock. Cannot issue.`, 400);
  }

  // Check if student already has active borrow of this book
  const activeExisting = await borrowsColl.findOne({
    userEmail: emailNorm,
    bookId: book._id.toString(),
    status: 'borrowed'
  });

  if (activeExisting) {
    return ApiResponse.error(res, `Student ${emailNorm} already has an active borrow of '${book.title}'.`, 400);
  }

  // Decrement available copies
  await booksColl.updateOne(bookQuery, { $inc: { availableCopies: -1 } });

  const borrowDate = new Date();
  const loanDays = Math.max(1, parseInt(days, 10) || 14);
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + loanDays);

  const receiptId = `RCPT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  const issueDoc = {
    receiptId,
    userEmail: emailNorm,
    userName: studentName,
    bookId: book._id.toString(),
    bookTitle: book.title,
    bookAuthor: book.author,
    bookIsbn: book.isbn || 'N/A',
    bookCoverImage: book.coverImage,
    borrowDate,
    dueDate,
    returnDate: null,
    status: 'borrowed',
    renewalCount: 0,
    maxRenewals: 2,
    fineAmount: 0,
    finePaid: true,
    issuedBy: req.user.email,
    createdAt: borrowDate,
    updatedAt: borrowDate
  };

  const insertRes = await borrowsColl.insertOne(issueDoc);
  issueDoc._id = insertRes.insertedId.toString();
  issueDoc.id = insertRes.insertedId.toString();

  // Notify student
  await notifsColl.insertOne({
    userEmail: emailNorm,
    title: 'Book Issued to You',
    message: `'${book.title}' was issued to you by the librarian desk. Due date: ${dueDate.toLocaleDateString()}. Receipt #${receiptId}`,
    type: 'issue',
    read: false,
    createdAt: new Date()
  });

  // Audit log
  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'ISSUE_BOOK',
    targetId: issueDoc.id,
    details: `Issued '${book.title}' to ${emailNorm}. Due: ${dueDate.toLocaleDateString()}`
  });

  return ApiResponse.success(
    res,
    { borrowRecord: issueDoc },
    `Successfully issued '${book.title}' to ${emailNorm}. Return due on ${dueDate.toLocaleDateString()}.`,
    201
  );
});

/**
 * 6. Receive Returned Book & Calculate Fine
 */
export const receiveReturnedBook = asyncHandler(async (req, res) => {
  const { borrowId, receiptId } = req.body;
  const db = getDb();

  if (!borrowId && !receiptId) {
    return ApiResponse.error(res, 'Either Borrow ID or Receipt ID is required to process return.', 400);
  }

  if (!db) {
    return ApiResponse.error(res, 'Database connection unavailable.', 500);
  }

  const borrowsColl = getCollection('borrow_records');
  const booksColl = getCollection('books');
  const notifsColl = getCollection('notifications');

  let filter = {};
  if (borrowId) {
    filter = makeIdQuery(borrowId);
  } else if (receiptId) {
    filter = { receiptId: receiptId.trim() };
  }

  const borrowRecord = await borrowsColl.findOne(filter);

  if (!borrowRecord) {
    return ApiResponse.error(res, 'Active borrow record not found.', 404);
  }

  if (borrowRecord.status === 'returned') {
    return ApiResponse.error(res, `This loan record (#${borrowRecord.receiptId || borrowRecord._id}) is already marked as returned.`, 400);
  }

  const returnDate = new Date();
  const dueDate = new Date(borrowRecord.dueDate);
  let fineAmount = 0;
  let finePaid = true;

  if (returnDate > dueDate) {
    const diffDays = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
    fineAmount = Number((diffDays * 0.50).toFixed(2));
    finePaid = fineAmount === 0;
  }

  // Increment available copies in book catalog
  if (borrowRecord.bookId) {
    await booksColl.updateOne(makeIdQuery(borrowRecord.bookId), { $inc: { availableCopies: 1 } });
  }

  await borrowsColl.updateOne(filter, {
    $set: {
      status: 'returned',
      returnDate,
      fineAmount,
      finePaid,
      receivedBy: req.user.email,
      updatedAt: returnDate
    }
  });

  // Notify student
  await notifsColl.insertOne({
    userEmail: borrowRecord.userEmail,
    title: 'Book Return Processed',
    message: `'${borrowRecord.bookTitle}' has been received by the librarian. ${fineAmount > 0 ? `Overdue Fine Charged: $${fineAmount.toFixed(2)}` : 'Returned on time without fines!'}`,
    type: 'return',
    read: false,
    createdAt: new Date()
  });

  // Audit log
  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'RETURN_BOOK',
    targetId: borrowRecord._id.toString(),
    details: `Processed return of '${borrowRecord.bookTitle}' from ${borrowRecord.userEmail}. Fine: $${fineAmount}`
  });

  return ApiResponse.success(
    res,
    {
      borrowId: borrowRecord._id.toString(),
      receiptId: borrowRecord.receiptId,
      bookTitle: borrowRecord.bookTitle,
      fineAmount,
      finePaid
    },
    `'${borrowRecord.bookTitle}' return processed successfully! ${fineAmount > 0 ? `Overdue fine of $${fineAmount.toFixed(2)} generated.` : 'No fine charged.'}`
  );
});

/**
 * 7. Calculate Fine & Waive Fine
 */
export const calculateFine = asyncHandler(async (req, res) => {
  const { borrowId, dueDate, returnDate } = req.body;

  let dDue = dueDate ? new Date(dueDate) : null;
  let dRet = returnDate ? new Date(returnDate) : new Date();

  if (borrowId && getDb()) {
    const borrowsColl = getCollection('borrow_records');
    const rec = await borrowsColl.findOne(makeIdQuery(borrowId));
    if (rec) {
      dDue = new Date(rec.dueDate);
    }
  }

  if (!dDue || isNaN(dDue.getTime())) {
    return ApiResponse.error(res, 'Valid due date is required to compute fine.', 400);
  }

  let fine = 0;
  let overdueDays = 0;

  if (dRet > dDue) {
    overdueDays = Math.ceil((dRet - dDue) / (1000 * 60 * 60 * 24));
    fine = Number((overdueDays * 0.50).toFixed(2));
  }

  return ApiResponse.success(
    res,
    {
      dueDate: dDue,
      returnDate: dRet,
      overdueDays,
      ratePerDay: 0.50,
      calculatedFine: fine
    },
    `Calculated fine: $${fine.toFixed(2)} (${overdueDays} days overdue at $0.50/day).`
  );
});

export const waiveFine = asyncHandler(async (req, res) => {
  const { borrowId, reason } = req.body;
  const db = getDb();

  if (!borrowId) {
    return ApiResponse.error(res, 'Borrow ID is required to waive fine.', 400);
  }

  if (!db) {
    return ApiResponse.error(res, 'Database connection unavailable.', 500);
  }

  const borrowsColl = getCollection('borrow_records');
  const query = makeIdQuery(borrowId);

  const record = await borrowsColl.findOne(query);
  if (!record) {
    return ApiResponse.error(res, 'Borrow record not found.', 404);
  }

  const waiveReason = reason ? reason.trim() : 'Waived by librarian discretion';

  await borrowsColl.updateOne(query, {
    $set: {
      fineAmount: 0,
      finePaid: true,
      waivedBy: req.user.email,
      waiveReason,
      updatedAt: new Date()
    }
  });

  // Audit log
  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'WAIVE_FINE',
    targetId: borrowId,
    details: `Waived fine for loan #${record.receiptId || borrowId} (${record.userEmail}). Reason: ${waiveReason}`
  });

  return ApiResponse.success(
    res,
    { borrowId, waived: true, waiveReason },
    `Fine successfully waived for ${record.userEmail}.`
  );
});

/**
 * 8. Manage Categories & Authors
 */
export const addCategory = asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body;

  if (!name || !name.trim()) {
    return ApiResponse.error(res, 'Category name is required.', 400);
  }

  const categoryName = name.trim();
  const db = getDb();

  if (db) {
    const catColl = getCollection('categories');
    await catColl.updateOne(
      { name: categoryName },
      { $set: { name: categoryName, description, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
  }

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'CREATE_CATEGORY',
    details: `Added new category: '${categoryName}'`
  });

  return ApiResponse.success(res, { category: categoryName, description }, `Category '${categoryName}' created/updated.`, 201);
});

export const addAuthor = asyncHandler(async (req, res) => {
  const { name, bio = '' } = req.body;

  if (!name || !name.trim()) {
    return ApiResponse.error(res, 'Author name is required.', 400);
  }

  const authorName = name.trim();
  const db = getDb();

  if (db) {
    const authColl = getCollection('authors');
    await authColl.updateOne(
      { name: authorName },
      { $set: { name: authorName, bio, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
  }

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'CREATE_AUTHOR',
    details: `Added new author: '${authorName}'`
  });

  return ApiResponse.success(res, { author: authorName, bio }, `Author '${authorName}' created/updated.`, 201);
});

/**
 * 9. View Students Directory & Student Profile Lookup
 */
export const getStudents = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const db = getDb();

  if (!db) {
    return ApiResponse.success(
      res,
      {
        students: [
          { email: 'student1@polylib.edu', displayName: 'Alex Rivera', role: 'student', activeLoansCount: 2, totalFines: 0 },
          { email: 'student2@polylib.edu', displayName: 'Sam Chen', role: 'student', activeLoansCount: 1, totalFines: 5.50 }
        ]
      },
      'Students list retrieved.'
    );
  }

  const usersColl = getCollection('users');
  const borrowsColl = getCollection('borrow_records');

  const filter = { role: 'student' };
  if (search.trim()) {
    const q = search.trim();
    filter.$or = [
      { email: { $regex: q, $options: 'i' } },
      { displayName: { $regex: q, $options: 'i' } }
    ];
  }

  const studentUsers = await usersColl.find(filter).toArray();

  const formattedStudents = await Promise.all(
    studentUsers.map(async (u) => {
      const email = u.email.toLowerCase().trim();
      const activeLoansCount = await borrowsColl.countDocuments({ userEmail: email, status: 'borrowed' });

      const borrows = await borrowsColl.find({ userEmail: email }).toArray();
      let totalFines = 0;
      borrows.forEach((b) => {
        if (!b.finePaid && b.fineAmount) totalFines += b.fineAmount;
      });

      return {
        id: u._id.toString(),
        uid: u.uid,
        email: u.email,
        displayName: u.displayName || u.email.split('@')[0],
        role: u.role,
        emailVerified: Boolean(u.emailVerified),
        activeLoansCount,
        totalFines: Number(totalFines.toFixed(2)),
        createdAt: u.createdAt
      };
    })
  );

  return ApiResponse.success(res, { students: formattedStudents }, 'Students directory retrieved successfully.');
});

/**
 * 10. Get Librarian Circulation & Revenue Reports
 */
export const getReports = asyncHandler(async (req, res) => {
  const db = getDb();

  if (!db) {
    return ApiResponse.success(
      res,
      {
        circulation: { totalBorrows: 42, activeBorrows: 12, returnedCount: 30, overdueCount: 2 },
        topBooks: MOCK_BOOKS.slice(0, 5),
        revenue: { collectedFines: 120.50, pendingFines: 18.00 }
      },
      'Reports summary generated.'
    );
  }

  const borrowsColl = getCollection('borrow_records');
  const booksColl = getCollection('books');

  const totalBorrows = await borrowsColl.countDocuments({});
  const activeBorrows = await borrowsColl.countDocuments({ status: 'borrowed' });
  const returnedCount = await borrowsColl.countDocuments({ status: 'returned' });
  const overdueCount = await borrowsColl.countDocuments({ status: 'borrowed', dueDate: { $lt: new Date() } });

  // Top borrowed books aggregation
  const topBooksAgg = await borrowsColl.aggregate([
    { $group: { _id: '$bookTitle', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]).toArray();

  // Fines revenue calculation
  const allRecords = await borrowsColl.find({}).toArray();
  let collectedFines = 0;
  let pendingFines = 0;

  allRecords.forEach((r) => {
    if (r.finePaid && r.fineAmount) {
      collectedFines += r.fineAmount;
    } else if (!r.finePaid && r.fineAmount) {
      pendingFines += r.fineAmount;
    }
  });

  return ApiResponse.success(
    res,
    {
      circulation: {
        totalBorrows,
        activeBorrows,
        returnedCount,
        overdueCount
      },
      topBooks: topBooksAgg.map((b) => ({ title: b._id, borrowCount: b.count })),
      revenue: {
        collectedFines: Number(collectedFines.toFixed(2)),
        pendingFines: Number(pendingFines.toFixed(2))
      }
    },
    'Circulation, inventory & financial report generated.'
  );
});

/**
 * 11. Barcode Scanner Lookup Placeholder
 */
export const scanBarcode = asyncHandler(async (req, res) => {
  const { barcode } = req.body;

  if (!barcode) {
    return ApiResponse.error(res, 'Barcode value or ISBN is required for lookup.', 400);
  }

  const code = barcode.trim();
  const db = getDb();

  if (!db) {
    const mockBook = MOCK_BOOKS.find((b) => b.isbn === code || b.id === code);
    if (!mockBook) return ApiResponse.error(res, `No book found matching barcode '${code}'.`, 404);
    return ApiResponse.success(res, { book: mockBook, activeLoans: [] }, 'Barcode matched (fallback mode).');
  }

  const booksColl = getCollection('books');
  const borrowsColl = getCollection('borrow_records');

  const book = await booksColl.findOne({
    $or: [
      { isbn: code },
      { barcode: code },
      { _id: ObjectId.isValid(code) ? new ObjectId(code) : null }
    ].filter(Boolean)
  });

  if (!book) {
    return ApiResponse.error(res, `No catalog book matching barcode/ISBN '${code}'.`, 404);
  }

  const activeLoans = await borrowsColl.find({
    bookId: book._id.toString(),
    status: 'borrowed'
  }).toArray();

  return ApiResponse.success(
    res,
    {
      book: { ...book, id: book._id.toString() },
      activeLoans: activeLoans.map((l) => ({ ...l, id: l._id.toString() }))
    },
    `Barcode matched book '${book.title}' successfully.`
  );
});

/**
 * 12. Get Audit Logs List
 */
export const getAuditLogsList = asyncHandler(async (req, res) => {
  const logs = await getAuditLogs(50);
  return ApiResponse.success(res, { auditLogs: logs }, 'Audit trail records retrieved.');
});
