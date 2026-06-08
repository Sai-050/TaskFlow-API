/**
 * config/db.js – MongoDB Connection
 * ====================================
 * Establishes a Mongoose connection to MongoDB.
 * Called once at server startup.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 8+ has these options enabled by default,
      // but we set them explicitly for clarity.
      serverSelectionTimeoutMS: 5000, // Fail fast if MongoDB is unreachable
    });

    console.log(
      `✅  MongoDB connected: ${conn.connection.host} → DB: ${conn.connection.name}`
    );
  } catch (error) {
    console.error(`❌  MongoDB connection error: ${error.message}`);
    // Exit process so the container/PM2 can restart it
    process.exit(1);
  }
};

module.exports = connectDB;
