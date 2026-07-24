/**
 * PolyLib - File Upload Middleware
 * Uses Multer in-memory storage for processing cover image uploads.
 */

import multer from 'multer';
import { ApiResponse } from '../utils/apiResponse.js';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, PNG, WEBP, GIF) are allowed.'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB max file size
  }
});

/**
 * Express error handling wrapper for Multer failures
 */
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return ApiResponse.error(res, 'File size exceeds the 10MB limit.', 400);
    }
    return ApiResponse.error(res, `File upload error: ${err.message}`, 400);
  } else if (err) {
    return ApiResponse.error(res, err.message || 'File upload error', 400);
  }
  next();
};
