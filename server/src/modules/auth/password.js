import bcrypt from 'bcryptjs';
import { badRequest } from '../../shared/errors.js';

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

// Valid bcrypt hash used only to keep login timing similar for unknown emails.
const DUMMY_HASH = '$2b$10$/ZelSTMz2d7UC2IObqM3QOYnwP9.tCTZ.i5OqmwSJO61AnyOiyeH6';

/**
 * Password policy validation. Returns a list of field errors (empty = valid).
 */
export function validatePassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return [{ field: 'password', message: 'Password is required' }];
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return [
      {
        field: 'password',
        message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
      },
    ];
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return [
      {
        field: 'password',
        message: `Password must be at most ${PASSWORD_MAX_LENGTH} characters`,
      },
    ];
  }
  return [];
}

export function assertValidPassword(password) {
  const problems = validatePassword(password);
  if (problems.length > 0) throw badRequest(problems);
}

export async function hashPassword(password, rounds) {
  return bcrypt.hash(password, rounds);
}

export async function verifyPassword(password, hash) {
  if (typeof hash !== 'string' || hash.length === 0) {
    // Compare against the dummy hash anyway to avoid a fast-fail timing signal.
    await bcrypt.compare(String(password ?? ''), DUMMY_HASH);
    return false;
  }
  return bcrypt.compare(password, hash);
}
