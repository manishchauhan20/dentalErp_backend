import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 1500 });
    console.log('MongoDB connected');
  } catch (error) {
    console.warn(`MongoDB not connected, using memory fallback: ${error.message}`);
  }
}

export function databaseStatus() {
  return mongoose.connection.readyState === 1 ? 'mongodb' : 'memory-fallback';
}
