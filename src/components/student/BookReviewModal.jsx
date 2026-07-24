/**
 * PolyLib - Book Review & Rating Modal
 */

import React, { useState } from 'react';
import { X, Star, MessageSquare, CheckCircle } from 'lucide-react';
import Button from '../ui/Button';

export default function BookReviewModal({ isOpen, onClose, book, onSubmitReview }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !book) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmitReview(book.id || book._id, rating, comment);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-base-100 rounded-2xl max-w-md w-full border border-base-300 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-5 border-b border-base-200 bg-base-200/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
              <Star className="w-5 h-5 fill-amber-500" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Write a Book Review</h3>
              <p className="text-xs text-base-content/60 truncate max-w-[200px]">{book.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-xs btn-circle btn-ghost">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-error/10 text-error border border-error/20 rounded-xl">
              {error}
            </div>
          )}

          {/* Star Rating Selection */}
          <div className="text-center space-y-2 py-2">
            <label className="font-bold text-xs text-base-content/80">Rate this book</label>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 transition-transform hover:scale-125 focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= (hoverRating || rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-base-300 fill-base-200'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-amber-500 block">
              {rating === 5 ? '⭐⭐⭐⭐⭐ Outstanding!' : rating === 4 ? '⭐⭐⭐⭐ Very Good' : rating === 3 ? '⭐⭐⭐ Average' : '⭐⭐ Needs Improvement'}
            </span>
          </div>

          {/* Review Comment */}
          <div className="form-control space-y-1">
            <label className="label label-text font-bold text-xs">Your Feedback / Notes</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="Share key takeaways, readability, or academic usefulness for fellow students..."
              className="textarea textarea-sm textarea-bordered rounded-xl text-xs"
            ></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-base-200">
            <Button size="sm" variant="ghost" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" type="submit" isLoading={isSubmitting}>
              Submit Review
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
