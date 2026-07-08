import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://Hoanghuy1005:Huy0374675671@huy.hnzct.mongodb.net/?appName=Huy';

/**
 * Establishes the MongoDB connection.
 * Called once at startup from server.ts — subsequent operations
 * reuse the single connection pool managed by Mongoose.
 */
export const connectDB = async (): Promise<void> => {
  await mongoose.connect(MONGODB_URI, {
    // Mongoose 8+ defaults are sensible; keeping these explicit for clarity
    serverSelectionTimeoutMS: 5000, // Fail fast if DB unreachable
    socketTimeoutMS: 45000,
  });

  console.log('✅ Connected to MongoDB successfully');
};

/**
 * Cleanly closes the MongoDB connection.
 * Called during graceful shutdown in server.ts.
 */
export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
};
