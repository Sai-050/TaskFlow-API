/**
 * middleware/notFound.js – 404 Handler
 * ======================================
 * Catches any request that did not match a registered route
 * and returns a structured 404 JSON response.
 */

const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = notFound;
