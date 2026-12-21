import { ConfigError } from './env.js';
import { validatePassword } from '../modules/auth/password.js';

/**
 * Configuration for the explicit Admin seed operation.
 * Fails safely when ADMIN_EMAIL or ADMIN_PASSWORD is missing or invalid.
 * Never creates a hard-coded fallback account.
 */
export function loadAdminSeedConfig(source = process.env) {
  const problems = [];
  const read = (key) => (typeof source[key] === 'string' ? source[key].trim() : '');

  const mongodbUri = read('MONGODB_URI');
  if (!/^mongodb(\+srv)?:\/\/\S+/.test(mongodbUri)) problems.push('MONGODB_URI');

  const email = read('ADMIN_EMAIL').toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push('ADMIN_EMAIL');

  const password = typeof source.ADMIN_PASSWORD === 'string' ? source.ADMIN_PASSWORD : '';
  if (validatePassword(password).length > 0) problems.push('ADMIN_PASSWORD');

  const rawRounds = read('BCRYPT_ROUNDS');
  let bcryptRounds = 12;
  if (rawRounds !== '') {
    if (!/^\d+$/.test(rawRounds) || Number(rawRounds) < 4 || Number(rawRounds) > 15) {
      problems.push('BCRYPT_ROUNDS');
    } else {
      bcryptRounds = Number(rawRounds);
    }
  }

  if (problems.length > 0) {
    throw new ConfigError(problems);
  }

  return Object.freeze({
    mongodbUri,
    email,
    password,
    bcryptRounds,
    logLevel: read('LOG_LEVEL') || 'info',
  });
}
