# Services module (planned)

**Status:** Not implemented.

Planned responsibility: the service catalog that incidents, runbooks, and
analytics refer to.

Planned scope:

- Service model with name, slug, owner team, tier, and description.
- CRUD endpoints for catalog maintenance.
- Validators that normalize names and slugs and reject duplicates.
- Lookup helpers used by other modules through the service layer.

Out of scope for this module: incident lifecycle, runbook content, and
metric calculation.
