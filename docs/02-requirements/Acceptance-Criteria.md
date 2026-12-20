# Acceptance Criteria
| ID | Criterion | Test mapping | Source |
|---|---|---|---|
| AT-001 | Every Resolved/Closed incident has confirmed cause, category and summary. | TC-INC-RES-01..04 | SC-001 |
| AT-002 | Every allowed transition succeeds and every other transition is rejected without mutation. | TC-INC-STATE-01..15 | SC-002 |
| AT-003 | Protected endpoints reject anonymous and unauthorized-role requests. | TC-AUTH-01..20 | SC-003 |
| AT-004 | Every similarity result includes score and factor breakdown; no-match is explicit. | TC-INT-01..08 | SC-004 |
| AT-005 | Later incident on same service and confirmed category is marked recurrence. | TC-INT-09..12 | SC-005 |
| AT-006 | Public deployment and public repository/README exist. | Manual checklist | SC-006 |
| AT-007 | User can login, create, investigate and resolve an incident. | E2E-01 | SC-007 |
| AT-008 | Stale version update returns 409 and persisted record is unchanged. | TC-INC-CON-01..03 | SC-008 |
| AT-009 | Each committed module has main and negative automated test. | Test inventory | SC-009 |
| AT-010 | CodeZero log exists and records only real usage. | Manual inspection | SC-010 |
| AT-011 | Runbook can be created, categorized, linked and searched. | TC-RBK-01..08 | SC-011 |
| AT-012 | Stretch analytics match hand-calculated seed dataset. | TC-ANL-01..08 | SC-012 |
| AT-013 | Stretch review requires eligible incident and is unique per incident. | TC-PIR-01..06 | SC-013 |

## Functional field-level criteria
- Required text fields reject empty/whitespace-only values.
- Enum fields reject unknown values.
- Object references must resolve to existing records of the expected type.
- API returns consistent `{ success, data, meta }` or `{ success, error }` envelopes.
- No write operation trusts actor ID, role, timestamps, audit data or lifecycle state supplied by the client.
- List APIs return page metadata and never return an unbounded collection.
