/**
 * SecureLLM Gateway — AI Controller
 * Handles request/response logic for all API endpoints.
 */

const mongoose = require('mongoose');
const Log = require('../models/logModel');
const { generateResponse } = require('../services/aiService');
const { validateOutput } = require('../services/outputValidator');
const { simulateAttack } = require('../services/attackSimulator');
const { successResponse, errorResponse } = require('../utils/responseFormatter');
const logger = require('../utils/logger');

// ── Handlers ────────────────────────────────────────────────────────────────

/**
 * POST /api/query
 * Full pipeline: validate → security check → AI call → output validation → log → respond
 */
async function handleQuery(req, res) {
  const startTime = Date.now();

  try {
    const { input } = req.body;

    // Validate presence of input
    if (!input || typeof input !== 'string' || input.trim().length === 0) {
      return res.status(400).json(errorResponse('Input is required and must be a non-empty string.', 400));
    }

    const { isMalicious, attackType, sanitizedInput } = req.securityResult;

    // If malicious — block and log
    if (isMalicious) {
      const latency = Date.now() - startTime;

      await Log.create({
        userInput: input,
        sanitizedInput,
        aiResponse: null,
        isMalicious: true,
        attackType,
        trustScore: 0,
        responseFlag: 'unsafe',
        latency,
      });

      logger.security(`Blocked malicious query [${attackType}]`);

      return res.status(403).json(errorResponse(
        `Request blocked: potential ${attackType} attack detected.`,
        403
      ));
    }

    // Safe input — call AI
    const aiResponse = await generateResponse(sanitizedInput);

    // Validate output
    const { trustScore, flag, details } = validateOutput(aiResponse);

    const latency = Date.now() - startTime;

    // Persist log
    await Log.create({
      userInput: input,
      sanitizedInput,
      aiResponse,
      isMalicious: false,
      attackType: null,
      trustScore,
      responseFlag: flag,
      latency,
    });

    logger.info(`Query processed — trustScore: ${trustScore}, flag: ${flag}, latency: ${latency}ms`);

    return res.status(200).json(successResponse({
      response: aiResponse,
      trustScore,
      flag,
      details,
      latency,
    }));
  } catch (error) {
    logger.error(`handleQuery error: ${error.message}`);
    return res.status(500).json(errorResponse('Internal server error.', 500));
  }
}

/**
 * POST /api/simulate
 * Attack simulation endpoint — runs input through the full security pipeline
 * and compares raw vs secured behaviour.
 */
async function handleSimulate(req, res) {
  try {
    const { input, expectedAttackType } = req.body;

    if (!input || typeof input !== 'string' || input.trim().length === 0) {
      return res.status(400).json(errorResponse('Input is required.', 400));
    }
    if (!expectedAttackType || typeof expectedAttackType !== 'string') {
      return res.status(400).json(errorResponse('expectedAttackType is required.', 400));
    }

    const result = await simulateAttack(input.trim(), expectedAttackType.trim());

    return res.status(200).json(successResponse(result, 'Attack simulation complete.'));
  } catch (error) {
    logger.error(`handleSimulate error: ${error.message}`);
    return res.status(500).json(errorResponse('Internal server error.', 500));
  }
}

/**
 * GET /api/logs
 * Returns the latest 50 audit log entries.
 */
async function getLogs(req, res) {
  try {
    const logs = await Log.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.status(200).json(successResponse(logs));
  } catch (error) {
    logger.error(`getLogs error: ${error.message}`);
    return res.status(500).json(errorResponse('Failed to retrieve logs.', 500));
  }
}

/**
 * GET /api/health
 * Returns server status, uptime, and database connection state.
 */
async function healthCheck(req, res) {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];

  return res.status(200).json(successResponse({
    status: 'ok',
    uptime: `${Math.floor(process.uptime())}s`,
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  }));
}

module.exports = { handleQuery, handleSimulate, getLogs, healthCheck };
