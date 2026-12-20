# Development Roadmap
## Delivery sequence (72-hour assessment)
| Order | Work package | Estimate from Product-Scope | Dependency | Exit evidence |
|---:|---|---:|---|---|
| 0 | Repository, tooling, CodeZero, skeleton | 3h | none | public repo, lint/build, env example |
| 1 | Auth, roles, seeded Admin | 5h | skeleton, User model | auth/RBAC tests |
| 2 | Services (reduced) | 3h | auth | service CRUD/read tests |
| 3 | Incident lifecycle and concurrency | 8h | services/auth | transition, gate, conflict tests |
| 4 | Investigation | 5h | incidents | timeline/cause/action tests |
| 5 | Runbooks (reduced) | 4h | services/incidents | create/search/link tests |
| 6 | Similarity/recurrence | 5h | incident investigation | explainable fixture tests |
| 7 | Automated tests | 6h | modules 1–6 | SC-009 coverage |
| 8 | Deployment, README, demo | 5h | working core | public URL and smoke test |
| Stretch | Analytics | 4h | complete core | SC-012 |
| Stretch | Reviews | 3h | complete core | SC-013 |

The source estimates committed work at 44 hours before offsets, against approximately 40 focused hours. Do not pretend the plan fits without quantified offsets. Cut H, G, PR-SVC-006, then PR-RBK-003 in that order. Keep testing and deployment time protected.

## Dependency path
Auth → Services → Incidents → Investigation → Similarity → Runbooks linkage → Integration tests → Deploy/demo.
Runbook creation/search can be developed after auth and before similarity if parallel task ordering helps.

## Milestones
- M0: scope/decisions approved.
- M1: repository and environment reproducible.
- M2: auth and role gates tested.
- M3: incident lifecycle, resolution gate and concurrency tested.
- M4: investigation and service/runbook flows tested.
- M5: similarity/recurrence tested.
- M6: deployment and demo evidence captured.
- M7: stretch only if M6 is complete.
