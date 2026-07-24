/**
 * PolyLib - Email Verification Warning Banner
 * Displays notice when active user's email is unverified with resend trigger.
 */

import React, { useState } from 'react';
import { Mail, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';

export default function EmailVerificationBanner({ onToast }) {
  const { user, sendEmailVerification, refreshUser, isFirebaseConfigured } = useAuth();
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!user || user.emailVerified || !isFirebaseConfigured) return null;

  const handleResend = async () => {
    setSending(true);
    try {
      await sendEmailVerification();
      if (onToast) onToast('Verification email resent! Check your inbox or spam folder.', 'success');
    } catch (err) {
      if (onToast) onToast(err.message || 'Failed to resend verification email', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleCheckStatus = async () => {
    setRefreshing(true);
    try {
      await refreshUser();
      if (onToast) onToast('Account status updated.', 'info');
    } catch (err) {
      console.warn('Failed to refresh user:', err);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="bg-warning/15 border border-warning/30 rounded-xl p-3.5 sm:p-4 text-warning-content flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm my-3">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-warning/20 text-warning shrink-0">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <span className="font-bold block text-base-content">Email Verification Required</span>
          <span className="text-base-content/70">
            Please verify your email address (<strong className="font-semibold">{user.email}</strong>) to unlock full library privileges.
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        <Button
          size="xs"
          variant="outline"
          isLoading={refreshing}
          onClick={handleCheckStatus}
          icon={RefreshCw}
        >
          I've Verified
        </Button>
        <Button
          size="xs"
          variant="warning"
          isLoading={sending}
          onClick={handleResend}
          icon={Mail}
        >
          Resend Email
        </Button>
      </div>
    </div>
  );
}
