# Module Dependency Matrix
| Consumer \ Provider | Auth/Users | Services | Incidents | Investigation | Audit | Runbooks | Intelligence | Analytics | Reviews |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Auth/Users | — |  |  |  |  |  |  |  |  |
| Services | User read | — |  |  |  |  |  |  |  |
| Incidents | User read | Service read | — | Investigation | Audit write |  |  |  |  |
| Investigation | User read |  | Incident | — | Audit write |  |  |  |  |
| Audit | User read |  | Incident ref |  | — |  |  |  |  |
| Runbooks | User read | Service refs | Incident refs |  |  | — |  |  |  |
| Intelligence |  | Service read | Incident read |  |  | Runbook read | — |  |  |
| Analytics (S) |  | Service read | Incident aggregate |  |  |  | Recurrence read | — |  |
| Reviews (S) | User read |  | Incident status/read |  | Audit write |  |  |  | — |

No module calls another module's controller. Cross-module references are validated by owning service. The matrix describes logical dependencies, not separate deployables.
