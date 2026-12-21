import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { ROLES } from '../../shared/constants.js';
import { validate } from '../../middleware/validate.js';
import {
  createIncidentSchema,
  incidentDetailQuerySchema,
  incidentEventsQuerySchema,
  incidentIdParamsSchema,
  incidentTransitionSchema,
  listIncidentsQuerySchema,
  updateIncidentSchema,
} from './incident.validator.js';

export function createIncidentRouter({ controller, authenticate, authorize }) {
  const router = Router();
  const canWrite = [authenticate, authorize(ROLES.ENGINEER, ROLES.ADMIN)];

  router.get(
    '/',
    authenticate,
    validate({ query: listIncidentsQuerySchema }),
    asyncHandler(controller.list),
  );

  router.post(
    '/',
    ...canWrite,
    validate({ body: createIncidentSchema }),
    asyncHandler(controller.create),
  );

  router.get(
    '/:incidentId',
    authenticate,
    validate({ params: incidentIdParamsSchema, query: incidentDetailQuerySchema }),
    asyncHandler(controller.get),
  );

  router.patch(
    '/:incidentId',
    ...canWrite,
    validate({ params: incidentIdParamsSchema, body: updateIncidentSchema }),
    asyncHandler(controller.update),
  );

  router.post(
    '/:incidentId/transitions',
    ...canWrite,
    validate({ params: incidentIdParamsSchema, body: incidentTransitionSchema }),
    asyncHandler(controller.transition),
  );

  router.get(
    '/:incidentId/events',
    authenticate,
    validate({ params: incidentIdParamsSchema, query: incidentEventsQuerySchema }),
    asyncHandler(controller.events),
  );

  return router;
}
