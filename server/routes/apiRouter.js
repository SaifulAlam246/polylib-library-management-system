/**
 * PolyLib - API v1 Master Router
 */

import express from 'express';
import { getHealthStatus } from '../controllers/healthController.js';
import { ApiResponse } from '../utils/apiResponse.js';
import authRouter from './authRouter.js';
import protectedRouter from './protectedRouter.js';
import bookRouter from './bookRouter.js';
import studentRouter from './studentRouter.js';
import librarianRouter from './librarianRouter.js';
import adminRouter from './adminRouter.js';

const router = express.Router();

// Health Check & Database Ping Endpoint
router.get('/health', getHealthStatus);

// Auth, Protected, Book, Student, Librarian & Admin Routes
router.use('/auth', authRouter);
router.use('/protected', protectedRouter);
router.use('/books', bookRouter);
router.use('/student', studentRouter);
router.use('/librarian', librarianRouter);
router.use('/admin', adminRouter);

// API Information Endpoint
router.get('/', (req, res) => {
  return ApiResponse.success(res, {
    name: 'PolyLib API',
    version: 'v1.0.0',
    documentation: 'PolyLib Library Management System API Foundation',
    driver: 'MongoDB Native Driver ONLY',
    modules: {
      auth: '/api/v1/auth',
      protected: '/api/v1/protected',
      books: '/api/v1/books',
      student: '/api/v1/student',
      librarian: '/api/v1/librarian',
      admin: '/api/v1/admin'
    }
  }, 'Welcome to PolyLib API v1');
});

export default router;
