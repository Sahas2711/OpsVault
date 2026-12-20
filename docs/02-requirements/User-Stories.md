# User Stories
| ID | Story | Priority | PR trace |
|---|---|---|---|
| US-001 | As a visitor, I want to register as a Viewer so I can access read-only operational knowledge. | C | PR-AUTH-001 |
| US-002 | As a registered user, I want to log in securely and receive a token. | C | PR-AUTH-002..004 |
| US-003 | As an Admin, I want to promote a Viewer to Engineer so the person can respond to incidents. | C | PR-AUTH-007 |
| US-004 | As an Engineer, I want to create an incident with its service and severity so work has a canonical record. | C | PR-INC-001..003 |
| US-005 | As an Engineer, I want to progress an incident only through valid states. | C | PR-INC-004 |
| US-006 | As an Engineer, I want the system to require a confirmed cause and resolution summary before resolution. | C | PR-INC-005, PR-INV-004 |
| US-007 | As an Engineer, I want to reopen a resolved/closed incident if the fault returns. | C | PR-INC-006 |
| US-008 | As a responder, I want to search/filter/paginate incidents to find relevant history. | C | PR-INC-008 |
| US-009 | As a responder, I want an immutable history of important incident changes. | C | PR-INC-010 |
| US-010 | As an Engineer, I want stale concurrent edits rejected instead of overwriting newer data. | C | PR-INC-011 |
| US-011 | As an Engineer, I want to record observations, causes and corrective/preventive actions. | C | PR-INV-001..005 |
| US-012 | As a Viewer, I want to read investigation details without changing them. | C | PR-INV-006 |
| US-013 | As an authorized operator, I want services registered and associated incidents visible. | C | PR-SVC-001..006 |
| US-014 | As an Engineer, I want runbooks categorized, linked and searchable. | C | PR-RBK-001..005 |
| US-015 | As a responder, I want similar incidents ranked with transparent factor contributions. | C | PR-INT-001..008 |
| US-016 | As a manager, I want reliability measures to understand incident patterns. | S | PR-ANL-001..007 |
| US-017 | As a service owner, I want a structured review and follow-up actions after an incident. | S | PR-PIR-001..004 |
