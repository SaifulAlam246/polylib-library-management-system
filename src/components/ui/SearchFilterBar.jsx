/**
 * PolyLib - Search & Filter Control Bar Component
 */

import React from 'react';
import { Search, X, Filter, LayoutGrid, List, Check } from 'lucide-react';
import { MOCK_CATEGORIES } from '../../data/mockData';

export default function SearchFilterBar({
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  onlyAvailable,
  setOnlyAvailable,
  sortBy,
  setSortBy,
  viewMode = 'grid',
  setViewMode
}) {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm p-4 space-y-4">
      <div className="flex flex-col md:flex-row items-center gap-3">
        {/* Search Input Box */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by book title, author, or ISBN..."
            className="input input-bordered w-full pl-10 pr-9 text-sm focus:input-primary"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="select select-bordered text-sm w-full md:w-48 focus:select-primary"
          >
            {MOCK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Sort By Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="select select-bordered text-sm w-full md:w-44 focus:select-primary"
          >
            <option value="popular">Most Popular</option>
            <option value="newest">Newest First</option>
            <option value="title">Title (A-Z)</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Filter Toggles & View Mode Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-base-200 text-xs">
        <label className="cursor-pointer flex items-center gap-2 select-none">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
            className="checkbox checkbox-primary checkbox-xs rounded"
          />
          <span className="font-semibold text-base-content/80">Only show available copies</span>
        </label>

        {setViewMode && (
          <div className="join border border-base-300 rounded-lg p-0.5 bg-base-200/50">
            <button
              onClick={() => setViewMode('grid')}
              className={`btn btn-xs join-item ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`btn btn-xs join-item ${viewMode === 'list' ? 'btn-primary' : 'btn-ghost'}`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
