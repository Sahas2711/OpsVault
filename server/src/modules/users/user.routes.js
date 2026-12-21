import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { ROLES } from '../../shared/constants.js';
import { validate } from '../../middleware/validate.js';
import {
  listUsersQuerySchema,
  updateRoleBodySchema,
  userIdParamsSchema,
} from './user.validator.js';

export function createUserRouter({ controller, authenticate, authorize }) {
  const router = Router();

  router.get('/assignable', authenticate, asyncHandler(controller.assignable));

  router.get(
    '/',
    authenticate,
    authorize(ROLES.ADMIN),
    validate({ query: listUsersQuerySchema }),
    asyncHandler(controller.list),
  );

  router.patch(
    '/:userId/role',
    authenticate,
    authorize(ROLES.ADMIN),
    validate({ params: userIdParamsSchema, body: updateRoleBodySchema }),
    asyncHandler(controller.changeRole),
  );

  return router;
}
