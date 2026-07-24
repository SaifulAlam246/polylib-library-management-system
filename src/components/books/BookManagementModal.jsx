/**
 * PolyLib - Add & Edit Book Modal Component
 * Features full form validation, ImgBB cover image upload via server proxy,
 * and role-restricted actions for Librarians and Admins.
 */

import React, { useState, useEffect } from 'react';
import { X, Upload, Image as ImageIcon, BookOpen, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { bookService } from '../../services/bookService';
import Button from '../ui/Button';

export default function BookManagementModal({
  isOpen,
  onClose,
  bookToEdit = null,
  onSuccess,
  categories = []
}) {
  const isEdit = Boolean(bookToEdit);

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    edition: '1st Edition',
    category: 'Computer Science',
    language: 'English',
    pages: 300,
    quantity: 5,
    availableCopies: 5,
    shelfNumber: 'Shelf CS-101',
    description: '',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=80',
    tags: '',
    publishedDate: new Date().toISOString().split('T')[0]
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    if (bookToEdit) {
      setFormData({
        title: bookToEdit.title || '',
        author: bookToEdit.author || '',
        isbn: bookToEdit.isbn || '',
        publisher: bookToEdit.publisher || 'PolyLib Press',
        edition: bookToEdit.edition || '1st Edition',
        category: bookToEdit.category || 'Computer Science',
        language: bookToEdit.language || 'English',
        pages: bookToEdit.pages || 300,
        quantity: bookToEdit.quantity || 5,
        availableCopies: bookToEdit.availableCopies !== undefined ? bookToEdit.availableCopies : 5,
        shelfNumber: bookToEdit.shelfNumber || bookToEdit.location || 'Shelf CS-101',
        description: bookToEdit.description || '',
        coverImage: bookToEdit.coverImage || '',
        tags: Array.isArray(bookToEdit.tags) ? bookToEdit.tags.join(', ') : (bookToEdit.category || ''),
        publishedDate: bookToEdit.publishedDate || new Date().toISOString().split('T')[0]
      });
    } else {
      setFormData({
        title: '',
        author: '',
        isbn: '',
        publisher: 'PolyLib Academic Press',
        edition: '1st Edition',
        category: categories[1] || 'Computer Science',
        language: 'English',
        pages: 350,
        quantity: 5,
        availableCopies: 5,
        shelfNumber: 'Shelf CS-101',
        description: '',
        coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=80',
        tags: 'Computer Science, Programming',
        publishedDate: new Date().toISOString().split('T')[0]
      });
    }
    setError(null);
    setSuccessMsg(null);
  }, [bookToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'quantity' && !isEdit) {
        updated.availableCopies = value;
      }
      return updated;
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);

    try {
      const res = await bookService.uploadCoverImage(file);
      if (res?.data?.url) {
        setFormData((prev) => ({ ...prev, coverImage: res.data.url }));
        setSuccessMsg('Cover image uploaded to ImgBB successfully!');
      }
    } catch (err) {
      setError(err.message || 'Image upload failed. Ensure server/.env has IMGBB_API_KEY set.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.author || !formData.category) {
      setError('Title, Author, and Category are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const payload = {
      ...formData,
      pages: Number(formData.pages) || 0,
      quantity: Number(formData.quantity) || 1,
      availableCopies: Number(formData.availableCopies) || 0,
      tags: typeof formData.tags === 'string' ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean) : formData.tags
    };

    try {
      if (isEdit) {
        await bookService.updateBook(bookToEdit.id || bookToEdit._id, payload);
      } else {
        await bookService.createBook(payload);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save book to catalog.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-base-100 rounded-2xl max-w-2xl w-full border border-base-300 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-base-200 bg-base-200/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">{isEdit ? 'Edit Catalog Entry' : 'Add New Book to Catalog'}</h2>
              <p className="text-xs text-base-content/70">Fill in details for student search & library circulation.</p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-sm btn-circle btn-ghost">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 bg-error/10 border border-error/30 text-error rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-success/10 border border-success/30 text-success rounded-xl text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Title & Author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Book Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="e.g. Clean Architecture"
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Author *</label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                required
                placeholder="e.g. Robert C. Martin"
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
          </div>

          {/* ISBN & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label label-text font-bold text-xs">ISBN Code</label>
              <input
                type="text"
                name="isbn"
                value={formData.isbn}
                onChange={handleChange}
                placeholder="978-0132350884"
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="select select-sm select-bordered rounded-lg text-xs"
              >
                {categories.filter((c) => c !== 'All Categories').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Publisher & Edition */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Publisher</label>
              <input
                type="text"
                name="publisher"
                value={formData.publisher}
                onChange={handleChange}
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Edition</label>
              <input
                type="text"
                name="edition"
                value={formData.edition}
                onChange={handleChange}
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Language</label>
              <input
                type="text"
                name="language"
                value={formData.language}
                onChange={handleChange}
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
          </div>

          {/* Quantities, Pages & Shelf */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Total Quantity</label>
              <input
                type="number"
                name="quantity"
                min="1"
                value={formData.quantity}
                onChange={handleChange}
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Available Copies</label>
              <input
                type="number"
                name="availableCopies"
                min="0"
                value={formData.availableCopies}
                onChange={handleChange}
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Pages</label>
              <input
                type="number"
                name="pages"
                value={formData.pages}
                onChange={handleChange}
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Shelf Number</label>
              <input
                type="text"
                name="shelfNumber"
                value={formData.shelfNumber}
                onChange={handleChange}
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
          </div>

          {/* Cover Image Upload (ImgBB) */}
          <div className="form-control space-y-2">
            <label className="label label-text font-bold text-xs">Cover Image URL / ImgBB Upload</label>
            <div className="flex gap-3 items-center">
              <input
                type="url"
                name="coverImage"
                value={formData.coverImage}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="input input-sm input-bordered rounded-lg text-xs flex-1"
              />
              <label className="btn btn-sm btn-outline gap-1.5 cursor-pointer text-xs">
                {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                {uploadingImage ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
              </label>
            </div>
            {formData.coverImage && (
              <div className="flex items-center gap-3 bg-base-200/50 p-2 rounded-lg border border-base-200">
                <img src={formData.coverImage} alt="Cover Preview" className="w-10 h-12 object-cover rounded shadow-sm" />
                <span className="text-[11px] text-base-content/70 truncate flex-1">{formData.coverImage}</span>
              </div>
            )}
          </div>

          {/* Tags & Published Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="Software, Java, Architecture"
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
            <div className="form-control">
              <label className="label label-text font-bold text-xs">Published Date</label>
              <input
                type="date"
                name="publishedDate"
                value={formData.publishedDate}
                onChange={handleChange}
                className="input input-sm input-bordered rounded-lg text-xs"
              />
            </div>
          </div>

          {/* Description */}
          <div className="form-control">
            <label className="label label-text font-bold text-xs">Book Description</label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Summary of book contents..."
              className="textarea textarea-sm textarea-bordered rounded-lg text-xs"
            ></textarea>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end gap-3 pt-4 border-t border-base-200">
            <Button size="sm" variant="ghost" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" type="submit" isLoading={isSubmitting}>
              {isEdit ? 'Save Changes' : 'Create Book Entry'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
