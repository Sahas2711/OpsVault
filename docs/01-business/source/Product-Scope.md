# Product Scope and Out-of-Scope Definition

**OpsVault — Incident Intelligence & Engineering Knowledge Platform**

| Item | Value |
| --- | --- |
| Document ID | OPSVAULT-SCOPE |
| Version | 0.1 (Draft for review) |
| Phase | 2 of 8 |
| Date | 2026-12-20 |
| Source of truth | Phase 1 Product Discovery Report (approved), Sections 7 and 8, decisions D-01 to D-09 |
| Related documents | BRD.md (Sections 6 and 14), PRD.md (Sections 3 and 9) |

This document is the authoritative scope definition. If any other document disagrees with it, that document is corrected.

**Evidence labels:** **Confirmed** (in the brief), **Proposed** (a decision), **Assumption**, **Open**, **Future**.

---

## 1. Scope principles

| ID | Principle | Basis |
| --- | --- | --- |
| SP-001 | Depth over breadth: a coherent, working application is preferred to a long list of unfinished features | Proposed (D-02) |
| SP-002 | Nothing enters the MVP unless it traces to a business requirement (BR-) and a product requirement (PR-) | Proposed |
| SP-003 | A feature too costly for 72 hours is recorded as Future, never silently added | Confirmed |
| SP-004 | Modular monolith on the MERN stack with no distributed infrastructure | Confirmed |
| SP-005 | No external integrations and no invented capabilities | Confirmed, Proposed (D-01) |
| SP-006 | No claim of semantic or AI accuracy | Confirmed |

---

## 2. Scope tiers

| Tier | Meaning |
| --- | --- |
| Committed core (C) | Must be delivered inside the 72-hour build |
| Stretch (S) | Delivered only after the committed core is complete and tested |
| Future | Not built in this assessment |
| Out of scope | Not part of this product or programme |

---

## 3. Committed core

| Item | Scope | Requirement groups |
| --- | --- | --- |
| Setup | Repository, tooling, CodeZero setup, project skeleton | PR-GEN-006, PR-GEN-008 |
| Module A | Registration, login, hashed passwords, JWT, three roles, server-side enforcement, seeded Admin, role management | PR-AUTH-001 to PR-AUTH-007 |
| Module B | Incident create and edit, severity, five-state lifecycle with allowed transitions, resolution gate, reopening, assignment, filtering and search, history, optimistic concurrency | PR-INC-001 to PR-INC-012 |
| Module C | Timeline entries, symptoms, impact, suspected and confirmed root causes, corrective and preventive actions | PR-INV-001 to PR-INV-006 |
| Module D (reduced) | Service name, environment, owner, criticality, related incidents, manually set health status | PR-SVC-001 to PR-SVC-006 |
| Module E (reduced) | Runbook create and update, category, links to services and incidents, text search | PR-RBK-001 to PR-RBK-005 |
| Module F (reduced) | Rule-based similarity with factor breakdown, recurrence flag, past resolutions of similar incidents | PR-INT-001 to PR-INT-008 |
| Cross-cutting | Consistent responses and errors, validation, pagination, centralized error handling, seeded data labelled simulated, single organisation | PR-GEN-001 to PR-GEN-010 |
| Quality and delivery | Automated tests, deployment on Atlas with a public URL, README, demonstration | PR-GEN-006 to PR-GEN-008 |

Module F is committed because it is the product's differentiator (D-03). It remains reduced: root-cause pattern analytics beyond simple counts and any semantic similarity are Future.

---

## 4. Stretch

| Item | Scope | Requirement groups |
| --- | --- | --- |
| Module G | Counts by status and severity, MTTR overall and per service, frequency by period, per-service statistics, simple recurrence count and root-cause category counts | PR-ANL-001 to PR-ANL-007 |
| Module H | One review per Resolved or Closed incident with summary, root cause, impact, resolution, lessons and follow-up action items | PR-PIR-001 to PR-PIR-004 |

Neither module is removed. Both are built only if the committed core is complete.

---

## 5. Cut order and scope control

### 5.1 Proposed cut order

If time compresses, cut in this order. This restates the Phase 1 order with Module F protected, and is a refinement for review.

| Order | Cut | Effect |
| --- | --- | --- |
| 1 | Module H (post-incident reviews) | Stretch tier |
| 2 | Module G (reliability analytics) | Stretch tier. Remove beyond basic counts first |
| 3 | PR-SVC-006 (manual service health) | Module D keeps registration and related incidents |
| 4 | PR-RBK-003 (depth of runbook linking) | Runbooks keep create, categorize and search |
| Protected | Module F, the resolution gate (PR-INC-005), the transition rules (PR-INC-004), server-side authorization (PR-AUTH-005) | They carry the product's differentiation and its security baseline |

### 5.2 Scope control rules

| ID | Rule |
| --- | --- |
| SCR-001 | A requested change is accepted only if the requirement traces to a BR and a PR, or if a new BR and PR are added and approved together |
| SCR-002 | Each accepted addition states its estimated effort and names what is cut to pay for it |
| SCR-003 | A feature that does not fit is recorded in Section 6 as Future |
| SCR-004 | Previous decisions D-01 to D-09 change only through explicit approval |

---

## 6. Future enhancements and out of scope

### 6.1 Future enhancements

These are plausible later work. None is promised.

| ID | Enhancement | Reason deferred |
| --- | --- | --- |
| FE-001 | Alerting and chat integrations | Outside positioning (D-01), integration effort |
| FE-002 | Notifications | Needs delivery channels and preferences |
| FE-003 | SLA timers | Needs clock rules and escalation |
| FE-004 | Runbook versioning and approval workflow | Effort beyond the window |
| FE-005 | File attachments | Storage and security effort |
| FE-006 | Rich-text editing | Effort without core value |
| FE-007 | Semantic or AI similarity, only after an implemented and evaluated model | Cannot be claimed without evaluation |
| FE-008 | Multi-tenancy | Conflicts with D-09 |
| FE-009 | Automated service health checks | Needs monitoring integration |
| FE-010 | Refresh tokens | Effort beyond the baseline |
| FE-011 | Password reset and email verification | Needs email delivery |
| FE-012 | Bulk actions on incidents | Not required for the core flow |
| FE-013 | Service dependency maps | Effort without core value |
| FE-014 | Trend forecasting and analytics date ranges beyond basic period filters | Effort beyond the window |
| FE-015 | Root-cause pattern analytics beyond simple counts | Effort beyond the window |
| FE-016 | Review meetings, templates and approval for reviews | Effort beyond the window |
| FE-017 | Deletion and archival of records, and user deactivation | Records are retained in the MVP (BRL-015), pending OI-08 |

### 6.2 Out of scope

| ID | Item | Basis |
| --- | --- | --- |
| OS-001 | UI mockups, Figma designs, colour palettes, visual styling specifications and image-generation instructions | Confirmed |
| OS-002 | Application code, in this documentation programme | Confirmed |
| OS-003 | Microservices, Kubernetes, Kafka, Redis and other distributed infrastructure | Confirmed |
| OS-004 | Any claim that Frigga Cloud Labs confirmed these problems or requested this product | Confirmed |
| OS-005 | Invented external integrations, or claims that they exist | Confirmed |
| OS-006 | Invented business metrics, performance statistics or market sizing | Confirmed |

---

## 7. Effort budget

All estimates are planning **Assumptions** for one developer working with CodeZero, not measurements. They carry over from Phase 1, Section 8, with Module F moved into the committed tier (D-03).

| Work package | Estimate (hours) | Tier |
| --- | --- | --- |
| Repository, tooling, CodeZero setup, project skeleton | 3 | C |
| A. Authentication and roles | 5 | C |
| B. Incident management with state machine | 8 | C |
| C. Investigation management | 5 | C |
| D. Service registry | 3 | C |
| E. Runbook management | 4 | C |
| F. Incident intelligence (rule-based) | 5 | C |
| Testing (unit, API integration, a few UI tests) | 6 | C |
| Deployment, README, demonstration | 5 | C |
| G. Reliability analytics | 4 | S |
| H. Post-incident reviews | 3 | S |

| Measure | Hours |
| --- | --- |
| Committed core before offsets | 44 |
| Stretch | 7 |
| Total | 51 |
| Planning budget from Phase 1 (focused hours inside the window) | about 40 |
| Gap in the committed core before offsets | about 4 |

D-03 names the offsets for promoting Module F: reduced test depth and reduced runbook linking. These are not yet quantified (OI-02). Until they are, the committed core is estimated to exceed the budget by about 4 hours, and this is recorded as a delivery risk (R-01). The cut order in Section 5 is the remedy if the gap persists.

---

## 8. Module scope matrix

| Module | In the MVP | Excluded |
| --- | --- | --- |
| A | Registration, login, bcrypt hashing, JWT, three roles, server-side enforcement | Refresh tokens, password reset, email verification |
| B | CRUD without deletion, severity, state machine, assignment, filter and search, change history | Bulk actions, SLA timers, notifications |
| C | Timeline entries, symptoms, impact, suspected and confirmed root cause, corrective and preventive actions | Attachments, rich text |
| D | Name, environment, owner, criticality, manual health status, related incidents | Automated health checks, dependency maps |
| E | CRUD, category, service and incident links, text search | Versioning, approval workflow |
| F | Rule-based similarity with breakdown, recurrence flag, past resolutions | Semantic or AI model, pattern analytics beyond simple counts |
| G (stretch) | Counts, MTTR, severity distribution, per-service statistics, simple recurrence and category counts | Forecasting, custom date ranges |
| H (stretch) | One review per incident with action items | Meetings, templates, approval |

---

## 9. Constraints affecting scope

| ID | Constraint | Reference |
| --- | --- | --- |
| BC-001 to BC-013 | See BRD.md, Section 10 | BRD.md |

---

## 10. Open items

| ID | Item |
| --- | --- |
| OI-01 | Confirm no Phase 1 corrections exist beyond the approved recommendations, or supply them |
| OI-02 | Quantify the offsets for promoting Module F, and confirm the revised cut order |
| OI-03 | Confirm documentation timing (D-08) |
| OI-08 | User deactivation and last-Admin protection (FE-017) |
| OI-09 | Size of the seeded dataset |
