/**
 * SecureLLM Gateway — API Routes
 * Maps endpoints to controller handlers with appropriate middleware.
 */

const express = require('express');
const router = express.Router();

const inputFilter = require('../middleware/inputFilter');
const {
  handleQuery,
  handleSimulate,
  getLogs,
  healthCheck,
} = require('../controllers/aiController');

// ── Routes ──────────────────────────────────────────────────────────────────

/** Secured query — runs through input filter before AI call */
router.post('/query', inputFilter, handleQuery);

/** Attack simulation — no input filter (simulator runs its own checks) */
router.post('/simulate', handleSimulate);

/** Audit logs — retrieve latest entries */
router.get('/logs', getLogs);

/** Health check — server status + DB state */
router.get('/health', healthCheck);

module.exports = router;
