import { forbidden, unauthorized } from '../shared/errors.js';

/**
 * Role gate. Default deny: only the listed roles pass.
 * The role comes from req.user, which was loaded from the database.
 */
export function authorize(...allowedRoles) {
  return function authorizeRole(req, res, next) {
    if (!req.user) {
      return next(unauthorized());
    }
    if (allowedRoles.length === 0 || !allowedRoles.includes(req.user.role)) {
      return next(forbidden());
    }
    return next();
  };
}
