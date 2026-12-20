import { buildPageMeta, parsePagination, parseSort } from '../../shared/pagination.js';
import { conflict, notFound } from '../../shared/errors.js';
import { ROLES } from '../../shared/constants.js';
import { literalContains } from '../../shared/search.js';
import { User } from './user.model.js';
import { toUserDto } from './user.dto.js';

const SORTABLE_FIELDS = ['createdAt', 'name', 'email', 'role'];

export function createUserService() {
  return {
    async listUsers({ query }) {
      const { page, limit, skip } = parsePagination(query);
      const sort = parseSort(query, SORTABLE_FIELDS, 'createdAt');
      const filter = {};
      if (query.role) filter.role = query.role;
      if (query.q) {
        const pattern = literalContains(query.q);
        filter.$or = [{ name: pattern }, { email: pattern }];
      }

      const [total, users] = await Promise.all([
        User.countDocuments(filter),
        User.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      ]);

      return {
        items: users.map(toUserDto),
        meta: buildPageMeta({ total, page, limit }),
      };
    },

    async changeRole({ userId, role }) {
      const user = await User.findById(userId);
      if (!user) {
        throw notFound('User not found');
      }

      if (user.role === ROLES.ADMIN && role !== ROLES.ADMIN) {
        const adminCount = await User.countDocuments({ role: ROLES.ADMIN });
        if (adminCount <= 1) {
          // Temporary safety rule pending OI-08: never leave the platform without an Admin.
          throw conflict('LAST_ADMIN_PROTECTED', 'The last Admin account cannot be demoted');
        }
      }

      if (user.role !== role) {
        user.role = role;
        await user.save();
      }
      return toUserDto(user);
    },

    /** Engineer candidates for incident assignment. Minimal safe fields only. */
    async listAssignable() {
      const engineers = await User.find({ role: ROLES.ENGINEER })
        .select('name role')
        .sort({ name: 1, _id: 1 })
        .lean();
      return engineers.map((user) => ({
        id: String(user._id),
        name: user.name,
        role: user.role,
      }));
    },
  };
}
