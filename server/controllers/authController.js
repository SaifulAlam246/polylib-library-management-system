/**
 * PolyLib - Authentication & User Sync Controller
 * Manages Firebase User Synchronization, PolyLib JWT issuance, and User Profile/Role operations.
 * STRICT REQUIREMENT: Uses MongoDB Native Driver ONLY (No Mongoose).
 */

import { getCollection, getDb } from '../config/database.js';
import { generateToken } from '../utils/jwt.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Synchronize Firebase Authenticated User with MongoDB Native Driver & Issue Backend JWT
 */
export const syncFirebaseUser = asyncHandler(async (req, res) => {
  const { firebaseUid, email, displayName, photoURL, emailVerified, requestedRole } = req.body;

  if (!email && !firebaseUid) {
    return ApiResponse.error(res, 'Missing user email or firebaseUid for synchronization.', 400);
  }

  const uid = firebaseUid || `fb_${Date.now()}`;
  const userEmail = email.toLowerCase().trim();
  const db = getDb();
  let userRecord = null;

  if (db) {
    const usersCollection = getCollection('users');
    const existingUser = await usersCollection.findOne({
      $or: [{ email: userEmail }, { uid }]
    });

    // Preserved existing role or assigned requested role (default: student)
    const assignedRole = existingUser?.role || requestedRole || 'student';
    const now = new Date();

    const updateDoc = {
      uid,
      email: userEmail,
      displayName: displayName || userEmail.split('@')[0],
      photoURL: photoURL || '',
      role: assignedRole,
      emailVerified: Boolean(emailVerified),
      updatedAt: now,
      lastLoginAt: now
    };

    if (!existingUser) {
      updateDoc.createdAt = now;
    }

    await usersCollection.updateOne(
      { email: userEmail },
      { $set: updateDoc },
      { upsert: true }
    );

    userRecord = await usersCollection.findOne({ email: userEmail });
  }

  // Fallback if database is unavailable
  if (!userRecord) {
    userRecord = {
      uid,
      id: uid,
      email: userEmail,
      displayName: displayName || userEmail.split('@')[0],
      photoURL: photoURL || '',
      role: requestedRole || 'student',
      emailVerified: Boolean(emailVerified)
    };
  }

  // Issue PolyLib Backend JWT Token
  const token = generateToken({
    uid: userRecord.uid,
    id: userRecord._id ? userRecord._id.toString() : userRecord.uid,
    email: userRecord.email,
    role: userRecord.role
  });

  // Set HTTP-only Cookie
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  return ApiResponse.success(
    res,
    {
      token,
      user: {
        id: userRecord._id || userRecord.uid,
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
        photoURL: userRecord.photoURL,
        role: userRecord.role,
        emailVerified: userRecord.emailVerified
      }
    },
    'User synchronized successfully. PolyLib backend JWT token issued.',
    200
  );
});

/**
 * Get Currently Authenticated User Profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  return ApiResponse.success(
    res,
    { user: req.user },
    'User profile retrieved successfully.'
  );
});

/**
 * Update User Role in MongoDB (Admin or Portal Testing)
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { targetEmail, newRole } = req.body;

  const validRoles = ['student', 'librarian', 'admin'];
  if (!newRole || !validRoles.includes(newRole.toLowerCase())) {
    return ApiResponse.error(
      res,
      `Invalid role '${newRole}'. Allowed roles: ${validRoles.join(', ')}`,
      400
    );
  }

  const emailToUpdate = (targetEmail || req.user?.email || '').toLowerCase().trim();
  const db = getDb();

  if (db) {
    const usersCollection = getCollection('users');
    const result = await usersCollection.updateOne(
      { email: emailToUpdate },
      { $set: { role: newRole.toLowerCase(), updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return ApiResponse.error(res, `User with email '${emailToUpdate}' not found.`, 404);
    }
  }

  // Generate updated JWT if self role update
  let newToken = null;
  if (emailToUpdate === req.user?.email) {
    newToken = generateToken({
      uid: req.user.uid,
      id: req.user.id || req.user.uid,
      email: req.user.email,
      role: newRole.toLowerCase()
    });
  }

  return ApiResponse.success(
    res,
    {
      email: emailToUpdate,
      updatedRole: newRole.toLowerCase(),
      ...(newToken && { newToken })
    },
    `User '${emailToUpdate}' role updated to '${newRole}'.`
  );
});

/**
 * List All Users in MongoDB (Admin Only Endpoint)
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const db = getDb();
  let usersList = [];

  if (db) {
    const usersCollection = getCollection('users');
    usersList = await usersCollection.find({}, { projection: { password: 0 } }).toArray();
  }

  return ApiResponse.success(
    res,
    {
      total: usersList.length,
      users: usersList
    },
    'Users list retrieved successfully.'
  );
});
