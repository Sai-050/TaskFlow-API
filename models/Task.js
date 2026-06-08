/**
 * models/Task.js – Task Mongoose Model
 * =======================================
 * Defines the schema for tasks with:
 *  • Owner association (ref → User)
 *  • Priority levels and status enum
 *  • Soft-delete support via isActive flag
 *  • Virtual for overdue detection
 */

const mongoose = require('mongoose');

// ── Schema definition ─────────────────────────────────────────────────────────
const TaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },

    status: {
      type: String,
      enum: {
        values: ['todo', 'in-progress', 'completed', 'cancelled'],
        message: 'Status must be one of: todo, in-progress, completed, cancelled',
      },
      default: 'todo',
    },

    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high', 'urgent'],
        message: 'Priority must be one of: low, medium, high, urgent',
      },
      default: 'medium',
    },

    dueDate: {
      type: Date,
      default: null,
    },

    tags: {
      type: [String],
      default: [],
    },

    // Reference to the user who owns this task
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Index for fast user-specific queries
    },

    isActive: {
      type: Boolean,
      default: true, // Soft-delete flag
    },
  },
  {
    timestamps: true,  // createdAt & updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Virtual: detect if the task is past its due date ─────────────────────────
TaskSchema.virtual('isOverdue').get(function () {
  if (!this.dueDate || this.status === 'completed') return false;
  return new Date() > this.dueDate;
});

// ── Compound index: fast queries for a user's tasks by status ─────────────────
TaskSchema.index({ owner: 1, status: 1 });
TaskSchema.index({ owner: 1, createdAt: -1 });

// ── Clean __v from JSON output ────────────────────────────────────────────────
TaskSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Task', TaskSchema);
