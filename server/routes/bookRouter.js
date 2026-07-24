/**
 * PolyLib - Book Management API Router
 * Enforces role-based authorization for Librarian & Admin operations,
 * while keeping catalog browsing public.
 */

import express from 'express';
import {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getCategories,
  getAuthors
} from '../controllers/bookController.js';
import { uploadCoverImage } from '../controllers/uploadController.js';
import { upload, handleUploadError } from '../middleware/upload.js';
import { authenticate, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// Public Routes
router.get('/', getBooks);
router.get('/categories', getCategories);
router.get('/authors', getAuthors);
router.get('/:id', getBookById);

// Protected Librarian & Admin Cover Image Upload
router.post(
  '/upload-cover',
  authenticate,
  authorizeRole('librarian', 'admin'),
  upload.single('image'),
  handleUploadError,
  uploadCoverImage
);

// Protected Librarian & Admin Book CRUD
router.post('/', authenticate, authorizeRole('librarian', 'admin'), createBook);
router.put('/:id', authenticate, authorizeRole('librarian', 'admin'), updateBook);
router.delete('/:id', authenticate, authorizeRole('librarian', 'admin'), deleteBook);

export default router;
