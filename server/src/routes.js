import { Router } from 'express';
import { createAuthenticate } from './middleware/authenticate.js';
import { createAuthService } from './modules/auth/auth.service.js';
import { createAuthController } from './modules/auth/auth.controller.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';

/** Compose the versioned API router from domain modules. */
export function createApiRouter(deps) {
  const router = Router();
  router.use(deps.limiters.general);

  const authenticate = createAuthenticate({ config: deps.config });
  const authService = createAuthService({ config: deps.config });

  router.use(
    '/auth',
    createAuthRouter({
      controller: createAuthController({ authService }),
      authenticate,
      limiters: deps.limiters,
    }),
  );

  return router;
}
