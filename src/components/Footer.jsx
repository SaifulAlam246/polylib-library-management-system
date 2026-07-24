/**
 * PolyLib - Footer Component
 */

import React from 'react';
import { BookOpen, Heart, Code } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer footer-center p-6 bg-base-200/60 text-base-content border-t border-base-300 mt-auto">
      <aside className="gap-2">
        <div className="flex items-center gap-2 font-bold text-lg text-primary">
          <BookOpen className="w-5 h-5 text-primary" /> PolyLib System Foundation
        </div>
        <p className="text-sm text-base-content/70 max-w-md">
          Modern Library Management System designed for Students, Librarians, and Administrators with robust Role-Based Access Control.
        </p>
        <div className="flex items-center gap-1 text-xs text-base-content/50 mt-2">
          <span>Built with React 19, Express, & Tailwind CSS</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Code className="w-3.5 h-3.5" /> Phase 1 Foundation</span>
        </div>
      </aside>
    </footer>
  );
}
