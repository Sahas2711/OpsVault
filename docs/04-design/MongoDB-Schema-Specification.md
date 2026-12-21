# MongoDB Schema Specification
## Shared conventions
`ObjectId` references are required to resolve; `Date` values are UTC; unknown fields are rejected (`strict: true`). All public DTOs explicitly select safe fields.

| Collection | Required fields | Optional fields | Unique / validation |
|---|---|---|---|
| User | name, email, passwordHash, role | — | unique lowercase email; role enum |
| Service | name, environment, ownerUserId, criticality | description, healthStatus, healthSource | unique normalized name; enum validation |
| Incident | title, description, severity, status, serviceId, createdBy, version | assigneeId, resolvedAt, investigation subdocs | status/severity enums; version >= 1 |
| IncidentEvent | incidentId, actorId, eventType, occurredAt | field, oldValue, newValue, version | append-only service; event type enum |
| Runbook | title, category, instructions, createdBy, updatedBy | serviceIds, incidentIds | category enum; deduplicated valid refs |
| PostIncidentReview (stretch) | incidentId, summary, rootCause, impactAssessment, resolutionDetails, lessonsLearned, createdBy | actions | unique incidentId; eligible incident status |

## Example User
```json
{"_id":"ObjectId(...)","name":"Asha Example","email":"asha@example.invalid","passwordHash":"<bcrypt-hash>","role":"Engineer","createdAt":"2026-12-20T00:00:00.000Z","updatedAt":"2026-12-20T00:00:00.000Z"}
```
Example uses reserved `.invalid` domain and illustrative data only.

## Example Service
```json
{"_id":"ObjectId(...)","name":"Payments API","environment":"Production","ownerUserId":"ObjectId(...)","criticality":"High","healthStatus":"Unknown","healthSource":"Manual"}
```

## Example Incident
```json
{"_id":"ObjectId(...)","title":"Checkout requests fail","description":"Simulated elevated error responses","severity":"SEV2","status":"Investigating","serviceId":"ObjectId(...)","assigneeId":"ObjectId(...)","createdBy":"ObjectId(...)","version":3,"symptoms":["HTTP 5xx increase"],"impact":"Simulated checkout disruption","suspectedRootCauses":[{"description":"Database connection exhaustion","createdBy":"ObjectId(...)","createdAt":"2026-12-20T00:00:00.000Z"}],"confirmedRootCause":null,"resolutionSummary":null,"timeline":[],"actions":[]}
```

## Example IncidentEvent
```json
{"incidentId":"ObjectId(...)","actorId":"ObjectId(...)","eventType":"STATUS_CHANGED","field":"status","oldValue":"Open","newValue":"Investigating","occurredAt":"2026-12-20T00:00:00.000Z","version":2}
```

## Example Runbook
```json
{"title":"Recover checkout database connectivity","category":"Database","instructions":"1. Confirm connection saturation. 2. Check pool configuration. 3. Apply approved recovery procedure.","serviceIds":["ObjectId(...)"],"incidentIds":["ObjectId(...)"],"createdBy":"ObjectId(...)","updatedBy":"ObjectId(...)"}
```

## Example PostIncidentReview (stretch)
```json
{"incidentId":"ObjectId(...)","summary":"Simulated review summary","rootCause":"Connection pool exhaustion","impactAssessment":"Simulated checkout errors","resolutionDetails":"Pool capacity restored","lessonsLearned":"Add pool saturation visibility","actions":[{"description":"Review pool limits","ownerId":null,"status":"Open"}],"createdBy":"ObjectId(...)"}
```
