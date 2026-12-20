import { AppError, duplicate, unauthorized } from '../../shared/errors.js';
import { ROLES } from '../../shared/constants.js';
import { hashPassword, verifyPassword } from './password.js';
import { signAccessToken } from './token.js';
import { User } from '../users/user.model.js';
import { toUserDto } from '../users/user.dto.js';

export function createAuthService({ config }) {
  return {
    /** Register a new account. The role is always Viewer. */
    async register({ name, email, password }) {
      const existing = await User.findOne({ email }).select('_id').lean();
      if (existing) {
        throw duplicate('Email is already registered');
      }
      const passwordHash = await hashPassword(password, config.bcryptRounds);
      try {
        const user = await User.create({
          name,
          email,
          passwordHash,
          role: ROLES.VIEWER,
        });
        return toUserDto(user);
      } catch (error) {
        if (error?.code === 11000) {
          throw duplicate('Email is already registered');
        }
        throw error;
      }
    },

    /** Authenticate with email and password. Returns a token and safe user. */
    async login({ email, password }) {
      const user = await User.findOne({ email }).select('+passwordHash');
      const valid = await verifyPassword(password ?? '', user?.passwordHash);
      if (!user || !valid) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
      }
      const token = signAccessToken(user._id, config);
      return {
        token,
        tokenType: 'Bearer',
        expiresIn: config.jwtExpiresIn,
        user: toUserDto(user),
      };
    },

    async getCurrentUser(userId) {
      const user = await User.findById(userId);
      if (!user) throw unauthorized();
      return toUserDto(user);
    },
  };
}
