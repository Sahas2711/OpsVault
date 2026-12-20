# Backend Architecture
## Suggested structure
```text
server/
  src/
    app.js
    server.js
    config/        env.js, database.js, cors.js
    modules/
      auth/        auth.routes.js, auth.controller.js, auth.service.js, auth.validator.js
      users/       user.routes.js, user.controller.js, user.service.js
      services/    service.routes.js, service.controller.js, service.service.js, service.model.js
      incidents/   incident.routes.js, incident.controller.js, incident.service.js, incident.model.js
      investigation/ investigation.service.js, investigation.validator.js
      intelligence/ similarity.service.js, recurrence.service.js
      runbooks/    runbook.routes.js, runbook.controller.js, runbook.service.js, runbook.model.js
      analytics/   analytics.service.js (stretch)
      reviews/     review.service.js, review.model.js (stretch)
      audit/       incident-event.model.js, audit.service.js
    middleware/    authenticate.js, authorize.js, validate.js, rateLimit.js, errorHandler.js, requestId.js
    shared/        errors/, pagination/, logger/, constants/
    tests/
```
## Layer responsibilities
- Routes: HTTP method/path and middleware composition only.
- Middleware: authentication, permission check, validation dispatch, rate limiting, request ID.
- Controllers: parse validated inputs, call service, set status/envelope.
- Services: business rules, orchestration, transactions, concurrency and audit.
- Models: schema, indexes, basic persistence constraints.
- Validators: explicit request allow-lists and field constraints.
- Utilities: pagination parser, safe DTO mapper, logger and domain errors.

## Dependency rules
Controllers depend on services; services may depend on models and exported service interfaces; models never import controllers. Shared utilities must not depend on feature modules. No circular module dependencies.
