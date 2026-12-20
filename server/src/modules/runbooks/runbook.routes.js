import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { ROLES } from '../../shared/constants.js';
import { validate } from '../../middleware/validate.js';
import {
  createRunbookSchema,
  listRunbooksQuerySchema,
  runbookIdParamsSchema,
  updateRunbookSchema,
} from './runbook.validator.js';

export function createRunbookRouter({ controller, authenticate, authorize }) {
  const router = Router();
  const canWrite = [authenticate, authorize(ROLES.ENGINEER, ROLES.ADMIN)];

  router.get(
    '/',
    authenticate,
    validate({ query: listRunbooksQuerySchema }),
    asyncHandler(controller.list),
  );

  router.post(
    '/',
    ...canWrite,
    validate({ body: createRunbookSchema }),
    asyncHandler(controller.create),
  );

  router.get(
    '/:runbookId',
    authenticate,
    validate({ params: runbookIdParamsSchema }),
    asyncHandler(controller.get),
  );

  router.patch(
    '/:runbookId',
    ...canWrite,
    validate({ params: runbookIdParamsSchema, body: updateRunbookSchema }),
    asyncHandler(controller.update),
  );

  return router;
}
