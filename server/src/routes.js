import { Router } from 'express';

/**
 * Compose the versioned API router from domain modules.
 * Modules are added here; app.js keeps only cross-cutting middleware.
 */
export function createApiRouter(deps) {
  const router = Router();
  router.use(deps.limiters.general);
  return router;
}
