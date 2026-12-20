# Product Requirements Document (PRD)

**OpsVault — Incident Intelligence & Engineering Knowledge Platform**

| Item | Value |
| --- | --- |
| Document ID | OPSVAULT-PRD |
| Version | 0.1 (Draft for review) |
| Phase | 2 of 8, Business and product requirements engineering |
| Date | 2026-12-20 |
| Source of truth | OpsVault Phase 1 Product Discovery Report (approved) and BRD.md |
| Related documents | BRD.md, Product-Scope.md, User-Personas.md, User-Journeys.md |
| Status | Awaiting approval |

The PRD states **what the product does** for its users. It stops short of system-level specification: functional and non-functional requirements, use cases and acceptance criteria follow in Phase 3 (SRS), and screen layout is outside this documentation programme.

---

## 1. Evidence labels

| Label | Meaning |
| --- | --- |
| **Confirmed** | Stated in the original project brief |
| **Proposed** | A decision approved in Phase 1 (D-01 to D-09) or a refinement proposed here, listed in BRD.md Section 14 |
| **Assumption** | Believed true, not validated |
| **Open** | Unresolved, tracked in Section 12 and BRD.md Section 15 |
| **Future** | Excluded from the 72-hour build |

Tier values: **C** committed core, **S** stretch. Business rules (BRL-xxx) are defined once, in BRD.md Section 9, and are only referenced here.

---

## 2. Product overview

### 2.1 Vision

Convert operational incidents into structured, searchable and actionable engineering knowledge. **Confirmed.**

### 2.2 Positioning

OpsVault is the system of record for incidents and their knowledge. It is not a paging, alerting or chat tool, and it has no external integrations. **Proposed (D-01).**

### 2.3 Product principles

| ID | Principle | Basis |
| --- | --- | --- |
| PP-001 | Knowledge capture is part of the workflow, not an afterthought. The resolution gate enforces it | Proposed |
| PP-002 | Every suggestion is explainable. The product never shows a similarity result without its reasons | Confirmed |
| PP-003 | The server is the authority for access and state. The client is never trusted for either | Confirmed |
| PP-004 | The product claims nothing it has not implemented and evaluated. No semantic or AI accuracy is claimed | Confirmed |
| PP-005 | Prefer depth in a small number of modules over breadth across many | Proposed (D-02) |

### 2.4 Users

| User | Role | Tier of importance |
| --- | --- | --- |
| On-call engineer / SRE, incident commander | Engineer | Primary |
| Service owner / team lead | Engineer or Admin | Primary |
| Platform administrator | Admin | Secondary |
| Engineering manager | Viewer or Admin | Secondary |
| Stakeholder reader | Viewer | Secondary |

Personas are in User-Personas.md. These user groups are **Assumptions** except for the three roles, which are **Confirmed**.

### 2.5 Roles at product level

Final permissions are fixed in the Phase 3 authorization matrix. The table below is the product intent.

| Capability | Admin | Engineer | Viewer |
| --- | --- | --- | --- |
| View incidents, services, runbooks, intelligence, analytics and reviews | Yes | Yes | Yes |
| Create and edit incidents, investigation data and runbooks | Yes | Yes | No |
| Change incident status within allowed transitions | Yes | Yes | No |
| Create and edit services | Yes | Open (OI-12) | No |
| Manage users and roles | Yes | No | No |

---

## 3. Modules and responsibilities

| Module | Name | Responsibility | Tier |
| --- | --- | --- | --- |
| A | Authentication and access control | Who the user is and what they may do | C |
| B | Incident management | The incident record, lifecycle, assignment, search and history | C |
| C | Investigation management | What was observed, suspected, confirmed and done about an incident | C |
| D | Service registry (reduced) | The services that incidents and runbooks relate to | C |
| E | Runbook management (reduced) | Reusable resolution guidance linked to services and incidents | C |
| F | Incident intelligence (reduced) | Similar-incident discovery, recurrence and past resolutions | C |
| G | Reliability analytics | Counts, MTTR and per-service statistics | S |
| H | Post-incident reviews | Structured retrospective and follow-up actions | S |

Module F is committed rather than stretch because it is the main differentiator (D-03). Modules G and H are not removed. They are delivered only if the committed core is complete.

---

## 4. Product requirements

Columns: **ID**, **requirement**, **tier**, **basis**, **traces to** (business requirements), **acceptance condition**. Acceptance conditions are verifiable by test or inspection and make no performance claims.

### 4.1 Module A: Authentication and access control

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-AUTH-001 | A visitor can register with a name, email and password. The new account has the Viewer role | C | Proposed (D-05) | BR-AUTH-001, BR-AUTH-004 | Registration creates a Viewer. A duplicate email is rejected |
| PR-AUTH-002 | A registered user can log in and receives a JWT. Invalid credentials are rejected without revealing which field was wrong | C | Confirmed | BR-AUTH-001 | Valid login yields a token. Wrong email and wrong password produce the same rejection |
| PR-AUTH-003 | Passwords are stored only as secure hashes and never returned by any response | C | Confirmed | BR-AUTH-001 | No stored or returned value equals the plain-text password |
| PR-AUTH-004 | Protected resources reject requests with a missing, invalid or expired token | C | Confirmed | BR-AUTH-001 | Each protected endpoint rejects such requests |
| PR-AUTH-005 | Every protected operation checks the user's role on the server | C | Confirmed | BR-AUTH-002, BR-AUTH-003 | A role without permission is rejected for each protected operation in the test matrix |
| PR-AUTH-006 | An Admin account is created at setup from environment configuration, not from a credential committed to the repository | C | Proposed (D-05) | BR-AUTH-004 | Setup produces an Admin. No Admin password exists in the repository |
| PR-AUTH-007 | An Admin can list users and change a user's role | C | Proposed (D-05) | BR-AUTH-004 | A role change takes effect on that user's next request. A non-Admin attempt is rejected |

### 4.2 Module B: Incident management

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-INC-001 | An Engineer or Admin can create an incident with a title, description, severity and service. Assignee is optional. The incident starts as Open | C | Confirmed | BR-INC-001 | Creation succeeds with valid input and starts as Open. Missing required fields are rejected |
| PR-INC-002 | An Engineer or Admin can edit an incident's title, description, severity and assignee | C | Confirmed | BR-INC-001 | An edit is stored and appears in history |
| PR-INC-003 | Every incident has a severity from a fixed list. SEV1 to SEV4 are proposed, with definitions in Phase 3 | C | Proposed (OI-04) | BR-INC-001 | A value outside the list is rejected |
| PR-INC-004 | Status changes follow the allowed-transition table. Other transitions are rejected and change nothing | C | Confirmed | BR-INC-002 | Every disallowed pair is rejected and every allowed pair succeeds (SC-002) |
| PR-INC-005 | An incident cannot move to Resolved without a confirmed root cause with a category and a resolution summary | C | Proposed | BR-INC-003 | The transition is rejected until both exist (SC-001) |
| PR-INC-006 | A Resolved or Closed incident can be reopened to Investigating | C | Proposed (D-06) | BR-INC-002 | Reopening succeeds from both states and is recorded in history |
| PR-INC-007 | The assignee must be a user with the Engineer role | C | Proposed | BR-INC-001 | Assigning a Viewer is rejected |
| PR-INC-008 | Users can list incidents filtered by status, severity, service and assignee, and search by keyword. Results are paginated | C | Confirmed | BR-INC-004, BR-GEN-005 | Each filter narrows results correctly. Pagination returns bounded pages |
| PR-INC-009 | Users can open an incident and see its details, investigation, linked runbooks and history | C | Confirmed | BR-INC-005 | The detail view includes each of those parts |
| PR-INC-010 | The system records who changed status, severity or assignee, when, and the previous and new values. History cannot be edited | C | Confirmed | BR-INC-005 | A history entry exists for each such change and no operation modifies one |
| PR-INC-011 | An update carrying a stale version is rejected with a conflict and writes nothing | C | Proposed (D-09) | BR-INC-006 | Two updates from the same version: the second is rejected (SC-008) |
| PR-INC-012 | The system records when an incident was created and when it most recently entered Resolved | C | Proposed | BR-INC-005 | Both timestamps are present on a resolved incident. Module G (stretch) later relies on them for MTTR |

### 4.3 Module C: Investigation management

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-INV-001 | An Engineer or Admin can add notes to an incident's investigation timeline. Entries are append-only, attributed and timestamped, and shown in chronological order | C | Confirmed | BR-INV-001 | Entries appear in time order with author. No operation edits or removes one |
| PR-INV-002 | An Engineer or Admin can record symptoms and impact on an incident | C | Confirmed | BR-INV-002 | Both are stored and shown on the incident |
| PR-INV-003 | An Engineer or Admin can record several suspected root causes | C | Confirmed | BR-INV-003 | Multiple suspected causes can coexist |
| PR-INV-004 | An Engineer or Admin can record one confirmed root cause with a category from a controlled list. The list is defined in Phase 3 | C | Proposed (OI-06) | BR-INV-003 | A second confirmed cause is rejected. A category outside the list is rejected |
| PR-INV-005 | An Engineer or Admin can record corrective and preventive actions, each with a description, a type and a completion status | C | Confirmed | BR-INV-004 | Actions of both types can be added and their status changed |
| PR-INV-006 | A Viewer can read all investigation data but cannot change it | C | Proposed | BR-AUTH-003 | Write attempts by a Viewer are rejected |

### 4.4 Module D: Service registry (reduced)

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-SVC-001 | An authorized user can register a service with a unique name, environment, owner and criticality | C | Confirmed | BR-SVC-001 | Valid registration succeeds. A duplicate name is rejected |
| PR-SVC-002 | An authorized user can edit a service | C | Confirmed | BR-SVC-001 | An edit is stored |
| PR-SVC-003 | Environment is one of a fixed list. Development, staging and production are proposed | C | Proposed | BR-SVC-001 | A value outside the list is rejected |
| PR-SVC-004 | Criticality is one of a fixed list, defined in Phase 3 | C | Proposed | BR-SVC-001 | A value outside the list is rejected |
| PR-SVC-005 | Users can open a service and see its details and its related incidents | C | Confirmed | BR-SVC-002 | The incident list on a service matches the incidents associated with it |
| PR-SVC-006 | An authorized user can set a service's health status manually. It is labelled as manually entered or simulated | C (cut candidate) | Confirmed | BR-SVC-003 | The status is stored and displayed with its label |

### 4.5 Module E: Runbook management (reduced)

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-RBK-001 | An Engineer or Admin can create and update a runbook with a title, category and resolution instructions | C | Confirmed | BR-RBK-001 | Valid input is stored. Missing title or instructions are rejected |
| PR-RBK-002 | A runbook has one category from a fixed list, defined in Phase 3 | C | Proposed | BR-RBK-001 | A value outside the list is rejected |
| PR-RBK-003 | A runbook can be linked to services and to incidents | C (cut candidate) | Confirmed | BR-RBK-002 | Links are stored. An incident and a service each show their linked runbooks |
| PR-RBK-004 | Users can search runbooks by text and filter by category and service. Results are paginated | C | Confirmed | BR-RBK-003, BR-GEN-005 | A known runbook is found by a word in its title or instructions |
| PR-RBK-005 | A Viewer can read runbooks but cannot change them | C | Proposed | BR-AUTH-003 | Write attempts by a Viewer are rejected |

Runbook versioning and approval workflows are **Future**.

### 4.6 Module F: Incident intelligence (reduced)

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-INT-001 | For any incident, the product lists other incidents ranked by a similarity score | C | Confirmed | BR-INT-001 | A seeded set returns the expected ranking |
| PR-INT-002 | Each suggestion shows its score and the factors that contributed, with each factor's contribution | C | Confirmed | BR-INT-001 | No suggestion appears without a breakdown (SC-004) |
| PR-INT-003 | Scoring is deterministic and rule-based. Identical data produces identical scores. The factors and weights are documented. Their values are set in Phase 5 | C | Confirmed | BR-INT-001 | Repeating a request returns identical scores |
| PR-INT-004 | An incident is never suggested as similar to itself | C | Proposed | BR-INT-001 | The source incident is absent from its own results |
| PR-INT-005 | For each similar resolved incident, the product shows its resolution summary, confirmed root cause, corrective actions and linked runbooks | C | Confirmed | BR-INT-003 | The details shown match the stored incident |
| PR-INT-006 | An incident is flagged as a recurrence under BRL-018 | C | Confirmed | BR-INT-002 | The seeded recurrence is flagged and a non-recurrence is not (SC-005) |
| PR-INT-007 | When no similar incident exists, the product says so and shows no fabricated match | C | Proposed | BR-INT-001 | An incident with no match returns an explicit empty result |
| PR-INT-008 | No product text or documentation claims semantic, machine-learning or AI accuracy | C | Confirmed | BR-INT-001 | Inspection finds no such claim |

Root-cause pattern analytics beyond simple counts, and any semantic or AI similarity, are **Future**.

### 4.7 Module G: Reliability analytics (stretch)

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-ANL-001 | The product shows counts of open and resolved incidents | S | Confirmed | BR-ANL-001 | Counts match the stored data (SC-012) |
| PR-ANL-002 | The product shows the distribution of incidents by severity | S | Confirmed | BR-ANL-001 | Counts per severity sum to the total |
| PR-ANL-003 | The product shows MTTR as defined in BRL-017, overall and per service. With no resolved incidents it reports that data is insufficient instead of a number | S | Proposed (OI-11) | BR-ANL-002 | MTTR matches a hand calculation on the seeded data |
| PR-ANL-004 | The product shows incident frequency by period | S | Confirmed | BR-ANL-002 | Counts per period match the stored data |
| PR-ANL-005 | The product shows incident statistics per service | S | Confirmed | BR-ANL-003 | Per-service counts match the stored data |
| PR-ANL-006 | The product shows a simple recurrence count and root-cause category counts | S | Proposed | BR-ANL-003 | Counts match the stored data |
| PR-ANL-007 | All authenticated roles can view analytics | S | Proposed | BR-AUTH-003 | A Viewer can read them |

Trend forecasting and date-range analytics beyond basic period filters are **Future**.

### 4.8 Module H: Post-incident reviews (stretch)

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-PIR-001 | An Engineer or Admin can create one review for a Resolved or Closed incident | S | Confirmed | BR-PIR-001 | A review for an Open incident is rejected. A second review for the same incident is rejected (SC-013) |
| PR-PIR-002 | A review records a summary, root cause, impact assessment, resolution details and lessons learned | S | Confirmed | BR-PIR-001 | Each field is stored. Missing summary is rejected |
| PR-PIR-003 | A review holds follow-up action items, each with a description, an optional owner and a completion status | S | Confirmed | BR-PIR-002 | Items can be added and their status changed |
| PR-PIR-004 | An Engineer or Admin can edit a review. A Viewer can read it | S | Proposed | BR-AUTH-003 | A Viewer write is rejected |

Review meetings, templates and approval are **Future**.

### 4.9 Cross-cutting product requirements

| ID | Requirement | Tier | Basis | Traces to | Acceptance condition |
| --- | --- | --- | --- | --- | --- |
| PR-GEN-001 | All interface responses use one consistent structure, and all errors use one consistent error format | C | Confirmed | BR-GEN-002 | Inspection and tests across modules |
| PR-GEN-002 | Every list that can grow is paginated and rejects an unbounded request | C | Confirmed | BR-GEN-005 | Each list operation returns bounded pages |
| PR-GEN-003 | Every write operation validates its input and rejects invalid input with a message identifying the field at fault | C | Confirmed | BR-GEN-002 | Invalid input in each module's tests is rejected with field-level detail |
| PR-GEN-004 | Errors are handled centrally. A server failure never exposes internal details to the user | C | Confirmed | BR-GEN-002 | A forced failure returns the standard error with no stack trace |
| PR-GEN-005 | A seeded demonstration dataset exists and is labelled as simulated everywhere it appears | C | Proposed (D-07) | BR-GEN-003 | The label is present in the application and the README |
| PR-GEN-006 | Configuration comes from the environment. The application is deployed on a public URL with MongoDB Atlas | C | Confirmed | BR-GEN-002 | Inspection (SC-006) |
| PR-GEN-007 | Each committed module has automated tests for its main flow and at least one negative case | C | Confirmed | BR-GEN-002 | Test suite inspection (SC-009) |
| PR-GEN-008 | The repository is public and includes a README and documentation of CodeZero use | C | Confirmed | BR-GEN-002 | Inspection (SC-006, SC-010) |
| PR-GEN-009 | The product sends no notifications and calls no external system | C | Proposed (D-01) | BR-GEN-001 | Inspection finds no outbound integration |
| PR-GEN-010 | The product serves one organisation and has no tenant concept | C | Proposed (D-09) | BR-GEN-004 | Inspection |

---

## 5. Product-level data concepts

These are conceptual entities for shared understanding. They are not a schema. The MongoDB model is designed in Phase 5.

| Concept | Purpose | Tier |
| --- | --- | --- |
| User | An account with one role | C |
| Service | A registered system that incidents relate to | C |
| Incident | The central record, with severity, status, service, assignee and version | C |
| Incident history entry | A read-only record of a change | C |
| Investigation entry | A timeline note | C |
| Action item (investigation) | A corrective or preventive action | C |
| Runbook | Resolution guidance with category and links | C |
| Post-incident review | A retrospective for one incident | S |
| Review action item | A follow-up from a review | S |

---

## 6. Workflows

Workflow narratives are in User-Journeys.md. The product requirements above trace to them as follows.

| Journey | Summary | Main requirements |
| --- | --- | --- |
| J-01 | Respond to and resolve an incident | PR-INC-001, PR-INC-004, PR-INC-005, PR-INV-001 to PR-INV-005 |
| J-02 | Find similar incidents and past fixes | PR-INT-001 to PR-INT-007, PR-INC-008 |
| J-03 | Onboard users and assign roles | PR-AUTH-001, PR-AUTH-006, PR-AUTH-007 |
| J-04 | Capture a runbook from a resolved incident | PR-RBK-001 to PR-RBK-004 |
| J-05 | Register and maintain a service | PR-SVC-001 to PR-SVC-006 |
| J-06 | Review reliability (stretch) | PR-ANL-001 to PR-ANL-007 |
| J-07 | Complete a post-incident review (stretch) | PR-PIR-001 to PR-PIR-004 |
| J-08 | Read-only visibility for a Viewer | PR-AUTH-005, PR-INV-006, PR-RBK-005 |

---

## 7. Business rule application

Business rules are authoritative in BRD.md Section 9. This table shows which product requirements implement them.

| Rule | Implemented by |
| --- | --- |
| BRL-001 | PR-AUTH-004, PR-AUTH-005 |
| BRL-002, BRL-003 | PR-AUTH-001, PR-AUTH-006, PR-AUTH-007 |
| BRL-004 | PR-INV-006, PR-RBK-005, PR-PIR-004, PR-ANL-007 |
| BRL-005 | PR-INC-001, PR-INC-002, PR-INV-001, PR-RBK-001 |
| BRL-006, BRL-007 | PR-INC-001, PR-INC-004, PR-INC-006 |
| BRL-008 | PR-INC-005 |
| BRL-009 | PR-INC-007 |
| BRL-010 | PR-INC-001, PR-SVC-005 |
| BRL-011 | PR-INC-010 |
| BRL-012 | PR-INC-011 |
| BRL-013 | PR-INV-001 |
| BRL-014 | PR-INV-003, PR-INV-004 |
| BRL-015 | Absence of any delete requirement. Checked by inspection |
| BRL-016 | PR-SVC-006 |
| BRL-017 | PR-INC-012, PR-ANL-003 |
| BRL-018 | PR-INT-006, PR-ANL-006 |
| BRL-019 | PR-INT-002, PR-INT-003, PR-INT-008 |
| BRL-020 | PR-GEN-005 |
| BRL-021 | PR-INC-008, PR-RBK-004, PR-GEN-002 |
| BRL-022 | PR-PIR-001 |
| BRL-023 | PR-GEN-009 |
| BRL-024 | PR-RBK-003 |

---

## 8. Business-to-product traceability

Every business requirement maps to at least one product requirement.

| Business requirement | Product requirements |
| --- | --- |
| BR-GEN-001 | PR-GEN-009 |
| BR-GEN-002 | PR-GEN-001, PR-GEN-003, PR-GEN-004, PR-GEN-006, PR-GEN-007, PR-GEN-008 |
| BR-GEN-003 | PR-GEN-005 |
| BR-GEN-004 | PR-GEN-010 |
| BR-GEN-005 | PR-INC-008, PR-RBK-004, PR-GEN-002 |
| BR-AUTH-001 | PR-AUTH-001, PR-AUTH-002, PR-AUTH-003, PR-AUTH-004 |
| BR-AUTH-002 | PR-AUTH-005 |
| BR-AUTH-003 | PR-AUTH-005, PR-INV-006, PR-RBK-005, PR-ANL-007, PR-PIR-004 |
| BR-AUTH-004 | PR-AUTH-001, PR-AUTH-006, PR-AUTH-007 |
| BR-INC-001 | PR-INC-001, PR-INC-002, PR-INC-003, PR-INC-007 |
| BR-INC-002 | PR-INC-004, PR-INC-006 |
| BR-INC-003 | PR-INC-005 |
| BR-INC-004 | PR-INC-008 |
| BR-INC-005 | PR-INC-009, PR-INC-010, PR-INC-012 |
| BR-INC-006 | PR-INC-011 |
| BR-INV-001 | PR-INV-001 |
| BR-INV-002 | PR-INV-002 |
| BR-INV-003 | PR-INV-003, PR-INV-004 |
| BR-INV-004 | PR-INV-005 |
| BR-SVC-001 | PR-SVC-001, PR-SVC-002, PR-SVC-003, PR-SVC-004 |
| BR-SVC-002 | PR-SVC-005 |
| BR-SVC-003 | PR-SVC-006 |
| BR-RBK-001 | PR-RBK-001, PR-RBK-002 |
| BR-RBK-002 | PR-RBK-003 |
| BR-RBK-003 | PR-RBK-004 |
| BR-INT-001 | PR-INT-001, PR-INT-002, PR-INT-003, PR-INT-004, PR-INT-007, PR-INT-008 |
| BR-INT-002 | PR-INT-006 |
| BR-INT-003 | PR-INT-005 |
| BR-ANL-001 | PR-ANL-001, PR-ANL-002 |
| BR-ANL-002 | PR-ANL-003, PR-ANL-004 |
| BR-ANL-003 | PR-ANL-005, PR-ANL-006 |
| BR-PIR-001 | PR-PIR-001, PR-PIR-002 |
| BR-PIR-002 | PR-PIR-003 |

---

## 9. Tier summary and cut order

| Tier | Modules | Requirement groups |
| --- | --- | --- |
| Committed core | A, B, C, D, E, F, cross-cutting | PR-AUTH, PR-INC, PR-INV, PR-SVC, PR-RBK, PR-INT, PR-GEN |
| Stretch | G, H | PR-ANL, PR-PIR |

If time compresses, the proposed cut order is: Module H, then Module G, then PR-SVC-006 (service health), then PR-RBK-003 (runbook linking depth). Module F and the resolution gate are protected because they carry the product's differentiation. This restates the Phase 1 order with F protected and is listed as a refinement for review (BRD.md Section 14).

---

## 10. Product-level non-functional expectations

Measurable non-functional requirements are written in Phase 3. The expectations below are directional and make no performance claims.

| ID | Expectation | Basis |
| --- | --- | --- |
| PNF-001 | Security: server-side authorization, hashed passwords, validated input, no secrets in the repository | Confirmed |
| PNF-002 | Maintainability: modular monolith, service layer separate from controllers, centralized validation and error handling | Confirmed |
| PNF-003 | Auditability: important incident changes are recorded | Confirmed |
| PNF-004 | Data integrity: invalid transitions and stale updates are rejected | Confirmed |
| PNF-005 | Testability: each committed module has automated tests | Confirmed |
| PNF-006 | Operability: environment-based configuration and a documented local setup | Confirmed |

---

## 11. Out of scope

The authoritative list is Product-Scope.md, Section 6. In summary, OpsVault does not provide alerting, paging, chat or other integrations, notifications, SLA timers, runbook versioning or approval, attachments or rich text, semantic or AI similarity, multi-tenancy, automated health checks, refresh tokens, password reset or email verification, or any UI design deliverable.

---

## 12. Open items

The full list is BRD.md Section 15. Items that most affect this PRD:

| ID | Item | Affects |
| --- | --- | --- |
| OI-01 | Confirm that no Phase 1 corrections exist beyond the approved recommendations, or supply them | Whole document |
| OI-02 | Quantify offsets for promoting Module F | Section 9 |
| OI-04 | Severity levels | PR-INC-003 |
| OI-05 | One service per incident or several | PR-INC-001, PR-SVC-005 |
| OI-06 | Root-cause categories | PR-INV-004 |
| OI-07 | Recurrence without confirmed root cause | PR-INT-006 |
| OI-11 | MTTR timestamp rules | PR-INC-012, PR-ANL-003 |
| OI-12 | Engineer permission on services | Section 2.5, PR-SVC-001 |
