# Requirement Traceability Matrix
## Business objective to PRD
| Objective | Business requirements | PRD groups | SRS / tests |
|---|---|---|---|
| BO-001 lifecycle | BR-INC-001, 002, 005 | PR-INC-001..006, 009..012 | UC-03/04/05; TC-INC |
| BO-002 coordination | BR-INC-001, 002, 006; BR-INV-001,002 | PR-INC-001..012; PR-INV-001,002 | UC-03; TC-INC/INV |
| BO-003 causes/actions | BR-INC-003; BR-INV-003,004 | PR-INC-005; PR-INV-003..005 | UC-04; TC-INC-RES/INV |
| BO-004 runbooks | BR-RBK-001..003 | PR-RBK-001..005 | UC-08; TC-RBK |
| BO-005 historical search | BR-INC-004; BR-INT-001 | PR-INC-008; PR-INT-001..008 | UC-06/09; TC-INT |
| BO-006 recurrence/trends | BR-INT-002; BR-ANL-001..003 | PR-INT-006; PR-ANL-001..007 | UC-09/10; TC-INT/ANL |
| BO-007 knowledge preservation | BR-GEN-001; BR-INV; BR-RBK; BR-INT | PR-GEN-009; PR-INV; PR-RBK; PR-INT | UC-03/08/09 |
| BO-008 assessment delivery | BR-GEN-002..005; BR-AUTH | PR-GEN; PR-AUTH | UC-01/02; CI and release checks |

## Requirement group to implementation boundary
| PR group | Module | API | Data |
|---|---|---|---|
| PR-AUTH | auth | `/api/v1/auth`, `/api/v1/users` | User |
| PR-INC | incidents | `/api/v1/incidents` | Incident, IncidentEvent |
| PR-INV | investigation | nested `/incidents/{id}/...` | Incident embedded investigation, IncidentEvent |
| PR-SVC | services | `/api/v1/services` | Service |
| PR-RBK | runbooks | `/api/v1/runbooks` | Runbook |
| PR-INT | intelligence | `/api/v1/incidents/{id}/similar` | Incident, Service |
| PR-ANL | analytics (stretch) | `/api/v1/analytics` | Incident, Service |
| PR-PIR | reviews (stretch) | `/api/v1/incidents/{id}/review` | PostIncidentReview |
| PR-GEN | platform | all routes/middleware | all collections |

## Coverage note
All supplied PRD requirement IDs are included in Functional-Requirements.md. Test-case families are defined, but execution status is **Not run**. Detailed unresolved source mappings and contradictions are in the Phase 8 audit.
