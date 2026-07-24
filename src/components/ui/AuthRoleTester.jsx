/**
 * PolyLib - Auth & Role Authorization Tester
 * Interactive UI testing tool for validating JWT authentication, role boundaries (Student, Librarian, Admin),
 * and backend response status codes (200, 401, 403).
 */

import React, { useState } from 'react';
import { ShieldCheck, Lock, Key, AlertTriangle, CheckCircle2, UserCheck, GraduationCap, Shield, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Button from './Button';
import Badge from './Badge';

export default function AuthRoleTester() {
  const { user, switchRole } = useAuth();
  const [testResult, setTestResult] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(null);

  const testEndpoint = async (routePath, label) => {
    setLoadingRoute(label);
    setTestResult(null);

    try {
      const response = await api.get(routePath);
      setTestResult({
        success: true,
        endpoint: routePath,
        status: 200,
        label,
        data: response.data || response,
        message: response.message || 'Access granted successfully!'
      });
    } catch (err) {
      setTestResult({
        success: false,
        endpoint: routePath,
        status: err.status || 403,
        label,
        message: err.message || 'Access denied by backend authorization middleware.'
      });
    } finally {
      setLoadingRoute(null);
    }
  };

  return (
    <div className="card bg-base-100 border border-base-300 p-6 space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-200 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
            <Lock className="w-3.5 h-3.5" /> Express + JWT + MongoDB Auth Test Console
          </div>
          <h2 className="text-xl font-bold">Role-Based Authorization Testing Suite</h2>
          <p className="text-xs text-base-content/70">
            Test backend access rules across Student, Librarian, and Admin portals in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-base-content/60">Switch Portal Role:</span>
          <div className="join border border-base-300 rounded-lg p-0.5 bg-base-200/50">
            <button
              onClick={() => switchRole('student')}
              className={`btn btn-xs join-item ${user?.role === 'student' ? 'btn-primary' : 'btn-ghost'}`}
            >
              Student
            </button>
            <button
              onClick={() => switchRole('librarian')}
              className={`btn btn-xs join-item ${user?.role === 'librarian' ? 'btn-secondary' : 'btn-ghost'}`}
            >
              Librarian
            </button>
            <button
              onClick={() => switchRole('admin')}
              className={`btn btn-xs join-item ${user?.role === 'admin' ? 'btn-accent' : 'btn-ghost'}`}
            >
              Admin
            </button>
          </div>
        </div>
      </div>

      {/* Active User Token Badge */}
      <div className="bg-base-200/50 p-4 rounded-xl border border-base-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div>
          <div className="font-bold text-base-content flex items-center gap-2">
            <span>Active Identity:</span>
            <span className="font-extrabold text-primary">{user?.displayName || user?.email}</span>
            <Badge variant={user?.role === 'admin' ? 'accent' : user?.role === 'librarian' ? 'secondary' : 'primary'} size="xs">
              {user?.role?.toUpperCase()}
            </Badge>
          </div>
          <div className="text-base-content/60 text-[11px] font-mono mt-0.5">
            JWT Token: {localStorage.getItem('polylib_token') ? 'Active (Saved in localStorage & HTTP Header)' : 'No Token (Anonymous)'}
          </div>
        </div>

        <Button
          size="xs"
          variant="ghost"
          icon={RefreshCw}
          onClick={() => testEndpoint('/auth/me', 'Get My Profile (/auth/me)')}
        >
          Verify Profile via JWT
        </Button>
      </div>

      {/* Test Buttons Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Student Test Card */}
        <div className="border border-base-200 p-4 rounded-xl space-y-3 bg-base-100/50">
          <div className="flex items-center gap-2 text-info font-bold text-xs uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" /> Student Portal Route
          </div>
          <div className="text-xs text-base-content/70">
            Allowed for: <strong className="text-base-content">Student, Librarian, Admin</strong>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="w-full text-xs"
            isLoading={loadingRoute === 'student'}
            onClick={() => testEndpoint('/protected/student-only', 'student')}
          >
            Test /protected/student-only
          </Button>
        </div>

        {/* Librarian Test Card */}
        <div className="border border-base-200 p-4 rounded-xl space-y-3 bg-base-100/50">
          <div className="flex items-center gap-2 text-secondary font-bold text-xs uppercase tracking-wider">
            <UserCheck className="w-4 h-4" /> Librarian Portal Route
          </div>
          <div className="text-xs text-base-content/70">
            Allowed for: <strong className="text-base-content">Librarian, Admin ONLY</strong>
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="w-full text-xs"
            isLoading={loadingRoute === 'librarian'}
            onClick={() => testEndpoint('/protected/librarian-only', 'librarian')}
          >
            Test /protected/librarian-only
          </Button>
        </div>

        {/* Admin Test Card */}
        <div className="border border-base-200 p-4 rounded-xl space-y-3 bg-base-100/50">
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
            <Shield className="w-4 h-4" /> Admin Console Route
          </div>
          <div className="text-xs text-base-content/70">
            Allowed for: <strong className="text-base-content">Admin ONLY</strong>
          </div>
          <Button
            size="sm"
            variant="primary"
            className="w-full text-xs"
            isLoading={loadingRoute === 'admin'}
            onClick={() => testEndpoint('/protected/admin-only', 'admin')}
          >
            Test /protected/admin-only
          </Button>
        </div>
      </div>

      {/* Response Display Box */}
      {testResult && (
        <div className={`p-4 rounded-xl border text-xs space-y-2 transition-all ${
          testResult.success 
            ? 'bg-success/10 border-success/30 text-success-content' 
            : 'bg-error/10 border-error/30 text-error-content'
        }`}>
          <div className="flex items-center justify-between font-bold">
            <div className="flex items-center gap-2">
              {testResult.success ? <CheckCircle2 className="w-4 h-4 text-success" /> : <AlertTriangle className="w-4 h-4 text-error" />}
              <span>HTTP Status: {testResult.status} - {testResult.success ? 'AUTHORIZED (200 OK)' : 'FORBIDDEN / DENIED'}</span>
            </div>
            <span className="font-mono text-[11px] opacity-75">{testResult.endpoint}</span>
          </div>
          <p className="font-medium text-xs">{testResult.message}</p>
          {testResult.data && (
            <pre className="p-3 bg-base-300/50 rounded-lg text-[11px] font-mono overflow-x-auto text-base-content/90">
              {JSON.stringify(testResult.data, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
