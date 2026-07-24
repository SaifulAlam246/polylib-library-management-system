/**
 * PolyLib - Server Environment Configuration
 * Centralized environment variable loader and validator using dotenv.
 */

import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from server/.env if available, or root .env
dotenv.config({ path: path.resolve(process.cwd(), 'server/.env') });
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  appUrl: process.env.APP_URL || process.env.CLIENT_URL || 'http://localhost:3000',
  clientUrl: process.env.CLIENT_URL || process.env.APP_URL || 'http://localhost:3000',
  
  // MongoDB Native Driver Configuration
  mongodb: {
    uri: process.env.MONGODB_URI || '',
    isConfigured: Boolean(
      process.env.MONGODB_URI && 
      !process.env.MONGODB_URI.includes('placeholder') &&
      !process.env.MONGODB_URI.includes('<username>') &&
      !process.env.MONGODB_URI.includes('<password>') &&
      !process.env.MONGODB_URI.includes('your_') &&
      (process.env.MONGODB_URI.startsWith('mongodb://') || process.env.MONGODB_URI.startsWith('mongodb+srv://'))
    )
  },

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'polylib_dev_jwt_secret_placeholder',
    expiresIn: (process.env.JWT_EXPIRES_IN && process.env.JWT_EXPIRES_IN.trim()) ? process.env.JWT_EXPIRES_IN.trim() : '7d',
    isConfigured: Boolean(
      process.env.JWT_SECRET && 
      process.env.JWT_SECRET !== 'polylib_dev_jwt_secret_placeholder' &&
      process.env.JWT_SECRET.trim().length > 0
    )
  },

  // ImgBB Configuration
  imgbb: {
    apiKey: process.env.IMGBB_API_KEY || '',
    isConfigured: Boolean(
      process.env.IMGBB_API_KEY && 
      !process.env.IMGBB_API_KEY.includes('placeholder') &&
      process.env.IMGBB_API_KEY.trim().length > 0
    )
  }
};
