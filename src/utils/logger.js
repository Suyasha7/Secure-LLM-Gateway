/**
 * SecureLLM Gateway — Custom Logger
 * Provides timestamped, color-coded console logging.
 */

const COLORS = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  gray: '\x1b[90m',
};

/**
 * Format the current timestamp for log output.
 * @returns {string} ISO-style timestamp
 */
function timestamp() {
  return new Date().toISOString();
}

const logger = {
  /**
   * Log informational messages.
   * @param {string} message
   * @param  {...any} args
   */
  info(message, ...args) {
    console.log(
      `${COLORS.gray}[${timestamp()}]${COLORS.reset} ${COLORS.green}ℹ INFO${COLORS.reset}  ${message}`,
      ...args
    );
  },

  /**
   * Log warning messages.
   * @param {string} message
   * @param  {...any} args
   */
  warn(message, ...args) {
    console.warn(
      `${COLORS.gray}[${timestamp()}]${COLORS.reset} ${COLORS.yellow}⚠ WARN${COLORS.reset}  ${message}`,
      ...args
    );
  },

  /**
   * Log error messages.
   * @param {string} message
   * @param  {...any} args
   */
  error(message, ...args) {
    console.error(
      `${COLORS.gray}[${timestamp()}]${COLORS.reset} ${COLORS.red}✖ ERROR${COLORS.reset} ${message}`,
      ...args
    );
  },

  /**
   * Log security-related events.
   * @param {string} message
   * @param  {...any} args
   */
  security(message, ...args) {
    console.log(
      `${COLORS.gray}[${timestamp()}]${COLORS.reset} ${COLORS.cyan}🔐 SEC${COLORS.reset}   ${message}`,
      ...args
    );
  },
};

module.exports = logger;
