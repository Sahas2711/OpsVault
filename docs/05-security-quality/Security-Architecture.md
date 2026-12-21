# Security Architecture
## Identity and authentication
- Hash passwords with bcrypt (cost factor selected and measured during implementation; do not log hash).
- Compare hashes using library verification; generic invalid-credentials response.
- JWT signed with environment-only secret; validate signature, issuer/audience if configured, expiry and subject.
- Reload user record and role on every protected request so Admin role changes apply on next request.
- No refresh tokens in MVP. Access-token lifetime and browser storage remain an approval decision; prefer HttpOnly, Secure, SameSite cookie with CSRF controls if cookie auth is chosen, or carefully managed bearer token with documented XSS exposure if Authorization header is chosen.

## Authorization
- Default deny. Every protected route declares required permission.
- Viewer: read-only all modules.
- Engineer: write incidents, investigation and runbooks; service write unresolved OI-12.
- Admin: all committed write operations and user role management.
- Enforce role checks in API middleware and object-level checks in services.
- Prevent mass assignment: map accepted request fields to domain command objects.

## Input and database safety
- Validate ObjectId syntax before database call.
- Construct MongoDB filters explicitly; reject `$`, dot-path and operator injection in user-controlled keys.
- Escape search text; cap length and result count.
- Strict Mongoose schemas; no direct update of arbitrary nested paths.
- Use safe DTOs and explicit select/projection.

## Transport and browser controls
- HTTPS in production.
- CORS allow-list from environment; no wildcard with credentials.
- Helmet/security headers, request body size limits, rate limiting.
- Cookie mode requires CSRF token or strict same-site strategy.
- Never put secrets in frontend build variables.

## Audit and operations
- Audit actor derives from authenticated principal.
- Events are append-only through API; restrict database credentials to application role and avoid broad manual write access.
- Logs exclude password, Authorization header, cookies and full sensitive bodies.
- Rotate JWT/database credentials if exposed; never commit `.env`.
