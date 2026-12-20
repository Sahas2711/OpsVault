# Runbooks module (planned)

**Status:** Not implemented.

Planned responsibility: operational runbook storage and management.

Planned scope:

- Runbook model with title, summary, ordered steps, linked services, owner,
  and last review date.
- CRUD endpoints and step validation.
- Links between runbooks, services, and incidents.
- Metadata for review status and version history (planned).

Runbooks are advisory text only. OpsVault will never run runbook commands
automatically.

Out of scope for this module: executing commands and incident lifecycle rules.
