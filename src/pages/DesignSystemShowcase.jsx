/**
 * PolyLib - Design System Showcase Page
 * Complete interactive component library, design tokens, typography, controls, and feedback modals.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Palette, 
  Type, 
  Layers, 
  BookOpen, 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  Star, 
  Search, 
  Plus, 
  Trash2, 
  Send, 
  Eye, 
  RefreshCw,
  Sparkles
} from 'lucide-react';

import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import BookCard from '../components/ui/BookCard';
import StatCard from '../components/ui/StatCard';
import SearchFilterBar from '../components/ui/SearchFilterBar';
import Modal from '../components/ui/Modal';
import ToastNotification from '../components/ui/ToastNotification';
import AuthRoleTester from '../components/ui/AuthRoleTester';
import { BookCardSkeleton, StatCardSkeleton, TableRowSkeleton } from '../components/ui/SkeletonLoader';
import { MOCK_BOOKS, MOCK_STATS } from '../data/mockData';

export default function DesignSystemShowcase() {
  // Modal & Toast Demo States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBookForModal, setSelectedBookForModal] = useState(null);
  const [toastConfig, setToastConfig] = useState({ isVisible: false, message: '', type: 'success' });
  const [showSkeleton, setShowSkeleton] = useState(false);

  // SearchFilterBar Demo States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');

  const triggerToast = (message, type = 'success') => {
    setToastConfig({ isVisible: true, message, type });
  };

  const handleBookBorrow = (book) => {
    triggerToast(`Borrow request submitted for "${book.title}"!`, 'success');
  };

  const handleBookDetails = (book) => {
    setSelectedBookForModal(book);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-12 py-4">
      {/* Header Banner */}
      <section className="card bg-gradient-to-r from-primary/10 via-base-200 to-secondary/10 border border-base-300 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary text-primary-content">
              <Sparkles className="w-3.5 h-3.5" /> PolyLib UI/UX System
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Design System & Component Library</h1>
            <p className="text-sm text-base-content/70 max-w-2xl">
              Consistent typography, DaisyUI color tokens, responsive buttons, badges, library domain cards, skeleton loaders, and accessible interactive feedback.
            </p>
          </div>
          <Button
            variant={showSkeleton ? 'primary' : 'outline'}
            size="sm"
            icon={RefreshCw}
            onClick={() => setShowSkeleton(!showSkeleton)}
          >
            {showSkeleton ? 'Show Loaded UI' : 'Preview Skeleton States'}
          </Button>
        </div>
      </section>

      {/* 1. Color Palette Tokens */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-base-content border-b border-base-200 pb-3">
          <Palette className="w-5 h-5 text-primary" /> 1. Color Tokens & Theme Swatches
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl bg-primary text-primary-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-80">Primary</div>
            <div className="text-sm font-bold">Poly Primary</div>
          </div>
          <div className="p-4 rounded-xl bg-secondary text-secondary-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-80">Secondary</div>
            <div className="text-sm font-bold">Poly Secondary</div>
          </div>
          <div className="p-4 rounded-xl bg-accent text-accent-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-80">Accent</div>
            <div className="text-sm font-bold">Highlight Accent</div>
          </div>
          <div className="p-4 rounded-xl bg-neutral text-neutral-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-80">Neutral</div>
            <div className="text-sm font-bold">Surface Dark</div>
          </div>
          <div className="p-4 rounded-xl bg-base-200 border border-base-300 text-base-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-60">Base Surface</div>
            <div className="text-sm font-bold">Canvas Base</div>
          </div>
          <div className="p-4 rounded-xl bg-success text-success-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-80">Success</div>
            <div className="text-sm font-bold">In Stock / Allowed</div>
          </div>
          <div className="p-4 rounded-xl bg-warning text-warning-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-80">Warning</div>
            <div className="text-sm font-bold">Due Soon / Reserved</div>
          </div>
          <div className="p-4 rounded-xl bg-error text-error-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-80">Error</div>
            <div className="text-sm font-bold">Overdue / Out of Stock</div>
          </div>
          <div className="p-4 rounded-xl bg-info text-info-content shadow-sm space-y-1">
            <div className="text-xs font-mono font-bold uppercase opacity-80">Info</div>
            <div className="text-sm font-bold">Notice / Pending</div>
          </div>
        </div>
      </section>

      {/* 2. Typography Scale */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-base-content border-b border-base-200 pb-3">
          <Type className="w-5 h-5 text-secondary" /> 2. Typography & Hierarchy (Plus Jakarta Sans)
        </h2>
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div>
            <span className="text-xs font-mono text-base-content/40 block">H1 Display Heading (32px / Bold)</span>
            <h1 className="text-3xl font-extrabold tracking-tight">PolyLib Digital Library Architecture</h1>
          </div>
          <div>
            <span className="text-xs font-mono text-base-content/40 block">H2 Section Title (24px / Bold)</span>
            <h2 className="text-2xl font-bold tracking-tight">Manage Catalog, Members & Book Loans</h2>
          </div>
          <div>
            <span className="text-xs font-mono text-base-content/40 block">H3 Component Title (18px / SemiBold)</span>
            <h3 className="text-lg font-semibold">Clean Code: A Handbook of Agile Software Craftsmanship</h3>
          </div>
          <div>
            <span className="text-xs font-mono text-base-content/40 block">Body Text (14px / Regular)</span>
            <p className="text-sm text-base-content/80 leading-relaxed max-w-2xl">
              PolyLib provides real-time borrowing verification, automated overdue fine calculation, and multi-role workflows for students, librarians, and administrative staff.
            </p>
          </div>
          <div>
            <span className="text-xs font-mono text-base-content/40 block">Caption & Metadata (12px / Medium)</span>
            <p className="text-xs text-base-content/60 font-medium">ISBN: 978-0132350884 • Shelf CS-104 • Published by Prentice Hall</p>
          </div>
        </div>
      </section>

      {/* 3. Button Matrix */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-base-content border-b border-base-200 pb-3">
          <Layers className="w-5 h-5 text-accent" /> 3. Buttons & Action Variants
        </h2>
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6">
          {/* Variants */}
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase font-bold text-base-content/50 block">Button Variants</span>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary Button</Button>
              <Button variant="secondary">Secondary Button</Button>
              <Button variant="accent">Accent Button</Button>
              <Button variant="outline">Outline Button</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Button variant="success" icon={CheckCircle2}>Success</Button>
              <Button variant="warning" icon={AlertTriangle}>Warning</Button>
              <Button variant="error" icon={Trash2}>Delete / Error</Button>
            </div>
          </div>

          {/* Sizes */}
          <div className="space-y-2 pt-4 border-t border-base-200">
            <span className="text-xs font-mono uppercase font-bold text-base-content/50 block">Sizes & Loading States</span>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="xs" variant="primary">Size XS</Button>
              <Button size="sm" variant="primary">Size SM</Button>
              <Button size="md" variant="primary">Size MD</Button>
              <Button size="lg" variant="primary">Size LG</Button>
              <Button size="sm" variant="primary" isLoading>Loading State</Button>
              <Button size="sm" variant="primary" isDisabled>Disabled</Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Badges & Status Pills */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-base-content border-b border-base-200 pb-3">
          <BookOpen className="w-5 h-5 text-info" /> 4. Badges & Domain Status Indicators
        </h2>
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="primary">Primary Badge</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="accent">Accent Tag</Badge>
            <Badge variant="success" icon={CheckCircle2}>Available (3 Copies)</Badge>
            <Badge variant="warning" icon={AlertTriangle}>Due in 2 Days</Badge>
            <Badge variant="error" icon={AlertCircle}>Overdue Fine</Badge>
            <Badge variant="info" icon={Info}>Pending Approval</Badge>
            <Badge variant="neutral">Computer Science</Badge>
            <Badge variant="primary" outline>Outline Badge</Badge>
          </div>
        </div>
      </section>

      {/* 5. Stat & Metric Cards */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-base-content border-b border-base-200 pb-3">
          <Star className="w-5 h-5 text-warning" /> 5. Metric & Analytics Cards
        </h2>
        {showSkeleton ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
        )}
      </section>

      {/* 6. Domain Book Cards Showcase */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-base-200 pb-3">
          <h2 className="text-xl font-bold flex items-center gap-2 text-base-content">
            <BookOpen className="w-5 h-5 text-primary" /> 6. Catalog Book Cards Showcase
          </h2>
          <span className="text-xs text-base-content/60 font-semibold">Interactive borrow & detail triggers</span>
        </div>

        {/* Search Filter Controls Demo */}
        <SearchFilterBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onlyAvailable={onlyAvailable}
          setOnlyAvailable={setOnlyAvailable}
          sortBy={sortBy}
          setSortBy={setSortBy}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />

        {showSkeleton ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <BookCardSkeleton />
            <BookCardSkeleton />
            <BookCardSkeleton />
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {MOCK_BOOKS.slice(0, 3).map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onBorrow={handleBookBorrow}
                onSelect={handleBookDetails}
              />
            ))}
          </div>
        )}
      </section>

      {/* 7. Modal Dialogs & Toast Trigger Testing */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-base-content border-b border-base-200 pb-3">
          <Bell className="w-5 h-5 text-success" /> 7. Modals & Interactive Notifications
        </h2>
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <p className="text-xs text-base-content/70">Test interactive toast alerts and modal popups:</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="success"
              size="sm"
              onClick={() => triggerToast('Book successfully checked out!', 'success')}
            >
              Trigger Success Toast
            </Button>
            <Button
              variant="warning"
              size="sm"
              onClick={() => triggerToast('Return due in 2 days.', 'warning')}
            >
              Trigger Warning Toast
            </Button>
            <Button
              variant="error"
              size="sm"
              onClick={() => triggerToast('Overdue fine of $5.00 generated.', 'error')}
            >
              Trigger Error Toast
            </Button>
            <Button
              variant="info"
              size="sm"
              onClick={() => triggerToast('Borrow request sent to Librarian for review.', 'info')}
            >
              Trigger Info Toast
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedBookForModal(MOCK_BOOKS[0]);
                setIsModalOpen(true);
              }}
            >
              Open Sample Modal Dialog
            </Button>
          </div>
        </div>
      </section>

      {/* Backend JWT & Role Authorization Live Test Suite */}
      <section className="space-y-4">
        <AuthRoleTester />
      </section>

      {/* Book Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedBookForModal?.title || 'Book Details'}
        subtitle={`Author: ${selectedBookForModal?.author || 'N/A'}`}
        footerActions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>Close</Button>
            <Button 
              variant="primary" 
              size="sm" 
              onClick={() => {
                setIsModalOpen(false);
                triggerToast(`Borrow request placed for ${selectedBookForModal?.title}`);
              }}
            >
              Confirm Borrow
            </Button>
          </>
        }
      >
        {selectedBookForModal && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <img
                src={selectedBookForModal.coverImage}
                alt={selectedBookForModal.title}
                className="w-32 h-44 object-cover rounded-xl shadow-md border border-base-300 shrink-0"
              />
              <div className="space-y-2 text-xs sm:text-sm">
                <div><span className="font-bold text-base-content">ISBN:</span> {selectedBookForModal.isbn}</div>
                <div><span className="font-bold text-base-content">Category:</span> {selectedBookForModal.category}</div>
                <div><span className="font-bold text-base-content">Publisher:</span> {selectedBookForModal.publisher} ({selectedBookForModal.publishYear})</div>
                <div><span className="font-bold text-base-content">Location:</span> {selectedBookForModal.location}</div>
                <div><span className="font-bold text-base-content">Available Copies:</span> {selectedBookForModal.availableCopies} of {selectedBookForModal.totalCopies}</div>
              </div>
            </div>
            <p className="text-xs text-base-content/80 leading-relaxed bg-base-200/50 p-3 rounded-xl">
              {selectedBookForModal.description}
            </p>
          </div>
        )}
      </Modal>

      {/* Floating Toast Notification */}
      <ToastNotification
        message={toastConfig.message}
        type={toastConfig.type}
        isVisible={toastConfig.isVisible}
        onClose={() => setToastConfig((prev) => ({ ...prev, isVisible: false }))}
      />
    </div>
  );
}
