/**
 * SecureLLM Gateway — Server Entry Point
 *
 * Initializes Express, connects to MongoDB, applies global middleware
 * (helmet, CORS, rate limiter, JSON parser), registers API routes,
 * and starts listening.
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const env = require('./src/config/env');
const connectDB = require('./src/config/db');
const rateLimiter = require('./src/middleware/rateLimiter');
const aiRoutes = require('./src/routes/aiRoutes');
const logger = require('./src/utils/logger');

// ── Bootstrap ───────────────────────────────────────────────────────────────

async function startServer() {
  // 1. Database
  await connectDB(env.MONGODB_URI);

  // 2. Express app
  const app = express();

  // 3. Global middleware
  app.use(helmet({
    contentSecurityPolicy: false, // Disabled temporarily so our inline scripts/styles in the test UI work
  }));
  app.use(cors());                            // Cross-origin support
  app.use(express.json({ limit: '1mb' }));    // JSON body parser
  app.use(rateLimiter);                       // Rate limiting (10 req/min/IP)

  // 4. Static Frontend
  const path = require('path');
  app.use(express.static(path.join(__dirname, 'public')));

  // 4. Routes
  app.use('/api', aiRoutes);

  // 5. 404 catch-all
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { message: 'Endpoint not found.', statusCode: 404 },
    });
  });

  // 6. Global error handler
  app.use((err, _req, res, _next) => {
    logger.error(`Unhandled error: ${err.message}`);
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error.', statusCode: 500 },
    });
  });

  // 7. Start listening
  app.listen(env.PORT, () => {
    logger.info(`🚀 SecureLLM Gateway running on port ${env.PORT} [${env.NODE_ENV}]`);
  });
}

startServer().catch((err) => {
  logger.error(`Failed to start server: ${err.message}`);
  process.exit(1);
});
