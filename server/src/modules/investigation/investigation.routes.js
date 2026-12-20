import { Router } from 'express';
import { asyncHandler } from '../../shared/asyncHandler.js';
import { ROLES } from '../../shared/constants.js';
import { validate } from '../../middleware/validate.js';
import {
  actionCreateSchema,
  actionParamsSchema,
  actionUpdateSchema,
  confirmedCauseSchema,
  incidentIdParamsSchema,
  investigationPatchSchema,
  suspectedCauseSchema,
  timelineEntrySchema,
} from '../incidents/incident.validator.js';

/**
 * Investigation routes nested under an incident.
 * Timeline entries are append-only: there is no update or delete route.
 */
export function createInvestigationRouter({ controller, authenticate, authorize }) {
  const router = Router();
  const canWrite = [authenticate, authorize(ROLES.ENGINEER, ROLES.ADMIN)];

  router.post(
    '/:incidentId/timeline',
    ...canWrite,
    validate({ params: incidentIdParamsSchema, body: timelineEntrySchema }),
    asyncHandler(controller.appendTimeline),
  );

  router.patch(
    '/:incidentId/investigation',
    ...canWrite,
    validate({ params: incidentIdParamsSchema, body: investigationPatchSchema }),
    asyncHandler(controller.updateInvestigation),
  );

  router.post(
    '/:incidentId/suspected-causes',
    ...canWrite,
    validate({ params: incidentIdParamsSchema, body: suspectedCauseSchema }),
    asyncHandler(controller.addSuspectedCause),
  );

  router.put(
    '/:incidentId/confirmed-cause',
    ...canWrite,
    validate({ params: incidentIdParamsSchema, body: confirmedCauseSchema }),
    asyncHandler(controller.setConfirmedCause),
  );

  router.post(
    '/:incidentId/actions',
    ...canWrite,
    validate({ params: incidentIdParamsSchema, body: actionCreateSchema }),
    asyncHandler(controller.addAction),
  );

  router.patch(
    '/:incidentId/actions/:actionId',
    ...canWrite,
    validate({ params: actionParamsSchema, body: actionUpdateSchema }),
    asyncHandler(controller.updateAction),
  );

  return router;
}
