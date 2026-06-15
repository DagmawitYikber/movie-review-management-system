/**
 * Response Handler Utility
 * Standardizes API response payloads and HTTP status codes across the application.
 */

/**
 * Dispatches a standardized success response to the client.
 * 
 * @param {object} res - Node.js HTTP response object
 * @param {number} statusCode - HTTP Status Code (e.g., 200, 201)
 * @param {string} message - High-level details of the operation
 * @param {any} [data=null] - Payload to return (optional)
 */
function sendSuccess(res, statusCode, message, data = null) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  
  const payload = {
    success: true,
    message
  };
  
  if (data !== null) {
    payload.data = data;
  }
  
  res.end(JSON.stringify(payload));
}

/**
 * Dispatches a standardized error response to the client.
 * 
 * @param {object} res - Node.js HTTP response object
 * @param {number} statusCode - HTTP Status Code (e.g., 400, 404, 500)
 * @param {string} message - Specific error details
 */
function sendError(res, statusCode, message) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  
  const payload = {
    success: false,
    message
  };
  
  res.end(JSON.stringify(payload));
}

module.exports = {
  sendSuccess,
  sendError
};
