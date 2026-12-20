import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { databaseUnavailable } from '../shared/errors.js';

/**
 * Make sure a database connection exists before a route runs. The connection
 * module caches the connection promise, so warm serverless instances reuse
 * one pool.
 */
export function createDatabaseMiddleware({ config, logger }) {
  return async function databaseReady(req, res, next) {
    if (mongoose.connection.readyState === 1) {
      return next();
    }
    try {
      await connectDatabase(config.mongodbUri, { logger });
      return next();
    } catch (error) {
      logger.error('database.connection_failed', {
        requestId: req.id,
        errorName: error?.name,
      });
      return next(databaseUnavailable());
    }
  };
}
