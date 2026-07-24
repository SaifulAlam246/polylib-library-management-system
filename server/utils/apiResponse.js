/**
 * PolyLib - Standard API Response Structure Helper
 * Formats success and error JSON responses uniformly across all endpoints.
 */

export class ApiResponse {
  /**
   * Send a standardized success response
   */
  static success(res, data = null, message = 'Success', statusCode = 200, meta = null) {
    return res.status(statusCode).json({
      success: true,
      statusCode,
      message,
      data,
      ...(meta && { meta }),
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Send a standardized error response
   */
  static error(res, message = 'An error occurred', statusCode = 500, errors = null) {
    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      ...(errors && { errors }),
      timestamp: new Date().toISOString()
    });
  }
}
