/**
 * Central MongoDB connection module.
 *
 * One connection and one connection promise are cached at module scope. This
 * keeps serverless instances (Vercel) from opening a new pool on every request
 * and makes concurrent cold-start requests share one connection attempt.
 */
import mongoose from 'mongoose';

let connectionPromise = null;
let transactionSupport = null;

mongoose.set('strictQuery', true);
// Queries fail fast with a clear error when the database is not connected.
mongoose.set('bufferCommands', false);

export const CONNECTION_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connect to MongoDB and reuse the cached connection on later calls.
 * A failed attempt is cleared so that a later call can try again.
 */
export async function connectDatabase(uri, options = {}) {
  const { logger } = options;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose
    .connect(uri, {
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    })
    .then((instance) => {
      transactionSupport = null;
      logger?.info('database.connected', {
        connectionState: CONNECTION_STATES[instance.connection.readyState],
      });
      return instance.connection;
    })
    .catch((error) => {
      connectionPromise = null;
      transactionSupport = null;
      throw error;
    });

  return connectionPromise;
}

export function getConnectionState() {
  return CONNECTION_STATES[mongoose.connection.readyState] ?? 'unknown';
}

export async function pingDatabase(timeoutMs = 3000) {
  if (mongoose.connection.readyState !== 1) return false;
  let timer;
  try {
    await Promise.race([
      mongoose.connection.db.admin().command({ ping: 1 }),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('ping timeout')), timeoutMs);
      }),
    ]);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Transactions need a replica set or a sharded cluster. The result is cached
 * for the life of the connection.
 */
export async function supportsTransactions() {
  if (transactionSupport !== null) return transactionSupport;
  if (mongoose.connection.readyState !== 1) return false;
  try {
    const hello = await mongoose.connection.db.admin().command({ hello: 1 });
    transactionSupport = Boolean(hello.setName || hello.msg === 'isdbgrid');
  } catch {
    transactionSupport = false;
  }
  return transactionSupport;
}

export async function disconnectDatabase() {
  connectionPromise = null;
  transactionSupport = null;
  await mongoose.disconnect();
}

/** Test helper: clear cached promise and support flag without a driver call. */
export function resetDatabaseCache() {
  connectionPromise = null;
  transactionSupport = null;
}
