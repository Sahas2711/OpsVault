import { Router } from 'express';
import { createAuthenticate } from './middleware/authenticate.js';
import { authorize } from './middleware/authorize.js';
import { createAuthService } from './modules/auth/auth.service.js';
import { createAuthController } from './modules/auth/auth.controller.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createUserService } from './modules/users/user.service.js';
import { createUserController } from './modules/users/user.controller.js';
import { createUserRouter } from './modules/users/user.routes.js';
import { createServiceService } from './modules/services/service.service.js';
import { createServiceController } from './modules/services/service.controller.js';
import { createServiceRouter } from './modules/services/service.routes.js';

/**
 * Compose the versioned API router from domain modules.
 * This file is the composition root for module services and controllers.
 */
export function createApiRouter(deps) {
  const router = Router();
  router.use(deps.limiters.general);

  const authenticate = createAuthenticate({ config: deps.config });

  const authService = createAuthService({ config: deps.config });
  const userService = createUserService();
  const serviceService = createServiceService();

  router.use(
    '/auth',
    createAuthRouter({
      controller: createAuthController({ authService }),
      authenticate,
      limiters: deps.limiters,
    }),
  );

  router.use(
    '/users',
    createUserRouter({
      controller: createUserController({ userService }),
      authenticate,
      authorize,
    }),
  );

  router.use(
    '/services',
    createServiceRouter({
      controller: createServiceController({ serviceService }),
      authenticate,
      authorize,
    }),
  );

  return router;
}
