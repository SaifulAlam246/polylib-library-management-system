/**
 * PolyLib - Admin Core API Router
 * Enforces strict 'admin' role authorization middleware on all routes.
 */

import express from 'express';
import { authenticate, authorizeRole } from '../middleware/auth.js';
import {
  getAdminAnalytics,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
  removeUser,
  getSettings,
  updateSettings,
  getReviewsList,
  moderateReview,
  getReservationsList,
  cancelReservation,
  triggerBackup,
  triggerRestore,
  getSystemAuditLogs
} from '../controllers/adminController.js';

const router = express.Router();

// Strict Admin Authorization Middleware applied globally to all /api/v1/admin/* endpoints
router.use(authenticate, authorizeRole('admin'));

// Analytics & Metrics
router.get('/analytics', getAdminAnalytics);

// User Management & Role Assignment
router.get('/users', getAllUsers);
router.patch('/users/:userId/role', updateUserRole);
router.patch('/users/:userId/status', toggleUserStatus);
router.delete('/users/:userId', removeUser);

// System Configuration Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// Reviews Moderation
router.get('/reviews', getReviewsList);
router.patch('/reviews/:reviewId/moderate', moderateReview);

// Reservations Queue
router.get('/reservations', getReservationsList);
router.delete('/reservations/:reservationId', cancelReservation);

// Backup & Restore
router.post('/backup', triggerBackup);
router.post('/restore', triggerRestore);

// Audit & Activity Logs
router.get('/audit-logs', getSystemAuditLogs);

export default router;
