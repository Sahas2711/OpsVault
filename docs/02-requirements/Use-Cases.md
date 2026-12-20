# Use Cases
## UC-01 Register and authenticate
- Primary actor: Visitor.
- Preconditions: API available; registration enabled.
- Trigger: visitor submits name, email, password.
- Main flow: validate fields; normalize email; ensure uniqueness; hash password; create Viewer; return safe user representation. Login validates credentials and issues signed JWT.
- Alternatives: duplicate email → 409; invalid fields → 400; invalid credentials → generic 401.
- Postcondition: account exists with Viewer role; no password/hash returned.
- Requirements: PR-AUTH-001..004.

## UC-02 Admin promotes a user
- Actor: Admin.
- Preconditions: valid authenticated Admin; target user exists.
- Main flow: list paginated users; select role change; server verifies Admin; validate role enum; update role; subsequent request uses new DB role.
- Exceptions: non-Admin → 403; missing target → 404; invalid role → 400.
- Requirements: PR-AUTH-005, PR-AUTH-007.

## UC-03 Create and investigate incident
- Actor: Engineer or Admin.
- Preconditions: authenticated; service exists.
- Trigger: production problem observed.
- Main flow: create Open incident; optionally assign Engineer; transition to Investigating; append timeline notes; record symptoms/impact; add suspected causes; add actions; inspect similar incidents/runbooks.
- Alternatives: Viewer write → 403; invalid service/assignee → 400/404; stale version → 409.
- Requirements: PR-INC-001..012, PR-INV-001..006, PR-INT-001..008.

## UC-04 Resolve and close incident
- Actor: Engineer or Admin.
- Preconditions: incident Investigating or Mitigated as dictated by transition matrix.
- Main flow: record exactly one confirmed root cause/category and resolution summary; transition to Resolved; later close after follow-up.
- Exceptions: missing root cause/category/summary → 422; invalid transition → 409; stale version → 409.
- Requirements: PR-INC-004..006, PR-INV-004, BRL-008.

## UC-05 Reopen incident
- Actor: Engineer or Admin.
- Preconditions: incident Resolved or Closed.
- Main flow: request transition to Investigating with expected version; server appends history and updates status/version.
- Exceptions: stale version → 409; Viewer → 403.
- Requirements: PR-INC-006, PR-INC-010, PR-INC-011.

## UC-06 Search incidents
- Actor: any authenticated role.
- Preconditions: authenticated.
- Main flow: provide optional keyword, status, severity, service, assignee, page, limit, sort; server validates allow-listed values; returns bounded deterministic page.
- Exceptions: malformed filter/sort/page → 400.
- Requirements: PR-INC-008, PR-GEN-002.

## UC-07 Manage service
- Actor: authorized user; exact Engineer permission is unresolved OI-12.
- Preconditions: authenticated with approved service-write role.
- Main flow: create/update service; validate unique name, environment, owner and criticality; read service with related incidents.
- Exceptions: duplicate name → 409; unauthorized role → 403.
- Requirements: PR-SVC-001..006.

## UC-08 Manage and find runbook
- Actor: Engineer or Admin for writes; any authenticated role for read.
- Main flow: create/update title/category/instructions; optionally link multiple services/incidents; search by text/category/service with pagination.
- Exceptions: invalid category/ref → 400/404; Viewer write → 403.
- Requirements: PR-RBK-001..005.

## UC-09 Discover similar incidents
- Actor: any authenticated role; operational user primarily Engineer.
- Main flow: request recommendations for incident; exclude itself; compute deterministic factors; sort score descending then stable ID; return score and breakdown, plus resolution data for resolved matches.
- Alternative: no match → explicit empty list and explanatory status.
- Requirements: PR-INT-001..008.

## UC-10 View reliability analytics (stretch)
- Actor: any authenticated role.
- Main flow: retrieve status/severity counts, MTTR, frequency and service/category counts; return insufficient-data indicator when no resolved incidents.
- Requirements: PR-ANL-001..007.

## UC-11 Create post-incident review (stretch)
- Actor: Engineer or Admin.
- Preconditions: incident Resolved or Closed; no existing review.
- Main flow: create one review with summary, root cause, impact, resolution, lessons and follow-up actions.
- Exceptions: ineligible status → 422; duplicate review → 409; Viewer write → 403.
- Requirements: PR-PIR-001..004.
