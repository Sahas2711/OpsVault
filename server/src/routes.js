import { Router } from 'express';
import { createAuthenticate } from './middleware/authenticate.js';
import { authorize } from './middleware/authorize.js';
import { createAuthService } from './modules/auth/auth.service.js';
import { createAuthController } from './modules/auth/auth.controller.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createUserService } from './modules/users/user.service.js';
import { createUserController } from './modules/users/user.controller.js';
import { createUserRouter } from './modules/users/user.routes.js';
import { createUserLookup } from './modules/users/user.lookup.js';
import { createServiceService } from './modules/services/service.service.js';
import { createServiceController } from './modules/services/service.controller.js';
import { createServiceRouter } from './modules/services/service.routes.js';
import { createServiceLookup } from './modules/services/service.lookup.js';
import { createIncidentQueryService } from './modules/incidents/incident.query.js';
import { createIncidentService } from './modules/incidents/incident.service.js';
import { createIncidentController } from './modules/incidents/incident.controller.js';
import { createIncidentRouter } from './modules/incidents/incident.routes.js';
import { createInvestigationService } from './modules/investigation/investigation.service.js';
import { createInvestigationController } from './modules/investigation/investigation.controller.js';
import { createInvestigationRouter } from './modules/investigation/investigation.routes.js';
import { createRunbookQueryService } from './modules/runbooks/runbook.query.js';
import { createRunbookService } from './modules/runbooks/runbook.service.js';
import { createRunbookController } from './modules/runbooks/runbook.controller.js';
import { createRunbookRouter } from './modules/runbooks/runbook.routes.js';
import { createSimilarityService } from './modules/intelligence/similarity.service.js';
import { createIntelligenceController } from './modules/intelligence/intelligence.controller.js';
import { createIntelligenceRouter } from './modules/intelligence/intelligence.routes.js';
import { createAnalyticsService } from './modules/analytics/analytics.service.js';
import { createAnalyticsController } from './modules/analytics/analytics.controller.js';
import { createAnalyticsRouter } from './modules/analytics/analytics.routes.js';
import { createReviewService } from './modules/reviews/review.service.js';
import { createReviewController } from './modules/reviews/review.controller.js';
import { createReviewRouter } from './modules/reviews/review.routes.js';

/**
 * Compose the versioned API router from domain modules.
 * This file is the composition root for module services and controllers.
 */
export function createApiRouter(deps) {
  const router = Router();
  router.use(deps.limiters.general);

  const authenticate = createAuthenticate({ config: deps.config });

  const userLookup = createUserLookup();
  const serviceLookup = createServiceLookup();
  const incidentQuery = createIncidentQueryService();
  const runbookQuery = createRunbookQueryService();

  const authService = createAuthService({ config: deps.config });
  const userService = createUserService();
  const serviceService = createServiceService({ userLookup, incidentQuery });
  const incidentService = createIncidentService({ serviceLookup, userLookup, runbookQuery });
  const investigationService = createInvestigationService({ userLookup });
  const runbookService = createRunbookService({ serviceLookup, incidentQuery });
  const similarityService = createSimilarityService({ incidentQuery, runbookQuery });
  const analyticsService = createAnalyticsService({ incidentQuery, serviceLookup });
  const reviewService = createReviewService({ incidentQuery, userLookup });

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

  router.use(
    '/incidents',
    createIncidentRouter({
      controller: createIncidentController({ incidentService }),
      authenticate,
      authorize,
    }),
  );

  router.use(
    '/incidents',
    createInvestigationRouter({
      controller: createInvestigationController({ investigationService }),
      authenticate,
      authorize,
    }),
  );

  router.use(
    '/incidents',
    createIntelligenceRouter({
      controller: createIntelligenceController({ similarityService }),
      authenticate,
    }),
  );

  router.use(
    '/analytics',
    createAnalyticsRouter({
      controller: createAnalyticsController({ analyticsService }),
      authenticate,
    }),
  );

  router.use(
    '/',
    createReviewRouter({
      controller: createReviewController({ reviewService }),
      authenticate,
      authorize,
    }),
  );

  router.use(
    '/runbooks',
    createRunbookRouter({
      controller: createRunbookController({ runbookService }),
      authenticate,
      authorize,
    }),
  );

  return router;
}
