/**
 * PolyLib - Auth Router
 * Authentication and User Management API Routes.
 */

import express from 'express';
import {
  syncFirebaseUser,
  getProfile,
  updateUserRole,
  getAllUsers
} from '../controllers/authController.js';
import { authenticate, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// Public User Sync Route
router.post('/sync', syncFirebaseUser);

// Protected Auth Routes
router.get('/me', authenticate, getProfile);
router.patch('/role', authenticate, updateUserRole);

// Admin Only User List Route
router.get('/users', authenticate, authorizeRole('admin'), getAllUsers);

export default router;
