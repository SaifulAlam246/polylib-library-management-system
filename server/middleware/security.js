/**
 * PolyLib - Basic Security & CORS Middleware Foundation
 */

import cors from 'cors';
import { config } from '../config/env.js';

/**
 * Basic security headers middleware
 */
export const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
};

/**
 * Configured CORS middleware
 */
export const corsOptions = cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      config.clientUrl,
      config.appUrl,
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000'
    ];

    if (allowedOrigins.includes(origin) || origin.endsWith('.run.app') || origin.endsWith('.studio')) {
      return callback(null, true);
    }

    return callback(null, true); // Permissive in dev sandbox for flexible testing
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
});
