# Business Rules
The BRL wording below follows BRD Section 9. Rules marked Proposed in the BRD remain approval-dependent.
| ID | Rule |
|---|---|
| BRL-001 | Every protected operation is authorized on the server; UI hiding is not access control. |
| BRL-002 | Exactly three roles exist: Admin, Engineer, Viewer. |
| BRL-003 | Self-registration creates Viewer; Admin is seeded at setup; only Admin changes roles. |
| BRL-004 | Viewer has read-only access to every module. |
| BRL-005 | Engineers/Admins create and edit incidents, investigation data and runbooks; service write permission awaits OI-12. |
| BRL-006 | Incident statuses are Open, Investigating, Mitigated, Resolved, Closed; new incidents start Open. |
| BRL-007 | Only explicitly listed transitions are allowed; invalid transition leaves incident unchanged; reopen from Resolved/Closed to Investigating is allowed in principle. |
| BRL-008 | Resolution requires confirmed root cause with category and resolution summary. |
| BRL-009 | Assignee must be an Engineer. |
| BRL-010 | Each incident is associated with exactly one registered service (OI-05). |
| BRL-011 | Status, severity, assignee and key-field changes record actor, timestamp, old and new values; history is read-only. |
| BRL-012 | Incident update carries client-read version; stale version conflicts and writes nothing. |
| BRL-013 | Timeline entries are append-only, attributed, timestamped and chronological. |
| BRL-014 | Multiple suspected causes, at most one confirmed cause. |
| BRL-015 | MVP has no deletion of incidents, services or investigation entries. |
| BRL-016 | Service health is manual or simulated and labelled accordingly. |
| BRL-017 | MTTR = mean(resolvedAt - createdAt) for incidents resolved; resolvedAt is most recent transition into Resolved (OI-11). |
| BRL-018 | Recurrence: earlier resolved incident on same service has same confirmed root-cause category (OI-07). |
| BRL-019 | Similarity is deterministic and rule-based; every suggestion explains its score; no semantic/AI accuracy claim. |
| BRL-020 | Seeded demo data is labelled simulated. |
| BRL-021 | Potentially large list operations are paginated. |
| BRL-022 | Review only for Resolved/Closed; at most one review per incident. |
| BRL-023 | No notifications or external integrations. |
| BRL-024 | Runbook can link to multiple services and incidents; linking never changes incident lifecycle. |

## Proposed transition table for BRL-007
See SRS §6. The table is an explicit Phase 3 proposal pending approval; do not infer additional transitions.
