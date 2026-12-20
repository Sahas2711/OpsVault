import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase, resetDatabaseCache } from '../../src/config/database.js';
import { TEST_MONGO_URI } from './env.js';

export async function connectTestDatabase() {
  if (mongoose.connection.readyState !== 1) {
    resetDatabaseCache();
    await connectDatabase(TEST_MONGO_URI);
  }
}

export async function clearDatabase() {
  const { collections } = mongoose.connection;
  for (const name of Object.keys(collections)) {
    await collections[name].deleteMany({});
  }
}

export async function disconnectTestDatabase() {
  await disconnectDatabase();
}
