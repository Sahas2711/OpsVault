import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';

export function createAnalyticsRouter({ controller, authenticate }) {
  const router = Router();

  // PR-ANL-007: all authenticated roles can read analytics.
  router.get('/summary', authenticate, asyncHandler(controller.summary));

  return router;
}
