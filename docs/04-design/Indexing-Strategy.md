# Indexing Strategy
| Collection | Index | Purpose |
|---|---|---|
| users | `{ email: 1 }` unique | normalized login and duplicate prevention |
| users | `{ role: 1, createdAt: -1 }` | admin user listing/filtering |
| services | `{ normalizedName: 1 }` unique (or normalized `name`) | service uniqueness |
| services | `{ environment: 1, criticality: 1 }` | catalogue filtering if required |
| incidents | `{ status: 1, createdAt: -1, _id: 1 }` | status list |
| incidents | `{ severity: 1, createdAt: -1, _id: 1 }` | severity filter |
| incidents | `{ serviceId: 1, status: 1, createdAt: -1 }` | service incident list and recurrence |
| incidents | `{ assigneeId: 1, status: 1, createdAt: -1 }` | assignee list |
| incidents | `{ confirmedRootCause.category: 1, serviceId: 1, resolvedAt: -1 }` | recurrence lookup |
| incidentEvents | `{ incidentId: 1, occurredAt: 1, _id: 1 }` | chronological audit history |
| incidentEvents | `{ actorId: 1, occurredAt: -1 }` | audit investigation |
| runbooks | `{ category: 1, updatedAt: -1 }` | category filter |
| runbooks | `{ serviceIds: 1, updatedAt: -1 }` | service-linked runbooks |
| runbooks | text index on `{ title: "text", instructions: "text" }` | optional literal search alternative; prefer escaped regex/prefix for simple MVP |
| postIncidentReviews | `{ incidentId: 1 }` unique | one review per incident |

## Operational notes
- Index names should be explicit and reviewed at startup.
- Avoid indexing every field; validate actual query shapes.
- Regex searches must be escaped and bounded; unanchored regex can be expensive. For MVP use case-insensitive escaped substring only on bounded fields or MongoDB text index with documented token semantics.
- Use `explain()` against representative seed data before claiming index effectiveness.
- Index creation success has not been verified.
