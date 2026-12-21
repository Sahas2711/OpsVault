import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { validate } from '../../middleware/validate.js';
import { similarParamsSchema, similarQuerySchema } from './similarity.validator.js';

export function createIntelligenceRouter({ controller, authenticate }) {
  const router = Router();

  router.get(
    '/:incidentId/similar',
    authenticate,
    validate({ params: similarParamsSchema, query: similarQuerySchema }),
    asyncHandler(controller.similar),
  );

  return router;
}
