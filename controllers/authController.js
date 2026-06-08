/**
 * controllers/authController.js – Authentication Controller
 * ===========================================================
 * Handles user registration and login.
 * All handlers are async/await with try/catch delegation to
 * the global error handler via next(error).
 *
 * Routes handled:
 *   POST /api/v1/auth/register  → register
 *   POST /api/v1/auth/login     → login
 *   GET  /api/v1/auth/me        → getMe  (protected)
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ── Utility: sign a JWT token ─────────────────────────────────────────────────
/**
 * generateToken – Creates a signed JWT for the given user id.
 * @param {string} id – MongoDB ObjectId of the user
 * @returns {string} Signed JWT string
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// ── Utility: build the standard auth response payload ────────────────────────
/**
 * sendTokenResponse – Sends user data + token in a unified format.
 * @param {object} user       – Mongoose User document
 * @param {number} statusCode – HTTP status code to send
 * @param {object} res        – Express response object
 */
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if email is already taken
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Create user (password hashed by pre-save hook in User model)
    const user = await User.create({ name, email, password });

    // Respond with token + user info (201 Created)
    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Login an existing user
// @route   POST /api/v1/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Explicitly select password (excluded by default via `select: false`)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      // Return a generic message to prevent email enumeration attacks
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Compare candidate password with stored hash
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    // Respond with token + user info (200 OK)
    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get currently authenticated user profile
// @route   GET /api/v1/auth/me
// @access  Private (requires Bearer token)
// ─────────────────────────────────────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    // req.user is populated by the protect middleware
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
