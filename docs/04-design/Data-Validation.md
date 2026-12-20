# Data Validation
## Validation layers
1. Express request schema: shape, type, required fields, bounds, enums and allow-list.
2. Domain service: references, role constraints, lifecycle rules, resolution gate, recurrence semantics.
3. Mongoose schema: persisted shape, enum and basic constraints.
4. MongoDB indexes: uniqueness and selected integrity constraints.

## Proposed field bounds
These are engineering safeguards and need owner approval where no source bound exists.
| Field | Rule |
|---|---|
| name | 2–100 trimmed characters |
| email | valid email, max 254, lowercase normalized |
| password | minimum 12 characters; maximum 128; no silent truncation |
| title | 5–160 trimmed characters |
| description | 1–10,000 characters |
| summary/instructions | 1–20,000 characters |
| timeline note | 1–5,000 characters |
| symptom/action description | 1–2,000 characters |
| page | integer >= 1 |
| limit | integer 1–100, default 20 |
| sort | allow-listed field and asc/desc only |

## Cross-field rules
- Incident create always sets status=Open, version=1, createdBy and createdAt server-side.
- Resolved transition requires confirmedRootCause.description, confirmedRootCause.category and resolutionSummary.
- Confirmed root cause count is 0 or 1.
- Assignee must be existing Engineer.
- Incident service must exist.
- Runbook links must be arrays of unique valid ObjectIds.
- Review creation requires incident status Resolved or Closed and unique incidentId.
- Health status and healthSource must be supplied together; source is Manual or Simulated.
- Unknown JSON properties are rejected, not silently persisted.
