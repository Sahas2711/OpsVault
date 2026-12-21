import { ROLES } from '../../shared/constants.js';
import { User } from './user.model.js';

/**
 * Service-layer access to user facts for other modules.
 * Other modules use this instead of importing the User model.
 */
export function createUserLookup() {
  return {
    async exists(userId) {
      const found = await User.exists({ _id: userId });
      return Boolean(found);
    },

    async isEngineer(userId) {
      const user = await User.findById(userId).select('role').lean();
      return Boolean(user && user.role === ROLES.ENGINEER);
    },
  };
}
