# Open Questions and Decision Log
All OI identifiers are retained from BRD/PRD. No item is marked resolved by this document.
| ID | Question | Affected areas | Needed |
|---|---|---|---|
| OI-01 | Confirm whether Phase 1 corrections exist beyond D-01..D-09. | Entire baseline | Before Phase 3 approval |
| OI-02 | Quantify offsets for promoting Module F; confirm cut order. | Scope/roadmap/testing | Before implementation plan freeze |
| OI-03 | Confirm documentation timing relative to build. | Phase 7 | Before build schedule |
| OI-04 | Final severity levels and definitions; SEV1–SEV4 are suggestions. | Incident schema/API/filters | Before schema freeze |
| OI-05 | One service per incident or multiple services? | Incident schema, API, similarity | Before schema freeze |
| OI-06 | Controlled root-cause category list. | Investigation, recurrence, similarity | Before schema/API freeze |
| OI-07 | How recurrence works when a current incident has no confirmed cause. | Intelligence | Before recurrence tests |
| OI-08 | User deactivation and protection for last Admin. | User administration/security | Before adding any account disable feature |
| OI-09 | Seed dataset size. | Demo and similarity | Before demo data finalization |
| OI-10 | Evaluation rubric and hosting preference from Frigga. | Deployment/demo | Before hosting selection |
| OI-11 | MTTR timestamps and reopened-incident counting. | Analytics/incident timestamps | Before analytics implementation |
| OI-12 | Whether Engineers may create/edit services or only Admins. | RBAC/API/service module | Before service write implementation |

## Additional design decisions requiring approval
| ID | Proposal | Why approval is needed |
|---|---|---|
| PD-01 | Transition matrix Open→Investigating→Mitigated→Resolved→Closed, plus reopen to Investigating from Resolved/Closed | D-06 calls for explicit table but source does not enumerate every pair. |
| PD-02 | Environment enum Development/Staging/Production | Proposed by PRD, not approved. |
| PD-03 | Criticality enum Critical/High/Medium/Low | Phase 3 design choice. |
| PD-04 | Service write is Admin-only until OI-12 resolved | Conservative security default. |
| PD-05 | Similarity weights and tokenization in Phase 5 | PRD says weights set in Phase 5; owner should approve them. |
| PD-06 | Max array sizes and text length bounds | Technical safeguards not supplied by source. |
| PD-07 | JWT transport/lifetime | Security architecture choice. |
| PD-08 | Incident investigation embedded; audit events separate | Persistence design choice. |
| PD-09 | Include `dataOrigin=SIMULATED` for seeded data | Needed for durable label propagation. |
