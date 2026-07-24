/**
 * PolyLib - Reset Password Link Confirmation Page
 * Handles password reset link action code (oobCode query param) from Firebase email redirect.
 */

import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Lock, CheckCircle2, AlertCircle, KeyRound, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { confirmReset } = useAuth();

  const oobCode = searchParams.get('oobCode');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!oobCode) {
      setErrorMessage('Invalid or expired password reset link.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      await confirmReset(oobCode, newPassword);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 3000);
    } catch (err) {
      console.error('Confirm reset error:', err);
      let msg = err.message || 'Failed to reset password.';
      if (err.code === 'auth/invalid-action-code') {
        msg = 'The password reset link is invalid or has already been used.';
      } else if (err.code === 'auth/expired-action-code') {
        msg = 'The password reset link has expired. Please request a new one.';
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-10 px-4">
      <div className="card bg-base-100 border border-base-300 shadow-xl w-full max-w-md overflow-hidden">
        <div className="p-6 sm:p-8 bg-gradient-to-br from-primary/10 via-base-100 to-secondary/10 border-b border-base-200 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-secondary text-secondary-content flex items-center justify-center mx-auto shadow-lg mb-2">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Set New Password</h1>
          <p className="text-xs text-base-content/70">
            Enter your new password below to update your PolyLib credentials.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {!oobCode ? (
            <div className="alert alert-error shadow-sm text-xs p-4 rounded-xl flex items-center gap-2 text-error-content">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <div>
                <strong className="block font-bold">Invalid Reset Link</strong>
                No valid reset code was detected in the URL. Please request a new reset link.
              </div>
            </div>
          ) : success ? (
            <div className="space-y-4 text-center">
              <div className="p-4 rounded-xl bg-success/15 border border-success/30 text-success-content space-y-2">
                <CheckCircle2 className="w-8 h-8 text-success mx-auto" />
                <h3 className="font-bold text-base text-base-content">Password Updated!</h3>
                <p className="text-xs text-base-content/80">
                  Your password has been changed successfully. Redirecting to sign in...
                </p>
              </div>
              <Link to="/login" className="btn btn-primary btn-sm gap-2">
                Sign In Now
              </Link>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div className="alert alert-error shadow-sm text-xs p-3.5 rounded-xl flex items-center gap-2 text-error-content">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="form-control space-y-1">
                  <label className="label text-xs font-bold text-base-content/80 py-0">New Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                      className="input input-bordered input-md w-full pl-10 text-xs sm:text-sm rounded-xl focus:input-primary"
                    />
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
                  </div>
                </div>

                <div className="form-control space-y-1">
                  <label className="label text-xs font-bold text-base-content/80 py-0">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      required
                      className="input input-bordered input-md w-full pl-10 text-xs sm:text-sm rounded-xl focus:input-primary"
                    />
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full rounded-xl shadow-md"
                  isLoading={loading}
                >
                  Update Password
                </Button>
              </form>
            </>
          )}

          <div className="text-center pt-2">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-base-content/70 hover:text-primary transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
