/**
 * Environment configuration loading and validation.
 *
 * All configuration comes from environment variables. Error messages name the
 * failing configuration keys only. They never include values.
 */

const NODE_ENVS = ['development', 'test', 'production'];
const LOG_LEVELS = ['debug', 'info', 'warn', 'error', 'silent'];
const DURATION_PATTERN = /^\d+(ms|s|m|h|d)?$/;

export class ConfigError extends Error {
  constructor(keys) {
    const unique = [...new Set(keys)];
    super(`Missing or invalid configuration: ${unique.join(', ')}`);
    this.name = 'ConfigError';
    this.keys = unique;
  }
}

function readString(source, key) {
  const value = source[key];
  if (typeof value !== 'string') return '';
  return value.trim();
}

function readInt(source, key, { fallback, min, max }) {
  const raw = readString(source, key);
  if (raw === '') return fallback;
  if (!/^\d+$/.test(raw)) return NaN;
  const value = Number(raw);
  if (value < min || value > max) return NaN;
  return value;
}

function parseOrigins(raw) {
  const origins = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  for (const origin of origins) {
    try {
      const url = new URL(origin);
      if (!['http:', 'https:'].includes(url.protocol)) return null;
      if (url.origin !== origin) return null;
    } catch {
      return null;
    }
  }
  return origins;
}

/**
 * Validate and normalize configuration from an environment-like object.
 * Throws ConfigError that lists only the invalid or missing key names.
 */
export function loadEnv(source = process.env) {
  const problems = [];

  const nodeEnv = readString(source, 'NODE_ENV') || 'development';
  if (!NODE_ENVS.includes(nodeEnv)) problems.push('NODE_ENV');

  const port = readInt(source, 'PORT', { fallback: 5000, min: 1, max: 65535 });
  if (Number.isNaN(port)) problems.push('PORT');

  const mongodbUri = readString(source, 'MONGODB_URI');
  if (!/^mongodb(\+srv)?:\/\/\S+/.test(mongodbUri)) problems.push('MONGODB_URI');

  const jwtSecret = readString(source, 'JWT_SECRET');
  if (jwtSecret.length < 32) problems.push('JWT_SECRET');

  const jwtExpiresIn = readString(source, 'JWT_EXPIRES_IN');
  if (!DURATION_PATTERN.test(jwtExpiresIn) || Number.parseInt(jwtExpiresIn, 10) <= 0) {
    problems.push('JWT_EXPIRES_IN');
  }

  const clientOrigin = readString(source, 'CLIENT_ORIGIN');
  const clientOrigins = clientOrigin ? parseOrigins(clientOrigin) : null;
  if (!clientOrigins || clientOrigins.length === 0) problems.push('CLIENT_ORIGIN');

  const logLevel = readString(source, 'LOG_LEVEL') || (nodeEnv === 'test' ? 'silent' : 'info');
  if (!LOG_LEVELS.includes(logLevel)) problems.push('LOG_LEVEL');

  const bcryptRounds = readInt(source, 'BCRYPT_ROUNDS', { fallback: 12, min: 4, max: 15 });
  if (Number.isNaN(bcryptRounds)) problems.push('BCRYPT_ROUNDS');

  const rateLimitWindowMs = readInt(source, 'RATE_LIMIT_WINDOW_MS', {
    fallback: 900000,
    min: 1000,
    max: 86400000,
  });
  if (Number.isNaN(rateLimitWindowMs)) problems.push('RATE_LIMIT_WINDOW_MS');

  const rateLimitMax = readInt(source, 'RATE_LIMIT_MAX', { fallback: 300, min: 1, max: 100000 });
  if (Number.isNaN(rateLimitMax)) problems.push('RATE_LIMIT_MAX');

  if (problems.length > 0) {
    throw new ConfigError(problems);
  }

  return Object.freeze({
    nodeEnv,
    isProduction: nodeEnv === 'production',
    isTest: nodeEnv === 'test',
    port,
    mongodbUri,
    jwtSecret,
    jwtExpiresIn,
    clientOrigins: Object.freeze(clientOrigins),
    logLevel,
    bcryptRounds,
    rateLimitWindowMs,
    rateLimitMax,
  });
}
