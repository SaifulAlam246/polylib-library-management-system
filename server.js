/**
 * PolyLib - Main Express Server Entry Point
 * Integrates Express backend API, MongoDB Native Driver connection, and Vite middleware.
 * ABSOLUTE RULE: Uses MongoDB Native Driver ONLY (No Mongoose).
 */

import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { createServer as createViteServer } from 'vite';

import { config } from './server/config/env.js';
import { connectDatabase, closeDatabase } from './server/config/database.js';
import { requestLogger } from './server/middleware/logger.js';
import { securityHeaders, corsOptions } from './server/middleware/security.js';
import { errorHandler, notFoundHandler } from './server/middleware/errorHandler.js';
import apiRouter from './server/routes/apiRouter.js';

let serverInstance = null;

async function startPolyLibServer() {
  const app = express();
  const PORT = config.port;

  // 1. Basic Security & Body Parsing Middlewares
  app.use(securityHeaders);
  app.use(corsOptions);
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());
  app.use(requestLogger);

  // 2. Connect to MongoDB Native Driver
  await connectDatabase();

  // 3. API v1 Routes
  app.use('/api/v1', apiRouter);

  // Health check shortcut
  app.get('/api/health', (req, res) => {
    res.redirect('/api/v1/health');
  });

  // 4. Vite Dev Middleware / Production Static Asset Serving
  if (config.nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('🚀 Vite Middleware integrated in Express Development Mode');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('📦 Serving Static Dist in Production Mode');
  }

  // 5. 404 & Centralized Error Handler Middlewares
  app.use(notFoundHandler);
  app.use(errorHandler);

  // 6. Start HTTP Server
  serverInstance = app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n📚 ============================================`);
    console.log(`   PolyLib Library Management System Backend`);
    console.log(`   Running on http://0.0.0.0:${PORT}`);
    console.log(`   Environment: ${config.nodeEnv}`);
    console.log(`   Database Driver: MongoDB Native Driver ONLY`);
    console.log(`   API Health Endpoint: http://localhost:${PORT}/api/v1/health`);
    console.log(`============================================\n`);
  });
}

// 7. Graceful Shutdown Handler
async function handleGracefulShutdown(signal) {
  console.log(`\n⚠️  Received ${signal}. Starting PolyLib graceful shutdown...`);

  if (serverInstance) {
    serverInstance.close(async () => {
      console.log('🔒 Express HTTP server closed.');
      await closeDatabase();
      console.log('👋 PolyLib shutdown complete. Exiting process.');
      process.exit(0);
    });

    // Timeout fallback force kill if hanging
    setTimeout(() => {
      console.error('❌ Shutdown timeout exceeded. Forcing exit.');
      process.exit(1);
    }, 10000);
  } else {
    await closeDatabase();
    process.exit(0);
  }
}

process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Promise Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception thrown:', error);
});

// Boot Server
startPolyLibServer().catch((err) => {
  console.error('Fatal PolyLib Server Startup Error:', err);
  process.exit(1);
});
