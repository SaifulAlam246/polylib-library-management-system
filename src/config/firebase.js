/**
 * PolyLib - Firebase Configuration & Authentication Service
 * Isolated Firebase initialization and reusable authentication helpers.
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  confirmPasswordReset as firebaseConfirmPasswordReset,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';

// Add your Firebase credentials in .env
// Uses Vite environment variables prefixed with VITE_FIREBASE_
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'your_firebase_api_key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'your_project_id.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'your_project_id',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'your_project_id.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'your_messaging_sender_id',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'your_app_id'
};

// Check if valid credentials are provided in environment variables
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes('your_firebase_api_key') &&
  firebaseConfig.projectId &&
  !firebaseConfig.projectId.includes('your_project_id')
);

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase Auth & Google Auth Provider
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Register a new user with Email and Password
 * @param {string} email 
 * @param {string} password 
 * @param {string} displayName 
 */
export const registerUser = async (email, password, displayName = '') => {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase credentials are not configured. Please add your Firebase API key and project settings in .env.');
  }
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  
  if (displayName) {
    await updateProfile(userCredential.user, { displayName });
  }

  // Send verification email
  try {
    await sendEmailVerification(userCredential.user);
  } catch (err) {
    console.warn('Could not send initial verification email:', err);
  }

  return userCredential.user;
};

/**
 * Login user with Email and Password
 * @param {string} email 
 * @param {string} password 
 */
export const loginUser = async (email, password) => {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase credentials are not configured. Please add your Firebase API key and project settings in .env.');
  }
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

/**
 * Sign in using Google OAuth Popup
 */
export const loginWithGoogle = async () => {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase credentials are not configured. Please add your Firebase API key and project settings in .env.');
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
};

/**
 * Logout current active user session
 */
export const logoutUser = async () => {
  if (!isFirebaseConfigured) return;
  await signOut(auth);
};

/**
 * Send email verification to the active or specified user
 * @param {import('firebase/auth').User} userObj 
 */
export const sendVerificationEmail = async (userObj) => {
  const currentUser = userObj || auth.currentUser;
  if (!currentUser) throw new Error('No active user to send verification email.');
  await sendEmailVerification(currentUser);
};

/**
 * Trigger password reset email to user's address
 * @param {string} email 
 */
export const resetPassword = async (email) => {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase credentials are not configured. Please add your Firebase API key and project settings in .env.');
  }
  await sendPasswordResetEmail(auth, email);
};

/**
 * Confirm password reset with oobCode from action link
 * @param {string} oobCode 
 * @param {string} newPassword 
 */
export const confirmPasswordResetCode = async (oobCode, newPassword) => {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase credentials are not configured. Please add your Firebase API key and project settings in .env.');
  }
  await firebaseConfirmPasswordReset(auth, oobCode, newPassword);
};

/**
 * Subscribe to Auth State Changes
 * @param {function} callback 
 */
export const onAuthChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

export default app;
