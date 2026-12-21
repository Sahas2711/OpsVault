# Architecture Decision Records
## ADR-001 — MERN modular monolith
- Status: Accepted by source constraint (BC-001..003).
- Decision: React + Express/Node + MongoDB/Mongoose in one deployable backend.
- Consequences: simple deployment and debugging; module boundaries must be enforced by code organisation.
- Rejected: microservices/distributed infrastructure.

## ADR-002 — JavaScript across client and server
- Status: Approved decision D-04 as recorded.
- Decision: JavaScript both sides.
- Consequence: shared runtime language; API contracts and validation schemas must prevent drift.

## ADR-003 — JWT authentication with database role lookup
- Status: Proposed implementation detail.
- Decision: signed short-lived access JWT; reload user role from DB for each protected request. No refresh token in MVP.
- Consequence: role changes apply on next request; token must not embed authoritative role.
- Open: cookie versus Authorization bearer storage and token lifetime must be approved.

## ADR-004 — Optimistic concurrency for incidents
- Status: Approved decision D-09.
- Decision: integer `version`; update filters by `_id` and expected version, increments version atomically.
- Consequence: stale request receives 409; client reloads and retries.

## ADR-005 — Separate immutable incident events
- Status: Proposed.
- Decision: store audit history in IncidentEvent collection with append-only application interface.
- Consequence: audit events are independently queryable and not overwritten by incident edits.

## ADR-006 — Embedded investigation detail
- Status: Proposed.
- Decision: embed bounded timeline entries, symptoms, impact, root-cause objects and action items in Incident; keep IncidentEvent separate.
- Consequence: incident detail read is straightforward; unbounded timeline growth is a known limitation and needs a cap/pagination or later extraction decision.

## ADR-007 — Explainable weighted similarity
- Status: Proposed; factor weights OI-06 independent.
- Decision: deterministic score based on same service, severity proximity, shared symptom tokens, shared confirmed root-cause category and shared environment. Return per-factor contribution.
- Consequence: no semantic understanding; exact normalization/token rules and weights are specified in Phase 5 and require approval.

## ADR-008 — No external integrations
- Status: Approved D-01.
- Decision: no outbound system integrations or notifications in MVP.
