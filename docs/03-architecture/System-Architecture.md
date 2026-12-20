# System Architecture
## Runtime responsibilities
### React client
- Authentication form and token lifecycle in memory or secure same-site cookie strategy (see security decision).
- Route guards are convenience only; server checks every protected operation.
- API client attaches credentials and expected incident version.
- Displays validation errors, pagination metadata and similarity factor explanations.
- Does not implement authoritative state transitions or scoring.

### Express server
- Owns identity, role authorization, validation and all domain rules.
- Exposes `/api/v1`.
- Controllers are thin; services implement use cases.
- Mongoose models enforce schema shape and indexes.
- Error middleware is the sole API error formatter.

### MongoDB
- User, Service, Incident, IncidentEvent, Runbook; PostIncidentReview only if stretch.
- Incident's bounded investigation subdocuments are embedded for atomic lifecycle context; immutable audit events are separate documents.
- No tenant discriminator because D-09 is single organisation.

## Module boundaries
A module may call another module's exported service interface, not its controllers or internal model implementation. Cross-module reads should be explicit and minimal. Avoid circular dependencies.

## Security boundaries
Browser input is untrusted. Database is private to server. JWT is an authentication credential, not proof of current role: role is reloaded from User on each protected request. The API must not trust client-supplied `role`, `actorId`, `createdAt`, `status` or audit fields.

## Error boundary
Domain errors carry stable code, HTTP status and safe message. Mongoose/driver errors are translated centrally; raw driver messages and stack traces remain server-side logs only.
