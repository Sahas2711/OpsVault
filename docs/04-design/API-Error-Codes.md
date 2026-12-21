# API Error Codes
| HTTP | Code | Meaning | Client action |
|---:|---|---|---|
| 400 | VALIDATION_ERROR | Request shape, field or enum invalid | Correct indicated fields |
| 401 | AUTH_REQUIRED | Missing/invalid/expired JWT | Login again |
| 401 | INVALID_CREDENTIALS | Email/password pair invalid | Retry without revealing which field |
| 403 | FORBIDDEN | Role lacks permission | Do not retry as same role |
| 404 | RESOURCE_NOT_FOUND | ID does not resolve or is not visible | Refresh / verify ID |
| 409 | DUPLICATE_RESOURCE | Unique value already exists | Choose another value |
| 409 | VERSION_CONFLICT | Incident version is stale | Reload latest incident and reconcile |
| 409 | INVALID_TRANSITION | Transition not allowed from current state | Refresh status and follow lifecycle |
| 409 | REVIEW_ALREADY_EXISTS | Review exists for incident | Read existing review |
| 422 | RESOLUTION_GATE_FAILED | Missing cause/category/summary | Add required resolution data |
| 422 | INCIDENT_NOT_REVIEWABLE | Review attempted before Resolved/Closed | Resolve first |
| 429 | RATE_LIMITED | Request threshold exceeded | Wait and retry |
| 500 | INTERNAL_ERROR | Unexpected server error | Retry later; provide requestId |
| 503 | DATABASE_UNAVAILABLE | Database unavailable | Retry later; operator checks Atlas |

All errors use `{success:false,error:{code,message,details?},requestId}`. Messages must be safe; stack traces and raw database errors are server logs only.
