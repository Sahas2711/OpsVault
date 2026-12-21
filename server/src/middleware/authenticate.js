import { verifyAccessToken } from '../modules/auth/token.js';
import { User } from '../modules/users/user.model.js';
import { unauthorized } from '../shared/errors.js';

/**
 * Require a valid Bearer JWT and load the current user from MongoDB.
 * The role always comes from the database, never from the token claims.
 */
export function createAuthenticate({ config }) {
  return async function authenticate(req, res, next) {
    try {
      const header = req.get('authorization') ?? '';
      const match = /^Bearer\s+(\S+)$/i.exec(header);
      if (!match) {
        return next(unauthorized());
      }

      let payload;
      try {
        payload = verifyAccessToken(match[1], config);
      } catch {
        return next(unauthorized('Authentication token is invalid or expired'));
      }

      let user;
      try {
        user = await User.findById(payload.sub).select('name email role').lean();
      } catch {
        user = null;
      }
      if (!user) {
        return next(unauthorized('Authentication token is invalid or expired'));
      }

      req.user = {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      };
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
