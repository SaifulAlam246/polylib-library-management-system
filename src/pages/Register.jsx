/**
 * PolyLib - Register Page
 * Create a new account with email/password or Google OAuth, role selection, and verification email trigger.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Mail, Lock, User, UserPlus, AlertCircle, CheckCircle2, GraduationCap, UserCheck, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

export default function Register() {
  const { register, loginGoogle, isFirebaseConfigured, switchRole } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !displayName) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      switchRole(role);
      await register(email, password, displayName);
      setRegisteredSuccess(true);
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 2500);
    } catch (err) {
      console.error('Registration error:', err);
      let msg = err.message || 'Failed to create account.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email address already exists.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'The password provided is too weak.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setErrorMessage('');
    setGoogleLoading(true);

    try {
      switchRole(role);
      await loginGoogle();
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Google signup error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMessage(err.message || 'Failed to register with Google.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4">
      <div className="card bg-base-100 border border-base-300 shadow-xl w-full max-w-md overflow-hidden">
        {/* Header Banner */}
        <div className="p-6 sm:p-8 bg-gradient-to-br from-primary/10 via-base-100 to-secondary/10 border-b border-base-200 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-secondary text-secondary-content flex items-center justify-center mx-auto shadow-lg mb-2">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Create Poly<span className="text-secondary">Lib</span> Account</h1>
          <p className="text-xs text-base-content/70">
            Join PolyLib to borrow books, access research databases, and manage your activity.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Success Banner */}
          {registeredSuccess && (
            <div className="alert alert-success shadow-sm text-xs p-4 rounded-xl flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div>
                <strong className="block font-bold">Account Created Successfully!</strong>
                A verification link has been sent to <span className="font-semibold">{email}</span>. Redirecting to dashboard...
              </div>
            </div>
          )}

          {/* Error Message Alert */}
          {errorMessage && (
            <div className="alert alert-error shadow-sm text-xs p-3.5 rounded-xl flex items-center gap-2 text-error-content">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Role Choice Selector */}
          <div className="space-y-1.5">
            <label className="label text-xs font-bold text-base-content/80 py-0">Select Account Portal Type</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                  role === 'student' ? 'border-primary bg-primary/10 text-primary font-bold shadow-sm' : 'border-base-300 hover:bg-base-200 text-base-content/70'
                }`}
              >
                <GraduationCap className="w-4 h-4" /> Student
              </button>
              <button
                type="button"
                onClick={() => setRole('librarian')}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                  role === 'librarian' ? 'border-secondary bg-secondary/10 text-secondary font-bold shadow-sm' : 'border-base-300 hover:bg-base-200 text-base-content/70'
                }`}
              >
                <UserCheck className="w-4 h-4" /> Librarian
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                  role === 'admin' ? 'border-accent bg-accent/10 text-accent font-bold shadow-sm' : 'border-base-300 hover:bg-base-200 text-base-content/70'
                }`}
              >
                <Shield className="w-4 h-4" /> Admin
              </button>
            </div>
          </div>

          {/* Social Google Signup Button */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={googleLoading || loading}
            className="w-full btn btn-outline btn-md gap-3 rounded-xl border-base-300 hover:bg-base-200 font-semibold text-xs sm:text-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            {googleLoading ? 'Connecting...' : 'Sign up with Google'}
          </button>

          <div className="divider text-[10px] uppercase font-mono tracking-wider text-base-content/40">Or Register with Email</div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control space-y-1">
              <label className="label text-xs font-bold text-base-content/80 py-0">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Jane Doe"
                  required
                  className="input input-bordered input-md w-full pl-10 text-xs sm:text-sm rounded-xl focus:input-primary"
                />
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              </div>
            </div>

            <div className="form-control space-y-1">
              <label className="label text-xs font-bold text-base-content/80 py-0">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane.doe@polylib.edu"
                  required
                  className="input input-bordered input-md w-full pl-10 text-xs sm:text-sm rounded-xl focus:input-primary"
                />
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              </div>
            </div>

            <div className="form-control space-y-1">
              <label className="label text-xs font-bold text-base-content/80 py-0">Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                  className="input input-bordered input-md w-full pl-10 text-xs sm:text-sm rounded-xl focus:input-primary"
                />
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              </div>
            </div>

            <div className="form-control space-y-1">
              <label className="label text-xs font-bold text-base-content/80 py-0">Confirm Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  required
                  className="input input-bordered input-md w-full pl-10 text-xs sm:text-sm rounded-xl focus:input-primary"
                />
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              </div>
            </div>

            <Button
              type="submit"
              variant="secondary"
              size="md"
              className="w-full rounded-xl shadow-md"
              isLoading={loading}
              icon={UserPlus}
            >
              Create Account
            </Button>
          </form>

          {/* Footer Link */}
          <div className="text-center pt-2 text-xs text-base-content/70">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
