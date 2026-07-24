/**
 * PolyLib - 404 Page Not Found Component
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Home as HomeIcon, BookX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center mb-4">
        <BookX className="w-10 h-10" />
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight">404 - Page Not Found</h1>
      <p className="text-base-content/70 max-w-md mt-2 text-sm">
        The PolyLib page or resource you requested could not be located. Check the URL or return to the main dashboard.
      </p>
      <Link to="/" className="btn btn-primary gap-2 mt-6">
        <HomeIcon className="w-4 h-4" /> Back to Dashboard
      </Link>
    </div>
  );
}
