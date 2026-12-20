import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { validate } from '../../middleware/validate.js';
import { loginSchema, registerSchema } from './auth.validator.js';

export function createAuthRouter({ controller, authenticate, limiters }) {
  const router = Router();

  router.post(
    '/register',
    limiters.auth,
    validate({ body: registerSchema }),
    asyncHandler(controller.register),
  );
  router.post('/login', limiters.auth, validate({ body: loginSchema }), asyncHandler(controller.login));
  router.get('/me', authenticate, asyncHandler(controller.me));

  return router;
}
