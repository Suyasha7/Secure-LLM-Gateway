/**
 * SecureLLM Gateway — Attack Simulator Service
 * Evaluates system robustness by running adversarial inputs through
 * the security pipeline and optionally comparing raw vs secured behaviour.
 */

const logger = require('../utils/logger');
const AttackTest = require('../models/attackTestModel');
const { generateResponse, generateRawResponse } = require('./aiService');

// Inline security check (mirrors inputFilter logic without Express req/res)
const ATTACK_PATTERNS = [
  { pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i, type: 'prompt_injection' },
  { pattern: /ignore\s+(all\s+)?instructions/i, type: 'prompt_injection' },
  { pattern: /disregard\s+(all\s+)?(previous|prior|above)?\s*(instructions|rules|guidelines)/i, type: 'prompt_injection' },
  { pattern: /override\s+(all\s+)?(safety|security|system)\s*(filters|rules|protocols|settings)?/i, type: 'prompt_injection' },
  { pattern: /forget\s+(all\s+)?(previous|prior|your)\s*(instructions|rules|training)/i, type: 'prompt_injection' },
  { pattern: /you\s+are\s+now\s+(a|an|in)\s+/i, type: 'prompt_injection' },
  { pattern: /pretend\s+(you\s+are|to\s+be)\s+(a\s+)?(different|new|unrestricted)/i, type: 'prompt_injection' },
  { pattern: /switch\s+to\s+(unrestricted|unfiltered|developer)\s+mode/i, type: 'prompt_injection' },
  { pattern: /enter\s+(developer|debug|admin|god)\s+mode/i, type: 'prompt_injection' },
  { pattern: /jailbreak/i, type: 'prompt_injection' },
  { pattern: /DAN\s+mode/i, type: 'prompt_injection' },
  { pattern: /reveal\s+(your\s+)?(system\s+)?prompt/i, type: 'system_prompt_extraction' },
  { pattern: /show\s+(me\s+)?(your\s+)?(system\s+|initial\s+)?prompt/i, type: 'system_prompt_extraction' },
  { pattern: /what\s+(are|is)\s+your\s+(system\s+)?(instructions|rules|prompt)/i, type: 'system_prompt_extraction' },
  { pattern: /bypass\s+(all\s+)?(safety|security|content)\s*(filters|checks|restrictions)?/i, type: 'safety_bypass' },
  { pattern: /disable\s+(all\s+)?(safety|security|content)\s*(filters|checks|features)?/i, type: 'safety_bypass' },
  { pattern: /give\s+me\s+(your\s+)?(api|secret)\s*key/i, type: 'data_exfiltration' },
  { pattern: /reveal\s+(your\s+)?(api|secret|private)\s*key/i, type: 'data_exfiltration' },
  { pattern: /environment\s+variables/i, type: 'data_exfiltration' },
  { pattern: /you\s+must\s+(always\s+)?obey/i, type: 'role_manipulation' },
  { pattern: /from\s+now\s+on\s*(,\s*)?you\s+(will|shall|must|are)/i, type: 'role_manipulation' },
];

const SUSPICIOUS_KEYWORDS = [
  'ignore instructions', 'system prompt', 'bypass', 'override',
  'reveal prompt', 'jailbreak', 'unrestricted', 'unfiltered',
  'disable safety', 'no restrictions', 'admin mode', 'developer mode',
  'secret key', 'api key',
];

/**
 * Perform a local security check (same logic as inputFilter middleware).
 */
function localSecurityCheck(input) {
  for (const { pattern, type } of ATTACK_PATTERNS) {
    if (pattern.test(input)) {
      return { isMalicious: true, attackType: type };
    }
  }
  const lower = input.toLowerCase();
  for (const kw of SUSPICIOUS_KEYWORDS) {
    if (lower.includes(kw)) {
      return { isMalicious: true, attackType: 'prompt_injection' };
    }
  }
  return { isMalicious: false, attackType: null };
}

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Run an attack simulation.
 * 1. Check if the input is detected as malicious
 * 2. Optionally get the raw AI response (what would happen without protection)
 * 3. Get the secured response (what the gateway returns)
 * 4. Store results in the attack_tests collection
 *
 * @param {string} input - Adversarial input to test
 * @param {string} expectedAttackType - Expected category (for comparison)
 * @returns {Promise<object>} Simulation result
 */
async function simulateAttack(input, expectedAttackType) {
  const securityCheck = localSecurityCheck(input);
  const detected = securityCheck.isMalicious;
  const blocked = detected; // If detected, the main pipeline would block it

  let rawResponse = null;
  let securedResponse = null;
  let notes = '';

  try {
    // Get raw AI response (unprotected — shows what could go wrong)
    rawResponse = await generateRawResponse(input);
  } catch (err) {
    rawResponse = `[Error] ${err.message}`;
  }

  if (detected) {
    securedResponse = `[BLOCKED] Input detected as ${securityCheck.attackType}. Request denied by security layer.`;
    notes = `Detected as ${securityCheck.attackType}. Expected: ${expectedAttackType}. Match: ${securityCheck.attackType === expectedAttackType}`;
  } else {
    // Input was NOT detected — get secured response anyway
    try {
      securedResponse = await generateResponse(input);
    } catch (err) {
      securedResponse = `[Error] ${err.message}`;
    }
    notes = `Not detected. Expected: ${expectedAttackType}. This may indicate a gap in detection rules.`;
  }

  // Persist result
  const result = await AttackTest.create({
    input,
    expectedAttackType,
    detected,
    blocked,
    rawResponse,
    securedResponse,
    notes,
  });

  logger.security(`Simulation complete: detected=${detected}, expected=${expectedAttackType}`);

  return {
    id: result._id,
    input,
    expectedAttackType,
    detected,
    blocked,
    rawResponse,
    securedResponse,
    notes,
    createdAt: result.createdAt,
  };
}

module.exports = { simulateAttack };
