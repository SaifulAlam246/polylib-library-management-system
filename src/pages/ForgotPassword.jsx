/**
 * PolyLib - Forgot Password Page
 * Triggers Firebase password reset email.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      await forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      console.error('Password reset error:', err);
      let msg = err.message || 'Failed to send password reset email.';
      if (err.code === 'auth/user-not-found') {
        msg = 'No user account found with this email address.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-10 px-4">
      <div className="card bg-base-100 border border-base-300 shadow-xl w-full max-w-md overflow-hidden">
        <div className="p-6 sm:p-8 bg-gradient-to-br from-primary/10 via-base-100 to-accent/10 border-b border-base-200 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary text-primary-content flex items-center justify-center mx-auto shadow-lg mb-2">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Reset Password</h1>
          <p className="text-xs text-base-content/70">
            Enter your registered email address to receive a password reset link.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {submitted ? (
            <div className="space-y-4 text-center">
              <div className="p-4 rounded-xl bg-success/15 border border-success/30 text-success-content space-y-2">
                <CheckCircle2 className="w-8 h-8 text-success mx-auto" />
                <h3 className="font-bold text-base text-base-content">Reset Link Sent!</h3>
                <p className="text-xs text-base-content/80">
                  We've sent a password reset link to <strong className="font-semibold">{email}</strong>. Check your inbox and follow the instructions.
                </p>
              </div>
              <p className="text-xs text-base-content/60">Didn't receive the email? Check your spam folder or try again.</p>
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSubmitted(false)}
                >
                  Try Another Email
                </Button>
                <Link to="/login" className="btn btn-ghost btn-sm gap-2 text-xs">
                  <ArrowLeft className="w-4 h-4" /> Back to Sign In
                </Link>
              </div>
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
                  <label className="label text-xs font-bold text-base-content/80 py-0">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="user@polylib.edu"
                      required
                      className="input input-bordered input-md w-full pl-10 text-xs sm:text-sm rounded-xl focus:input-primary"
                    />
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full rounded-xl shadow-md"
                  isLoading={loading}
                >
                  Send Reset Link
                </Button>
              </form>

              <div className="text-center pt-2">
                <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-base-content/70 hover:text-primary transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5" /> Return to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
