/**
 * PolyLib - Authentication & Role Authorization Middleware
 * STRICT REQUIREMENT: Uses MongoDB Native Driver ONLY (No Mongoose).
 */

import { verifyToken } from '../utils/jwt.js';
import { getCollection, getDb } from '../config/database.js';
import { ApiResponse } from '../utils/apiResponse.js';

/**
 * Authentication Middleware
 * Validates JWT token from Authorization Header ('Bearer <token>') or Cookie ('token').
 * Loads active user from MongoDB Native Driver.
 */
export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    // 1. Extract token from Bearer Authorization Header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } 
    // 2. Fallback to HTTP cookie
    else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    // Handle missing token
    if (!token) {
      return ApiResponse.error(
        res,
        'Access denied. Authentication token missing. Please sign in.',
        401
      );
    }

    // 3. Verify token payload
    const decoded = verifyToken(token);

    // 4. Load user from MongoDB Native Driver if DB is connected
    const db = getDb();
    let user = null;

    if (db) {
      const usersCollection = getCollection('users');
      user = await usersCollection.findOne({
        $or: [
          { uid: decoded.uid },
          { email: decoded.email }
        ]
      });
    }

    // Fallback if DB isn't initialized yet or user sync is pending
    if (!user) {
      user = {
        uid: decoded.uid,
        id: decoded.uid,
        email: decoded.email,
        role: decoded.role || 'student',
        displayName: decoded.email ? decoded.email.split('@')[0] : 'PolyLib User'
      };
    }

    // Attach authenticated user and token to request
    req.user = user;
    req.token = token;

    next();
  } catch (err) {
    const statusCode = err.statusCode || 401;
    return ApiResponse.error(res, err.message || 'Authentication failed.', statusCode);
  }
};

/**
 * Role-Based Authorization Middleware Factory
 * Enforces role access boundaries:
 * - 'student' cannot access librarian or admin endpoints.
 * - 'librarian' cannot access admin-only endpoints.
 * - 'admin' has full access across all levels.
 * 
 * @param {...string} allowedRoles Roles permitted to access the route
 */
export const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(
        res,
        'Authentication required before authorization check.',
        401
      );
    }

    const userRole = (req.user.role || 'student').toLowerCase();
    const normalizedAllowedRoles = allowedRoles.map((r) => r.toLowerCase());

    // Admin has full access if 'admin' or 'librarian' or 'student' is expected
    const isAllowed = 
      userRole === 'admin' || 
      normalizedAllowedRoles.includes(userRole);

    if (!isAllowed) {
      return ApiResponse.error(
        res,
        `Forbidden: Access denied. Your role '${userRole}' is not authorized to access this resource. Allowed roles: [${allowedRoles.join(', ')}]`,
        403
      );
    }

    next();
  };
};
