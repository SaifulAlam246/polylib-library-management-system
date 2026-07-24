/**
 * PolyLib - Book Card Component
 * Domain component for catalog listing, borrow requests, and search results.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Star, CheckCircle2, XCircle, Clock, MapPin, Eye } from 'lucide-react';
import Badge from './Badge';
import Button from './Button';

export default function BookCard({ book, onBorrow, onSelect, userRole = 'student' }) {
  const [imgError, setImgError] = useState(false);

  const isAvailable = book.availableCopies > 0;

  const stockBadgeVariant = isAvailable
    ? book.availableCopies <= 2
      ? 'warning'
      : 'success'
    : 'error';

  const stockBadgeText = isAvailable
    ? `${book.availableCopies} / ${book.totalCopies} Available`
    : 'Out of Stock';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group h-full"
    >
      {/* Top Banner Image Area */}
      <div className="relative h-48 bg-base-200 overflow-hidden flex items-center justify-center">
        {!imgError && book.coverImage ? (
          <img
            src={book.coverImage}
            alt={book.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-base-content/40 p-4 text-center">
            <BookOpen className="w-12 h-12 mb-2 text-primary/40" />
            <span className="text-xs font-semibold">{book.category}</span>
          </div>
        )}

        {/* Floating Category Badge */}
        <div className="absolute top-3 left-3">
          <Badge variant="neutral" size="sm" className="bg-base-900/80 text-white backdrop-blur-md">
            {book.category}
          </Badge>
        </div>

        {/* Floating Rating Tag */}
        <div className="absolute top-3 right-3 bg-base-100/90 dark:bg-base-900/90 backdrop-blur-md px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-warning text-warning" />
          <span>{book.rating || '4.5'}</span>
        </div>
      </div>

      {/* Book Information Section */}
      <div className="card-body p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <h3 className="card-title text-base font-bold line-clamp-2 leading-snug group-hover:text-primary transition-colors">
            {book.title}
          </h3>
          <p className="text-xs text-base-content/70 font-medium line-clamp-1">
            by {book.author}
          </p>
        </div>

        <div className="text-xs text-base-content/60 space-y-1 py-1 border-y border-base-200">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-base-content/50">ISBN: {book.isbn}</span>
            <span className="flex items-center gap-1 font-medium text-base-content/70">
              <MapPin className="w-3 h-3 text-primary" /> {book.location || 'Main Stacks'}
            </span>
          </div>
        </div>

        {/* Stock Status Indicator & Action Bar */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <Badge variant={stockBadgeVariant} size="sm">
              {isAvailable ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
              {stockBadgeText}
            </Badge>

            <span className="text-[11px] text-base-content/50">
              Pub. {book.publishYear || '2022'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={Eye}
              onClick={() => onSelect && onSelect(book)}
            >
              Details
            </Button>
            
            <Button
              variant={isAvailable ? 'primary' : 'warning'}
              size="sm"
              isDisabled={!isAvailable && userRole === 'student'}
              onClick={() => onBorrow && onBorrow(book)}
            >
              {isAvailable ? 'Borrow' : 'Reserve'}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
