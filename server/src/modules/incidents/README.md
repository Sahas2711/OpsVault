# Incidents module (planned)

**Status:** Not implemented.

Planned responsibility: incident records, lifecycle, investigation history,
and similar incident discovery.

Planned scope:

- Incident model with title, description, severity, status, affected
  services, owner, and timestamps.
- Lifecycle state transitions defined in one place, with invalid transitions
  rejected in the service layer.
- Append-only investigation event timeline (actor, time, type, payload).
- Similar incident lookup with a documented scoring service that returns a
  score and the reasons for it.
- Validators for create, update, status change, and event input.

Out of scope for this module: authentication logic, runbook editing, and
cross-service analytics aggregation.
