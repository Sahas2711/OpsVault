# Business Requirements Document (BRD)

**OpsVault — Incident Intelligence & Engineering Knowledge Platform**

| Item | Value |
| --- | --- |
| Document ID | OPSVAULT-BRD |
| Version | 0.1 (Draft for review) |
| Phase | 2 of 8, Business and product requirements engineering |
| Date | 2026-12-20 |
| Source of truth | OpsVault Phase 1 Product Discovery Report (approved), including decisions D-01 to D-09 |
| Related documents | PRD.md, Problem-Statement.md, Stakeholder-Analysis.md, User-Personas.md, User-Journeys.md, Product-Scope.md |
| Status | Awaiting approval |

---

## 1. Evidence labels

Every requirement, rule and constraint carries a **Basis** label so that facts are never confused with design choices.

| Label | Meaning |
| --- | --- |
| **Confirmed** | Stated in the original project brief. |
| **Proposed** | A design or product decision made in Phase 1 and approved, or a refinement proposed in this phase. Refinements are listed in Section 14 for review. |
| **Assumption** | Believed true but not validated. |
| **Open** | An unresolved question. Tracked in Section 15. |
| **Future** | Deliberately excluded from the 72-hour build. |

The brief states that OpsVault is inspired by common operational challenges in cloud-native engineering. This document does not claim that Frigga Cloud Labs has confirmed these problems or requested this product. No market statistics, performance figures or business benefits are quoted, because none were supplied or verified.

---

## 2. Executive summary

OpsVault is a web application for engineering, DevOps and SRE teams that turns production incidents into structured, searchable engineering knowledge. It manages an incident through a controlled lifecycle, records the investigation and confirmed root cause, links incidents to services and runbooks, and uses an explainable rule-based model to surface similar past incidents and how they were resolved.

It is built as a MERN modular monolith for a technical assessment with a 72-hour development window. The business case is therefore twofold: a credible product proposition (Problem-Statement.md) and a successful, demonstrable assessment delivery (objective BO-008).

Approved positioning (D-01): OpsVault is the **system of record for incidents and their knowledge**. It is not a paging, alerting or chat tool and builds no external integrations.

Approved delivery shape (D-02, D-03): a committed core covering authentication, incidents, investigation, services, runbooks and rule-based incident intelligence, plus a stretch layer of reliability analytics and post-incident reviews.

---

## 3. Business problem summary

Teams resolve incidents under time pressure and then lose most of what they learned, so the same failures are diagnosed from scratch again. The four problem areas below are **Assumptions** carried unchanged from Phase 1 and are expanded in Problem-Statement.md.

| ID | Problem | Consequence |
| --- | --- | --- |
| P1 | Incident data is scattered across chat threads, tickets, dashboards and memory | Responders reconstruct context instead of fixing the fault |
| P2 | Root causes and corrective actions are recorded inconsistently or not at all | Fixes are not verified and preventive actions are forgotten |
| P3 | Past incidents are hard to find by symptom, service or cause | A recurring failure is treated as new each time |
| P4 | Runbooks are separate from the incidents that should update them | Troubleshooting guides go stale and are not trusted |

---

## 4. Business objectives

| ID | Objective | Source | Basis | Success conditions |
| --- | --- | --- | --- | --- |
| BO-001 | Manage production incidents through a structured lifecycle | Brief, vision item 1 | Confirmed | SC-002, SC-007 |
| BO-002 | Coordinate investigation, assignment and resolution | Brief, vision item 2 | Confirmed | SC-007, SC-008 |
| BO-003 | Document root causes and corrective actions | Brief, vision item 3 | Confirmed | SC-001, SC-007 |
| BO-004 | Maintain reusable operational runbooks | Brief, vision item 4 | Confirmed | SC-011 |
| BO-005 | Search historical incidents and discover similar failures | Brief, vision item 5 | Confirmed | SC-004, SC-005 |
| BO-006 | Identify recurring incidents and reliability trends | Brief, vision item 6 | Confirmed. Recurrence is committed, trend analytics is stretch | SC-005, SC-012 |
| BO-007 | Preserve engineering knowledge and reduce repeated troubleshooting | Brief, vision item 7 | Confirmed | SC-001, SC-004 |
| BO-008 | Deliver a functional, maintainable, tested and documented MERN application suitable for the assessment | Brief, sections 1 and 4 | Confirmed | SC-003, SC-006, SC-009, SC-010 |

Objective BO-007 states an intent, not a measured outcome. This document makes no claim that OpsVault will reduce troubleshooting time by any amount, because no baseline exists.

---

## 5. Expected outcomes

Outcomes are described qualitatively and are verifiable by inspection or test, not by invented performance figures.

1. Every resolved incident in the system carries a confirmed root cause and a resolution summary, because the lifecycle enforces them (BRL-008).
2. A responder opening a new incident can see similar past incidents, why each was judged similar, and how those were resolved (BR-INT-001 to BR-INT-003).
3. Runbooks are visible from the services and incidents they relate to (BR-RBK-002).
4. Changes to incident status, severity and assignment can be reviewed afterwards (BR-INC-005).
5. The assessment reviewers can run, test and read a documented, deployed application with its source in a public repository (BC-005, SC-006).

---

## 6. Scope summary

The authoritative scope definition is Product-Scope.md. The summary below must stay consistent with it.

| Tier | Contents |
| --- | --- |
| Committed core | Project setup, Module A (authentication and access control), Module B (incident management), Module C (investigation management), Module D (service registry, reduced), Module E (runbook management, reduced), Module F (incident intelligence, reduced), testing, deployment, README and demonstration |
| Stretch | Module G (reliability analytics), Module H (post-incident reviews) |
| Future | Items listed in Product-Scope.md, Section 6 |

---

## 7. Stakeholders summary

Full analysis is in Stakeholder-Analysis.md.

| Stakeholder | Role mapping | Basis |
| --- | --- | --- |
| On-call engineer / SRE | Engineer | Assumption |
| Incident commander | Engineer | Assumption |
| Service owner / team lead | Engineer or Admin | Assumption |
| Engineering manager | Viewer or Admin | Assumption |
| Platform administrator | Admin | Assumption |
| Stakeholder reader (support, product) | Viewer | Assumption |
| Assessment reviewers | Not a role | Confirmed |

---

## 8. Business requirements

Each business requirement states **what the business needs**, not how it is built. Product-level detail is in PRD.md, and implementation-level specification follows in Phase 3. Tier values are **C** (committed core) and **S** (stretch).

### 8.1 General

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-GEN-001 | The product shall act as the single system of record for incidents and the knowledge derived from them, without external integrations | Proposed (D-01) | C | BO-001, BO-007 |
| BR-GEN-002 | The product shall be delivered as a functional MERN application with validation, centralized error handling, automated tests, a public GitHub repository, documentation and demonstrated use of the CodeZero extension | Confirmed | C | BO-008 |
| BR-GEN-003 | Any demonstration data shall be clearly labelled as simulated | Proposed (D-07) | C | BO-008 |
| BR-GEN-004 | The product shall serve a single organisation, with no multi-tenancy | Proposed (D-09) | C | BO-008 |
| BR-GEN-005 | Potentially large collections shall be paginated | Confirmed (architecture rules) | C | BO-008 |

### 8.2 Authentication and access control (Module A)

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-AUTH-001 | Only registered, authenticated users shall access any incident, service, runbook or analytic data | Confirmed | C | BO-008 |
| BR-AUTH-002 | Access shall be governed by three roles: Admin, Engineer and Viewer | Confirmed | C | BO-008 |
| BR-AUTH-003 | Role permissions shall be enforced on the server for every protected operation, not only in the user interface | Confirmed | C | BO-008 |
| BR-AUTH-004 | New self-registered users shall start as Viewers, an Admin shall be created at setup, and only an Admin shall change roles | Proposed (D-05) | C | BO-008 |

### 8.3 Incident management (Module B)

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-INC-001 | Engineers and Admins shall record incidents with severity, an associated service and, optionally, an assigned engineer | Confirmed | C | BO-001, BO-002 |
| BR-INC-002 | Incidents shall progress through a defined lifecycle with explicitly allowed transitions, and invalid transitions shall be rejected | Confirmed | C | BO-001 |
| BR-INC-003 | An incident shall not be resolved without the information that makes it reusable (resolution gate) | Proposed (Phase 1 differentiator) | C | BO-003, BO-007 |
| BR-INC-004 | Users shall be able to filter and search incidents | Confirmed | C | BO-005 |
| BR-INC-005 | Important incident changes shall be recorded in a reviewable history | Confirmed | C | BO-001 |
| BR-INC-006 | Concurrent updates shall not silently overwrite each other | Proposed (D-09) | C | BO-001 |

### 8.4 Investigation management (Module C)

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-INV-001 | Responders shall keep a chronological investigation timeline for each incident | Confirmed | C | BO-002, BO-003 |
| BR-INV-002 | Responders shall record symptoms and impact | Confirmed | C | BO-003 |
| BR-INV-003 | Suspected root causes shall be distinguishable from the confirmed root cause | Confirmed | C | BO-003 |
| BR-INV-004 | Corrective and preventive actions shall be recorded against the incident | Confirmed | C | BO-003 |

### 8.5 Service registry (Module D, reduced)

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-SVC-001 | Services shall be registered with environment, owner and criticality | Confirmed | C | BO-001, BO-006 |
| BR-SVC-002 | Users shall see the incidents related to a service | Confirmed | C | BO-005 |
| BR-SVC-003 | Service health shall be enterable or simulated within the application, and shall not be presented as monitored data | Confirmed | C (cut candidate) | BO-006 |

### 8.6 Runbook management (Module E, reduced)

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-RBK-001 | Users shall create, update and categorize runbooks containing resolution instructions | Confirmed | C | BO-004 |
| BR-RBK-002 | Runbooks shall be linkable to services and incidents | Confirmed | C (cut candidate) | BO-004 |
| BR-RBK-003 | Users shall search runbooks | Confirmed | C | BO-004, BO-005 |

### 8.7 Incident intelligence (Module F, reduced)

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-INT-001 | For any incident, the product shall list similar historical incidents ranked by an explainable, rule-based score | Confirmed | C | BO-005 |
| BR-INT-002 | The product shall identify recurring incidents | Confirmed | C | BO-006 |
| BR-INT-003 | The product shall present how similar past incidents were resolved | Confirmed | C | BO-005, BO-007 |

### 8.8 Reliability analytics (Module G)

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-ANL-001 | The product shall report incident counts by status and severity | Confirmed | S | BO-006 |
| BR-ANL-002 | The product shall report mean time to resolve (MTTR) and incident frequency | Confirmed | S | BO-006 |
| BR-ANL-003 | The product shall report per-service incident statistics and a simple recurrence count | Confirmed | S | BO-006 |

### 8.9 Post-incident reviews (Module H)

| ID | Requirement | Basis | Tier | Objectives |
| --- | --- | --- | --- | --- |
| BR-PIR-001 | A resolved incident shall be able to have one post-incident review recording summary, root cause, impact, resolution and lessons learned | Confirmed | S | BO-003, BO-007 |
| BR-PIR-002 | Follow-up action items from a review shall be recorded and their completion tracked | Confirmed | S | BO-003 |

---

## 9. Business rules

Business rules apply across modules. They are the single source for rule wording. PRD.md and later documents refer to them by ID.

| ID | Rule | Basis |
| --- | --- | --- |
| BRL-001 | Every protected operation is authorized on the server. Hiding a control in the interface is never the access control | Confirmed |
| BRL-002 | Exactly three roles exist: Admin, Engineer, Viewer | Confirmed |
| BRL-003 | Self-registration creates a Viewer. An Admin account is created at setup. Only an Admin changes a user's role | Proposed (D-05) |
| BRL-004 | A Viewer has read-only access to every module | Proposed |
| BRL-005 | Engineers and Admins create and edit incidents, investigation data and runbooks. Service write permissions are fixed in the Phase 3 authorization matrix | Proposed (see OI-12) |
| BRL-006 | Incident statuses are Open, Investigating, Mitigated, Resolved and Closed. A new incident starts as Open | Proposed (D-06) |
| BRL-007 | Only transitions listed in the Phase 3 transition table are allowed. Any other transition is rejected and leaves the incident unchanged. Reopening from Resolved or Closed to Investigating is allowed in principle | Proposed (D-06) |
| BRL-008 | Resolution gate: an incident cannot enter Resolved unless it has a confirmed root cause with a category and a resolution summary | Proposed |
| BRL-009 | An incident's assignee must be a user holding the Engineer role | Proposed |
| BRL-010 | Each incident is associated with exactly one registered service | Proposed (see OI-05) |
| BRL-011 | Changes to status, severity and assignee, and edits to key incident fields, are recorded with actor, timestamp, previous value and new value. History is read-only | Proposed |
| BRL-012 | An update to an incident must carry the version the client read. A stale version is rejected with a conflict, and nothing is written | Proposed (D-09) |
| BRL-013 | Investigation timeline entries are append-only, attributed to their author, timestamped and shown in chronological order | Proposed |
| BRL-014 | An incident can hold several suspected root causes but at most one confirmed root cause | Proposed |
| BRL-015 | The MVP provides no deletion of incidents, services or investigation entries | Proposed (see OI-08) |
| BRL-016 | Service health values are entered manually or simulated, and are labelled as such wherever shown | Confirmed |
| BRL-017 | MTTR is the mean of (resolution time minus creation time) over incidents that have been resolved. The resolution time is the most recent transition into Resolved | Proposed (see OI-11) |
| BRL-018 | An incident is a recurrence when an earlier resolved incident on the same service has the same confirmed root-cause category | Proposed (see OI-07) |
| BRL-019 | Similarity is deterministic and rule-based. Every suggestion shows the factors that produced its score. No semantic or AI accuracy is claimed | Confirmed |
| BRL-020 | All seeded demonstration data is labelled as simulated | Proposed (D-07) |
| BRL-021 | List operations that can return many records are paginated | Confirmed |
| BRL-022 | A post-incident review can exist only for a Resolved or Closed incident, and at most one review exists per incident | Proposed |
| BRL-023 | The product sends no notifications and integrates with no external system | Proposed (D-01) |
| BRL-024 | A runbook may link to several services and several incidents. Linking never changes an incident's lifecycle state | Proposed |

---

## 10. Constraints

| ID | Constraint | Basis |
| --- | --- | --- |
| BC-001 | MERN stack: MongoDB with Mongoose, Express.js, React.js, Node.js | Confirmed |
| BC-002 | Modular monolith with service layers, middleware for authentication, authorization and errors, centralized validation and consistent response structures | Confirmed |
| BC-003 | No microservices, Kubernetes, Kafka, Redis or other distributed infrastructure | Confirmed |
| BC-004 | 72-hour development window | Confirmed |
| BC-005 | Public GitHub repository, proper documentation, testing and debugging, and demonstrated use of Frigga's CodeZero VS Code extension | Confirmed |
| BC-006 | JavaScript for both frontend and backend | Proposed (D-04) |
| BC-007 | Incident similarity is explainable and rule-based, with no claim of semantic accuracy | Confirmed |
| BC-008 | MongoDB Atlas for the hosted database and environment-based configuration | Confirmed |
| BC-009 | No UI mockups, visual design, colour palettes or styling specifications within this documentation programme | Confirmed |
| BC-010 | Documentation Phases 1 to 8 are completed before the 72-hour build begins | Proposed (D-08) |
| BC-011 | Single organisation, no multi-tenancy | Proposed (D-09) |
| BC-012 | No invented external integrations | Confirmed |
| BC-013 | Service health is entered or simulated | Confirmed |

---

## 11. Assumptions and dependencies

### 11.1 Assumptions

| ID | Assumption | Impact if false |
| --- | --- | --- |
| BA-001 | One developer builds the system, assisted by CodeZero | Effort estimates in Product-Scope.md, Section 7 are too low |
| BA-002 | Problems P1 to P4 reflect real needs of the intended users | The value proposition weakens, but the assessment deliverable is unaffected |
| BA-003 | The typical incident workflow in the Phase 1 report is representative | Journeys in User-Journeys.md need rework |
| BA-004 | The effort estimates in Product-Scope.md are adequate | Scope cuts follow the stated cut order |
| BA-005 | Reviewers can access a public URL and the public repository | Delivery risk R-07 materializes |
| BA-006 | A small seeded dataset is enough to demonstrate similarity and recurrence | The differentiator is not visible in the demonstration |

### 11.2 Dependencies

| ID | Dependency | Basis |
| --- | --- | --- |
| BDEP-001 | MongoDB Atlas account and a free or equivalent hosted cluster | Confirmed (Atlas in brief) |
| BDEP-002 | Access to Frigga's CodeZero extension in VS Code | Confirmed |
| BDEP-003 | A public GitHub account and repository | Confirmed |
| BDEP-004 | A hosting provider for the frontend and backend, to be selected in Phase 7 | Open |

---

## 12. Success criteria and acceptance conditions

Acceptance conditions are verifiable by test or inspection. They contain no performance figures or business-benefit claims.

| ID | Acceptance condition | Verified by | Related |
| --- | --- | --- | --- |
| SC-001 | Every incident in Resolved or Closed state has a confirmed root cause with a category and a resolution summary | Automated test of the resolution gate, plus inspection of seeded data | BRL-008 |
| SC-002 | Every transition not in the transition table is rejected and leaves the incident unchanged, and every allowed transition succeeds | Automated transition-matrix test | BRL-007 |
| SC-003 | Every protected endpoint rejects unauthenticated requests, and rejects authenticated requests from a role that lacks permission | Automated API tests across the role matrix | BRL-001 |
| SC-004 | Every similarity suggestion includes its score and the factor-by-factor breakdown. A request with no similar incidents returns an explicit empty result | Automated test and demonstration | BRL-019 |
| SC-005 | For a seeded pair of incidents on the same service with the same confirmed root-cause category, the later one is flagged as a recurrence | Automated test and demonstration | BRL-018 |
| SC-006 | The application is reachable at a public URL, and the repository is public with a README that explains local setup | Inspection | BC-005 |
| SC-007 | A user can go from login to recording an incident, investigating it and resolving it with a confirmed root cause, using only the application | Journey walk-through of J-01 in User-Journeys.md | BR-INC-001 to BR-INC-003 |
| SC-008 | A stale incident update is rejected with a conflict, and the stored incident is unchanged | Automated concurrency test | BRL-012 |
| SC-009 | Each committed module has automated tests covering its main flow and at least one negative case | Test suite inspection | BR-GEN-002 |
| SC-010 | The CodeZero usage log exists in the repository documentation | Inspection | BC-005 |
| SC-011 | A runbook can be created, categorized, linked to a service and found by search | Automated test and demonstration | BR-RBK-001 to BR-RBK-003 |
| SC-012 | If stretch scope is delivered, MTTR, counts by status and severity, and per-service counts agree with a hand calculation on the seeded data | Automated test against known seed data | BR-ANL-001 to BR-ANL-003 |
| SC-013 | If stretch scope is delivered, a post-incident review can be created only for a Resolved or Closed incident, and a second review for the same incident is rejected | Automated test | BRL-022 |

---

## 13. Risks

The Phase 1 risk register (R-01 to R-10) applies unchanged. Phase 2 does not add new risks, but sharpens two.

| ID | Risk | Phase 2 note |
| --- | --- | --- |
| R-01 | Scope exceeds the 72-hour window | Promoting Module F into the committed core raises the committed estimate (Product-Scope.md, Section 7). Offsets are not yet quantified (OI-02) |
| R-02 | Product reads as a generic tracker | The resolution gate (BRL-008) and explainable similarity (BRL-019) are protected from cuts for this reason |

The full register is produced in Phase 6.

---

## 14. Phase 1 decision traceability

| Decision | Approved position | Preserved in |
| --- | --- | --- |
| D-01 | System of record, no paging, alerting, chat or external integrations | BR-GEN-001, BRL-023, BC-012 |
| D-02 | Committed core and stretch layer with a stated cut order | Section 6, Product-Scope.md Sections 3 to 5 |
| D-03 | Module F promoted into the committed core, funded by trimming test depth and runbook linking | Section 6, BR-INT-001 to BR-INT-003, Product-Scope.md Section 7 |
| D-04 | JavaScript on frontend and backend | BC-006 |
| D-05 | Seeded Admin, self-registration defaults to Viewer, Admin promotes to Engineer | BR-AUTH-004, BRL-003 |
| D-06 | Five lifecycle states, reopen path in principle, transition table in Phase 3 | BRL-006, BRL-007 |
| D-07 | Rule-based explainable similarity, seed data labelled simulated | BRL-019, BRL-020, BR-GEN-003 |
| D-08 | Documentation Phases 1 to 8 complete before the build starts | BC-010 |
| D-09 | Single organisation, optimistic concurrency by version field | BR-GEN-004, BRL-012 |

**Refinements proposed in this phase (for review, not yet approved):**

1. Module F is committed in a reduced form (similarity, factor breakdown, recurrence flag, past resolutions). Root-cause category counts are placed in Module G (stretch), not Module F, so that F stays within its reduced scope.
2. Cut order is restated with F protected: Module H first, then Module G, then Module D health status, then Module E linking depth. In Phase 1 the cut order named F's pattern analysis, which is already excluded from the MVP.
3. Detail added in Phase 2 where Phase 1 was silent. Every rule or requirement labelled **Proposed** without a D-reference is such an elaboration and needs approval together with this document. The ones that narrow or fix Phase 1 behaviour are: no deletion of incidents, services or investigation entries (BRL-015, FE-017); the assignee must hold the Engineer role (BRL-009); one service per incident (BRL-010, OI-05); at most one confirmed root cause (BRL-014); the MTTR and recurrence definitions (BRL-017, BRL-018); and one post-incident review per incident (BRL-022).

---

## 15. Open items

| ID | Open item | Needed by |
| --- | --- | --- |
| OI-01 | The approval refers to corrections "already provided", but none were located in the Phase 1 document, its comments or its decision dropdowns. This phase assumes all Phase 1 recommendations D-01 to D-09 are approved as written. Please confirm, or supply the corrections | Before Phase 3 |
| OI-02 | Promoting Module F lifts the committed estimate to 44 hours against a budget of about 40 hours. The offsets named in D-03 (test depth, runbook linking) are not quantified | Before Phase 3 |
| OI-03 | Documentation timing (D-08) is assumed to be before the build. The Phase 1 comment asking this is unanswered | Before Phase 7 |
| OI-04 | Number and definition of severity levels. SEV1 to SEV4 are suggested | Phase 3 |
| OI-05 | One service per incident (BRL-010) versus several | Phase 3 |
| OI-06 | The controlled list of root-cause categories | Phase 3 |
| OI-07 | How recurrence is treated when an incident has no confirmed root cause yet | Phase 3 |
| OI-08 | Whether Admin may deactivate users or whether the last Admin must be protected | Phase 3 |
| OI-09 | Size of the seeded dataset needed for the demonstration | Phase 7 |
| OI-10 | Any evaluation rubric or hosting preference from Frigga | Phase 7 |
| OI-11 | MTTR timestamps, and how reopened incidents are counted | Phase 3 |
| OI-12 | Whether Engineers may create and edit services, or only Admins | Phase 3 |

---

## 16. Future enhancements

Items outside the 72-hour build are listed in Product-Scope.md, Section 6. None of them is a requirement of this document.

---

## 17. Glossary

| Term | Meaning |
| --- | --- |
| Incident | A production event that disrupts or degrades a service and is tracked through the lifecycle |
| Service | A registered system or component that incidents are associated with |
| Runbook | A maintained troubleshooting or resolution guide |
| Resolution gate | The rule that an incident cannot be resolved without a confirmed root cause and resolution summary |
| MTTR | Mean time to resolve, as defined by BRL-017 |
| Recurrence | An incident matching the rule in BRL-018 |
| Committed core | Scope that the 72-hour build must deliver |
| Stretch | Scope delivered only if the committed core is complete |
