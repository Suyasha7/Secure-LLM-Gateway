/**
 * SecureLLM Gateway — Response Formatter
 * Enforces a consistent JSON response shape across all endpoints.
 */

/**
 * Build a success response object.
 * @param {any} data - Response payload
 * @param {string} [message] - Optional message
 * @returns {{ success: boolean, data: any, message?: string }}
 */
function successResponse(data, message) {
  const res = { success: true, data };
  if (message) res.message = message;
  return res;
}

/**
 * Build an error response object.
 * @param {string} message - Error description
 * @param {number} [statusCode=500] - HTTP status code
 * @returns {{ success: boolean, error: { message: string, statusCode: number } }}
 */
function errorResponse(message, statusCode = 500) {
  return {
    success: false,
    error: { message, statusCode },
  };
}

module.exports = { successResponse, errorResponse };
