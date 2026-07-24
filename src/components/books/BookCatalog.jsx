/**
 * PolyLib - Complete Book Management Catalog Component
 * Supports Public Catalog Browse, Debounced Search, Category & Author Filtering,
 * Availability Toggle, Sorting, Pagination, and Librarian/Admin CRUD operations.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Plus,
  BookOpen,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  XCircle,
  Tag,
  Clock,
  Sparkles,
  Layers,
  ArrowUpDown,
  RefreshCw,
  AlertCircle,
  Heart,
  Bookmark
} from 'lucide-react';
import { bookService } from '../../services/bookService';
import { studentService } from '../../services/studentService';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import BookCard from '../ui/BookCard';
import Modal from '../ui/Modal';
import BookManagementModal from './BookManagementModal';

export default function BookCatalog({ onBorrowSuccess }) {
  const { user } = useAuth();
  const isLibrarianOrAdmin = user?.role === 'librarian' || user?.role === 'admin';

  // Catalog State
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState(['All Categories']);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter State
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedAuthor, setSelectedAuthor] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Pagination State
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);

  // Modals
  const [selectedBookDetail, setSelectedBookDetail] = useState(null);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [bookToEdit, setBookToEdit] = useState(null);
  const [deleteConfirmBook, setDeleteConfirmBook] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1); // Reset to page 1 on new search
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Load Categories & Authors
  useEffect(() => {
    async function loadMeta() {
      try {
        const catRes = await bookService.getCategories();
        if (catRes?.data?.categories) setCategories(catRes.data.categories);

        const authRes = await bookService.getAuthors();
        if (authRes?.data?.authors) setAuthors(authRes.data.authors);
      } catch (e) {
        console.warn('Failed to load categories/authors:', e);
      }
    }
    loadMeta();
  }, []);

  // Fetch Books from Backend API
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await bookService.getBooks({
        search: debouncedSearch,
        category: selectedCategory,
        author: selectedAuthor,
        availableOnly: availableOnly ? 'true' : 'false',
        sortBy,
        sortOrder,
        page,
        limit
      });

      if (res?.data) {
        setBooks(res.data.books || []);
        if (res.data.pagination) {
          setTotalPages(res.data.pagination.totalPages || 1);
          setTotalBooks(res.data.pagination.total || 0);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load books catalog.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedCategory, selectedAuthor, availableOnly, sortBy, sortOrder, page, limit]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // Handler: Borrow / Reserve Book from Card
  const handleBorrowOrReserve = async (book) => {
    setActionLoading(true);
    setError(null);
    const bookId = book.id || book._id;

    try {
      if ((book.availableCopies || 0) > 0) {
        const res = await studentService.borrowBook(bookId);
        setActionSuccess(res?.message || `Successfully borrowed '${book.title}'! Check your Student Dashboard.`);
      } else {
        const res = await studentService.reserveBook(bookId);
        setActionSuccess(res?.message || `Reservation confirmed for '${book.title}'.`);
      }
      fetchBooks();
      if (onBorrowSuccess) onBorrowSuccess();
    } catch (err) {
      setError(err.message || 'Failed to complete borrow / reservation request.');
    } finally {
      setActionLoading(false);
    }
  };

  // Handler: Wishlist
  const handleAddToWishlist = async (book) => {
    try {
      const bookId = book.id || book._id;
      const res = await studentService.addToWishlist(bookId);
      setActionSuccess(res?.message || `'${book.title}' added to wishlist.`);
    } catch (err) {
      setError(err.message || 'Failed to add to wishlist.');
    }
  };

  // Delete Book Handler
  const handleDeleteBook = async () => {
    if (!deleteConfirmBook) return;
    try {
      await bookService.deleteBook(deleteConfirmBook.id || deleteConfirmBook._id);
      setActionSuccess(`'${deleteConfirmBook.title}' removed from catalog.`);
      setDeleteConfirmBook(null);
      fetchBooks();
    } catch (err) {
      setError(err.message || 'Failed to delete book.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-base-200 to-base-100 border border-base-300">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
            <BookOpen className="w-3.5 h-3.5" /> PolyLib Central Catalog
          </div>
          <h1 className="text-2xl font-black tracking-tight">Library Catalog & Book Inventory</h1>
          <p className="text-xs text-base-content/70">
            Explore {totalBooks} academic textbooks, research papers, and software engineering titles.
          </p>
        </div>

        {isLibrarianOrAdmin && (
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="primary"
              icon={Plus}
              onClick={() => {
                setBookToEdit(null);
                setIsManageModalOpen(true);
              }}
            >
              Add New Book
            </Button>
          </div>
        )}
      </div>

      {/* Success Banner */}
      {actionSuccess && (
        <div className="p-4 bg-success/10 border border-success/30 text-success rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="btn btn-ghost btn-xs btn-circle">
            ✕
          </button>
        </div>
      )}

      {/* Search & Filter Controls Bar */}
      <div className="card bg-base-100 border border-base-300 p-4 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Debounced Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, author, ISBN..."
              className="input input-sm input-bordered w-full pl-9 text-xs rounded-xl"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="select select-sm select-bordered text-xs rounded-xl"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Author Filter */}
          <select
            value={selectedAuthor}
            onChange={(e) => {
              setSelectedAuthor(e.target.value);
              setPage(1);
            }}
            className="select select-sm select-bordered text-xs rounded-xl"
          >
            <option value="">All Authors</option>
            {authors.map((auth) => (
              <option key={auth} value={auth}>{auth}</option>
            ))}
          </select>

          {/* Sort By */}
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="select select-sm select-bordered text-xs rounded-xl flex-1"
            >
              <option value="createdAt">Sort: Date Added</option>
              <option value="title">Sort: Title</option>
              <option value="publishedDate">Sort: Publish Date</option>
              <option value="availableCopies">Sort: Available Copies</option>
              <option value="rating">Sort: Rating</option>
            </select>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="btn btn-sm btn-outline btn-square rounded-xl"
              title={`Current order: ${sortOrder.toUpperCase()}`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sub-Filters: Available Copies & Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-base-200 text-xs">
          <label className="cursor-pointer flex items-center gap-2 text-base-content/80 font-medium">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => {
                setAvailableOnly(e.target.checked);
                setPage(1);
              }}
              className="checkbox checkbox-xs checkbox-primary rounded"
            />
            <span>Show Only Available Copies ({'>'}0)</span>
          </label>

          <div className="flex items-center gap-2 text-base-content/60">
            <span>Showing page {page} of {totalPages} ({totalBooks} books total)</span>
            <button
              onClick={fetchBooks}
              className="btn btn-ghost btn-xs btn-circle"
              title="Refresh Catalog"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card bg-base-100 border border-base-200 p-4 animate-pulse space-y-4">
              <div className="h-48 bg-base-300 rounded-xl"></div>
              <div className="h-4 bg-base-300 rounded w-3/4"></div>
              <div className="h-3 bg-base-300 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-error/10 border border-error/20 rounded-2xl space-y-3">
          <AlertCircle className="w-8 h-8 text-error mx-auto" />
          <h3 className="font-bold text-error">Catalog Error</h3>
          <p className="text-xs text-base-content/70">{error}</p>
          <Button size="sm" variant="outline" onClick={fetchBooks}>Retry Loading</Button>
        </div>
      ) : books.length === 0 ? (
        <div className="p-12 text-center bg-base-100 border border-base-200 rounded-2xl space-y-3">
          <BookOpen className="w-10 h-10 text-base-content/30 mx-auto" />
          <h3 className="font-bold text-base">No books found matching criteria</h3>
          <p className="text-xs text-base-content/60">Try clearing your search query or expanding filter selections.</p>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setSearchInput('');
              setSelectedCategory('All Categories');
              setSelectedAuthor('');
              setAvailableOnly(false);
            }}
          >
            Clear All Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book) => (
            <div key={book.id || book._id} className="group relative">
              <BookCard
                book={book}
                onBorrow={() => handleBorrowOrReserve(book)}
                onSelect={() => setSelectedBookDetail(book)}
              />

              {/* Librarian & Admin Action Bar */}
              {isLibrarianOrAdmin && (
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-base-100/90 backdrop-blur-md p-1 rounded-lg border border-base-300 shadow-md opacity-90 group-hover:opacity-100 transition-all">
                  <button
                    onClick={() => {
                      setBookToEdit(book);
                      setIsManageModalOpen(true);
                    }}
                    className="p-1.5 text-info hover:bg-info/10 rounded"
                    title="Edit Book"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmBook(book)}
                    className="p-1.5 text-error hover:bg-error/10 rounded"
                    title="Delete Book"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 bg-base-100 border border-base-300 rounded-2xl">
          <Button
            size="sm"
            variant="ghost"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            icon={ChevronLeft}
          >
            Previous
          </Button>

          <div className="flex items-center gap-1.5 text-xs font-bold">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg font-mono transition-all ${
                  p === page ? 'bg-primary text-primary-content shadow-sm' : 'hover:bg-base-200 text-base-content/70'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant="ghost"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next <ChevronRight className="w-4 h-4 ml-1 inline" />
          </Button>
        </div>
      )}

      {/* Book Detail Modal */}
      {selectedBookDetail && (
        <Modal
          isOpen={Boolean(selectedBookDetail)}
          onClose={() => setSelectedBookDetail(null)}
          title="Book Catalog Details"
        >
          <div className="space-y-4 text-xs">
            <div className="flex gap-4">
              <img
                src={selectedBookDetail.coverImage}
                alt={selectedBookDetail.title}
                className="w-28 h-36 object-cover rounded-xl shadow-md border border-base-300"
              />
              <div className="space-y-1.5 flex-1">
                <Badge variant="primary" size="xs">{selectedBookDetail.category}</Badge>
                <h3 className="text-base font-bold text-base-content leading-tight">{selectedBookDetail.title}</h3>
                <p className="text-xs text-base-content/70 font-medium">By {selectedBookDetail.author}</p>
                <p className="text-[11px] font-mono text-base-content/60">ISBN: {selectedBookDetail.isbn}</p>
                <div className="flex items-center gap-2 pt-1">
                  <Badge variant={selectedBookDetail.availableCopies > 0 ? 'success' : 'error'} size="xs">
                    {selectedBookDetail.availableCopies > 0 ? `${selectedBookDetail.availableCopies} Available` : 'All Borrowed'}
                  </Badge>
                  <span className="text-[11px] text-base-content/60">{selectedBookDetail.shelfNumber}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-base-200/50 rounded-xl space-y-1">
              <span className="font-bold text-base-content">Description:</span>
              <p className="text-base-content/80 leading-relaxed">{selectedBookDetail.description || 'No description provided.'}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] p-3 border border-base-200 rounded-xl">
              <div><span className="text-base-content/60">Publisher:</span> <strong className="block">{selectedBookDetail.publisher}</strong></div>
              <div><span className="text-base-content/60">Edition:</span> <strong className="block">{selectedBookDetail.edition}</strong></div>
              <div><span className="text-base-content/60">Pages:</span> <strong className="block">{selectedBookDetail.pages}</strong></div>
              <div><span className="text-base-content/60">Language:</span> <strong className="block">{selectedBookDetail.language}</strong></div>
            </div>

            {/* Modal Actions Bar */}
            <div className="flex items-center justify-between pt-3 border-t border-base-200">
              <Button
                size="sm"
                variant="outline"
                icon={Heart}
                onClick={() => {
                  handleAddToWishlist(selectedBookDetail);
                  setSelectedBookDetail(null);
                }}
              >
                Save to Wishlist
              </Button>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" onClick={() => setSelectedBookDetail(null)}>
                  Close
                </Button>
                <Button
                  size="sm"
                  variant={selectedBookDetail.availableCopies > 0 ? 'primary' : 'warning'}
                  isLoading={actionLoading}
                  onClick={() => {
                    handleBorrowOrReserve(selectedBookDetail);
                    setSelectedBookDetail(null);
                  }}
                >
                  {selectedBookDetail.availableCopies > 0 ? 'Borrow Book' : 'Reserve Book'}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmBook && (
        <Modal
          isOpen={Boolean(deleteConfirmBook)}
          onClose={() => setDeleteConfirmBook(null)}
          title="Confirm Book Removal"
        >
          <div className="space-y-4 text-xs">
            <p>
              Are you sure you want to permanently delete <strong>{deleteConfirmBook.title}</strong> from the catalog? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button size="sm" variant="ghost" onClick={() => setDeleteConfirmBook(null)}>Cancel</Button>
              <Button size="sm" variant="error" onClick={handleDeleteBook}>Confirm Delete</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add / Edit Book Modal */}
      <BookManagementModal
        isOpen={isManageModalOpen}
        onClose={() => {
          setIsManageModalOpen(false);
          setBookToEdit(null);
        }}
        bookToEdit={bookToEdit}
        categories={categories}
        onSuccess={() => {
          setActionSuccess(bookToEdit ? 'Book updated successfully.' : 'New book added to catalog.');
          fetchBooks();
        }}
      />
    </div>
  );
}
