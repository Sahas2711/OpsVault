# Test Cases
Status for all cases: **Not run — implementation does not yet exist in this documentation phase.**
| ID | Area | Scenario | Expected result | PR / SC |
|---|---|---|---|---|
| TC-AUTH-01 | Auth | Register valid user | 201, role Viewer, no hash returned | PR-AUTH-001 |
| TC-AUTH-02 | Auth | Duplicate email with case variation | 409 | PR-AUTH-001 |
| TC-AUTH-03 | Auth | Invalid login email/password | Same generic 401 | PR-AUTH-002 |
| TC-AUTH-04 | Auth | Missing/invalid/expired JWT | 401 | PR-AUTH-004 |
| TC-AUTH-05 | RBAC | Viewer POST incident | 403, no write | PR-AUTH-005 |
| TC-AUTH-06 | RBAC | Engineer changes user role | 403 | PR-AUTH-007 |
| TC-AUTH-07 | RBAC | Admin changes Viewer to Engineer | 200; next request reflects role | PR-AUTH-007 |
| TC-AUTH-08 | Seed | Admin created from env | Admin exists; no committed credential | PR-AUTH-006 |
| TC-INC-01 | Incident | Valid create | Open, version 1, server timestamps | PR-INC-001 |
| TC-INC-02 | Incident | Missing title/service | 400 field errors | PR-INC-001 |
| TC-INC-03 | Incident | Invalid severity | 400 | PR-INC-003 |
| TC-INC-04 | Lifecycle | Open→Investigating | Allowed | PR-INC-004 |
| TC-INC-05 | Lifecycle | Investigating→Mitigated | Allowed | PR-INC-004 |
| TC-INC-06 | Lifecycle | Mitigated→Resolved with gate data | Allowed | PR-INC-005 |
| TC-INC-07 | Lifecycle | Resolve without cause | 422, unchanged | PR-INC-005 |
| TC-INC-08 | Lifecycle | Resolve without summary | 422, unchanged | PR-INC-005 |
| TC-INC-09 | Lifecycle | Resolved→Closed | Allowed | PR-INC-004 |
| TC-INC-10 | Lifecycle | Resolved→Investigating | Allowed and audited | PR-INC-006 |
| TC-INC-11 | Lifecycle | Closed→Investigating | Allowed and audited | PR-INC-006 |
| TC-INC-12 | Lifecycle | Open→Closed | 409, unchanged | PR-INC-004 |
| TC-INC-13 | Assignment | Assign Viewer | 400/422, unchanged | PR-INC-007 |
| TC-INC-14 | History | Change severity/status/assignee | Event has actor, old/new, time | PR-INC-010 |
| TC-INC-15 | Search | Filter by status/severity/service/assignee | Correct intersection | PR-INC-008 |
| TC-INC-16 | Pagination | limit 1000 | 400 | PR-GEN-002 |
| TC-INC-CON-01 | Concurrency | Two edits with same version | First 200, second 409 | PR-INC-011 |
| TC-INC-CON-02 | Concurrency | Stale write rejected | Stored document unchanged | SC-008 |
| TC-INV-01 | Timeline | Append note | Author/time assigned by server | PR-INV-001 |
| TC-INV-02 | Timeline | Attempt edit/delete timeline entry | 404/405; no mutation | BRL-013 |
| TC-INV-03 | Cause | Multiple suspected causes | Accepted | PR-INV-003 |
| TC-INV-04 | Cause | Add second confirmed cause | Rejected | PR-INV-004 |
| TC-INV-05 | Actions | Add corrective and preventive actions | Both types persisted | PR-INV-005 |
| TC-SVC-01 | Service | Create valid service | 201 | PR-SVC-001 |
| TC-SVC-02 | Service | Duplicate normalized name | 409 | PR-SVC-001 |
| TC-SVC-03 | Service | Unknown environment/criticality | 400 | PR-SVC-003/004 |
| TC-SVC-04 | Service | Read service incident list | Matches serviceId | PR-SVC-005 |
| TC-RBK-01 | Runbook | Create valid runbook | 201 | PR-RBK-001 |
| TC-RBK-02 | Runbook | Missing instructions | 400 | PR-RBK-001 |
| TC-RBK-03 | Runbook | Link multiple services/incidents | Valid links returned | PR-RBK-003 |
| TC-RBK-04 | Runbook | Search title/instructions | Match returned | PR-RBK-004 |
| TC-RBK-05 | Runbook | Viewer attempts update | 403 | PR-RBK-005 |
| TC-INT-01 | Similarity | Same fixture queried twice | Same scores/order | PR-INT-003 |
| TC-INT-02 | Similarity | Source incident included in candidates | Excluded | PR-INT-004 |
| TC-INT-03 | Similarity | Match returned | Score and factor contributions present | PR-INT-002 |
| TC-INT-04 | Similarity | No match | Empty array, no fabricated result | PR-INT-007 |
| TC-INT-05 | Similarity | Resolved match detail | Cause/summary/actions/runbooks present | PR-INT-005 |
| TC-INT-06 | Recurrence | Same service/category earlier resolved | Later incident flagged | PR-INT-006 |
| TC-INT-07 | Recurrence | Different service/category | Not flagged | BRL-018 |
| TC-INT-08 | Similarity | Missing cause | Similarity uses remaining factors; recurrence rule follows OI-07 | OI-07 |
| TC-GEN-01 | Errors | Forced internal exception | Standard 500, no stack in response | PR-GEN-004 |
| TC-GEN-02 | Injection | Query contains `$ne`/operator payload | Rejected or treated literal; no operator execution | NFR-SEC-006 |
| TC-GEN-03 | DTO | User endpoint response | No passwordHash | PR-AUTH-003 |
| TC-GEN-04 | CORS | Unapproved origin | Not allowed | NFR-SEC-007 |
| TC-GEN-05 | Rate limit | Auth burst over threshold | 429 | NFR-SEC-008 |
| TC-ANL-01 | Analytics | Counts by status | Match fixture | PR-ANL-001 |
| TC-ANL-02 | Analytics | Severity distribution | Sum equals eligible total | PR-ANL-002 |
| TC-ANL-03 | Analytics | MTTR with resolved set | Hand-calculated match | PR-ANL-003 |
| TC-ANL-04 | Analytics | No resolved incidents | Insufficient-data response | PR-ANL-003 |
| TC-PIR-01 | Review | Create on Open incident | 422 | PR-PIR-001 |
| TC-PIR-02 | Review | Create on Resolved incident | 201 | PR-PIR-001 |
| TC-PIR-03 | Review | Duplicate review | 409 | PR-PIR-001 |
| TC-PIR-04 | Review | Viewer create/update | 403 | PR-PIR-004 |
| SEC-T01..14 | Security | STRIDE scenarios | Mitigations verified | Threat-Model.md |
| E2E-01 | E2E | Login→create→investigate→resolve | Full workflow succeeds | SC-007 |
