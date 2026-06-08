/**
 * middleware/auth.js – JWT Authentication Middleware
 * ====================================================
 * Protects routes by verifying the Bearer token
 * in the Authorization header and attaching the
 * authenticated user to req.user.
 *
 * Usage: router.get('/protected', protect, handler)
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect – Verify JWT and attach user to request
 * @middleware
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // ── 1. Extract token from Authorization header ────────────────────────────
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    // ── 2. Verify the token ───────────────────────────────────────────────────
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      // Differentiate between expired and invalid tokens
      const message =
        jwtError.name === 'TokenExpiredError'
          ? 'Token has expired. Please log in again.'
          : 'Invalid token. Please log in again.';

      return res.status(401).json({ success: false, message });
    }

    // ── 3. Fetch the user from DB (confirms they still exist & are active) ────
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Your account has been deactivated. Contact support.',
      });
    }

    // ── 4. Attach user to request object ─────────────────────────────────────
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * authorise – Role-based access control (RBAC) middleware factory
 * Usage: router.delete('/admin', protect, authorise('admin'), handler)
 * @param {...string} roles – Allowed role strings
 */
const authorise = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorised to access this resource.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorise };
