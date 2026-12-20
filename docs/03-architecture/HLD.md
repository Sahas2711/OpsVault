# High-Level Design
## 1. Design summary
OpsVault is a deployable MERN modular monolith. A React SPA calls a versioned Express REST API. The API owns authentication, authorization, validation, lifecycle transitions, similarity scoring and persistence through Mongoose. MongoDB Atlas is the hosted database. No service-to-service network, message broker, cache or external integration is required.

## 2. Logical modules
| Module | Owns | Depends on |
|---|---|---|
| Auth & Users | registration, login, JWT verification, roles | User model, platform security |
| Services | service catalogue and health label | User |
| Incidents | incident CRUD, lifecycle, assignment, list/detail | Services, Users, Investigation, Audit |
| Investigation | timeline, symptoms, impact, causes, actions | Incidents, Users |
| Runbooks | reusable instructions and links | Services, Incidents, Users |
| Intelligence | similarity and recurrence | Incidents, Services |
| Analytics (stretch) | aggregates and MTTR | Incidents |
| Reviews (stretch) | retrospective and follow-up | Incidents, Users |
| Platform | validation, errors, pagination, logging, config | shared middleware/utilities |

## 3. Request lifecycle
1. Express receives request and assigns correlation ID.
2. CORS/security headers and request-size limit apply.
3. Rate limiter applies to authentication and API routes.
4. Authentication middleware verifies JWT and reloads current user role.
5. Route-level authorization checks permission.
6. Validator parses/allow-lists params, query and body.
7. Controller maps HTTP input to service call.
8. Service executes business rules and model operations.
9. Mongoose validates persistence shape; conditional updates enforce concurrency.
10. Controller returns standard success envelope; centralized error middleware maps exceptions to stable API errors.
11. Structured log records outcome without secrets.

## 4. Consistency boundaries
Incident transition, resolution gate, version increment and audit event must be committed as one logical unit. Preferred implementation: MongoDB transaction when Atlas deployment supports replica-set transactions. If transaction support is unavailable, use a single-document conditional update plus an outbox-like audit strategy is not acceptable without documented recovery; validate Atlas configuration before build. This dependency is a deployment gate.

## 5. Deployment view
Frontend and backend may be deployed as separate web services for independent static/API hosting, but remain one application architecture. MongoDB Atlas is external managed persistence, not an application microservice. Hosting provider selection remains open (BDEP-004/OI-10).

## 6. Architectural constraints
No microservices, Kubernetes, Kafka, Redis, external monitoring, email, chat, alerting or paging. The similarity engine is a deterministic in-process service.
