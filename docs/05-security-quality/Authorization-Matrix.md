# Authorization Matrix
Legend: R=read, C=create, U=update, M=manage, —=denied. All protected operations require a valid authenticated user.
| Resource/action | Admin | Engineer | Viewer |
|---|---:|---:|---:|
| Register/login | Public | Public | Public |
| Read incidents | R | R | R |
| Create/edit incident | C/U | C/U | — |
| Change incident state | U | U | — |
| Read investigation | R | R | R |
| Append/update investigation actions | U | U | — |
| Read services | R | R | R |
| Create/edit services | M | **Open OI-12** | — |
| Read runbooks | R | R | R |
| Create/edit/link runbooks | U | U | — |
| Read similarity | R | R | R |
| Read analytics (stretch) | R | R | R |
| Read reviews (stretch) | R | R | R |
| Create/edit reviews (stretch) | U | U | — |
| List users | M | — | — |
| Change user roles | M | — | — |
| Delete/disable users | Not available; OI-08 | — | — |

## Enforcement rules
1. Default deny.
2. Route declares permission and test case.
3. User role is loaded from database per request, not trusted from JWT claims.
4. Object-level checks validate referenced service, incident, user and review.
5. The Admin seeded at setup must be configured from environment and never hard-coded.
6. Service write role cannot be finalized until OI-12 is resolved. Conservative temporary policy: Admin only.
