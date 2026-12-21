# Implementation Plan
## Phase A — Foundation
- Initialize Node project and React client.
- Add lint/format/test scripts and environment validation.
- Add MongoDB connection with fail-fast startup.
- Add request ID, security headers, CORS allow-list, central error middleware and pagination helper.
- Create module skeletons and health endpoint.

## Phase B — Authentication
- Create User schema and unique normalized email index.
- Implement register/login/current-user.
- Hash passwords with bcrypt.
- Seed Admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` at explicit setup step; hash password; refuse startup seed if required config missing rather than silently creating known default.
- Add JWT middleware and DB role lookup.
- Add authorization matrix tests before building write endpoints.

## Phase C — Services and incidents
- Implement Service schema and service permission policy after OI-12.
- Implement Incident schema and create/list/detail/update.
- Implement transition service with explicit transition map.
- Implement resolution gate and optimistic version update.
- Persist audit event in same transaction or approved atomic strategy.

## Phase D — Investigation and knowledge
- Add append-only timeline, symptoms, impact, suspected and confirmed causes, actions.
- Add Runbook create/update/search/link.
- Add recurrence query and similarity scoring with factor breakdown.

## Phase E — Quality and release
- Complete test matrix for committed modules.
- Seed labelled simulated data.
- Configure Atlas and production env.
- Deploy API and SPA; run public smoke test.
- Publish README, API docs, CodeZero usage log and demo plan.

## Definition of Done per feature
- Requirement ID linked in PR.
- Validation and authorization included.
- Main and negative tests added.
- Errors use standard envelope.
- No secrets or simulated-data ambiguity.
- Documentation updated.
- CI passes in actual run; do not mark before evidence.
