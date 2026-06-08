/**
 * routes/taskRoutes.js – Task CRUD Routes
 * =========================================
 * All task routes are PROTECTED by the `protect` middleware.
 * Only authenticated users can access these endpoints,
 * and each user can only interact with their own tasks.
 *
 * Endpoints:
 *   GET    /api/v1/tasks            – List all tasks (paginated, filterable)
 *   POST   /api/v1/tasks            – Create a new task
 *   GET    /api/v1/tasks/:id        – Get a single task by ID
 *   PUT    /api/v1/tasks/:id        – Update a task by ID
 *   DELETE /api/v1/tasks/:id        – Soft-delete a task by ID
 */

const express = require('express');
const { body, param } = require('express-validator');

const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// ── Validation rule sets ──────────────────────────────────────────────────────

/** Validate MongoDB ObjectId route param */
const idParamRule = [
  param('id').isMongoId().withMessage('Invalid task ID format.'),
];

/** Rules for POST /tasks (create) */
const createTaskRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required.')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters.'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),

  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'completed', 'cancelled'])
    .withMessage('Status must be one of: todo, in-progress, completed, cancelled.'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, medium, high, urgent.'),

  body('dueDate')
    .optional({ nullable: true })
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date (e.g., 2025-12-31).')
    .toDate(),

  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array of strings.'),
];

/** Rules for PUT /tasks/:id (update – all fields optional) */
const updateTaskRules = [
  ...idParamRule,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters.'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),

  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'completed', 'cancelled'])
    .withMessage('Status must be one of: todo, in-progress, completed, cancelled.'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be one of: low, medium, high, urgent.'),

  body('dueDate')
    .optional({ nullable: true })
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date.')
    .toDate(),

  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array of strings.'),
];

// ── All routes below require authentication ───────────────────────────────────
router.use(protect);

// GET  /api/v1/tasks
// POST /api/v1/tasks
router
  .route('/')
  .get(getAllTasks)
  .post(createTaskRules, validate, createTask);

// GET    /api/v1/tasks/:id
// PUT    /api/v1/tasks/:id
// DELETE /api/v1/tasks/:id
router
  .route('/:id')
  .get(idParamRule, validate, getTaskById)
  .put(updateTaskRules, validate, updateTask)
  .delete(idParamRule, validate, deleteTask);

module.exports = router;
