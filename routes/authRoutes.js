/**
 * routes/authRoutes.js – Authentication Routes
 * ==============================================
 * Defines all /api/v1/auth endpoints and attaches
 * the relevant validation rules + controller handlers.
 *
 * Endpoints:
 *   POST /api/v1/auth/register  – Create a new user account
 *   POST /api/v1/auth/login     – Authenticate & receive a JWT
 *   GET  /api/v1/auth/me        – Get current user profile (protected)
 */

const express = require('express');
const { body } = require('express-validator');

const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// ── Validation rule sets ──────────────────────────────────────────────────────

/** Rules for POST /register */
const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required.')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters.'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.')
    .matches(/\d/).withMessage('Password must contain at least one number.'),
];

/** Rules for POST /login */
const loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required.'),
];

// ── Route definitions ─────────────────────────────────────────────────────────

// POST /api/v1/auth/register
router.post('/register', registerRules, validate, register);

// POST /api/v1/auth/login
router.post('/login', loginRules, validate, login);

// GET  /api/v1/auth/me  (protected)
router.get('/me', protect, getMe);

module.exports = router;
