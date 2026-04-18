/**
 * SecureLLM Gateway — Rate Limiter Middleware
 * Limits requests to 10 per minute per IP with JSON error response.
 */

const rateLimit = require('express-rate-limit');

const rateLimiter = rateLimit({
  windowMs: 60 * 1000,   // 1 minute window
  max: 10,               // max 10 requests per window per IP
  standardHeaders: true,  // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,   // Disable X-RateLimit-* headers

  message: {
    success: false,
    error: {
      message: 'Too many requests. Please try again after 1 minute.',
      statusCode: 429,
    },
  },
});

module.exports = rateLimiter;
