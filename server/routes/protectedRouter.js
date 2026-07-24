/**
 * PolyLib - Protected Routes Demonstrating Role-Based Access Control
 * Enforces role access boundaries across Student, Librarian, and Admin portals.
 */

import express from 'express';
import { authenticate, authorizeRole } from '../middleware/auth.js';
import { ApiResponse } from '../utils/apiResponse.js';

const router = express.Router();

/**
 * Student Portal API Route
 * Accessible to: 'student', 'librarian', 'admin'
 */
router.get(
  '/student-only',
  authenticate,
  authorizeRole('student', 'librarian', 'admin'),
  (req, res) => {
    return ApiResponse.success(
      res,
      {
        accessedBy: req.user.email,
        role: req.user.role,
        permissions: ['view_catalog', 'request_borrow', 'view_my_loans', 'write_review']
      },
      'Welcome to Student Portal API.'
    );
  }
);

/**
 * Librarian Portal API Route
 * Accessible to: 'librarian', 'admin' ONLY. 'student' receives 403 Forbidden.
 */
router.get(
  '/librarian-only',
  authenticate,
  authorizeRole('librarian', 'admin'),
  (req, res) => {
    return ApiResponse.success(
      res,
      {
        accessedBy: req.user.email,
        role: req.user.role,
        permissions: [
          'manage_inventory',
          'process_borrow_requests',
          'process_returns',
          'calculate_fines',
          'scan_barcodes'
        ]
      },
      'Welcome to Librarian Desk API. Access Granted.'
    );
  }
);

/**
 * Admin Console API Route
 * Accessible to: 'admin' ONLY. 'student' and 'librarian' receive 403 Forbidden.
 */
router.get(
  '/admin-only',
  authenticate,
  authorizeRole('admin'),
  (req, res) => {
    return ApiResponse.success(
      res,
      {
        accessedBy: req.user.email,
        role: req.user.role,
        permissions: [
          'full_system_access',
          'manage_users_and_roles',
          'view_audit_logs',
          'configure_system_settings',
          'database_backups'
        ]
      },
      'Welcome to Admin Core Control Console. Access Granted.'
    );
  }
);

export default router;
