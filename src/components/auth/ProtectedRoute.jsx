/**
 * PolyLib - Protected Route Component
 * Restricts view access to authenticated users and optional required user roles.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-xs font-semibold text-base-content/60">Verifying session...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 card bg-base-100 border border-error/30 shadow-md text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-error/10 text-error flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold">Access Restricted</h2>
        <p className="text-xs text-base-content/70">
          Your current active role ({user.role}) does not have permission to access this section. Required role: <span className="font-mono font-bold text-primary">{requiredRole}</span>.
        </p>
        <button
          onClick={() => window.history.back()}
          className="btn btn-sm btn-outline"
        >
          Go Back
        </button>
      </div>
    );
  }

  return children;
}
