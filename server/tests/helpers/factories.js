import bcrypt from 'bcryptjs';
import { ROLES } from '../../src/shared/constants.js';
import { signAccessToken } from '../../src/modules/auth/token.js';
import { User } from '../../src/modules/users/user.model.js';
import { makeConfig } from './env.js';

export const DEFAULT_PASSWORD = 'Correct-Horse-Battery-9';

export async function createUser({
  name = 'Test User',
  email,
  role = ROLES.VIEWER,
  password = DEFAULT_PASSWORD,
} = {}) {
  const passwordHash = await bcrypt.hash(password, 4);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
  });
  return { user, password, id: String(user._id) };
}

export function tokenFor(userOrId, overrides = {}) {
  const id = typeof userOrId === 'string' ? userOrId : String(userOrId._id);
  return signAccessToken(id, makeConfig(overrides));
}

export async function createAdmin(email = 'admin@opsvault.invalid') {
  return createUser({ name: 'Admin User', email, role: ROLES.ADMIN });
}

export async function createEngineer(email = 'engineer@opsvault.invalid') {
  return createUser({ name: 'Engineer User', email, role: ROLES.ENGINEER });
}

export async function createViewer(email = 'viewer@opsvault.invalid') {
  return createUser({ name: 'Viewer User', email, role: ROLES.VIEWER });
}
