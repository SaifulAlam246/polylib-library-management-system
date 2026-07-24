/**
 * PolyLib - Reusable Loading Spinner Component
 */

import React from 'react';

export default function LoadingSpinner({ message = 'Loading PolyLib...' }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 min-h-[200px]">
      <span className="loading loading-spinner loading-lg text-primary"></span>
      {message && <p className="mt-4 text-sm font-medium text-base-content/70">{message}</p>}
    </div>
  );
}
