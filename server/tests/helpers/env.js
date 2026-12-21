import { createApp } from '../../src/app.js';
import { createLogger } from '../../src/config/logger.js';
import { loadEnv } from '../../src/config/env.js';

export const TEST_MONGO_URI =
  process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/opsvault_test';

export const TEST_JWT_SECRET = 'test-jwt-secret-that-is-at-least-32-characters-long';

export function makeEnv(overrides = {}) {
  return {
    NODE_ENV: 'test',
    PORT: '5000',
    MONGODB_URI: TEST_MONGO_URI,
    JWT_SECRET: TEST_JWT_SECRET,
    JWT_EXPIRES_IN: '30m',
    CLIENT_ORIGIN: 'http://localhost:5173',
    LOG_LEVEL: 'silent',
    BCRYPT_ROUNDS: '4',
    RATE_LIMIT_WINDOW_MS: '60000',
    RATE_LIMIT_MAX: '10000',
    ...overrides,
  };
}

export function makeConfig(overrides = {}) {
  return loadEnv(makeEnv(overrides));
}

export function createTestApp(overrides = {}) {
  const env = makeEnv(overrides);
  const logger = createLogger('silent');
  const app = createApp({ env, logger });
  return { app, config: loadEnv(env), logger };
}
