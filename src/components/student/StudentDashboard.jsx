/**
 * PolyLib - Complete Student Control Center & Dashboard Component
 * Integrates real backend APIs for active borrowing, renewals, returns,
 * PDF receipt generation, fine payments, book reviews, reading progress, wishlist, and notifications.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  FileText,
  DollarSign,
  Heart,
  Bookmark,
  Bell,
  User,
  Star,
  RefreshCw,
  XCircle,
  BarChart2,
  ShieldCheck,
  Printer,
  ChevronRight,
  Sparkles,
  BookMarked
} from 'lucide-react';
import { studentService } from '../../services/studentService';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import BorrowReceiptModal from './BorrowReceiptModal';
import FinePaymentModal from './FinePaymentModal';
import BookReviewModal from './BookReviewModal';

export default function StudentDashboard({ onNavigateToCatalog }) {
  const { user } = useAuth();

  // State
  const [activeTab, setActiveTab] = useState('current'); // 'current', 'history', 'reservations', 'wishlist', 'fines', 'notifications', 'profile'
  const [stats, setStats] = useState({
    activeBorrowsCount: 0,
    totalHistoryCount: 0,
    activeReservationsCount: 0,
    wishlistCount: 0,
    totalUnpaidFines: 0
  });

  const [activeBorrows, setActiveBorrows] = useState([]);
  const [historyBorrows, setHistoryBorrows] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [fines, setFines] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [readingProgress, setReadingProgress] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Modals state
  const [selectedReceiptBorrow, setSelectedReceiptBorrow] = useState(null);
  const [selectedFine, setSelectedFine] = useState(null);
  const [selectedReviewBook, setSelectedReviewBook] = useState(null);

  // Load student dashboard data
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Summary
      const summaryRes = await studentService.getDashboardSummary();
      if (summaryRes?.data) {
        setStats(summaryRes.data.stats || {});
        setActiveBorrows(summaryRes.data.activeBorrows || []);
        if (summaryRes.data.recentNotifications) {
          setNotifications(summaryRes.data.recentNotifications);
        }
      }

      // History
      const historyRes = await studentService.getBorrows({ status: 'all' });
      if (historyRes?.data?.borrows) {
        setHistoryBorrows(historyRes.data.borrows);
      }

      // Reservations
      const resRes = await studentService.getReservations();
      if (resRes?.data?.reservations) {
        setReservations(resRes.data.reservations);
      }

      // Wishlist
      const wishRes = await studentService.getWishlist();
      if (wishRes?.data?.wishlist) {
        setWishlist(wishRes.data.wishlist);
      }

      // Fines
      const fineRes = await studentService.getFines();
      if (fineRes?.data) {
        setFines(fineRes.data.fines || []);
      }

      // Notifications
      const notifRes = await studentService.getNotifications();
      if (notifRes?.data?.notifications) {
        setNotifications(notifRes.data.notifications);
      }
    } catch (err) {
      setError(err.message || 'Failed to sync student account records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Handler: Renew Borrow
  const handleRenew = async (borrowId) => {
    try {
      const res = await studentService.renewBorrow(borrowId);
      setActionSuccess(res?.message || 'Loan renewed for 7 additional days.');
      loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to renew borrow.');
    }
  };

  // Handler: Return Book
  const handleReturn = async (borrowId) => {
    try {
      const res = await studentService.returnBook(borrowId);
      setActionSuccess(res?.message || 'Book returned successfully!');
      loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to return book.');
    }
  };

  // Handler: Cancel Reservation
  const handleCancelReservation = async (id) => {
    try {
      await studentService.cancelReservation(id);
      setActionSuccess('Reservation cancelled.');
      loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to cancel reservation.');
    }
  };

  // Handler: Remove from Wishlist
  const handleRemoveWishlist = async (id) => {
    try {
      await studentService.removeFromWishlist(id);
      setActionSuccess('Removed from wishlist.');
      loadDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to remove from wishlist.');
    }
  };

  // Handler: Pay Fine
  const handlePayFineSubmit = async (borrowId, paymentMethod) => {
    const res = await studentService.payFine(borrowId, paymentMethod);
    setActionSuccess(res?.message || 'Fine payment processed successfully!');
    loadDashboardData();
  };

  // Handler: Review Book
  const handleSubmitReview = async (bookId, rating, comment) => {
    const res = await studentService.addBookReview(bookId, rating, comment);
    setActionSuccess(res?.message || 'Review submitted successfully!');
  };

  // Handler: Mark Notification Read
  const handleMarkNotifRead = async (id) => {
    try {
      await studentService.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (e) {
      console.warn('Failed to mark notification read:', e);
    }
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Student Banner Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-base-200 to-base-100 border border-base-300 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
            <Sparkles className="w-3.5 h-3.5" /> PolyLib Student Portal
          </div>
          <h1 className="text-2xl font-black tracking-tight">Welcome back, {user?.displayName || 'Student'}</h1>
          <p className="text-xs text-base-content/70">
            Manage your active book loans, track due dates, handle fine payments, and view your reading progress.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onNavigateToCatalog && (
            <Button size="sm" variant="primary" icon={BookOpen} onClick={onNavigateToCatalog}>
              Browse Library Catalog
            </Button>
          )}
          <button
            onClick={loadDashboardData}
            className="btn btn-sm btn-outline btn-square rounded-xl"
            title="Refresh Account Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Action Notification Alert */}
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

      {error && (
        <div className="p-4 bg-error/10 border border-error/30 text-error rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="btn btn-ghost btn-xs btn-circle">
            ✕
          </button>
        </div>
      )}

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div
          onClick={() => setActiveTab('current')}
          className={`card p-4 border rounded-2xl cursor-pointer transition-all ${
            activeTab === 'current'
              ? 'bg-primary/10 border-primary shadow-md'
              : 'bg-base-100 border-base-200 hover:border-base-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-base-content/60 font-semibold">
            <span>Active Loans</span>
            <BookOpen className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl font-black mt-2">{stats.activeBorrowsCount || 0}</div>
          <p className="text-[10px] text-base-content/50 mt-1">Current borrowed books</p>
        </div>

        <div
          onClick={() => setActiveTab('history')}
          className={`card p-4 border rounded-2xl cursor-pointer transition-all ${
            activeTab === 'history'
              ? 'bg-info/10 border-info shadow-md'
              : 'bg-base-100 border-base-200 hover:border-base-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-base-content/60 font-semibold">
            <span>Borrow History</span>
            <RotateCcw className="w-4 h-4 text-info" />
          </div>
          <div className="text-2xl font-black mt-2">{stats.totalHistoryCount || 0}</div>
          <p className="text-[10px] text-base-content/50 mt-1">Total books checked out</p>
        </div>

        <div
          onClick={() => setActiveTab('reservations')}
          className={`card p-4 border rounded-2xl cursor-pointer transition-all ${
            activeTab === 'reservations'
              ? 'bg-warning/10 border-warning shadow-md'
              : 'bg-base-100 border-base-200 hover:border-base-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-base-content/60 font-semibold">
            <span>Reservations</span>
            <Bookmark className="w-4 h-4 text-warning" />
          </div>
          <div className="text-2xl font-black mt-2">{stats.activeReservationsCount || 0}</div>
          <p className="text-[10px] text-base-content/50 mt-1">Books on hold</p>
        </div>

        <div
          onClick={() => setActiveTab('wishlist')}
          className={`card p-4 border rounded-2xl cursor-pointer transition-all ${
            activeTab === 'wishlist'
              ? 'bg-secondary/10 border-secondary shadow-md'
              : 'bg-base-100 border-base-200 hover:border-base-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-base-content/60 font-semibold">
            <span>Wishlist</span>
            <Heart className="w-4 h-4 text-secondary" />
          </div>
          <div className="text-2xl font-black mt-2">{stats.wishlistCount || 0}</div>
          <p className="text-[10px] text-base-content/50 mt-1">Saved titles</p>
        </div>

        <div
          onClick={() => setActiveTab('fines')}
          className={`card p-4 border rounded-2xl cursor-pointer transition-all ${
            activeTab === 'fines'
              ? 'bg-error/10 border-error shadow-md'
              : 'bg-base-100 border-base-200 hover:border-base-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-base-content/60 font-semibold">
            <span>Unpaid Fines</span>
            <DollarSign className="w-4 h-4 text-error" />
          </div>
          <div className="text-2xl font-black text-error mt-2">
            ${Number(stats.totalUnpaidFines || 0).toFixed(2)}
          </div>
          <p className="text-[10px] text-base-content/50 mt-1">Click to pay now</p>
        </div>
      </div>

      {/* Tabs Control Navigation */}
      <div className="flex items-center gap-2 border-b border-base-200 pb-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'current', label: 'Currently Borrowed', icon: BookOpen, count: stats.activeBorrowsCount },
          { id: 'history', label: 'Borrow History', icon: Clock, count: stats.totalHistoryCount },
          { id: 'reservations', label: 'Reservations', icon: Bookmark, count: stats.activeReservationsCount },
          { id: 'wishlist', label: 'Wishlist & Saved', icon: Heart, count: stats.wishlistCount },
          { id: 'fines', label: 'Fines & Payments', icon: DollarSign, count: fines.length },
          { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadNotifCount },
          { id: 'profile', label: 'Student Profile', icon: User }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all shrink-0 ${
                isActive
                  ? 'bg-primary text-primary-content shadow-sm'
                  : 'bg-base-100 hover:bg-base-200 text-base-content/70 border border-base-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  isActive ? 'bg-primary-content/20 text-primary-content' : 'bg-base-200 text-base-content/80'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Currently Borrowed Books */}
      {activeTab === 'current' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" /> Active Library Loans
            </h3>
            <span className="text-xs text-base-content/60">Standard loan limit: 3 books</span>
          </div>

          {activeBorrows.length === 0 ? (
            <div className="card bg-base-100 border border-base-200 p-12 text-center space-y-3">
              <BookMarked className="w-10 h-10 text-base-content/30 mx-auto" />
              <h4 className="font-bold text-base">No active borrowed books</h4>
              <p className="text-xs text-base-content/60 max-w-sm mx-auto">
                You do not have any borrowed books. Visit the catalog to find textbooks and issue a new loan.
              </p>
              {onNavigateToCatalog && (
                <Button size="sm" variant="primary" icon={BookOpen} onClick={onNavigateToCatalog}>
                  Explore Book Catalog
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeBorrows.map((borrow) => {
                const dueDate = new Date(borrow.dueDate);
                const isOverdue = borrow.isOverdue;
                const pageVal = readingProgress[borrow.id] || 120;

                return (
                  <div
                    key={borrow.id}
                    className={`card bg-base-100 border p-5 rounded-2xl space-y-4 shadow-sm transition-all ${
                      isOverdue ? 'border-error/50 bg-error/5' : 'border-base-200 hover:border-base-300'
                    }`}
                  >
                    <div className="flex gap-4">
                      {borrow.bookCoverImage && (
                        <img
                          src={borrow.bookCoverImage}
                          alt={borrow.bookTitle}
                          className="w-20 h-28 object-cover rounded-xl shadow border border-base-300 shrink-0"
                        />
                      )}
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant={isOverdue ? 'error' : 'success'} size="xs">
                            {isOverdue ? 'OVERDUE' : 'ACTIVE LOAN'}
                          </Badge>
                          <span className="text-[10px] font-mono text-base-content/50">Receipt: {borrow.receiptId}</span>
                        </div>
                        <h4 className="font-bold text-sm truncate">{borrow.bookTitle}</h4>
                        <p className="text-xs text-base-content/70">Author: {borrow.bookAuthor || 'Academic Author'}</p>
                        
                        <div className="pt-2 text-xs space-y-1">
                          <div className="flex items-center gap-1.5 text-base-content/70">
                            <Calendar className="w-3.5 h-3.5 text-primary" />
                            <span>Due Date: <strong>{dueDate.toLocaleDateString()}</strong></span>
                          </div>
                          {borrow.renewalCount > 0 && (
                            <p className="text-[10px] text-info font-medium">
                              Renewed {borrow.renewalCount}/{borrow.maxRenewals || 2} times
                            </p>
                          )}
                          {isOverdue && borrow.currentFine > 0 && (
                            <p className="text-xs font-bold text-error">
                              Overdue Fine Accrued: ${borrow.currentFine.toFixed(2)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Reading Progress Tracker Bar */}
                    <div className="p-3 bg-base-200/50 rounded-xl space-y-1 border border-base-200 text-xs">
                      <div className="flex justify-between font-medium text-[11px]">
                        <span>Reading Progress Tracker</span>
                        <span className="font-mono text-primary font-bold">{pageVal} / {borrow.totalPages || 350} pages ({Math.round((pageVal / (borrow.totalPages || 350)) * 100)}%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0"
                          max={borrow.totalPages || 350}
                          value={pageVal}
                          onChange={(e) =>
                            setReadingProgress((prev) => ({ ...prev, [borrow.id]: Number(e.target.value) }))
                          }
                          className="range range-xs range-primary flex-1"
                        />
                        <button
                          onClick={async () => {
                            try {
                              await studentService.updateReadingProgress(borrow.id, pageVal, borrow.totalPages || 350);
                              setActionSuccess(`Reading progress updated (${pageVal}/${borrow.totalPages || 350} pages).`);
                            } catch (e) {
                              setError(e.message || 'Failed to update reading progress.');
                            }
                          }}
                          className="btn btn-xs btn-outline btn-primary rounded-lg text-[10px]"
                        >
                          Save
                        </button>
                      </div>
                    </div>

                    {/* Actions Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-base-200">
                      <Button
                        size="xs"
                        variant="outline"
                        icon={FileText}
                        onClick={() => setSelectedReceiptBorrow(borrow)}
                      >
                        PDF Receipt
                      </Button>

                      <div className="flex items-center gap-2">
                        <Button
                          size="xs"
                          variant="ghost"
                          icon={Star}
                          onClick={() => setSelectedReviewBook({ id: borrow.bookId, title: borrow.bookTitle })}
                        >
                          Review
                        </Button>

                        <Button
                          size="xs"
                          variant="secondary"
                          icon={RotateCcw}
                          disabled={borrow.renewalCount >= (borrow.maxRenewals || 2)}
                          onClick={() => handleRenew(borrow.id)}
                        >
                          Renew
                        </Button>

                        <Button
                          size="xs"
                          variant="primary"
                          icon={CheckCircle2}
                          onClick={() => handleReturn(borrow.id)}
                        >
                          Return Book
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Borrow & Return History */}
      {activeTab === 'history' && (
        <div className="card bg-base-100 border border-base-300 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-base-200 font-bold text-sm flex justify-between items-center">
            <span>Complete Book Circulation Log</span>
            <span className="text-xs text-base-content/60">{historyBorrows.length} total records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm text-xs">
              <thead>
                <tr className="bg-base-200/50 text-base-content/70">
                  <th>Receipt #</th>
                  <th>Book Title</th>
                  <th>Borrow Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th>Fine</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {historyBorrows.map((b) => (
                  <tr key={b.id} className="hover:bg-base-200/30">
                    <td className="font-mono font-bold text-primary">{b.receiptId || b.id.slice(-6)}</td>
                    <td className="font-semibold">{b.bookTitle}</td>
                    <td>{new Date(b.borrowDate).toLocaleDateString()}</td>
                    <td>{new Date(b.dueDate).toLocaleDateString()}</td>
                    <td>{b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '—'}</td>
                    <td>
                      <Badge variant={b.status === 'borrowed' ? 'primary' : 'success'} size="xs">
                        {b.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className={b.pendingFine > 0 ? 'text-error font-bold' : 'text-base-content/60'}>
                      ${b.pendingFine > 0 ? b.pendingFine.toFixed(2) : '0.00'}
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedReceiptBorrow(b)}
                        className="btn btn-xs btn-ghost gap-1"
                      >
                        <FileText className="w-3 h-3" /> View Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Reservations */}
      {activeTab === 'reservations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">Active Book Reservations</h3>
            <span className="text-xs text-base-content/60">{reservations.length} pending holds</span>
          </div>

          {reservations.length === 0 ? (
            <div className="card bg-base-100 border border-base-200 p-8 text-center space-y-2">
              <Bookmark className="w-8 h-8 text-base-content/30 mx-auto" />
              <p className="text-xs text-base-content/60">No pending reservations found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {reservations.map((r) => (
                <div key={r.id} className="card bg-base-100 border border-base-200 p-4 rounded-2xl flex flex-row items-center justify-between gap-3 shadow-sm">
                  <div className="space-y-1 min-w-0">
                    <Badge variant="warning" size="xs">{r.status.toUpperCase()}</Badge>
                    <h4 className="font-bold text-xs truncate">{r.bookTitle}</h4>
                    <p className="text-[10px] text-base-content/60">Reserved on {new Date(r.reservedAt).toLocaleDateString()}</p>
                  </div>
                  {r.status === 'pending' && (
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => handleCancelReservation(r.id)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Wishlist */}
      {activeTab === 'wishlist' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">Saved Wishlist & Favorite Books</h3>
            <span className="text-xs text-base-content/60">{wishlist.length} saved titles</span>
          </div>

          {wishlist.length === 0 ? (
            <div className="card bg-base-100 border border-base-200 p-8 text-center space-y-2">
              <Heart className="w-8 h-8 text-base-content/30 mx-auto" />
              <p className="text-xs text-base-content/60">Your wishlist is empty. Explore the catalog to save favorite titles.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlist.map((item) => (
                <div key={item.id} className="card bg-base-100 border border-base-200 p-4 rounded-2xl flex items-center gap-3 shadow-sm">
                  {item.coverImage && (
                    <img src={item.coverImage} alt={item.title} className="w-12 h-16 object-cover rounded shadow" />
                  )}
                  <div className="space-y-1 flex-1 min-w-0">
                    <Badge variant="outline" size="xs">{item.category}</Badge>
                    <h4 className="font-bold text-xs truncate">{item.title}</h4>
                    <p className="text-[10px] text-base-content/60">{item.author}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveWishlist(item.id)}
                    className="btn btn-xs btn-circle btn-ghost text-error"
                    title="Remove from wishlist"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Fines & Payments */}
      {activeTab === 'fines' && (
        <div className="space-y-4">
          <div className="p-4 bg-error/10 border border-error/20 rounded-2xl flex items-center justify-between">
            <div>
              <h3 className="font-bold text-error text-sm">Overdue Fine Account Summary</h3>
              <p className="text-xs text-base-content/70">Calculated for late book returns ($0.50 per overdue day).</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-error">${Number(stats.totalUnpaidFines || 0).toFixed(2)}</span>
              {stats.totalUnpaidFines > 0 && (
                <Button
                  size="xs"
                  variant="error"
                  className="mt-1 block"
                  onClick={() => setSelectedFine({ amount: stats.totalUnpaidFines })}
                >
                  Pay All Fines
                </Button>
              )}
            </div>
          </div>

          <div className="card bg-base-100 border border-base-300 rounded-2xl overflow-hidden">
            <table className="table table-sm text-xs">
              <thead>
                <tr className="bg-base-200/50">
                  <th>Book Title</th>
                  <th>Reason</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {fines.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-base-content/50">
                      No library fines on record. You are in good standing!
                    </td>
                  </tr>
                ) : (
                  fines.map((f) => (
                    <tr key={f.id}>
                      <td className="font-bold">{f.bookTitle}</td>
                      <td>{f.reason}</td>
                      <td>{new Date(f.dueDate).toLocaleDateString()}</td>
                      <td className="font-bold text-error">${Number(f.amount).toFixed(2)}</td>
                      <td>
                        <Badge variant={f.paid ? 'success' : 'error'} size="xs">
                          {f.paid ? 'PAID' : 'UNPAID'}
                        </Badge>
                      </td>
                      <td>
                        {!f.paid && (
                          <Button
                            size="xs"
                            variant="error"
                            onClick={() => setSelectedFine({ id: f.borrowId, amount: f.amount })}
                          >
                            Pay Fine
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 6: Notifications Center */}
      {activeTab === 'notifications' && (
        <div className="card bg-base-100 border border-base-300 rounded-2xl p-4 space-y-3">
          <div className="flex justify-between items-center border-b border-base-200 pb-2">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" /> Library Alerts & Notifications
            </h3>
            <span className="text-xs text-base-content/60">{unreadNotifCount} unread</span>
          </div>

          <div className="space-y-2">
            {notifications.length === 0 ? (
              <p className="text-xs text-base-content/50 py-4 text-center">No notifications available.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleMarkNotifRead(n.id)}
                  className={`p-3 rounded-xl border text-xs flex justify-between items-start gap-3 transition-all cursor-pointer ${
                    n.read ? 'bg-base-100 border-base-200 opacity-70' : 'bg-primary/5 border-primary/20 font-semibold'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="font-bold text-base-content block">{n.title}</span>
                    <p className="text-base-content/80">{n.message}</p>
                    <span className="text-[10px] text-base-content/50 block pt-1">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {!n.read && <span className="w-2 h-2 bg-primary rounded-full shrink-0"></span>}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 7: Student Profile */}
      {activeTab === 'profile' && (
        <div className="card bg-base-100 border border-base-300 p-6 rounded-2xl space-y-6 max-w-xl mx-auto shadow-sm">
          <div className="flex items-center gap-4 border-b border-base-200 pb-4">
            <div className="w-16 h-16 bg-primary/10 border border-primary/20 text-primary rounded-2xl flex items-center justify-center font-black text-xl">
              {user?.displayName ? user.displayName.slice(0, 2).toUpperCase() : 'ST'}
            </div>
            <div>
              <h3 className="font-bold text-lg">{user?.displayName || 'PolyLib Student Member'}</h3>
              <p className="text-xs text-base-content/70">{user?.email}</p>
              <Badge variant="primary" size="xs" className="mt-1">ROLE: STUDENT MEMBER</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-base-200/50 rounded-xl space-y-1">
              <span className="text-base-content/60">Student ID / Roll</span>
              <strong className="block text-primary font-mono">2026-CS-8921</strong>
            </div>
            <div className="p-3 bg-base-200/50 rounded-xl space-y-1">
              <span className="text-base-content/60">Department</span>
              <strong className="block">Computer Science & Eng.</strong>
            </div>
            <div className="p-3 bg-base-200/50 rounded-xl space-y-1">
              <span className="text-base-content/60">Library Status</span>
              <strong className="block text-success">Good Standing</strong>
            </div>
            <div className="p-3 bg-base-200/50 rounded-xl space-y-1">
              <span className="text-base-content/60">Max Borrow Limit</span>
              <strong className="block">3 Books Concurrent</strong>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <BorrowReceiptModal
        isOpen={Boolean(selectedReceiptBorrow)}
        onClose={() => setSelectedReceiptBorrow(null)}
        borrowRecord={selectedReceiptBorrow}
      />

      <FinePaymentModal
        isOpen={Boolean(selectedFine)}
        onClose={() => setSelectedFine(null)}
        fineAmount={selectedFine?.amount}
        borrowId={selectedFine?.id}
        onSuccess={handlePayFineSubmit}
      />

      <BookReviewModal
        isOpen={Boolean(selectedReviewBook)}
        onClose={() => setSelectedReviewBook(null)}
        book={selectedReviewBook}
        onSubmitReview={handleSubmitReview}
      />
    </div>
  );
}
