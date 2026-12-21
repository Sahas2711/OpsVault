import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { ROLES } from '../../shared/constants.js';
import { validate } from '../../middleware/validate.js';
import {
  createReviewSchema,
  incidentIdParamsSchema,
  reviewActionCreateSchema,
  reviewActionParamsSchema,
  reviewActionUpdateSchema,
  reviewIdParamsSchema,
  updateReviewSchema,
} from './review.validator.js';

/**
 * Post-incident review routes (stretch Module H). Paths are relative to
 * /api/v1, so this router mounts at '/'.
 */
export function createReviewRouter({ controller, authenticate, authorize }) {
  const router = Router();
  const canWrite = [authenticate, authorize(ROLES.ENGINEER, ROLES.ADMIN)];

  router.get(
    '/incidents/:incidentId/review',
    authenticate,
    validate({ params: incidentIdParamsSchema }),
    asyncHandler(controller.get),
  );

  router.post(
    '/incidents/:incidentId/review',
    ...canWrite,
    validate({ params: incidentIdParamsSchema, body: createReviewSchema }),
    asyncHandler(controller.create),
  );

  router.patch(
    '/reviews/:reviewId',
    ...canWrite,
    validate({ params: reviewIdParamsSchema, body: updateReviewSchema }),
    asyncHandler(controller.update),
  );

  router.post(
    '/reviews/:reviewId/actions',
    ...canWrite,
    validate({ params: reviewIdParamsSchema, body: reviewActionCreateSchema }),
    asyncHandler(controller.addAction),
  );

  router.patch(
    '/reviews/:reviewId/actions/:actionId',
    ...canWrite,
    validate({ params: reviewActionParamsSchema, body: reviewActionUpdateSchema }),
    asyncHandler(controller.updateAction),
  );

  return router;
}
