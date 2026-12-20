import { ROLES } from '../../shared/constants.js';
import { hashPassword } from '../auth/password.js';
import { User } from './user.model.js';

/**
 * Create the initial Admin from explicit configuration, or promote an existing
 * account with the same email. Idempotent and safe to run more than once.
 */
export async function ensureAdminAccount({ email, password, bcryptRounds }, options = {}) {
  const { logger } = options;
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    if (existing.role !== ROLES.ADMIN) {
      existing.role = ROLES.ADMIN;
      await existing.save();
      logger?.info('seed.admin_promoted', { email: normalizedEmail });
      return { created: false, promoted: true, email: normalizedEmail };
    }
    logger?.info('seed.admin_exists', { email: normalizedEmail });
    return { created: false, promoted: false, email: normalizedEmail };
  }

  const passwordHash = await hashPassword(password, bcryptRounds);
  await User.create({
    name: 'OpsVault Admin',
    email: normalizedEmail,
    passwordHash,
    role: ROLES.ADMIN,
  });
  logger?.info('seed.admin_created', { email: normalizedEmail });
  return { created: true, promoted: false, email: normalizedEmail };
}
