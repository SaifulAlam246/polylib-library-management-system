/**
 * PolyLib - Book Management API Service
 */

import api from './api';

export const bookService = {
  // Fetch paginated books with search, filters, and sorting
  getBooks: async (params = {}) => {
    return api.get('/books', { params });
  },

  // Get single book details by ID
  getBookById: async (id) => {
    return api.get(`/books/${id}`);
  },

  // Get categories list
  getCategories: async () => {
    return api.get('/books/categories');
  },

  // Get authors list
  getAuthors: async () => {
    return api.get('/books/authors');
  },

  // Create new book (Librarian / Admin)
  createBook: async (bookData) => {
    return api.post('/books', bookData);
  },

  // Update existing book (Librarian / Admin)
  updateBook: async (id, bookData) => {
    return api.put(`/books/${id}`, bookData);
  },

  // Delete book (Librarian / Admin)
  deleteBook: async (id) => {
    return api.delete(`/books/${id}`);
  },

  // Upload cover image to ImgBB via backend proxy
  uploadCoverImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    return api.post('/books/upload-cover', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};
