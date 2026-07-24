/**
 * PolyLib - Centralized Global Error Handler Middleware
 * Handles all Express errors, MongoDB driver errors, JWT errors, and operational AppErrors.
 */

import { ApiResponse } from '../utils/http.js';

export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  // Handle MongoDB Duplicate Key Error (11000)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue ? err.keyValue[field] : '';
    message = `Duplicate value '${value}' for field '${field}'. Record already exists.`;
  }

  // Handle JWT Auth Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token. Please sign in again.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token expired. Please sign in again.';
  }

  // Handle Bad JSON Request Payload Error
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON payload provided in request body.';
  }

  console.error(`💥 [API Error] ${req.method} ${req.originalUrl}:`, {
    statusCode,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });

  return ApiResponse.error(res, message, statusCode, errors);
};

/**
 * 404 Route Not Found Middleware Handler
 */
export const notFoundHandler = (req, res, _next) => {
  return ApiResponse.error(
    res,
    `Cannot ${req.method} endpoint '${req.originalUrl}' on PolyLib API server.`,
    404
  );
};
