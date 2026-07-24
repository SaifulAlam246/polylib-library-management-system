/**
 * PolyLib - Auth Context
 * Persistent Firebase authentication state, user session management, email verification,
 * password reset, and role switching logic.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  auth,
  isFirebaseConfigured,
  onAuthChange,
  registerUser,
  loginUser,
  loginWithGoogle,
  logoutUser,
  sendVerificationEmail,
  resetPassword,
  confirmPasswordResetCode
} from '../config/firebase';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Stored role preference for demo/role management in frontend
  const [userRole, setUserRole] = useState(() => {
    return localStorage.getItem('polylib_user_role') || 'student';
  });

  // Transform raw Firebase user into normalized PolyLib App User
  const formatAppUser = (fbUser, roleOverride = userRole) => {
    if (!fbUser) return null;
    return {
      uid: fbUser.uid,
      id: fbUser.uid,
      email: fbUser.email || '',
      displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'PolyLib User',
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'PolyLib User',
      photoURL: fbUser.photoURL || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      avatar: fbUser.photoURL || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      emailVerified: fbUser.emailVerified || false,
      role: roleOverride,
      creationTime: fbUser.metadata?.creationTime || new Date().toISOString(),
      lastSignInTime: fbUser.metadata?.lastSignInTime || new Date().toISOString()
    };
  };

  // Synchronize authenticated user state with Node.js Express Backend & MongoDB Native Driver
  const syncWithBackend = async (appUser) => {
    if (!appUser) return;
    try {
      const res = await api.post('/auth/sync', {
        firebaseUid: appUser.uid,
        email: appUser.email,
        displayName: appUser.displayName || appUser.name,
        photoURL: appUser.photoURL || appUser.avatar,
        emailVerified: appUser.emailVerified,
        requestedRole: appUser.role
      });

      if (res?.data?.token) {
        localStorage.setItem('polylib_token', res.data.token);
      }
    } catch (err) {
      console.warn('Backend user sync warning:', err.message || err);
    }
  };

  // Firebase Auth Observer for persistent session state
  useEffect(() => {
    if (!isFirebaseConfigured) {
      // Fallback demo user if Firebase environment credentials are not configured
      const demoUser = {
        uid: 'demo-student-id',
        id: 'demo-student-id',
        email: 'student@polylib.edu',
        displayName: 'Demo Student',
        name: 'Demo Student',
        role: userRole,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        emailVerified: true
      };
      setUser(demoUser);
      syncWithBackend(demoUser);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthChange(async (currentUser) => {
      setFirebaseUser(currentUser);
      if (currentUser) {
        const formatted = formatAppUser(currentUser, userRole);
        setUser(formatted);
        await syncWithBackend(formatted);
      } else {
        setUser(null);
        localStorage.removeItem('polylib_token');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userRole]);

  // Auth Operations
  const register = async (email, password, displayName) => {
    setAuthError(null);
    try {
      const newUser = await registerUser(email, password, displayName);
      const formatted = formatAppUser(newUser, userRole);
      setUser(formatted);
      await syncWithBackend(formatted);
      return newUser;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const login = async (email, password) => {
    setAuthError(null);
    try {
      const loggedInUser = await loginUser(email, password);
      const formatted = formatAppUser(loggedInUser, userRole);
      setUser(formatted);
      await syncWithBackend(formatted);
      return loggedInUser;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const loginGoogle = async () => {
    setAuthError(null);
    try {
      const googleUser = await loginWithGoogle();
      const formatted = formatAppUser(googleUser, userRole);
      setUser(formatted);
      await syncWithBackend(formatted);
      return googleUser;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const logout = async () => {
    setAuthError(null);
    try {
      if (isFirebaseConfigured) {
        await logoutUser();
      }
      setUser(null);
      setFirebaseUser(null);
      localStorage.removeItem('polylib_token');
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const sendEmailVerification = async () => {
    setAuthError(null);
    try {
      if (!auth.currentUser) throw new Error('No logged in user found to send verification email.');
      await sendVerificationEmail(auth.currentUser);
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const forgotPassword = async (email) => {
    setAuthError(null);
    try {
      await resetPassword(email);
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const confirmReset = async (code, newPassword) => {
    setAuthError(null);
    try {
      await confirmPasswordResetCode(code, newPassword);
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const switchRole = async (newRole) => {
    setUserRole(newRole);
    localStorage.setItem('polylib_user_role', newRole);
    if (user) {
      const updatedUser = {
        ...user,
        role: newRole,
        name: user?.displayName || `Demo ${newRole.charAt(0).toUpperCase() + newRole.slice(1)}`
      };
      setUser(updatedUser);
      await syncWithBackend(updatedUser);
    }
  };

  // Reload currentUser state to check if email was verified
  const refreshUser = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setFirebaseUser(auth.currentUser);
      setUser(formatAppUser(auth.currentUser, userRole));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        firebaseUser,
        loading,
        authError,
        isFirebaseConfigured,
        register,
        login,
        loginGoogle,
        logout,
        sendEmailVerification,
        forgotPassword,
        confirmReset,
        switchRole,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
