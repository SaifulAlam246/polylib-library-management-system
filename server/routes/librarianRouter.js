/**
 * PolyLib - Librarian Portal API Router
 * Enforces role-based access control: 'librarian' and 'admin' permitted.
 * 'student' receives 403 Forbidden.
 */

import express from 'express';
import { authenticate, authorizeRole } from '../middleware/auth.js';
import {
  getLibrarianDashboard,
  getBorrowRequests,
  approveBorrowRequest,
  rejectBorrowRequest,
  issueBook,
  receiveReturnedBook,
  calculateFine,
  waiveFine,
  addCategory,
  addAuthor,
  getStudents,
  getReports,
  scanBarcode,
  getAuditLogsList
} from '../controllers/librarianController.js';

const router = express.Router();

// Enforce authentication & librarian/admin authorization across ALL librarian routes
router.use(authenticate);
router.use(authorizeRole('librarian', 'admin'));

// Dashboard & Overview
router.get('/dashboard', getLibrarianDashboard);

// Borrow Requests & Approval Workflow
router.get('/borrow-requests', getBorrowRequests);
router.post('/borrow-requests/:id/approve', approveBorrowRequest);
router.post('/borrow-requests/:id/reject', rejectBorrowRequest);

// Book Issuance & Return Desk
router.post('/issue-book', issueBook);
router.post('/return-book', receiveReturnedBook);

// Fine Management
router.post('/calculate-fine', calculateFine);
router.post('/waive-fine', waiveFine);

// Catalog Metadata Management
router.post('/categories', addCategory);
router.post('/authors', addAuthor);

// Directory & Directory Lookup
router.get('/students', getStudents);

// Reports & Barcode Utility
router.get('/reports', getReports);
router.post('/scan-barcode', scanBarcode);

// Audit Trail Logs
router.get('/audit-logs', getAuditLogsList);

export default router;
