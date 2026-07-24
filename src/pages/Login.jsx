/**
 * PolyLib - Login Page
 * Supports Email/Password authentication, Google OAuth login, and navigation to Register/Forgot Password.
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Mail, Lock, LogIn, AlertCircle, Sparkles, ShieldCheck, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

export default function Login() {
  const { login, loginGoogle, isFirebaseConfigured, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const redirectPath = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }
    setErrorMessage('');
    setLoading(true);

    try {
      await login(email, password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      let msg = err.message || 'Failed to log in.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        msg = 'Invalid email address or password.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many failed login attempts. Please try again later.';
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setGoogleLoading(true);

    try {
      await loginGoogle();
      navigate(redirectPath, { replace: true });
    } catch (err) {
      console.error('Google login error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMessage(err.message || 'Failed to sign in with Google.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4">
      <div className="card bg-base-100 border border-base-300 shadow-xl w-full max-w-md overflow-hidden">
        {/* Header Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-br from-primary/10 via-base-100 to-secondary/10 border-b border-base-200 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary text-primary-content flex items-center justify-center mx-auto shadow-lg mb-2">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome Back to Poly<span className="text-secondary">Lib</span></h1>
          <p className="text-xs text-base-content/70">
            Sign in to access book loans, inventory management, and fine records.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Firebase Credentials Notice if placeholders */}
          {!isFirebaseConfigured && (
            <div className="alert alert-warning shadow-sm text-xs p-3.5 rounded-xl border border-warning/30 flex flex-col items-start gap-1">
              <div className="flex items-center gap-2 font-bold text-warning-content">
                <Key className="w-4 h-4 shrink-0" /> Firebase Configuration Notice
              </div>
              <p className="text-base-content/80">
                Firebase credentials are using placeholder values. Paste your Firebase credentials in <code className="bg-base-200 px-1 py-0.5 rounded font-mono font-bold">.env</code> to connect your real Firebase project.
              </p>
            </div>
          )}

          {/* Error Message Alert */}
          {(errorMessage || authError) && (
            <div className="alert alert-error shadow-sm text-xs p-3.5 rounded-xl flex items-center gap-2 text-error-content">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage || authError}</span>
            </div>
          )}

          {/* Social Google Login Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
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
            {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          <div className="divider text-[10px] uppercase font-mono tracking-wider text-base-content/40">Or Sign In with Email</div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control space-y-1">
              <label className="label text-xs font-bold text-base-content/80 py-0">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@polylib.edu"
                  required
                  className="input input-bordered input-md w-full pl-10 text-xs sm:text-sm rounded-xl focus:input-primary"
                />
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              </div>
            </div>

            <div className="form-control space-y-1">
              <div className="flex items-center justify-between py-0">
                <label className="label text-xs font-bold text-base-content/80 py-0">Password</label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline font-medium">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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
              icon={LogIn}
            >
              Sign In to Account
            </Button>
          </form>

          {/* Footer Link */}
          <div className="text-center pt-2 text-xs text-base-content/70">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-primary hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
