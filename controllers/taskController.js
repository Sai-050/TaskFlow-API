/**
 * controllers/taskController.js – Task CRUD Controller
 * ======================================================
 * Full Create / Read / Update / Delete handlers for tasks.
 * Every route is PROTECTED – only the task owner can
 * access, modify, or delete their own tasks.
 *
 * Routes handled:
 *   GET    /api/v1/tasks          → getAllTasks
 *   POST   /api/v1/tasks          → createTask
 *   GET    /api/v1/tasks/:id      → getTaskById
 *   PUT    /api/v1/tasks/:id      → updateTask
 *   DELETE /api/v1/tasks/:id      → deleteTask
 */

const Task = require('../models/Task');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all tasks for the authenticated user (with filtering & sorting)
// @route   GET /api/v1/tasks
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getAllTasks = async (req, res, next) => {
  try {
    // ── Build query filters ───────────────────────────────────────────────
    const filter = { owner: req.user._id, isActive: true };

    // Optional: filter by status  (?status=todo)
    if (req.query.status) filter.status = req.query.status;

    // Optional: filter by priority  (?priority=high)
    if (req.query.priority) filter.priority = req.query.priority;

    // ── Pagination ────────────────────────────────────────────────────────
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // ── Sorting: default newest first ─────────────────────────────────────
    const sortField = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.order === 'asc' ? 1 : -1;
    const sort = { [sortField]: sortOrder };

    // ── Execute query ─────────────────────────────────────────────────────
    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Task.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      count: tasks.length,
      data: { tasks },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get a single task by ID
// @route   GET /api/v1/tasks/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isActive: true,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to view it.',
      });
    }

    res.status(200).json({ success: true, data: { task } });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new task
// @route   POST /api/v1/tasks
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      tags,
      owner: req.user._id, // Automatically link to the authenticated user
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update an existing task
// @route   PUT /api/v1/tasks/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateTask = async (req, res, next) => {
  try {
    // ── Whitelist updatable fields to prevent mass-assignment ─────────────
    const allowedUpdates = ['title', 'description', 'status', 'priority', 'dueDate', 'tags'];
    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update.',
      });
    }

    // Find and update in one atomic operation (owner check included in query)
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id, isActive: true },
      { $set: updates },
      {
        new: true,              // Return the updated document
        runValidators: true,    // Run Mongoose schema validators on update
      }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to update it.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a task (soft delete via isActive flag)
// @route   DELETE /api/v1/tasks/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const deleteTask = async (req, res, next) => {
  try {
    // Soft-delete: set isActive = false instead of physically removing the document.
    // This preserves data integrity and enables audit trails.
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id, isActive: true },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to delete it.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
