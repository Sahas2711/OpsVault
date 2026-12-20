#!/usr/bin/env node
/**
 * Explicit Admin setup: npm run seed:admin
 * Reads ADMIN_EMAIL and ADMIN_PASSWORD from the environment. Fails safely when
 * configuration is missing. Never logs the password.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createLogger } from '../src/config/logger.js';
import { loadAdminSeedConfig } from '../src/config/seedEnv.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { ensureAdminAccount } from '../src/modules/users/adminSeed.service.js';

const here = dirname(fileURLToPath(import.meta.url));

async function main() {
  dotenv.config({
    path: [resolve(here, '../../.env'), resolve(here, '../.env')],
    quiet: true,
  });
  const config = loadAdminSeedConfig(process.env);
  const logger = createLogger(config.logLevel);
  await connectDatabase(config.mongodbUri, { logger });
  await ensureAdminAccount(config, { logger });
  await disconnectDatabase();
  logger.info('seed.admin_done');
}

main().catch((error) => {
  const logger = createLogger('error');
  logger.error('seed.admin_failed', { errorName: error?.name, message: error?.message });
  process.exit(1);
});
