# Software Requirements Specification — OpsVault
## 1. Purpose and scope
OpsVault is a single-organisation incident intelligence and engineering knowledge platform. It is the system of record for incidents and associated knowledge, not a paging, alerting, chat or external-integration product. The SRS covers the committed core (A–F) and identifies stretch modules G–H separately.

## 2. Product context
- Client: React application.
- Server: Node.js + Express REST API.
- Persistence: MongoDB through Mongoose.
- Architecture: modular monolith with controller, service, repository/model, middleware and validator boundaries.
- Similarity: deterministic explainable rules only; no semantic, ML or AI claims.
- Delivery constraint: one developer, 72-hour assessment; scope is controlled by Product-Scope.md.

## 3. User classes
| Role | Summary | Access |
|---|---|---|
| Admin | Platform administrator | Read all; write all committed resources; manage user roles |
| Engineer | Incident responder/service operator | Read all; create/edit incidents, investigation data and runbooks; service write permission remains OI-12 |
| Viewer | Stakeholder reader | Read-only across modules |
Unauthenticated visitors may register or log in only.

## 4. Functional requirements
The authoritative, individually testable product requirement set is PR-AUTH-001..007, PR-INC-001..012, PR-INV-001..006, PR-SVC-001..006, PR-RBK-001..005, PR-INT-001..008, PR-ANL-001..007 (stretch), PR-PIR-001..004 (stretch), PR-GEN-001..010. Detailed statements and acceptance conditions are in Functional-Requirements.md.

## 5. System constraints
- MERN; JavaScript frontend and backend (D-04).
- MongoDB Atlas for hosted database.
- No microservices or distributed infrastructure.
- No outbound integrations or notifications.
- Single organisation; no tenant identifier.
- No deletion of incident/service/investigation history in MVP (BRL-015, proposed refinement).
- All lists are bounded and paginated.
- No UI mockups or visual design requirements.

## 6. Incident lifecycle
Proposed transition table pending approval of detailed D-06 refinement:
| From | To | Allowed | Notes |
|---|---|---:|---|
| Open | Investigating | Yes | Start active investigation |
| Investigating | Mitigated | Yes | Impact contained |
| Mitigated | Resolved | Yes | Requires resolution gate |
| Resolved | Closed | Yes | Follow-up complete |
| Resolved | Investigating | Yes | Reopen |
| Closed | Investigating | Yes | Reopen |
| Any other pair | Any other state | No | Reject without write |
A reopening creates a new status history event and clears no prior evidence. Re-entering Resolved updates `resolvedAt` to the most recent entry, consistent with BRL-017. This transition table is a Phase 3 proposal, not a verbatim approved table.

## 7. Resolution gate
Before transition to Resolved, incident must contain one confirmed root cause, its controlled category, and a non-empty resolution summary. Missing values produce a validation error with field-level details; status and version remain unchanged.

## 8. Data and interaction rules
- New incident status is Open; creation time is server-generated.
- Exactly one service per incident is proposed under BRL-010/OI-05.
- Assignee, if present, must reference an active Engineer role; account deactivation remains unresolved, so MVP should not implement deactivation.
- Timeline entries are append-only, attributed and timestamped.
- Several suspected root causes are allowed; at most one confirmed root cause.
- Incident update requires the version read by the client. A stale version returns 409 and writes nothing.
- Important incident changes have immutable audit events.
- Search is literal case-insensitive substring across documented fields; no full-text semantic search.
- Lists use `page` (1-based) and `limit` (default 20, maximum 100); stable sort includes `_id` tie-breaker.

## 9. Non-functional requirements
See Non-Functional-Requirements.md. Security, data integrity, auditability, maintainability, testability and operational configuration are mandatory.

## 10. External interfaces
Only the browser-to-REST API and server-to-MongoDB connection are required. No third-party runtime API is part of MVP.

## 11. Acceptance
Acceptance is determined by SC-001..SC-013 in BRD, mapped to AT- and TC- identifiers in Acceptance-Criteria.md and Test-Cases.md. A criterion is not passed until executed and evidenced.

## 12. Open decisions
OI-01..OI-12 remain tracked in Open-Questions.md. In particular, severity definitions, service cardinality, root-cause categories, recurrence semantics, MTTR handling and service write permissions affect contract details.
