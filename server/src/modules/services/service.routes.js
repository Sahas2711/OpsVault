import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { ROLES } from '../../shared/constants.js';
import { validate } from '../../middleware/validate.js';
import {
  createServiceSchema,
  listServicesQuerySchema,
  serviceDetailQuerySchema,
  serviceHealthSchema,
  serviceIdParamsSchema,
  updateServiceSchema,
} from './service.validator.js';

/**
 * Service registry routes.
 *
 * OI-12 is unresolved, so the conservative temporary write policy is Admin
 * only. When OI-12 is approved, update SERVICE_WRITE_ROLES only.
 */
export const SERVICE_WRITE_ROLES = Object.freeze([ROLES.ADMIN]);

export function createServiceRouter({ controller, authenticate, authorize }) {
  const router = Router();
  const canWrite = [authenticate, authorize(...SERVICE_WRITE_ROLES)];

  router.get(
    '/',
    authenticate,
    validate({ query: listServicesQuerySchema }),
    asyncHandler(controller.list),
  );

  router.post(
    '/',
    ...canWrite,
    validate({ body: createServiceSchema }),
    asyncHandler(controller.create),
  );

  router.get(
    '/:serviceId',
    authenticate,
    validate({ params: serviceIdParamsSchema, query: serviceDetailQuerySchema }),
    asyncHandler(controller.get),
  );

  router.patch(
    '/:serviceId',
    ...canWrite,
    validate({ params: serviceIdParamsSchema, body: updateServiceSchema }),
    asyncHandler(controller.update),
  );

  router.patch(
    '/:serviceId/health',
    ...canWrite,
    validate({ params: serviceIdParamsSchema, body: serviceHealthSchema }),
    asyncHandler(controller.setHealth),
  );

  return router;
}
