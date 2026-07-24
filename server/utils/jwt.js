/**
 * PolyLib - JWT Utility Functions
 * Handles JWT signing and verification using process.env.JWT_SECRET.
 */

import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { AppError } from './http.js';

/**
 * Generate a signed JWT for an authenticated PolyLib user
 */
export const generateToken = (payload) => {
  const secret = config.jwt.secret;
  if (!secret) {
    throw new AppError('JWT_SECRET configuration missing on server', 500);
  }

  let expiresIn = config.jwt.expiresIn || '7d';
  // If numeric string like "3600", convert to number of seconds
  if (typeof expiresIn === 'string' && /^\d+$/.test(expiresIn.trim())) {
    expiresIn = parseInt(expiresIn.trim(), 10);
  }

  try {
    return jwt.sign(
      {
        uid: payload.uid || payload.id,
        id: payload.id || payload.uid,
        email: payload.email,
        role: payload.role || 'student'
      },
      secret,
      {
        expiresIn
      }
    );
  } catch (err) {
    // Fallback if configured expiresIn format is rejected by jsonwebtoken
    return jwt.sign(
      {
        uid: payload.uid || payload.id,
        id: payload.id || payload.uid,
        email: payload.email,
        role: payload.role || 'student'
      },
      secret,
      {
        expiresIn: '7d'
      }
    );
  }
};

/**
 * Verify and decode a JWT token string
 */
export const verifyToken = (token) => {
  const secret = config.jwt.secret;
  if (!secret) {
    throw new AppError('JWT_SECRET configuration missing on server', 500);
  }

  try {
    return jwt.verify(token, secret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Authentication token expired. Please sign in again.', 401);
    }
    if (err.name === 'JsonWebTokenError') {
      throw new AppError('Invalid authentication token.', 401);
    }
    throw new AppError('Authentication failed.', 401);
  }
};
