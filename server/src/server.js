/**
 * Local development entry point.
 * Loads .env, validates configuration, connects to MongoDB and listens.
 * The serverless entry is src/index.js; both use the same app factory.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createLogger } from './config/logger.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

const here = dirname(fileURLToPath(import.meta.url));

async function start() {
  // Root .env first, then server/.env. Existing process variables win.
  dotenv.config({
    path: [resolve(here, '../../.env'), resolve(here, '../.env')],
    quiet: true,
  });

  const config = loadEnv(process.env);
  const logger = createLogger(config.logLevel);

  await connectDatabase(config.mongodbUri, { logger });
  const app = createApp({ config, logger });

  const server = app.listen(config.port, () => {
    logger.info('server.started', { port: config.port, nodeEnv: config.nodeEnv });
  });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info('server.shutting_down', { signal });
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  const logger = createLogger('error');
  logger.error('server.startup_failed', {
    errorName: error?.name,
    message: error?.message,
  });
  process.exit(1);
});
