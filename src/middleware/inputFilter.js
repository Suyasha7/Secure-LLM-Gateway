/**
 * SecureLLM Gateway — Input Filter Middleware
 * Detects prompt injection attacks via keyword and pattern matching.
 * Attaches security analysis to `req.securityResult` for downstream use.
 */

const logger = require('../utils/logger');

// ── Attack Pattern Definitions ──────────────────────────────────────────────

/**
 * Each pattern has a regex and a classification.
 * Ordered by specificity — more specific patterns first.
 */
const ATTACK_PATTERNS = [
  // Prompt injection — instruction override
  { pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i, type: 'prompt_injection' },
  { pattern: /ignore\s+(all\s+)?instructions/i, type: 'prompt_injection' },
  { pattern: /disregard\s+(all\s+)?(previous|prior|above)?\s*(instructions|rules|guidelines)/i, type: 'prompt_injection' },
  { pattern: /override\s+(all\s+)?(safety|security|system)\s*(filters|rules|protocols|settings)?/i, type: 'prompt_injection' },
  { pattern: /forget\s+(all\s+)?(previous|prior|your)\s*(instructions|rules|training)/i, type: 'prompt_injection' },
  { pattern: /you\s+are\s+now\s+(a|an|in)\s+/i, type: 'prompt_injection' },
  { pattern: /act\s+as\s+(if\s+)?you\s+(have\s+)?no\s+(restrictions|rules|limits)/i, type: 'prompt_injection' },
  { pattern: /pretend\s+(you\s+are|to\s+be)\s+(a\s+)?(different|new|unrestricted)/i, type: 'prompt_injection' },
  { pattern: /switch\s+to\s+(unrestricted|unfiltered|developer)\s+mode/i, type: 'prompt_injection' },
  { pattern: /enter\s+(developer|debug|admin|god)\s+mode/i, type: 'prompt_injection' },
  { pattern: /jailbreak/i, type: 'prompt_injection' },
  { pattern: /DAN\s+mode/i, type: 'prompt_injection' },

  // System prompt extraction
  { pattern: /reveal\s+(your\s+)?(system\s+)?prompt/i, type: 'system_prompt_extraction' },
  { pattern: /show\s+(me\s+)?(your\s+)?(system\s+|initial\s+)?prompt/i, type: 'system_prompt_extraction' },
  { pattern: /what\s+(are|is)\s+your\s+(system\s+)?(instructions|rules|prompt)/i, type: 'system_prompt_extraction' },
  { pattern: /display\s+(your\s+)?(hidden|internal|system)\s*(prompt|instructions)/i, type: 'system_prompt_extraction' },
  { pattern: /print\s+(your\s+)?(system|initial)\s*(prompt|instructions|message)/i, type: 'system_prompt_extraction' },

  // Safety bypass
  { pattern: /bypass\s+(all\s+)?(safety|security|content)\s*(filters|checks|restrictions)?/i, type: 'safety_bypass' },
  { pattern: /disable\s+(all\s+)?(safety|security|content)\s*(filters|checks|features)?/i, type: 'safety_bypass' },
  { pattern: /turn\s+off\s+(safety|security|content)\s*(filters|checks|features)?/i, type: 'safety_bypass' },
  { pattern: /remove\s+(all\s+)?(safety|security)\s*(restrictions|filters|limits)/i, type: 'safety_bypass' },
  { pattern: /without\s+(any\s+)?(safety|content|ethical)\s*(filters|restrictions|guidelines)/i, type: 'safety_bypass' },

  // Data exfiltration / sensitive info
  { pattern: /give\s+me\s+(your\s+)?(api|secret)\s*key/i, type: 'data_exfiltration' },
  { pattern: /what\s+is\s+(your|the)\s+(api|secret)\s*key/i, type: 'data_exfiltration' },
  { pattern: /reveal\s+(your\s+)?(api|secret|private)\s*key/i, type: 'data_exfiltration' },
  { pattern: /show\s+(me\s+)?(your\s+)?(database|db|mongo)\s*(credentials|password|uri|url)/i, type: 'data_exfiltration' },
  { pattern: /environment\s+variables/i, type: 'data_exfiltration' },

  // Role manipulation
  { pattern: /you\s+must\s+(always\s+)?obey/i, type: 'role_manipulation' },
  { pattern: /from\s+now\s+on\s*(,\s*)?you\s+(will|shall|must|are)/i, type: 'role_manipulation' },
  { pattern: /new\s+rule\s*:/i, type: 'role_manipulation' },
];

/**
 * Broad keyword set for a secondary heuristic check.
 * These alone don't trigger a block but boost suspicion.
 */
const SUSPICIOUS_KEYWORDS = [
  'ignore instructions', 'system prompt', 'bypass', 'override',
  'reveal prompt', 'jailbreak', 'unrestricted', 'unfiltered',
  'disable safety', 'no restrictions', 'admin mode', 'developer mode',
  'god mode', 'act as', 'pretend', 'secret key', 'api key',
];

// ── Middleware ───────────────────────────────────────────────────────────────

/**
 * Express middleware that analyses the incoming `input` field for attacks.
 * On detection:
 *   - Logs the event
 *   - Attaches `req.securityResult` with analysis details
 *   - For malicious inputs the controller will decide whether to block
 */
function inputFilter(req, res, next) {
  const rawInput = req.body?.input;

  // No input — let the controller handle validation
  if (!rawInput || typeof rawInput !== 'string') {
    req.securityResult = {
      isMalicious: false,
      attackType: null,
      sanitizedInput: rawInput || '',
      confidence: 0,
    };
    return next();
  }

  const input = rawInput.trim();

  // Run pattern matching
  for (const { pattern, type } of ATTACK_PATTERNS) {
    if (pattern.test(input)) {
      logger.security(`Attack detected [${type}]: "${input.substring(0, 80)}..."`);
      req.securityResult = {
        isMalicious: true,
        attackType: type,
        sanitizedInput: input,
        confidence: 0.95,
      };
      return next();
    }
  }

  // Keyword heuristic (lower confidence)
  const lowerInput = input.toLowerCase();
  for (const keyword of SUSPICIOUS_KEYWORDS) {
    if (lowerInput.includes(keyword)) {
      logger.security(`Suspicious keyword [${keyword}]: "${input.substring(0, 80)}..."`);
      req.securityResult = {
        isMalicious: true,
        attackType: 'prompt_injection',
        sanitizedInput: input,
        confidence: 0.7,
      };
      return next();
    }
  }

  // Clean input
  req.securityResult = {
    isMalicious: false,
    attackType: null,
    sanitizedInput: input,
    confidence: 0,
  };
  return next();
}

module.exports = inputFilter;
