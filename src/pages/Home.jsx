/**
 * PolyLib - Home Dashboard Page
 * Integrates role-based navigation sidebar, live search, catalog book cards, stats, activity logs, and email verification banner.
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Server, 
  ShieldCheck, 
  BookOpen, 
  GraduationCap, 
  UserCheck, 
  Shield, 
  CheckCircle2, 
  AlertCircle,
  Key,
  RefreshCw,
  Plus,
  Users,
  Search,
  Check,
  X
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SidebarNav from '../components/ui/SidebarNav';
import StatCard from '../components/ui/StatCard';
import BookCard from '../components/ui/BookCard';
import BookCatalog from '../components/books/BookCatalog';
import StudentDashboard from '../components/student/StudentDashboard';
import LibrarianDashboard from '../components/librarian/LibrarianDashboard';
import AdminDashboard from '../components/admin/AdminDashboard';
import SearchFilterBar from '../components/ui/SearchFilterBar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import ToastNotification from '../components/ui/ToastNotification';
import EmailVerificationBanner from '../components/auth/EmailVerificationBanner';
import DesignSystemShowcase from './DesignSystemShowcase';

import { MOCK_BOOKS, MOCK_STATS, MOCK_RECENT_BORROWS } from '../data/mockData';

export default function Home() {
  const { user, switchRole } = useAuth();
  const [activeTab, setActiveTab] = useState('catalog');

  // Search & Catalog Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');

  // Modal & Toast States
  const [selectedBookModal, setSelectedBookModal] = useState(null);
  const [toastConfig, setToastConfig] = useState({ isVisible: false, message: '', type: 'success' });

  // Backend Health State
  const [healthData, setHealthData] = useState(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  const fetchHealthStatus = async () => {
    setLoadingHealth(true);
    try {
      const res = await api.get('/health');
      setHealthData(res);
    } catch (err) {
      console.warn('Backend API connection check failed:', err.message);
    } finally {
      setLoadingHealth(false);
    }
  };

  useEffect(() => {
    fetchHealthStatus();
  }, []);

  const triggerToast = (message, type = 'success') => {
    setToastConfig({ isVisible: true, message, type });
  };

  // Filter books based on search & category
  const filteredBooks = MOCK_BOOKS.filter((book) => {
    const matchesSearch = 
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.isbn.includes(searchTerm);

    const matchesCategory = selectedCategory === 'All Categories' || book.category === selectedCategory;
    const matchesStock = !onlyAvailable || book.availableCopies > 0;

    return matchesSearch && matchesCategory && matchesStock;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Role Active Indicator */}
      <section className="card bg-base-200/80 border border-base-300 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              <CheckCircle2 className="w-3.5 h-3.5" /> PolyLib Auth & Management Console
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Poly<span className="text-primary">Lib</span> Management Console
            </h1>
            <p className="text-base-content/70 text-xs sm:text-sm leading-relaxed">
              Real-world Library Management System featuring Student, Librarian, and Admin portals.
            </p>
          </div>

          <div className="card bg-base-100 p-4 border border-base-300 w-full md:w-auto min-w-[240px]">
            <div className="text-xs font-semibold text-base-content/60 uppercase tracking-wider mb-2">Active Portal View</div>
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${user?.role === 'admin' ? 'bg-primary/10 text-primary' : user?.role === 'librarian' ? 'bg-secondary/10 text-secondary' : 'bg-info/10 text-info'}`}>
                {user?.role === 'admin' ? <Shield className="w-6 h-6" /> : user?.role === 'librarian' ? <UserCheck className="w-6 h-6" /> : <GraduationCap className="w-6 h-6" />}
              </div>
              <div>
                <div className="font-bold text-sm capitalize">{user?.role || 'Student'} View Active</div>
                <div className="text-xs text-base-content/60 truncate max-w-[180px]">{user?.email}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Unverified Email Warning Banner */}
      <EmailVerificationBanner onToast={triggerToast} />

      {/* Main Layout Grid: Sidebar + Active Tab View */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Role-Adaptive Sidebar Navigation */}
        <SidebarNav activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Dynamic Portal Main Body */}
        <div className="flex-1 space-y-6">
          {activeTab === 'design-system' ? (
            <DesignSystemShowcase />
          ) : activeTab === 'student-dashboard' || activeTab === 'loans' || activeTab === 'fines' || activeTab === 'history' || activeTab === 'reservations' || activeTab === 'wishlist' ? (
            <StudentDashboard onNavigateToCatalog={() => setActiveTab('catalog')} />
          ) : activeTab === 'librarian-dashboard' ? (
            <LibrarianDashboard activeSubTab="overview" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'add-book' ? (
            <LibrarianDashboard activeSubTab="books" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'requests' ? (
            <LibrarianDashboard activeSubTab="requests" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'desk' ? (
            <LibrarianDashboard activeSubTab="desk" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'members' ? (
            <LibrarianDashboard activeSubTab="students" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'reports' ? (
            <LibrarianDashboard activeSubTab="reports" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'admin-analytics' || activeTab === 'admin-dashboard' || activeTab === 'overview' ? (
            <AdminDashboard activeSubTab="analytics" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'admin-users' || activeTab === 'users' ? (
            <AdminDashboard activeSubTab="users" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'admin-librarians' ? (
            <AdminDashboard activeSubTab="librarians" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'admin-reviews' ? (
            <AdminDashboard activeSubTab="reviews" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'admin-reservations' ? (
            <AdminDashboard activeSubTab="reservations" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'admin-settings' || activeTab === 'settings' ? (
            <AdminDashboard activeSubTab="settings" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'admin-backup' ? (
            <AdminDashboard activeSubTab="backup" onNavigate={(tab) => setActiveTab(tab)} />
          ) : activeTab === 'admin-audit' || activeTab === 'audit' ? (
            <AdminDashboard activeSubTab="audit" onNavigate={(tab) => setActiveTab(tab)} />
          ) : (
            <>
              {/* Quick Metrics Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {MOCK_STATS.map((stat) => (
                  <StatCard
                    key={stat.id}
                    title={stat.title}
                    value={stat.value}
                    change={stat.change}
                    trend={stat.trend}
                    color={stat.color}
                    icon={BookOpen}
                  />
                ))}
              </div>

              {/* Main Catalog View */}
              {activeTab === 'catalog' && (
                <BookCatalog onBorrowSuccess={() => triggerToast('Borrow request processed! Visit Student Control Center for receipt.')} />
              )}
            </>
          )}
        </div>
      </div>

      {/* Book Detail Modal */}
      <Modal
        isOpen={Boolean(selectedBookModal)}
        onClose={() => setSelectedBookModal(null)}
        title={selectedBookModal?.title || ''}
        subtitle={`Author: ${selectedBookModal?.author}`}
        footerActions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setSelectedBookModal(null)}>Close</Button>
            <Button 
              variant="primary" 
              size="sm" 
              onClick={() => {
                triggerToast(`Requested loan for "${selectedBookModal?.title}"`);
                setSelectedBookModal(null);
              }}
            >
              Request Borrow
            </Button>
          </>
        }
      >
        {selectedBookModal && (
          <div className="space-y-4">
            <div className="flex gap-4">
              <img src={selectedBookModal.coverImage} alt={selectedBookModal.title} className="w-28 h-40 object-cover rounded-xl shadow border border-base-300" />
              <div className="space-y-2 text-xs">
                <div><span className="font-bold">ISBN:</span> {selectedBookModal.isbn}</div>
                <div><span className="font-bold">Category:</span> {selectedBookModal.category}</div>
                <div><span className="font-bold">Location:</span> {selectedBookModal.location}</div>
                <div><span className="font-bold">Rating:</span> ⭐ {selectedBookModal.rating}</div>
                <div><span className="font-bold">Available:</span> {selectedBookModal.availableCopies} of {selectedBookModal.totalCopies} copies</div>
              </div>
            </div>
            <p className="text-xs text-base-content/80 leading-relaxed bg-base-200/50 p-3 rounded-xl">
              {selectedBookModal.description}
            </p>
          </div>
        )}
      </Modal>

      {/* Toast Feedback */}
      <ToastNotification
        message={toastConfig.message}
        type={toastConfig.type}
        isVisible={toastConfig.isVisible}
        onClose={() => setToastConfig((prev) => ({ ...prev, isVisible: false }))}
      />
    </div>
  );
}
