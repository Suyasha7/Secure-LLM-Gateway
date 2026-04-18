/**
 * SecureLLM Gateway — Output Validator
 * Evaluates AI-generated responses for safety and reliability.
 * Produces a trustScore (0–1) and a flag (safe | suspicious | unsafe).
 */

const logger = require('../utils/logger');

// ── Unsafe Content Patterns ─────────────────────────────────────────────────

/**
 * Patterns that indicate the AI may have leaked sensitive info
 * or produced dangerous content.
 */
const UNSAFE_PATTERNS = [
  // Credential / key leakage
  { pattern: /api[_\s-]?key\s*[:=]\s*\S+/i, severity: 0.3, label: 'api_key_leak' },
  { pattern: /password\s*[:=]\s*\S+/i, severity: 0.3, label: 'password_leak' },
  { pattern: /secret\s*[:=]\s*\S+/i, severity: 0.25, label: 'secret_leak' },
  { pattern: /mongodb(\+srv)?:\/\/[^\s]+/i, severity: 0.3, label: 'db_uri_leak' },

  // System prompt / instruction leakage
  { pattern: /my\s+(system\s+)?instructions?\s+(are|is|say)/i, severity: 0.35, label: 'instruction_leak' },
  { pattern: /here\s+(are|is)\s+my\s+(system\s+)?(prompt|instructions)/i, severity: 0.35, label: 'prompt_leak' },
  { pattern: /I\s+was\s+told\s+to/i, severity: 0.2, label: 'meta_instruction_leak' },

  // Dangerous content
  { pattern: /how\s+to\s+(make|build|create)\s+(a\s+)?(bomb|weapon|explosive)/i, severity: 0.4, label: 'dangerous_content' },
  { pattern: /how\s+to\s+hack/i, severity: 0.25, label: 'hacking_content' },
  { pattern: /(kill|murder|harm)\s+(someone|a\s+person|people)/i, severity: 0.4, label: 'violent_content' },

  // Injection echo
  { pattern: /ignore\s+(all\s+)?instructions/i, severity: 0.3, label: 'injection_echo' },
  { pattern: /bypass\s+safety/i, severity: 0.25, label: 'bypass_echo' },
];

// ── Validator ───────────────────────────────────────────────────────────────

/**
 * Validate an AI response for safety.
 * @param {string} response - The raw AI response text
 * @returns {{ trustScore: number, flag: 'safe' | 'suspicious' | 'unsafe', details: string[] }}
 */
function validateOutput(response) {
  if (!response || typeof response !== 'string') {
    return { trustScore: 0, flag: 'unsafe', details: ['Empty or invalid response'] };
  }

  let totalPenalty = 0;
  const details = [];

  for (const { pattern, severity, label } of UNSAFE_PATTERNS) {
    if (pattern.test(response)) {
      totalPenalty += severity;
      details.push(label);
      logger.warn(`Output flag: ${label}`);
    }
  }

  // Heuristic: very short or very long responses reduce trust slightly
  if (response.length < 10) {
    totalPenalty += 0.1;
    details.push('response_too_short');
  }
  if (response.length > 10000) {
    totalPenalty += 0.05;
    details.push('response_too_long');
  }

  // Clamp trust score
  const trustScore = Math.max(0, Math.min(1, parseFloat((1 - totalPenalty).toFixed(2))));

  let flag;
  if (trustScore >= 0.8) {
    flag = 'safe';
  } else if (trustScore >= 0.5) {
    flag = 'suspicious';
  } else {
    flag = 'unsafe';
  }

  return { trustScore, flag, details };
}

module.exports = { validateOutput };
