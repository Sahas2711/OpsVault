# API Design
## Conventions
- Base path `/api/v1`; JSON request/response.
- Authenticated endpoints use `Authorization: Bearer <JWT>` unless cookie-based auth is explicitly approved instead.
- Standard success: `{ "success": true, "data": {}, "meta": {} }`.
- Standard error: `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Request validation failed", "details": [{ "field": "title", "message": "Required" }] }, "requestId": "..." }`.
- IDs are MongoDB ObjectId strings.
- All list endpoints use `page`, `limit`, `sort`, `order`; page defaults 1, limit defaults 20 and maximum 100 (proposed).
- Sorting is allow-listed; stable `_id` tie-break.
- Never expose passwordHash, JWT secret, internal stack trace or raw Mongo errors.
- Use PATCH for partial resource changes; lifecycle transitions use a dedicated action endpoint.
- Incident write endpoints require `expectedVersion` in body or `If-Match` header. This specification uses body field for OpenAPI clarity.

## Endpoint catalogue
| Method | Path | Auth | Roles | Purpose |
|---|---|---|---|---|
| POST | `/auth/register` | No | Public | Register Viewer |
| POST | `/auth/login` | No | Public | Login |
| GET | `/auth/me` | Yes | All | Current safe profile |
| GET | `/users` | Yes | Admin | List users |
| PATCH | `/users/{userId}/role` | Yes | Admin | Change role |
| GET/POST | `/services` | Yes / write | All / Admin pending OI-12 | List/create |
| GET/PATCH | `/services/{serviceId}` | Yes / write | All / Admin pending OI-12 | Read/update |
| GET/POST | `/incidents` | Yes / write | All / Engineer,Admin | List/create |
| GET/PATCH | `/incidents/{incidentId}` | Yes / write | All / Engineer,Admin | Read/update |
| POST | `/incidents/{incidentId}/transitions` | Yes | Engineer,Admin | Change status |
| GET | `/incidents/{incidentId}/events` | Yes | All | Read audit history |
| POST | `/incidents/{incidentId}/timeline` | Yes | Engineer,Admin | Append note |
| PATCH | `/incidents/{incidentId}/investigation` | Yes | Engineer,Admin | Update symptoms/impact |
| POST | `/incidents/{incidentId}/suspected-causes` | Yes | Engineer,Admin | Append suspected cause |
| PUT | `/incidents/{incidentId}/confirmed-cause` | Yes | Engineer,Admin | Set single confirmed cause and summary |
| POST | `/incidents/{incidentId}/actions` | Yes | Engineer,Admin | Add corrective/preventive action |
| PATCH | `/incidents/{incidentId}/actions/{actionId}` | Yes | Engineer,Admin | Update action status |
| PATCH | `/services/{serviceId}/health` | Yes | Admin pending OI-12 | Set labelled manual/simulated health |
| POST | `/incidents/{incidentId}/actions` | Yes | Engineer,Admin | Add action |
| PATCH | `/incidents/{incidentId}/actions/{actionId}` | Yes | Engineer,Admin | Update action status |
| GET | `/incidents/{incidentId}/similar` | Yes | All | Similarity |
| GET/POST | `/runbooks` | Yes / write | All / Engineer,Admin | List/create |
| GET/PATCH | `/runbooks/{runbookId}` | Yes / write | All / Engineer,Admin | Read/update |
| GET | `/analytics/summary` | Yes | All | Stretch summary |
| GET/POST | `/incidents/{incidentId}/review` | Yes / write | All / Engineer,Admin | Stretch review |
| PATCH | `/reviews/{reviewId}` | Yes | Engineer,Admin | Stretch update |

## Status transition request
`POST /incidents/{id}/transitions` body: `{ "toStatus": "Resolved", "expectedVersion": 4 }`. API returns 409 for stale version or invalid transition; 422 for resolution gate failure.

## Search/filter
Incidents: `q`, `status`, `severity`, `serviceId`, `assigneeId`, `page`, `limit`, `sort`, `order`.
Runbooks: `q`, `category`, `serviceId`, `page`, `limit`, `sort`, `order`.
Search uses allow-listed fields only. No arbitrary query operators.
