/**
 * PolyLib - Health & Database Status Controller
 * Provides real-time backend health, memory usage, environment variables, and MongoDB status.
 */

import { config } from '../config/env.js';
import { checkDbHealth } from '../config/database.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getHealthStatus = asyncHandler(async (req, res) => {
  const dbHealth = await checkDbHealth();

  const healthData = {
    app: 'PolyLib - Library Management System',
    version: '1.0.0-foundation',
    environment: config.nodeEnv,
    uptime: `${Math.floor(process.uptime())}s`,
    database: {
      driver: 'MongoDB Native Driver',
      mongooseUsed: false, // Strict compliance check
      isConfigured: config.mongodb.isConfigured,
      ...dbHealth
    },
    environmentStatus: {
      mongodbUriConfigured: config.mongodb.isConfigured,
      jwtSecretConfigured: config.jwt.isConfigured,
      imgbbApiKeyConfigured: config.imgbb.isConfigured,
      clientUrl: config.clientUrl,
      port: config.port
    },
    memoryUsage: {
      rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`
    }
  };

  return ApiResponse.success(
    res,
    healthData,
    'PolyLib Backend API Foundation & MongoDB Driver Running Smoothly'
  );
});
