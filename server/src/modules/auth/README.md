# Auth module (planned)

**Status:** Not implemented.

Planned responsibility: user identity and access control for OpsVault.

Planned scope:

- User model with unique email and hashed password.
- Sign-in, sign-out, token refresh, and current-user lookup.
- Role model (planned: `admin`, `responder`, `viewer`).
- Service helpers for password hashing and token issue and verification.
- Validators for credentials and profile input.

Planned layering: routes -> controller -> service -> model, with validators
for input and middleware in `src/middleware/` for route protection.

Out of scope for this module: incident, service, runbook, and analytics logic.
