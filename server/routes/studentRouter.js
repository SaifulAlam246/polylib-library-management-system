/**
 * PolyLib - Student Router
 * Enforces JWT authentication & Student role access for all library loan operations.
 */

import express from 'express';
import {
  getDashboardSummary,
  getBorrows,
  borrowBook,
  renewBorrow,
  returnBook,
  reserveBook,
  getReservations,
  cancelReservation,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  getFines,
  payFine,
  addBookReview,
  getBookReviews,
  getNotifications,
  markNotificationRead,
  deleteNotification,
  updateReadingProgress
} from '../controllers/studentController.js';
import { authenticate, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// Apply Authentication to all Student endpoints
router.use(authenticate);

// Dashboard
router.get('/dashboard', getDashboardSummary);

// Borrow Operations & Progress Tracking
router.get('/borrows', getBorrows);
router.post('/borrows', borrowBook);
router.post('/borrows/:borrowId/renew', renewBorrow);
router.post('/borrows/:borrowId/return', returnBook);
router.patch('/borrows/:borrowId/progress', updateReadingProgress);

// Reservations
router.get('/reservations', getReservations);
router.post('/reservations', reserveBook);
router.delete('/reservations/:id', cancelReservation);

// Wishlist & Favorites
router.get('/wishlist', getWishlist);
router.post('/wishlist', addToWishlist);
router.delete('/wishlist/:id', removeFromWishlist);

// Fine Management & Payment
router.get('/fines', getFines);
router.post('/fines/pay', payFine);

// Reviews & Ratings
router.post('/reviews', addBookReview);
router.get('/reviews/:bookId', getBookReviews);

// Notifications
router.get('/notifications', getNotifications);
router.patch('/notifications/:id/read', markNotificationRead);
router.delete('/notifications/:id', deleteNotification);

export default router;
