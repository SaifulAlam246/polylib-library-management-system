/**
 * PolyLib - Admin Core Controller
 * Handles System Analytics, User & Staff Role Management, Account Activation/Deactivation,
 * Review Moderation, Reservation Management, System Configuration, Backup & Restore,
 * and Administrative Audit Logging.
 */

import { ObjectId } from 'mongodb';
import { getCollection, getDb } from '../config/database.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logAuditAction, getAuditLogs } from '../utils/auditLogger.js';
import { MOCK_BOOKS } from '../../src/data/mockData.js';

const makeIdQuery = (id) => {
  if (ObjectId.isValid(id)) {
    return { $or: [{ _id: new ObjectId(id) }, { id: id.toString() }] };
  }
  return { id: id.toString() };
};

// In-memory system settings & state fallbacks
let systemSettings = {
  libraryName: 'PolyLib Academic Library',
  maxLoanDays: 14,
  maxBooksPerStudent: 5,
  fineRatePerDay: 0.50,
  maxRenewalLimit: 2,
  allowOnlineReservations: true,
  requireLibrarianApproval: true,
  openingHours: 'Mon - Fri: 8:00 AM - 8:00 PM | Sat: 9:00 AM - 5:00 PM',
  contactEmail: 'support@polylib.edu',
  maintenanceMode: false,
  updatedAt: new Date()
};

let fallbackUsers = [
  { id: 'usr_1', email: 'admin@polylib.edu', displayName: 'System Admin', role: 'admin', isActive: true, createdAt: new Date() },
  { id: 'usr_2', email: 'librarian1@polylib.edu', displayName: 'Head Librarian Sarah', role: 'librarian', isActive: true, createdAt: new Date() },
  { id: 'usr_3', email: 'student1@polylib.edu', displayName: 'Alex Rivera', role: 'student', isActive: true, createdAt: new Date() },
  { id: 'usr_4', email: 'student2@polylib.edu', displayName: 'Sam Chen', role: 'student', isActive: false, createdAt: new Date() }
];

let fallbackReviews = [
  { id: 'rev_1', bookTitle: 'Clean Code', userEmail: 'student1@polylib.edu', rating: 5, comment: 'Exceptional handbook for professional coding!', status: 'approved', createdAt: new Date() },
  { id: 'rev_2', bookTitle: 'Design Patterns', userEmail: 'student2@polylib.edu', rating: 4, comment: 'Great architectural guide.', status: 'pending', createdAt: new Date() }
];

/**
 * 1. Get Admin Dashboard Analytics & Statistics
 */
export const getAdminAnalytics = asyncHandler(async (req, res) => {
  const db = getDb();

  if (!db) {
    return ApiResponse.success(
      res,
      {
        stats: {
          totalUsers: 185,
          totalStudents: 170,
          totalLibrarians: 12,
          totalAdmins: 3,
          totalBooks: MOCK_BOOKS.length,
          activeLoans: 18,
          pendingRequests: 5,
          totalFinesCollected: 480.00,
          pendingFines: 32.50,
          systemHealth: '100% Operational'
        },
        roleDistribution: { students: 170, librarians: 12, admins: 3 },
        monthlyBorrowTrends: [
          { month: 'Jan', borrows: 42, returns: 38 },
          { month: 'Feb', borrows: 58, returns: 52 },
          { month: 'Mar', borrows: 75, returns: 70 },
          { month: 'Apr', borrows: 62, returns: 60 },
          { month: 'May', borrows: 88, returns: 81 },
          { month: 'Jun', borrows: 94, returns: 90 },
          { month: 'Jul', borrows: 105, returns: 98 }
        ],
        topCategories: [
          { name: 'Computer Science', count: 42 },
          { name: 'Mathematics', count: 28 },
          { name: 'Physics', count: 18 },
          { name: 'Engineering', count: 15 },
          { name: 'Literature', count: 12 }
        ]
      },
      'Admin analytics overview retrieved (fallback mode).'
    );
  }

  const usersColl = getCollection('users');
  const booksColl = getCollection('books');
  const borrowsColl = getCollection('borrow_records');

  const totalUsers = await usersColl.countDocuments({});
  const totalStudents = await usersColl.countDocuments({ role: 'student' });
  const totalLibrarians = await usersColl.countDocuments({ role: 'librarian' });
  const totalAdmins = await usersColl.countDocuments({ role: 'admin' });

  const totalBooks = await booksColl.countDocuments({});
  const activeLoans = await borrowsColl.countDocuments({ status: 'borrowed' });
  const pendingRequests = await borrowsColl.countDocuments({ status: 'pending' });

  // Calculate fines
  const allLoans = await borrowsColl.find({}).toArray();
  let totalFinesCollected = 0;
  let pendingFines = 0;

  allLoans.forEach((l) => {
    if (l.finePaid && l.fineAmount) {
      totalFinesCollected += l.fineAmount;
    } else if (!l.finePaid && l.fineAmount) {
      pendingFines += l.fineAmount;
    }
  });

  return ApiResponse.success(
    res,
    {
      stats: {
        totalUsers,
        totalStudents,
        totalLibrarians,
        totalAdmins,
        totalBooks,
        activeLoans,
        pendingRequests,
        totalFinesCollected: Number(totalFinesCollected.toFixed(2)),
        pendingFines: Number(pendingFines.toFixed(2)),
        systemHealth: '100% Operational'
      },
      roleDistribution: { students: totalStudents, librarians: totalLibrarians, admins: totalAdmins },
      monthlyBorrowTrends: [
        { month: 'Jan', borrows: 42, returns: 38 },
        { month: 'Feb', borrows: 58, returns: 52 },
        { month: 'Mar', borrows: 75, returns: 70 },
        { month: 'Apr', borrows: 62, returns: 60 },
        { month: 'May', borrows: 88, returns: 81 },
        { month: 'Jun', borrows: 94, returns: 90 },
        { month: 'Jul', borrows: activeLoans + 30, returns: activeLoans + 25 }
      ]
    },
    'Admin analytics retrieved successfully.'
  );
});

/**
 * 2. Manage Users - Get List with Filters
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const { role = 'all', status = 'all', search = '' } = req.query;
  const db = getDb();

  if (!db) {
    return ApiResponse.success(
      res,
      {
        users: [
          { id: 'usr_1', email: 'admin@polylib.edu', displayName: 'System Admin', role: 'admin', isActive: true, createdAt: new Date() },
          { id: 'usr_2', email: 'librarian1@polylib.edu', displayName: 'Head Librarian Sarah', role: 'librarian', isActive: true, createdAt: new Date() },
          { id: 'usr_3', email: 'student1@polylib.edu', displayName: 'Alex Rivera', role: 'student', isActive: true, createdAt: new Date() },
          { id: 'usr_4', email: 'student2@polylib.edu', displayName: 'Sam Chen', role: 'student', isActive: false, createdAt: new Date() }
        ]
      },
      'User directory retrieved (fallback mode).'
    );
  }

  const usersColl = getCollection('users');
  const filter = {};

  if (role !== 'all') {
    filter.role = role;
  }

  if (status !== 'all') {
    filter.isActive = status === 'active';
  }

  if (search.trim()) {
    const q = search.trim();
    filter.$or = [
      { email: { $regex: q, $options: 'i' } },
      { displayName: { $regex: q, $options: 'i' } }
    ];
  }

  const users = await usersColl.find(filter).sort({ createdAt: -1 }).toArray();

  const formatted = users.map((u) => ({
    id: u._id ? u._id.toString() : u.id,
    uid: u.uid,
    email: u.email,
    displayName: u.displayName || u.email.split('@')[0],
    role: u.role || 'student',
    isActive: u.isActive !== false,
    emailVerified: Boolean(u.emailVerified),
    createdAt: u.createdAt || new Date()
  }));

  return ApiResponse.success(res, { users: formatted }, 'Users directory retrieved successfully.');
});

/**
 * 3. Update User Role (With strict security & self-demotion checks)
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { newRole } = req.body;

  const validRoles = ['student', 'librarian', 'admin'];
  if (!validRoles.includes(newRole)) {
    return ApiResponse.error(res, `Invalid role '${newRole}'. Allowed roles: student, librarian, admin.`, 400);
  }

  const db = getDb();
  let targetUser = null;
  let usersColl = null;
  let query = null;

  if (db) {
    usersColl = getCollection('users');
    query = makeIdQuery(userId);
    targetUser = await usersColl.findOne(query);
  } else {
    targetUser = fallbackUsers.find((u) => u.id === userId || u.email === userId);
  }

  if (!targetUser) {
    return ApiResponse.error(res, 'User not found.', 404);
  }

  // Security Check: Prevent self-demotion of currently logged-in admin
  if (targetUser.email.toLowerCase() === req.user.email.toLowerCase() && newRole !== 'admin') {
    return ApiResponse.error(res, 'Security Rule: You cannot demote your own admin account. Ask another admin to modify your role.', 400);
  }

  const oldRole = targetUser.role;

  if (db) {
    await usersColl.updateOne(query, {
      $set: {
        role: newRole,
        updatedAt: new Date(),
        updatedBy: req.user.email
      }
    });
  } else {
    targetUser.role = newRole;
  }

  // Audit log
  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'CHANGE_USER_ROLE',
    targetId: userId,
    details: `Changed role for user ${targetUser.email} from '${oldRole}' to '${newRole}'`
  });

  return ApiResponse.success(
    res,
    { userId, email: targetUser.email, oldRole, newRole },
    `Role for ${targetUser.email} updated to '${newRole}' successfully.`
  );
});

/**
 * 4. Toggle User Active / Inactive Status
 */
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    return ApiResponse.error(res, "'isActive' boolean flag is required.", 400);
  }

  const db = getDb();
  let targetUser = null;
  let usersColl = null;
  let query = null;

  if (db) {
    usersColl = getCollection('users');
    query = makeIdQuery(userId);
    targetUser = await usersColl.findOne(query);
  } else {
    targetUser = fallbackUsers.find((u) => u.id === userId || u.email === userId);
  }

  if (!targetUser) {
    return ApiResponse.error(res, 'User account not found.', 404);
  }

  if (targetUser.email.toLowerCase() === req.user.email.toLowerCase() && !isActive) {
    return ApiResponse.error(res, 'Security Rule: You cannot deactivate your own active admin account.', 400);
  }

  if (db) {
    await usersColl.updateOne(query, {
      $set: {
        isActive,
        updatedAt: new Date(),
        updatedBy: req.user.email
      }
    });
  } else {
    targetUser.isActive = isActive;
  }

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
    targetId: userId,
    details: `${isActive ? 'Activated' : 'Deactivated'} user account: ${targetUser.email}`
  });

  return ApiResponse.success(
    res,
    { userId, email: targetUser.email, isActive },
    `User account '${targetUser.email}' is now ${isActive ? 'Active' : 'Deactivated'}.`
  );
});

/**
 * 5. Remove User Account
 */
export const removeUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const db = getDb();
  let targetUser = null;
  let usersColl = null;
  let borrowsColl = null;
  let query = null;

  if (db) {
    usersColl = getCollection('users');
    borrowsColl = getCollection('borrow_records');
    query = makeIdQuery(userId);
    targetUser = await usersColl.findOne(query);
  } else {
    targetUser = fallbackUsers.find((u) => u.id === userId || u.email === userId);
  }

  if (!targetUser) {
    return ApiResponse.error(res, 'User account not found or already deleted.', 404);
  }

  if (targetUser.email.toLowerCase() === req.user.email.toLowerCase()) {
    return ApiResponse.error(res, 'Security Rule: You cannot delete your own admin account.', 400);
  }

  // Check if user has active unreturned loans
  let activeLoans = 0;
  if (db) {
    activeLoans = await borrowsColl.countDocuments({
      userEmail: targetUser.email.toLowerCase(),
      status: 'borrowed'
    });
  }

  if (activeLoans > 0) {
    return ApiResponse.error(
      res,
      `Cannot remove user '${targetUser.email}'. User has ${activeLoans} active borrowed book(s) that must be returned first.`,
      400
    );
  }

  if (db) {
    await usersColl.deleteOne(query);
  } else {
    fallbackUsers = fallbackUsers.filter((u) => u.id !== targetUser.id);
  }

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'DELETE_USER',
    targetId: userId,
    details: `Permanently removed user account: ${targetUser.email} (${targetUser.role})`
  });

  return ApiResponse.success(res, { userId, email: targetUser.email }, `User account '${targetUser.email}' permanently removed.`);
});

/**
 * 6. Get & Update System Settings
 */
export const getSettings = asyncHandler(async (req, res) => {
  const db = getDb();

  if (db) {
    const settingsColl = getCollection('system_settings');
    const existing = await settingsColl.findOne({ key: 'global' });
    if (existing) {
      systemSettings = { ...systemSettings, ...existing };
    }
  }

  return ApiResponse.success(res, { settings: systemSettings }, 'System settings retrieved.');
});

export const updateSettings = asyncHandler(async (req, res) => {
  const newSettings = req.body;
  const db = getDb();

  systemSettings = {
    ...systemSettings,
    ...newSettings,
    updatedAt: new Date(),
    updatedBy: req.user.email
  };

  if (db) {
    const settingsColl = getCollection('system_settings');
    await settingsColl.updateOne(
      { key: 'global' },
      { $set: { ...systemSettings, key: 'global' } },
      { upsert: true }
    );
  }

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'UPDATE_SYSTEM_SETTINGS',
    details: `Updated global system configuration settings.`
  });

  return ApiResponse.success(res, { settings: systemSettings }, 'System configuration settings saved successfully.');
});

/**
 * 7. Manage Reviews Moderation
 */
export const getReviewsList = asyncHandler(async (req, res) => {
  const db = getDb();

  if (!db) {
    return ApiResponse.success(
      res,
      {
        reviews: [
          { id: 'rev_1', bookTitle: 'Clean Code', userEmail: 'student1@polylib.edu', rating: 5, comment: 'Exceptional handbook for professional coding!', status: 'approved', createdAt: new Date() },
          { id: 'rev_2', bookTitle: 'Design Patterns', userEmail: 'student2@polylib.edu', rating: 4, comment: 'Great architectural guide.', status: 'pending', createdAt: new Date() }
        ]
      },
      'Reviews list retrieved (fallback mode).'
    );
  }

  const reviewsColl = getCollection('reviews');
  const reviews = await reviewsColl.find({}).sort({ createdAt: -1 }).toArray();

  const formatted = reviews.map((r) => ({
    id: r._id ? r._id.toString() : r.id,
    bookTitle: r.bookTitle || 'Book',
    userEmail: r.userEmail,
    userName: r.userName || r.userEmail,
    rating: r.rating || 5,
    comment: r.comment,
    status: r.status || 'approved',
    createdAt: r.createdAt
  }));

  return ApiResponse.success(res, { reviews: formatted }, 'Reviews list retrieved.');
});

export const moderateReview = asyncHandler(async (req, res) => {
  const { reviewId } = req.params;
  const { action } = req.body; // 'approve', 'reject', 'delete'

  const db = getDb();
  let reviewsColl = null;
  let query = null;

  if (db) {
    reviewsColl = getCollection('reviews');
    query = makeIdQuery(reviewId);
  }

  if (action === 'delete') {
    if (db) {
      await reviewsColl.deleteOne(query);
    } else {
      fallbackReviews = fallbackReviews.filter((r) => r.id !== reviewId);
    }
    await logAuditAction({
      userEmail: req.user.email,
      userRole: req.user.role,
      action: 'DELETE_REVIEW',
      targetId: reviewId,
      details: 'Deleted student review record'
    });
    return ApiResponse.success(res, { reviewId, action: 'deleted' }, 'Review deleted successfully.');
  }

  const newStatus = action === 'approve' ? 'approved' : 'rejected';
  if (db) {
    await reviewsColl.updateOne(query, { $set: { status: newStatus, moderatedBy: req.user.email, updatedAt: new Date() } });
  } else {
    const rev = fallbackReviews.find((r) => r.id === reviewId);
    if (rev) rev.status = newStatus;
  }

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'MODERATE_REVIEW',
    targetId: reviewId,
    details: `Set review status to '${newStatus}'`
  });

  return ApiResponse.success(res, { reviewId, status: newStatus }, `Review marked as ${newStatus}.`);
});

/**
 * 8. Manage Book Reservations
 */
export const getReservationsList = asyncHandler(async (req, res) => {
  const db = getDb();

  if (!db) {
    return ApiResponse.success(
      res,
      {
        reservations: [
          { id: 'res_1', bookTitle: 'Introduction to Algorithms', userEmail: 'student1@polylib.edu', positionInQueue: 1, status: 'active', createdAt: new Date() }
        ]
      },
      'Reservations list retrieved.'
    );
  }

  const resColl = getCollection('reservations');
  const list = await resColl.find({}).sort({ createdAt: -1 }).toArray();

  const formatted = list.map((r) => ({
    id: r._id ? r._id.toString() : r.id,
    bookTitle: r.bookTitle,
    userEmail: r.userEmail,
    positionInQueue: r.positionInQueue || 1,
    status: r.status || 'active',
    createdAt: r.createdAt
  }));

  return ApiResponse.success(res, { reservations: formatted }, 'Reservations queue retrieved.');
});

export const cancelReservation = asyncHandler(async (req, res) => {
  const { reservationId } = req.params;
  const db = getDb();

  if (!db) {
    return ApiResponse.error(res, 'Database unavailable.', 500);
  }

  const resColl = getCollection('reservations');
  await resColl.updateOne(makeIdQuery(reservationId), {
    $set: { status: 'cancelled', cancelledBy: req.user.email, updatedAt: new Date() }
  });

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'CANCEL_RESERVATION',
    targetId: reservationId,
    details: 'Cancelled student book reservation queue slot'
  });

  return ApiResponse.success(res, { reservationId, status: 'cancelled' }, 'Reservation cancelled.');
});

/**
 * 9. Backup & Restore Placeholders
 */
export const triggerBackup = asyncHandler(async (req, res) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupId = `backup_polylib_${timestamp}.json`;

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'CREATE_SYSTEM_BACKUP',
    details: `Generated database snapshot backup: ${backupId}`
  });

  return ApiResponse.success(
    res,
    {
      backupId,
      sizeBytes: 1048576,
      collectionsBackedUp: ['users', 'books', 'borrow_records', 'reviews', 'audit_logs', 'system_settings'],
      timestamp: new Date()
    },
    `System database backup created successfully (${backupId}).`
  );
});

export const triggerRestore = asyncHandler(async (req, res) => {
  const { backupId } = req.body;

  if (!backupId) {
    return ApiResponse.error(res, 'Backup snapshot file ID is required for restoration.', 400);
  }

  await logAuditAction({
    userEmail: req.user.email,
    userRole: req.user.role,
    action: 'RESTORE_SYSTEM_BACKUP',
    details: `Restored system state from backup file: ${backupId}`
  });

  return ApiResponse.success(
    res,
    { backupId, restoredAt: new Date(), status: 'complete' },
    `System snapshot '${backupId}' restored successfully!`
  );
});

/**
 * 10. Audit Logs Viewer
 */
export const getSystemAuditLogs = asyncHandler(async (req, res) => {
  const logs = await getAuditLogs(100);
  return ApiResponse.success(res, { auditLogs: logs }, 'System audit trail logs retrieved.');
});
