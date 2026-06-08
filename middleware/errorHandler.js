/**
 * middleware/errorHandler.js – Global Error Handler
 * ===================================================
 * Centralised error-handling middleware.
 * Must be registered LAST in the Express middleware chain.
 *
 * Handles:
 *  • Mongoose validation errors (400)
 *  • Mongoose duplicate key errors (409)
 *  • Mongoose cast errors / bad ObjectId (400)
 *  • JWT errors (401)
 *  • Generic / unhandled errors (500)
 */

const errorHandler = (err, req, res, next) => {
  // Clone the error so we can mutate safely
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // ── Development: log full stack trace ────────────────────────────────────
  if (process.env.NODE_ENV === 'development') {
    console.error('🔴 Error:', err);
  }

  // ── Mongoose: bad ObjectId ────────────────────────────────────────────────
  if (err.name === 'CastError') {
    error.statusCode = 400;
    error.message = `Resource not found. Invalid id: ${err.value}`;
  }

  // ── Mongoose: duplicate key (unique constraint) ───────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error.statusCode = 409;
    error.message = `A record with that ${field} already exists.`;
  }

  // ── Mongoose: validation errors ───────────────────────────────────────────
  if (err.name === 'ValidationError') {
    error.statusCode = 400;
    // Collect all validation messages into a single array
    error.message = Object.values(err.errors).map((e) => e.message);
  }

  // ── JWT errors (caught here as fallback) ─────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    error.statusCode = 401;
    error.message = 'Invalid token. Please log in again.';
  }

  if (err.name === 'TokenExpiredError') {
    error.statusCode = 401;
    error.message = 'Token expired. Please log in again.';
  }

  // ── Send structured error response ───────────────────────────────────────
  res.status(error.statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
