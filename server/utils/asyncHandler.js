/**
 * PolyLib - Async Error Handler Wrapper
 * Wraps async express route handlers to pass uncaught errors to centralized error middleware.
 */

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
