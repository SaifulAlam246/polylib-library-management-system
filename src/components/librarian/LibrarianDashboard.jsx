/**
 * PolyLib - Comprehensive Librarian Control Console
 * Implements Dashboard Overview, Book CRUD (Add, Edit, Delete), Issue & Return Desk,
 * Borrow Request Approval & Rejection, Fine Calculation & Waivers, Categories & Authors,
 * Student Lookup Directory, Reports & Analytics, Barcode Utilities, and Audit Logs.
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  BookPlus,
  BookmarkCheck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Receipt,
  Users,
  BarChart3,
  Search,
  Plus,
  Edit2,
  Trash2,
  QrCode,
  ShieldAlert,
  Send,
  FileText,
  DollarSign,
  Filter,
  Check,
  X,
  RefreshCw,
  Tag,
  UserCheck,
  Building,
  Clock,
  History
} from 'lucide-react';

import api from '../../services/api';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import StatCard from '../ui/StatCard';
import ToastNotification from '../ui/ToastNotification';
import { MOCK_BOOKS } from '../../data/mockData';

export default function LibrarianDashboard({ activeSubTab = 'overview', onNavigate }) {
  const [subTab, setSubTab] = useState(activeSubTab);

  // Data states
  const [dashboardData, setDashboardData] = useState(null);
  const [books, setBooks] = useState([]);
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [students, setStudents] = useState([]);
  const [reportsData, setReportsData] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [requestFilter, setRequestFilter] = useState('pending');
  const [loading, setLoading] = useState(false);

  // Modals & Form states
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [rejectingRequest, setRejectingRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [viewingStudent, setViewingStudent] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showAuthorModal, setShowAuthorModal] = useState(false);

  // Issue Book Form
  const [issueForm, setIssueForm] = useState({
    studentEmail: '',
    bookId: '',
    days: 14
  });

  // Return Book Form
  const [returnForm, setReturnForm] = useState({
    borrowId: '',
    receiptId: ''
  });

  // Category / Author Form
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
  const [authorForm, setAuthorForm] = useState({ name: '', bio: '' });

  // Barcode Scanner Form
  const [scannedBarcode, setScannedBarcode] = useState('');
  const [scannedResult, setScannedResult] = useState(null);

  // Book Form State
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: 'PolyLib Press',
    edition: '1st Edition',
    category: 'Computer Science',
    quantity: 5,
    availableCopies: 5,
    shelfNumber: 'Shelf CS-101',
    description: '',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=80'
  });

  // Toast
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' });

  const triggerToast = (msg, type = 'success') => {
    setToast({ isVisible: true, message: msg, type });
  };

  // Sync subTab if prop changes
  useEffect(() => {
    if (activeSubTab) setSubTab(activeSubTab);
  }, [activeSubTab]);

  // Load Initial Data
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [dashRes, booksRes, reqsRes, studRes, repRes, auditRes] = await Promise.allSettled([
        api.get('/librarian/dashboard'),
        api.get('/books?limit=50'),
        api.get(`/librarian/borrow-requests?status=all`),
        api.get('/librarian/students'),
        api.get('/librarian/reports'),
        api.get('/librarian/audit-logs')
      ]);

      if (dashRes.status === 'fulfilled' && dashRes.value?.data?.stats) {
        setDashboardData(dashRes.value.data);
      }
      if (booksRes.status === 'fulfilled' && booksRes.value?.data?.books) {
        setBooks(booksRes.value.data.books);
      } else {
        setBooks(MOCK_BOOKS);
      }
      if (reqsRes.status === 'fulfilled' && reqsRes.value?.data?.requests) {
        setBorrowRequests(reqsRes.value.data.requests);
      }
      if (studRes.status === 'fulfilled' && studRes.value?.data?.students) {
        setStudents(studRes.value.data.students);
      }
      if (repRes.status === 'fulfilled' && repRes.value?.data) {
        setReportsData(repRes.value.data);
      }
      if (auditRes.status === 'fulfilled' && auditRes.value?.data?.auditLogs) {
        setAuditLogs(auditRes.value.data.auditLogs);
      }
    } catch (err) {
      console.warn('Error fetching librarian data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [subTab]);

  // Handle Add or Update Book
  const handleSaveBook = async (e) => {
    e.preventDefault();
    if (!bookForm.title || !bookForm.author || !bookForm.category) {
      triggerToast('Title, Author, and Category are required.', 'error');
      return;
    }

    try {
      if (editingBook) {
        const res = await api.put(`/books/${editingBook.id || editingBook._id}`, bookForm);
        triggerToast(res?.message || 'Book updated successfully!');
      } else {
        const res = await api.post('/books', bookForm);
        triggerToast(res?.message || 'New book added to catalog!');
      }
      setShowAddBookModal(false);
      setEditingBook(null);
      resetBookForm();
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Failed to save book.', 'error');
    }
  };

  const resetBookForm = () => {
    setBookForm({
      title: '',
      author: '',
      isbn: '',
      publisher: 'PolyLib Press',
      edition: '1st Edition',
      category: 'Computer Science',
      quantity: 5,
      availableCopies: 5,
      shelfNumber: 'Shelf CS-101',
      description: '',
      coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=80'
    });
  };

  // Handle Delete Book
  const handleDeleteBook = async (book) => {
    if (!window.confirm(`Are you sure you want to delete '${book.title}'?`)) return;

    try {
      const res = await api.delete(`/books/${book.id || book._id}`);
      triggerToast(res?.message || 'Book removed from catalog.');
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Cannot delete book.', 'error');
    }
  };

  // Handle Approve Request
  const handleApproveRequest = async (id) => {
    try {
      const res = await api.post(`/librarian/borrow-requests/${id}/approve`);
      triggerToast(res?.message || 'Borrow request approved!');
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Failed to approve request.', 'error');
    }
  };

  // Handle Reject Request
  const handleRejectRequestSubmit = async (e) => {
    e.preventDefault();
    if (!rejectingRequest) return;

    try {
      const res = await api.post(`/librarian/borrow-requests/${rejectingRequest}/reject`, {
        reason: rejectionReason
      });
      triggerToast(res?.message || 'Borrow request declined.');
      setRejectingRequest(null);
      setRejectionReason('');
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Failed to reject request.', 'error');
    }
  };

  // Handle Direct Issue
  const handleIssueBookSubmit = async (e) => {
    e.preventDefault();
    if (!issueForm.studentEmail || !issueForm.bookId) {
      triggerToast('Please provide both Student Email and Book ID.', 'error');
      return;
    }

    try {
      const res = await api.post('/librarian/issue-book', issueForm);
      triggerToast(res?.message || 'Book issued successfully!');
      setIssueForm({ studentEmail: '', bookId: '', days: 14 });
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Failed to issue book.', 'error');
    }
  };

  // Handle Return Book
  const handleReturnBookSubmit = async (e) => {
    e.preventDefault();
    if (!returnForm.borrowId && !returnForm.receiptId) {
      triggerToast('Please enter either Borrow ID or Receipt ID.', 'error');
      return;
    }

    try {
      const res = await api.post('/librarian/return-book', returnForm);
      triggerToast(res?.message || 'Book return processed successfully!');
      setReturnForm({ borrowId: '', receiptId: '' });
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Failed to process return.', 'error');
    }
  };

  // Handle Waive Fine
  const handleWaiveFine = async (borrowId) => {
    const reason = window.prompt('Enter reason for waiving fine:', 'Academic hardship / Student appeal');
    if (reason === null) return;

    try {
      const res = await api.post('/librarian/waive-fine', { borrowId, reason });
      triggerToast(res?.message || 'Fine waived successfully.');
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Failed to waive fine.', 'error');
    }
  };

  // Handle Add Category / Author
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!categoryForm.name) return;
    try {
      const res = await api.post('/librarian/categories', categoryForm);
      triggerToast(res?.message || 'Category added.');
      setShowCategoryModal(false);
      setCategoryForm({ name: '', description: '' });
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Failed to add category.', 'error');
    }
  };

  const handleSaveAuthor = async (e) => {
    e.preventDefault();
    if (!authorForm.name) return;
    try {
      const res = await api.post('/librarian/authors', authorForm);
      triggerToast(res?.message || 'Author added.');
      setShowAuthorModal(false);
      setAuthorForm({ name: '', bio: '' });
      fetchAllData();
    } catch (err) {
      triggerToast(err.message || 'Failed to add author.', 'error');
    }
  };

  // Handle Barcode Scan lookup
  const handleBarcodeScanSubmit = async (e) => {
    e.preventDefault();
    if (!scannedBarcode) return;
    try {
      const res = await api.post('/librarian/scan-barcode', { barcode: scannedBarcode });
      setScannedResult(res.data);
      triggerToast(res?.message || 'Barcode matched!');
    } catch (err) {
      setScannedResult(null);
      triggerToast(err.message || 'No matching book for this barcode.', 'error');
    }
  };

  // Filter requests
  const filteredRequests = borrowRequests.filter((r) => {
    const matchesFilter = requestFilter === 'all' || r.status === requestFilter;
    const matchesSearch =
      !searchTerm ||
      r.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.bookTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.receiptId?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Navigation Links for Librarian Module
  const navTabs = [
    { id: 'overview', label: 'Dashboard', icon: BarChart3 },
    { id: 'books', label: 'Manage Catalog', icon: BookOpen },
    { id: 'desk', label: 'Issue & Return Desk', icon: RotateCcw },
    { id: 'requests', label: 'Loan Requests', icon: BookmarkCheck, badge: borrowRequests.filter((r) => r.status === 'pending').length },
    { id: 'fines', label: 'Fines & Waivers', icon: Receipt },
    { id: 'students', label: 'Student Directory', icon: Users },
    { id: 'reports', label: 'Reports & Analytics', icon: FileText },
    { id: 'barcode', label: 'Barcode Utility', icon: QrCode },
    { id: 'audit', label: 'Audit Trail', icon: ShieldAlert }
  ];

  return (
    <div className="space-y-6">
      {/* Module Header Bar */}
      <div className="card bg-base-100 border border-base-300 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-secondary/10 text-secondary border border-secondary/20 mb-2">
            <UserCheck className="w-3.5 h-3.5" /> Librarian Desk Active
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Librarian Command Operations
          </h2>
          <p className="text-xs sm:text-sm text-base-content/60">
            Catalog inventory, borrow approvals, issue/return processing, fine calculations, and circulation reporting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" icon={BookPlus} onClick={() => { resetBookForm(); setEditingBook(null); setShowAddBookModal(true); }}>
            Add Book
          </Button>
          <Button size="sm" variant="outline" icon={Tag} onClick={() => setShowCategoryModal(true)}>
            Category
          </Button>
          <Button size="sm" variant="ghost" icon={RefreshCw} onClick={fetchAllData}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Internal Navigation Bar */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-base-300 scrollbar-none">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-secondary text-secondary-content shadow-sm'
                  : 'text-base-content/70 hover:bg-base-200 hover:text-base-content'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {Boolean(tab.badge) && tab.badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-error text-error-content ml-1">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SUB-VIEW 1: DASHBOARD OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Total Books in Inventory"
              value={dashboardData?.stats?.totalBooks || books.length}
              change="+3 this month"
              color="primary"
              icon={BookOpen}
            />
            <StatCard
              title="Active Borrowed Loans"
              value={dashboardData?.stats?.activeLoans || 0}
              change="Currently checked out"
              color="secondary"
              icon={RotateCcw}
            />
            <StatCard
              title="Pending Requests"
              value={dashboardData?.stats?.pendingRequests || borrowRequests.filter((r) => r.status === 'pending').length}
              change="Requires approval"
              color="accent"
              icon={BookmarkCheck}
            />
            <StatCard
              title="Unpaid Overdue Fines"
              value={`$${(dashboardData?.stats?.unpaidFines || 0).toFixed(2)}`}
              change={`${dashboardData?.stats?.overdueCount || 0} overdue loans`}
              color="error"
              icon={DollarSign}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Action Issue / Return Desk Card */}
            <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-secondary" /> Quick Issue / Return Desk
              </h3>
              <p className="text-xs text-base-content/60">Fast processing for counter checkout</p>

              <div className="space-y-3 pt-2">
                <Button variant="primary" className="w-full justify-start text-xs" icon={Send} onClick={() => setSubTab('desk')}>
                  Issue Book to Student
                </Button>
                <Button variant="secondary" className="w-full justify-start text-xs" icon={RotateCcw} onClick={() => setSubTab('desk')}>
                  Receive Returned Book
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs" icon={QrCode} onClick={() => setSubTab('barcode')}>
                  Scan Book Barcode
                </Button>
              </div>
            </div>

            {/* Pending Requests Highlight */}
            <div className="lg:col-span-2 card bg-base-100 border border-base-300 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm">Pending Borrow Approvals</h3>
                  <p className="text-xs text-base-content/60">Student requests awaiting decision</p>
                </div>
                <Button size="xs" variant="ghost" onClick={() => setSubTab('requests')}>View All</Button>
              </div>

              {borrowRequests.filter((r) => r.status === 'pending').length === 0 ? (
                <div className="text-center py-8 text-xs text-base-content/50 italic bg-base-200/40 rounded-xl">
                  No pending borrow requests right now. All caught up!
                </div>
              ) : (
                <div className="space-y-3">
                  {borrowRequests.filter((r) => r.status === 'pending').slice(0, 4).map((req) => (
                    <div key={req.id || req._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-xl bg-base-200/50 border border-base-300 gap-3 text-xs">
                      <div>
                        <div className="font-bold text-sm text-base-content">{req.bookTitle}</div>
                        <div className="text-base-content/60">Student: <span className="font-mono">{req.userEmail}</span></div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="xs" variant="success" icon={Check} onClick={() => handleApproveRequest(req.id || req._id)}>
                          Approve
                        </Button>
                        <Button size="xs" variant="error" icon={X} onClick={() => setRejectingRequest(req.id || req._id)}>
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: MANAGE CATALOG BOOKS */}
      {subTab === 'books' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold">Inventory Book Catalog</h3>
              <p className="text-xs text-base-content/60">Add, edit, or remove books in the PolyLib library collection</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-base-content/40" />
                <input
                  type="text"
                  placeholder="Search catalog..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input input-sm input-bordered pl-9 w-48 sm:w-64 text-xs rounded-xl"
                />
              </div>
              <Button size="sm" variant="primary" icon={Plus} onClick={() => { resetBookForm(); setEditingBook(null); setShowAddBookModal(true); }}>
                Add New Book
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm w-full">
              <thead>
                <tr className="border-b border-base-200 text-xs font-mono uppercase text-base-content/50">
                  <th>Cover</th>
                  <th>Title & Author</th>
                  <th>ISBN</th>
                  <th>Category</th>
                  <th>Copies (Avail/Total)</th>
                  <th>Location</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs font-medium">
                {books.filter((b) => !searchTerm || b.title.toLowerCase().includes(searchTerm.toLowerCase()) || b.author.toLowerCase().includes(searchTerm.toLowerCase()) || b.isbn.includes(searchTerm)).map((book) => (
                  <tr key={book.id || book._id} className="hover:bg-base-200/50 border-b border-base-200">
                    <td>
                      <img src={book.coverImage} alt={book.title} className="w-10 h-14 object-cover rounded shadow-sm" />
                    </td>
                    <td>
                      <div className="font-bold text-sm text-base-content">{book.title}</div>
                      <div className="text-base-content/60 text-xs">{book.author}</div>
                    </td>
                    <td className="font-mono text-base-content/70">{book.isbn || 'N/A'}</td>
                    <td>
                      <Badge variant="ghost" size="xs">{book.category}</Badge>
                    </td>
                    <td>
                      <span className={`font-bold ${book.availableCopies > 0 ? 'text-success' : 'text-error'}`}>
                        {book.availableCopies}
                      </span> / {book.quantity || 1}
                    </td>
                    <td className="font-mono text-xs text-base-content/60">{book.shelfNumber || 'Shelf CS-101'}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Button
                          size="xs"
                          variant="ghost"
                          icon={Edit2}
                          onClick={() => {
                            setEditingBook(book);
                            setBookForm({
                              title: book.title || '',
                              author: book.author || '',
                              isbn: book.isbn || '',
                              publisher: book.publisher || 'PolyLib Press',
                              edition: book.edition || '1st Edition',
                              category: book.category || 'Computer Science',
                              quantity: book.quantity || 1,
                              availableCopies: book.availableCopies !== undefined ? book.availableCopies : 1,
                              shelfNumber: book.shelfNumber || 'Shelf CS-101',
                              description: book.description || '',
                              coverImage: book.coverImage || ''
                            });
                            setShowAddBookModal(true);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          className="text-error"
                          icon={Trash2}
                          onClick={() => handleDeleteBook(book)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: ISSUE & RETURN DESK */}
      {subTab === 'desk' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Issue Book Form */}
          <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-base-200 pb-3">
              <Send className="w-5 h-5 text-primary" />
              <div>
                <h3 className="font-extrabold text-base">Issue Book to Student</h3>
                <p className="text-xs text-base-content/60">Direct physical checkout at counter</p>
              </div>
            </div>

            <form onSubmit={handleIssueBookSubmit} className="space-y-4 text-xs">
              <div>
                <label className="label font-bold text-base-content/70">Student Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="student@polylib.edu"
                  value={issueForm.studentEmail}
                  onChange={(e) => setIssueForm({ ...issueForm, studentEmail: e.target.value })}
                  className="input input-sm input-bordered w-full rounded-xl"
                />
              </div>

              <div>
                <label className="label font-bold text-base-content/70">Select Book to Issue *</label>
                <select
                  required
                  value={issueForm.bookId}
                  onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
                  className="select select-sm select-bordered w-full rounded-xl text-xs"
                >
                  <option value="">-- Choose Book from Inventory --</option>
                  {books.map((b) => (
                    <option key={b.id || b._id} value={b.id || b._id} disabled={b.availableCopies <= 0}>
                      {b.title} by {b.author} ({b.availableCopies} available)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label font-bold text-base-content/70">Loan Duration (Days)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={issueForm.days}
                  onChange={(e) => setIssueForm({ ...issueForm, days: parseInt(e.target.value, 10) || 14 })}
                  className="input input-sm input-bordered w-full rounded-xl"
                />
              </div>

              <Button type="submit" variant="primary" className="w-full" icon={Send}>
                Confirm Issue & Generate Receipt
              </Button>
            </form>
          </div>

          {/* Return Book Form */}
          <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-base-200 pb-3">
              <RotateCcw className="w-5 h-5 text-secondary" />
              <div>
                <h3 className="font-extrabold text-base">Receive Returned Book</h3>
                <p className="text-xs text-base-content/60">Process return and auto-calculate fines</p>
              </div>
            </div>

            <form onSubmit={handleReturnBookSubmit} className="space-y-4 text-xs">
              <div>
                <label className="label font-bold text-base-content/70">Borrow Loan ID or Receipt ID *</label>
                <input
                  type="text"
                  placeholder="e.g. RCPT-123456 or loan ID"
                  value={returnForm.borrowId || returnForm.receiptId}
                  onChange={(e) => setReturnForm({ borrowId: e.target.value, receiptId: e.target.value })}
                  className="input input-sm input-bordered w-full rounded-xl font-mono"
                />
              </div>

              <div className="bg-base-200/50 p-4 rounded-xl border border-base-300 space-y-2">
                <div className="font-bold text-xs text-base-content/70">Late Fee Policy Notice</div>
                <p className="text-[11px] text-base-content/60 leading-relaxed">
                  Overdue loans are automatically assessed at <span className="font-bold text-error">$0.50 per overdue day</span>. Available inventory count increments upon return.
                </p>
              </div>

              <Button type="submit" variant="secondary" className="w-full" icon={RotateCcw}>
                Receive Return & Clear Loan
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* SUB-VIEW 4: LOAN REQUESTS APPROVAL / REJECTION */}
      {subTab === 'requests' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold">Student Borrow Requests</h3>
              <p className="text-xs text-base-content/60">Review, approve, or decline student checkout requests</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="join border border-base-300 rounded-xl overflow-hidden text-xs">
                {['pending', 'borrowed', 'returned', 'rejected', 'all'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setRequestFilter(st)}
                    className={`join-item px-3 py-1.5 font-bold capitalize transition-colors ${requestFilter === st ? 'bg-secondary text-secondary-content' : 'hover:bg-base-200'}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm w-full">
              <thead>
                <tr className="border-b border-base-200 text-xs font-mono uppercase text-base-content/50">
                  <th>Receipt / ID</th>
                  <th>Student Email</th>
                  <th>Book Requested</th>
                  <th>Dates (Borrow/Due)</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs font-medium">
                {filteredRequests.map((req) => (
                  <tr key={req.id || req._id} className="hover:bg-base-200/50 border-b border-base-200">
                    <td className="font-mono text-base-content/60">{req.receiptId || req.id || req._id}</td>
                    <td className="font-bold text-base-content">{req.userEmail}</td>
                    <td className="max-w-xs truncate font-medium">{req.bookTitle}</td>
                    <td>
                      <div>Borrow: {req.borrowDate ? new Date(req.borrowDate).toLocaleDateString() : 'Pending'}</div>
                      <div className="text-base-content/60">Due: {req.dueDate ? new Date(req.dueDate).toLocaleDateString() : 'N/A'}</div>
                    </td>
                    <td>
                      <Badge
                        variant={req.status === 'borrowed' ? 'info' : req.status === 'pending' ? 'warning' : req.status === 'returned' ? 'success' : 'error'}
                        size="xs"
                      >
                        {req.status}
                      </Badge>
                    </td>
                    <td>
                      {req.status === 'pending' ? (
                        <div className="flex items-center gap-1">
                          <Button size="xs" variant="success" icon={Check} onClick={() => handleApproveRequest(req.id || req._id)}>
                            Approve
                          </Button>
                          <Button size="xs" variant="error" icon={X} onClick={() => setRejectingRequest(req.id || req._id)}>
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-base-content/40 text-[11px] font-mono">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-VIEW 5: FINES & WAIVERS */}
      {subTab === 'fines' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6">
          <div>
            <h3 className="text-lg font-extrabold">Fines & Fee Waiver Desk</h3>
            <p className="text-xs text-base-content/60">Manage student overdue fines, assess fees, or grant waivers</p>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm w-full">
              <thead>
                <tr className="border-b border-base-200 text-xs font-mono uppercase text-base-content/50">
                  <th>Student Email</th>
                  <th>Book Title</th>
                  <th>Due Date</th>
                  <th>Calculated Fine</th>
                  <th>Payment Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs font-medium">
                {borrowRequests.filter((r) => r.fineAmount > 0 || (r.status === 'borrowed' && r.isOverdue)).map((r) => (
                  <tr key={r.id || r._id} className="hover:bg-base-200/50 border-b border-base-200">
                    <td className="font-bold">{r.userEmail}</td>
                    <td>{r.bookTitle}</td>
                    <td>{new Date(r.dueDate).toLocaleDateString()}</td>
                    <td className="font-mono font-bold text-error">${(r.fineAmount || 0).toFixed(2)}</td>
                    <td>
                      <Badge variant={r.finePaid ? 'success' : 'error'} size="xs">
                        {r.finePaid ? 'Paid / Cleared' : 'Unpaid Fine'}
                      </Badge>
                    </td>
                    <td>
                      {!r.finePaid && (
                        <Button size="xs" variant="warning" icon={DollarSign} onClick={() => handleWaiveFine(r.id || r._id)}>
                          Waive Fine
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-VIEW 6: STUDENT DIRECTORY */}
      {subTab === 'students' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold">Student Member Directory</h3>
              <p className="text-xs text-base-content/60">Registered library patrons, loan counts, and fine status</p>
            </div>
            <input
              type="text"
              placeholder="Search student email..."
              className="input input-sm input-bordered w-full sm:w-64 rounded-xl text-xs"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.filter((s) => !searchTerm || s.email.toLowerCase().includes(searchTerm.toLowerCase())).map((stud) => (
              <div key={stud.id || stud.email} className="card bg-base-200/40 border border-base-300 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm truncate">{stud.displayName || stud.email}</div>
                  <Badge variant={stud.totalFines > 0 ? 'error' : 'success'} size="xs">
                    {stud.totalFines > 0 ? `$${stud.totalFines} Due` : 'Clear'}
                  </Badge>
                </div>

                <div className="text-xs text-base-content/70 font-mono">{stud.email}</div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-base-300">
                  <span>Active Loans: <span className="font-bold">{stud.activeLoansCount || 0}</span></span>
                  <Button size="xs" variant="ghost" onClick={() => setViewingStudent(stud)}>Details</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-VIEW 7: REPORTS & ANALYTICS */}
      {subTab === 'reports' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6">
          <div>
            <h3 className="text-lg font-extrabold">Circulation & Revenue Reports</h3>
            <p className="text-xs text-base-content/60">Analytical insight into library operations</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-base-200/50 border border-base-300 space-y-1">
              <div className="text-xs font-bold text-base-content/60 uppercase">Total Lifetime Circulation</div>
              <div className="text-2xl font-black text-primary">{reportsData?.circulation?.totalBorrows || 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-base-200/50 border border-base-300 space-y-1">
              <div className="text-xs font-bold text-base-content/60 uppercase">Fines Collected</div>
              <div className="text-2xl font-black text-success">${(reportsData?.revenue?.collectedFines || 0).toFixed(2)}</div>
            </div>
            <div className="p-4 rounded-xl bg-base-200/50 border border-base-300 space-y-1">
              <div className="text-xs font-bold text-base-content/60 uppercase">Outstanding Fines</div>
              <div className="text-2xl font-black text-error">${(reportsData?.revenue?.pendingFines || 0).toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 8: BARCODE SCANNER */}
      {subTab === 'barcode' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6 max-w-xl mx-auto">
          <div className="text-center space-y-2">
            <QrCode className="w-10 h-10 text-secondary mx-auto" />
            <h3 className="text-lg font-extrabold">Barcode & ISBN Scanner</h3>
            <p className="text-xs text-base-content/60">Enter or scan book barcode/ISBN for instant lookup</p>
          </div>

          <form onSubmit={handleBarcodeScanSubmit} className="space-y-4 text-xs">
            <div>
              <input
                type="text"
                placeholder="Scan or enter ISBN/Barcode (e.g. 978-0132350884)"
                value={scannedBarcode}
                onChange={(e) => setScannedBarcode(e.target.value)}
                className="input input-bordered w-full rounded-xl text-sm font-mono text-center"
              />
            </div>
            <Button type="submit" variant="secondary" className="w-full" icon={Search}>
              Search Barcode
            </Button>
          </form>

          {scannedResult && (
            <div className="p-4 rounded-xl bg-base-200/60 border border-base-300 space-y-3 text-xs">
              <div className="font-bold text-sm">{scannedResult.book?.title}</div>
              <div className="text-base-content/70">Author: {scannedResult.book?.author}</div>
              <div className="text-base-content/70">ISBN: <span className="font-mono">{scannedResult.book?.isbn}</span></div>
              <div className="text-base-content/70">Available Copies: <span className="font-bold">{scannedResult.book?.availableCopies}</span></div>
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 9: AUDIT TRAIL */}
      {subTab === 'audit' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6">
          <div>
            <h3 className="text-lg font-extrabold">Librarian Activity Audit Logs</h3>
            <p className="text-xs text-base-content/60">Security and action history recorded in real-time</p>
          </div>

          <div className="space-y-2">
            {auditLogs.map((log) => (
              <div key={log.id || log._id} className="p-3 rounded-xl bg-base-200/40 border border-base-300 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold font-mono px-2 py-0.5 rounded bg-primary/10 text-primary mr-2">{log.action}</span>
                  <span className="text-base-content/80">{log.details}</span>
                </div>
                <div className="text-[11px] text-base-content/50 font-mono">
                  {new Date(log.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT BOOK */}
      <Modal
        isOpen={showAddBookModal}
        onClose={() => setShowAddBookModal(false)}
        title={editingBook ? 'Edit Book Record' : 'Add New Book to Inventory'}
        subtitle="Maintain catalog consistency and stock quantities"
      >
        <form onSubmit={handleSaveBook} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label font-bold">Book Title *</label>
              <input
                type="text"
                required
                value={bookForm.title}
                onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                className="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
            <div>
              <label className="label font-bold">Author Name *</label>
              <input
                type="text"
                required
                value={bookForm.author}
                onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                className="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label font-bold">ISBN Number</label>
              <input
                type="text"
                value={bookForm.isbn}
                onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                className="input input-sm input-bordered w-full rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="label font-bold">Category *</label>
              <input
                type="text"
                required
                value={bookForm.category}
                onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                className="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label font-bold">Total Copies</label>
              <input
                type="number"
                min="1"
                value={bookForm.quantity}
                onChange={(e) => setBookForm({ ...bookForm, quantity: parseInt(e.target.value, 10) || 1 })}
                className="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
            <div>
              <label className="label font-bold">Available Copies</label>
              <input
                type="number"
                min="0"
                value={bookForm.availableCopies}
                onChange={(e) => setBookForm({ ...bookForm, availableCopies: parseInt(e.target.value, 10) || 0 })}
                className="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
            <div>
              <label className="label font-bold">Shelf Location</label>
              <input
                type="text"
                value={bookForm.shelfNumber}
                onChange={(e) => setBookForm({ ...bookForm, shelfNumber: e.target.value })}
                className="input input-sm input-bordered w-full rounded-xl font-mono"
              />
            </div>
          </div>

          <div>
            <label className="label font-bold">Cover Image URL</label>
            <input
              type="url"
              value={bookForm.coverImage}
              onChange={(e) => setBookForm({ ...bookForm, coverImage: e.target.value })}
              className="input input-sm input-bordered w-full rounded-xl"
            />
          </div>

          <div>
            <label className="label font-bold">Book Description</label>
            <textarea
              rows={3}
              value={bookForm.description}
              onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
              className="textarea textarea-sm textarea-bordered w-full rounded-xl"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowAddBookModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save Book Record
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: REJECT REQUEST */}
      <Modal
        isOpen={Boolean(rejectingRequest)}
        onClose={() => setRejectingRequest(null)}
        title="Decline Student Borrow Request"
        subtitle="Provide reason for rejecting request"
      >
        <form onSubmit={handleRejectRequestSubmit} className="space-y-4 text-xs">
          <div>
            <label className="label font-bold">Rejection Reason</label>
            <textarea
              rows={3}
              required
              placeholder="e.g. High overdue fine balance or book reserved for class reference"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="textarea textarea-sm textarea-bordered w-full rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setRejectingRequest(null)}>Cancel</Button>
            <Button type="submit" variant="error">Decline Request</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: CREATE CATEGORY */}
      <Modal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        title="Add New Book Category"
      >
        <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
          <div>
            <label className="label font-bold">Category Name *</label>
            <input
              type="text"
              required
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
              className="input input-sm input-bordered w-full rounded-xl"
            />
          </div>
          <div>
            <label className="label font-bold">Description</label>

            <textarea
              rows={2}
              value={categoryForm.description}
              onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
              className="textarea textarea-sm textarea-bordered w-full rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setShowCategoryModal(false)}>Cancel</Button>
            <Button type="submit" variant="secondary">Save Category</Button>
          </div>
        </form>
      </Modal>

      {/* TOAST FEEDBACK */}
      <ToastNotification
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast((prev) => ({ ...prev, isVisible: false }))}
      />
    </div>
  );
}
