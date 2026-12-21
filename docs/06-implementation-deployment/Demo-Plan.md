# Demonstration Plan
## Goal
Demonstrate the committed core as a coherent incident knowledge workflow. All records used are fictional and visibly labelled **SIMULATED**.

## Demo sequence
1. Sign in with the configured seeded Admin; do not show credentials in recording.
2. Register a new user; show default Viewer role.
3. Admin promotes the user to Engineer.
4. Create a service with environment, owner and criticality.
5. Create incident with title, description, severity and service; show initial Open state.
6. Assign Engineer; move to Investigating.
7. Add timeline note, symptoms, impact, suspected cause and corrective/preventive actions.
8. Show similar incidents with deterministic score and factor breakdown; show recurrence example.
9. Add confirmed root cause/category and resolution summary; resolve.
10. Show audit history and attempt an invalid transition or stale update if time permits.
11. Create and search a runbook linked to service/incident.
12. Show Viewer read-only behaviour.
13. If and only if stretch is complete, show analytics and one post-incident review.

## Evidence checklist
- Public repository and README.
- Public deployment reachable without privileged reviewer setup.
- CI results captured from actual run.
- Main/negative test report.
- Simulated data label visible.
- CodeZero usage log contains actual entries only.
- No credentials, real incident data or private user information shown.
