/**
 * server.js – Application Entry Point
 * =====================================
 * Bootstraps the Express app, connects to MongoDB,
 * and starts listening on the configured port.
 */

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

// ── Load environment variables before anything else ──────────────────────────
dotenv.config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

// ── Connect to MongoDB ────────────────────────────────────────────────────────
connectDB();

// ── Initialise Express ────────────────────────────────────────────────────────
const app = express();

// ── Global Middleware ─────────────────────────────────────────────────────────

// Enable CORS for all origins (restrict in production via an allow-list)
app.use(cors());

// Parse incoming JSON payloads
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: false }));

// HTTP request logger (skip in test environments)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ── Health-check route ────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 TaskFlow API is running',
    version: '1.0.0',
    docs: '/api/v1',
  });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);

// ── 404 – Route not found ─────────────────────────────────────────────────────
app.use(notFound);

// ── Global error handler (must be LAST middleware) ────────────────────────────
app.use(errorHandler);

// ── Start server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(
    `✅  TaskFlow API running in ${process.env.NODE_ENV} mode on port ${PORT}`
  );
});

// ── Graceful shutdown on unhandled promise rejections ────────────────────────
process.on('unhandledRejection', (err) => {
  console.error(`❌  Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = app;
