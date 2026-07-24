/**
 * PolyLib - Student Service API Client
 */

import api from './api';

export const studentService = {
  // Dashboard summary stats & active loans
  getDashboardSummary: async () => {
    return api.get('/student/dashboard');
  },

  // Borrow history & active loans
  getBorrows: async (params = {}) => {
    return api.get('/student/borrows', { params });
  },

  // Borrow a book
  borrowBook: async (bookId) => {
    return api.post('/student/borrows', { bookId });
  },

  // Renew an active borrow
  renewBorrow: async (borrowId) => {
    return api.post(`/student/borrows/${borrowId}/renew`);
  },

  // Return a borrowed book
  returnBook: async (borrowId) => {
    return api.post(`/student/borrows/${borrowId}/return`);
  },

  // Reservations
  getReservations: async () => {
    return api.get('/student/reservations');
  },

  reserveBook: async (bookId) => {
    return api.post('/student/reservations', { bookId });
  },

  cancelReservation: async (id) => {
    return api.delete(`/student/reservations/${id}`);
  },

  // Wishlist & Favorites
  getWishlist: async () => {
    return api.get('/student/wishlist');
  },

  addToWishlist: async (bookId) => {
    return api.post('/student/wishlist', { bookId });
  },

  removeFromWishlist: async (id) => {
    return api.delete(`/student/wishlist/${id}`);
  },

  // Fines & Payment
  getFines: async () => {
    return api.get('/student/fines');
  },

  payFine: async (borrowId, paymentMethod = 'Credit Card') => {
    return api.post('/student/fines/pay', { borrowId, paymentMethod });
  },

  // Reviews & Rating
  addBookReview: async (bookId, rating, comment) => {
    return api.post('/student/reviews', { bookId, rating, comment });
  },

  getBookReviews: async (bookId) => {
    return api.get(`/student/reviews/${bookId}`);
  },

  // Notifications
  getNotifications: async () => {
    return api.get('/student/notifications');
  },

  markNotificationRead: async (id) => {
    return api.patch(`/student/notifications/${id}/read`);
  },

  deleteNotification: async (id) => {
    return api.delete(`/student/notifications/${id}`);
  },

  // Reading Progress Tracking
  updateReadingProgress: async (borrowId, pagesRead, totalPages, progressNotes = '') => {
    return api.patch(`/student/borrows/${borrowId}/progress`, {
      pagesRead,
      totalPages,
      progressNotes
    });
  }
};
