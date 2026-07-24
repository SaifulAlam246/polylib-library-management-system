/**
 * PolyLib - Book Management Controller
 * Handles Public catalog queries, search, filters, sorting, pagination,
 * and Librarian/Admin CRUD operations.
 * STRICT REQUIREMENT: Uses MongoDB Native Driver ONLY (No Mongoose).
 */

import { ObjectId } from 'mongodb';
import { getCollection, getDb } from '../config/database.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { MOCK_BOOKS } from '../../src/data/mockData.js';

/**
 * Helper to normalize MongoDB ID and book fields
 */
const formatBook = (doc) => {
  if (!doc) return null;
  return {
    id: doc._id ? doc._id.toString() : doc.id,
    _id: doc._id ? doc._id.toString() : doc.id,
    title: doc.title || '',
    author: doc.author || '',
    isbn: doc.isbn || '',
    publisher: doc.publisher || 'PolyLib Academic Press',
    edition: doc.edition || '1st Edition',
    category: doc.category || 'General',
    language: doc.language || 'English',
    pages: Number(doc.pages) || 0,
    quantity: Number(doc.quantity) || 1,
    availableCopies: doc.availableCopies !== undefined ? Number(doc.availableCopies) : (Number(doc.quantity) || 1),
    shelfNumber: doc.shelfNumber || doc.location || 'Shelf CS-101',
    description: doc.description || '',
    coverImage: doc.coverImage || 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=80',
    tags: Array.isArray(doc.tags) ? doc.tags : (doc.category ? [doc.category] : []),
    rating: Number(doc.rating) || 4.5,
    publishedDate: doc.publishedDate || (doc.publishYear ? `${doc.publishYear}-01-01` : '2022-01-01'),
    createdAt: doc.createdAt || new Date(),
    updatedAt: doc.updatedAt || new Date()
  };
};

/**
 * Get All Books with Search, Filters, Sorting, and Pagination
 */
export const getBooks = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    author = '',
    availableOnly = 'false',
    language = '',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const db = getDb();

  // If MongoDB is not connected, fall back to filtered mock dataset
  if (!db) {
    let filtered = MOCK_BOOKS.map(formatBook);

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter((b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All Categories') {
      filtered = filtered.filter((b) => b.category.toLowerCase() === category.toLowerCase());
    }

    if (author) {
      filtered = filtered.filter((b) => b.author.toLowerCase().includes(author.toLowerCase()));
    }

    if (availableOnly === 'true') {
      filtered = filtered.filter((b) => b.availableCopies > 0);
    }

    if (language) {
      filtered = filtered.filter((b) => b.language.toLowerCase() === language.toLowerCase());
    }

    // Sort
    filtered.sort((a, b) => {
      let valA = a[sortBy] || '';
      let valB = b[sortBy] || '';
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    const total = filtered.length;
    const paginated = filtered.slice(skip, skip + limitNum);

    return ApiResponse.success(
      res,
      {
        books: paginated,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum) || 1
        }
      },
      'Books retrieved successfully (Mock Fallback Mode).'
    );
  }

  // Native Driver Collection
  const booksCollection = getCollection('books');

  // Build MongoDB query filter
  const filter = {};

  // Text Search / Regex Search across Title, Author, ISBN, Description, Tags
  if (search.trim()) {
    const searchRegex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: searchRegex },
      { author: searchRegex },
      { isbn: searchRegex },
      { category: searchRegex },
      { description: searchRegex },
      { tags: searchRegex }
    ];
  }

  // Category Filter
  if (category && category !== 'All Categories') {
    filter.category = { $regex: new RegExp(`^${category.trim()}$`, 'i') };
  }

  // Author Filter
  if (author) {
    filter.author = { $regex: new RegExp(author.trim(), 'i') };
  }

  // Language Filter
  if (language) {
    filter.language = { $regex: new RegExp(`^${language.trim()}$`, 'i') };
  }

  // Availability Filter
  if (availableOnly === 'true') {
    filter.availableCopies = { $gt: 0 };
  }

  // Determine sort options
  const sort = {};
  const order = sortOrder.toLowerCase() === 'asc' ? 1 : -1;
  if (sortBy === 'title') sort.title = order;
  else if (sortBy === 'publishedDate') sort.publishedDate = order;
  else if (sortBy === 'availableCopies') sort.availableCopies = order;
  else if (sortBy === 'rating') sort.rating = order;
  else sort.createdAt = order;

  const total = await booksCollection.countDocuments(filter);
  const rawBooks = await booksCollection
    .find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limitNum)
    .toArray();

  const formattedBooks = rawBooks.map(formatBook);

  return ApiResponse.success(
    res,
    {
      books: formattedBooks,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    },
    'Books catalog retrieved successfully.'
  );
});

/**
 * Get Single Book by ID
 */
export const getBookById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const db = getDb();

  if (!db) {
    const mockMatch = MOCK_BOOKS.find((b) => b.id === id || b._id === id);
    if (!mockMatch) {
      return ApiResponse.error(res, 'Book not found in catalog.', 404);
    }
    return ApiResponse.success(res, { book: formatBook(mockMatch) }, 'Book retrieved successfully.');
  }

  const booksCollection = getCollection('books');
  let query = { id };

  if (ObjectId.isValid(id)) {
    query = { $or: [{ _id: new ObjectId(id) }, { id }] };
  }

  const bookDoc = await booksCollection.findOne(query);
  if (!bookDoc) {
    return ApiResponse.error(res, 'Book not found in catalog.', 404);
  }

  return ApiResponse.success(res, { book: formatBook(bookDoc) }, 'Book details retrieved successfully.');
});

/**
 * Create New Book (Librarian & Admin Only)
 */
export const createBook = asyncHandler(async (req, res) => {
  const {
    title,
    author,
    isbn,
    publisher,
    edition,
    category,
    language,
    pages,
    quantity,
    availableCopies,
    shelfNumber,
    description,
    coverImage,
    tags,
    publishedDate
  } = req.body;

  // Validation
  if (!title || !author || !category) {
    return ApiResponse.error(res, 'Title, Author, and Category are required fields.', 400);
  }

  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const avail = availableCopies !== undefined ? Math.max(0, parseInt(availableCopies, 10)) : qty;

  const now = new Date();
  const newBook = {
    title: title.trim(),
    author: author.trim(),
    isbn: isbn ? isbn.trim() : `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
    publisher: publisher ? publisher.trim() : 'PolyLib Publishing',
    edition: edition ? edition.trim() : '1st Edition',
    category: category.trim(),
    language: language ? language.trim() : 'English',
    pages: Math.max(0, parseInt(pages, 10) || 250),
    quantity: qty,
    availableCopies: avail,
    shelfNumber: shelfNumber ? shelfNumber.trim() : 'Shelf CS-101',
    description: description ? description.trim() : '',
    coverImage: coverImage || 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=80',
    tags: Array.isArray(tags) ? tags : [category.trim()],
    rating: 5.0,
    publishedDate: publishedDate || now.toISOString().split('T')[0],
    createdAt: now,
    updatedAt: now,
    createdBy: req.user?.email || 'System'
  };

  const db = getDb();
  if (db) {
    const booksCollection = getCollection('books');

    // Duplicate ISBN check if provided
    if (isbn) {
      const existing = await booksCollection.findOne({ isbn: isbn.trim() });
      if (existing) {
        return ApiResponse.error(res, `A book with ISBN '${isbn}' already exists in the catalog.`, 400);
      }
    }

    const result = await booksCollection.insertOne(newBook);
    newBook._id = result.insertedId.toString();
    newBook.id = result.insertedId.toString();

    // Auto-sync categories and authors collection
    try {
      const categoriesColl = getCollection('categories');
      await categoriesColl.updateOne(
        { name: category.trim() },
        { $set: { name: category.trim(), updatedAt: now }, $setOnInsert: { createdAt: now } },
        { upsert: true }
      );

      const authorsColl = getCollection('authors');
      await authorsColl.updateOne(
        { name: author.trim() },
        { $set: { name: author.trim(), updatedAt: now }, $setOnInsert: { createdAt: now } },
        { upsert: true }
      );
    } catch (e) {
      // Non-blocking sync warning
    }
  } else {
    newBook._id = `book_${Date.now()}`;
    newBook.id = newBook._id;
  }

  return ApiResponse.success(
    res,
    { book: formatBook(newBook) },
    'Book created successfully in PolyLib catalog.',
    201
  );
});

/**
 * Update Book (Librarian & Admin Only)
 */
export const updateBook = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const db = getDb();

  if (!db) {
    return ApiResponse.error(res, 'Database unavailable. Book cannot be updated in offline mode.', 500);
  }

  const booksCollection = getCollection('books');
  let query = { id };
  if (ObjectId.isValid(id)) {
    query = { $or: [{ _id: new ObjectId(id) }, { id }] };
  }

  const existingBook = await booksCollection.findOne(query);
  if (!existingBook) {
    return ApiResponse.error(res, 'Book not found.', 404);
  }

  const updateFields = { ...req.body };
  delete updateFields._id;
  delete updateFields.id;
  updateFields.updatedAt = new Date();

  if (updateFields.quantity !== undefined) {
    updateFields.quantity = Math.max(0, parseInt(updateFields.quantity, 10));
  }
  if (updateFields.availableCopies !== undefined) {
    updateFields.availableCopies = Math.max(0, parseInt(updateFields.availableCopies, 10));
  }

  await booksCollection.updateOne(query, { $set: updateFields });
  const updatedDoc = await booksCollection.findOne(query);

  return ApiResponse.success(
    res,
    { book: formatBook(updatedDoc) },
    'Book updated successfully.'
  );
});

/**
 * Delete Book (Librarian & Admin Only)
 */
export const deleteBook = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const db = getDb();

  if (!db) {
    return ApiResponse.error(res, 'Database unavailable. Cannot delete book.', 500);
  }

  const booksCollection = getCollection('books');
  const borrowsCollection = getCollection('borrow_records');

  let query = { id };
  if (ObjectId.isValid(id)) {
    query = { $or: [{ _id: new ObjectId(id) }, { id }] };
  }

  const existingBook = await booksCollection.findOne(query);
  if (!existingBook) {
    return ApiResponse.error(res, 'Book not found or already deleted.', 404);
  }

  const bookStrId = existingBook._id ? existingBook._id.toString() : existingBook.id;

  // Consistency Check: Check if book has active loans or pending requests
  const activeLoans = await borrowsCollection.countDocuments({
    bookId: bookStrId,
    status: { $in: ['borrowed', 'pending'] }
  });

  if (activeLoans > 0) {
    return ApiResponse.error(
      res,
      `Cannot delete '${existingBook.title}'. There are ${activeLoans} active borrow loan(s) or pending request(s) associated with this book.`,
      400
    );
  }

  const result = await booksCollection.deleteOne(query);
  if (result.deletedCount === 0) {
    return ApiResponse.error(res, 'Book not found or already deleted.', 404);
  }

  return ApiResponse.success(res, { deletedId: id }, `'${existingBook.title}' removed from catalog successfully.`);
});

/**
 * Get All Categories (Public)
 */
export const getCategories = asyncHandler(async (req, res) => {
  const db = getDb();
  let categories = [];

  if (db) {
    const booksCollection = getCollection('books');
    categories = await booksCollection.distinct('category');
  }

  if (!categories || categories.length === 0) {
    categories = [
      'Computer Science',
      'Software Engineering',
      'Artificial Intelligence',
      'Database Systems',
      'Algorithms',
      'Networking & Security',
      'Mathematics & Science'
    ];
  }

  return ApiResponse.success(res, { categories: ['All Categories', ...categories] }, 'Categories list retrieved.');
});

/**
 * Get All Authors (Public)
 */
export const getAuthors = asyncHandler(async (req, res) => {
  const db = getDb();
  let authors = [];

  if (db) {
    const booksCollection = getCollection('books');
    authors = await booksCollection.distinct('author');
  }

  if (!authors || authors.length === 0) {
    authors = MOCK_BOOKS.map((b) => b.author);
  }

  return ApiResponse.success(res, { authors }, 'Authors list retrieved.');
});
