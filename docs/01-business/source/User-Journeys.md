# User Journeys and Workflow Documentation

**OpsVault — Incident Intelligence & Engineering Knowledge Platform**

| Item | Value |
| --- | --- |
| Document ID | OPSVAULT-JOURNEYS |
| Version | 0.1 (Draft for review) |
| Phase | 2 of 8 |
| Date | 2026-12-20 |
| Source of truth | Phase 1 Product Discovery Report (approved), Sections 4 and 6, and PRD.md |
| Related documents | User-Personas.md, PRD.md (Section 6), BRD.md (Section 9) |

**Evidence labels:** **Confirmed** (in the brief), **Proposed** (a decision), **Assumption**, **Open**. Journeys are **Assumptions** derived from the Phase 1 workflow. They describe behaviour and outcomes, not screens. No interface layout is specified.

Tier values: **C** committed core, **S** stretch.

---

## 1. Journey index

| ID | Journey | Persona | Tier |
| --- | --- | --- | --- |
| J-01 | Respond to and resolve an incident | PER-01 | C |
| J-02 | Find similar incidents and past fixes | PER-01 | C |
| J-03 | Onboard users and assign roles | PER-04 | C |
| J-04 | Capture a runbook from a resolved incident | PER-02 | C |
| J-05 | Register and maintain a service | PER-02, PER-04 | C |
| J-06 | Review reliability | PER-03 | S |
| J-07 | Complete a post-incident review | PER-02 | S |
| J-08 | Read-only visibility | PER-03, Viewer | C |

---

## 2. Baseline workflow today (Assumption)

From Phase 1, Section 4. This is the workflow OpsVault is designed to improve.

1. Detect: an alert, customer report or observation signals a problem.
2. Declare and assign: a chat channel or ticket is opened and responders are pulled in. Severity is judged informally.
3. Investigate: responders check logs, dashboards and recent changes, and post findings in chat.
4. Mitigate and resolve: a fix, rollback or restart is applied, and stakeholders are updated by message.
5. Close: the ticket is marked done, often with a one-line summary.
6. Review: a review happens for major incidents only, with action items in a separate document.

Knowledge is lost at steps 3, 5 and 6. The positioning (D-01) is that OpsVault holds the incident and its knowledge as the system of record, while real-time chat stays outside it.

---

## 3. J-01. Respond to and resolve an incident

| Item | Description |
| --- | --- |
| Persona | PER-01 (Asha, Engineer) |
| Tier | C |
| Trigger | A production problem is noticed |
| Preconditions | The user is logged in as an Engineer or Admin. The affected service is registered |
| Outcome | The incident is Resolved with a confirmed root cause, a resolution summary and recorded actions |
| Acceptance link | SC-007 |

```mermaid
flowchart TD
    A[Problem noticed] --> B[Create incident with title, severity and service]
    B --> C[Incident is Open]
    C --> D[Assign an engineer and begin investigation]
    D --> E[Add timeline notes, symptoms and impact]
    E --> F[Check similar incidents and linked runbooks]
    F --> G[Apply fix and record corrective actions]
    G --> H{Confirmed root cause with category and resolution summary recorded?}
    H -- No --> E
    H -- Yes --> I[Incident moves to Resolved]
    I --> J[Incident is closed after follow-up]
    I -. reopen if the fault returns .-> D
```

This flow shows a typical path. The allowed status transitions are fixed in the Phase 3 transition table and are not defined by this diagram.

### Main flow

| Step | User action | System behaviour | Rules and requirements |
| --- | --- | --- | --- |
| 1 | Creates an incident with title, description, severity and service | Validates input and stores the incident as Open. Records the creation time | PR-INC-001, PR-INC-003, PR-INC-012, BRL-006, BRL-010 |
| 2 | Assigns an engineer | Accepts only a user with the Engineer role. Records the change in history | PR-INC-007, PR-INC-010, BRL-009, BRL-011 |
| 3 | Changes status to Investigating | Accepts the transition if allowed. Records it in history | PR-INC-004, BRL-007 |
| 4 | Adds timeline notes, symptoms and impact | Appends attributed, timestamped entries in chronological order | PR-INV-001, PR-INV-002, BRL-013 |
| 5 | Records suspected root causes | Stores them without affecting status | PR-INV-003 |
| 6 | Views similar incidents and linked runbooks (see J-02) | Lists ranked suggestions with reasons | PR-INT-001 to PR-INT-005 |
| 7 | Records corrective and preventive actions | Stores them with type and status | PR-INV-005 |
| 8 | Changes status to Mitigated when the impact is contained | Accepts the transition if allowed | PR-INC-004 |
| 9 | Records the confirmed root cause with its category and a resolution summary | Stores one confirmed cause | PR-INV-004, BRL-014 |
| 10 | Changes status to Resolved | Accepts only if the root cause and summary exist. Records the resolution time | PR-INC-005, PR-INC-012, BRL-008 |
| 11 | Changes status to Closed after follow-up | Accepts the transition if allowed | PR-INC-004 |

### Alternate and exception flows

| ID | Condition | Behaviour |
| --- | --- | --- |
| J-01-A1 | The user tries to resolve without a confirmed root cause or summary | The transition is rejected with a message naming the missing items. The status is unchanged |
| J-01-A2 | The user attempts a status change that is not allowed | The change is rejected and nothing changes |
| J-01-A3 | Two users edit the same incident at once | The second update, carrying a stale version, is rejected with a conflict. The user reloads and retries (BRL-012) |
| J-01-A4 | The fault returns after resolution | The user reopens to Investigating. The reopening is recorded |
| J-01-A5 | A Viewer tries any change | The request is rejected |

---

## 4. J-02. Find similar incidents and past fixes

| Item | Description |
| --- | --- |
| Persona | PER-01 |
| Tier | C |
| Trigger | A new incident looks familiar, or the responder wants prior art |
| Preconditions | Incidents exist. Resolved incidents carry root causes and summaries |
| Outcome | The responder sees ranked similar incidents, why each matched, and how they were resolved |

| Step | User action | System behaviour | Rules and requirements |
| --- | --- | --- | --- |
| 1 | Opens an incident and requests similar incidents | Scores other incidents with the rule-based model | PR-INT-001, PR-INT-004, BRL-019 |
| 2 | Reads the ranked list | Shows each score with its factor breakdown | PR-INT-002 |
| 3 | Opens a similar resolved incident | Shows resolution summary, confirmed root cause, corrective actions and linked runbooks | PR-INT-005 |
| 4 | Notes a recurrence flag if present | Shows the incident as a recurrence under BRL-018 | PR-INT-006 |
| 5 | Searches and filters incidents directly if needed | Returns paginated results | PR-INC-008 |

| ID | Alternate flow | Behaviour |
| --- | --- | --- |
| J-02-A1 | No similar incidents exist | The product says so and shows no fabricated match (PR-INT-007) |
| J-02-A2 | The incident has no confirmed root cause yet | Similarity still works on the other factors. Recurrence depends on a confirmed cause (OI-07) |

---

## 5. J-03. Onboard users and assign roles

| Item | Description |
| --- | --- |
| Persona | PER-04 (Vikram, Admin) |
| Tier | C |
| Trigger | A new colleague needs access |
| Preconditions | The Admin account was created at setup |
| Outcome | The colleague has the Engineer role and can work incidents |

| Step | User action | System behaviour | Rules and requirements |
| --- | --- | --- | --- |
| 1 | The colleague registers | Creates a Viewer account | PR-AUTH-001, BRL-003 |
| 2 | The colleague logs in | Issues a token | PR-AUTH-002 |
| 3 | The Admin lists users | Shows registered users and roles | PR-AUTH-007 |
| 4 | The Admin changes the colleague's role to Engineer | Updates the role. It applies from the colleague's next request | PR-AUTH-007 |

| ID | Alternate flow | Behaviour |
| --- | --- | --- |
| J-03-A1 | Registration with an email already in use | Rejected |
| J-03-A2 | A non-Admin attempts a role change | Rejected |
| J-03-A3 | Invalid or expired token | The request is rejected and the user logs in again (PR-AUTH-004) |

---

## 6. J-04. Capture a runbook from a resolved incident

| Item | Description |
| --- | --- |
| Persona | PER-02 (Rohan) |
| Tier | C |
| Trigger | An incident was resolved and its fix is worth reusing |
| Outcome | A categorized runbook exists and is linked to the service and the incident |

| Step | User action | System behaviour | Rules and requirements |
| --- | --- | --- | --- |
| 1 | Reviews the resolved incident's root cause and resolution | Shows the stored details | PR-INC-009 |
| 2 | Creates a runbook with title, category and instructions | Validates and stores it | PR-RBK-001, PR-RBK-002 |
| 3 | Links the runbook to the service and the incident | Stores the links. Does not change incident status | PR-RBK-003, BRL-024 |
| 4 | Later, a user searches for the runbook | Finds it by text, category or service | PR-RBK-004 |

Step 3 is a cut candidate if time compresses (Product-Scope.md Section 5). Runbook versioning is Future.

---

## 7. J-05. Register and maintain a service

| Item | Description |
| --- | --- |
| Persona | PER-02, PER-04 |
| Tier | C |
| Outcome | The service exists with environment, owner and criticality and shows its related incidents |

| Step | User action | System behaviour | Rules and requirements |
| --- | --- | --- | --- |
| 1 | Registers a service with name, environment, owner and criticality | Validates and stores it. Names are unique | PR-SVC-001, PR-SVC-003, PR-SVC-004 |
| 2 | Edits the service when ownership or criticality changes | Stores the edit | PR-SVC-002 |
| 3 | Sets the health status manually | Stores it, labelled manual or simulated | PR-SVC-006, BRL-016 |
| 4 | Opens the service | Shows details and related incidents | PR-SVC-005 |

Who may perform steps 1 to 3 is pending OI-12. Step 3 is a cut candidate.

---

## 8. J-06. Review reliability (stretch)

| Item | Description |
| --- | --- |
| Persona | PER-03 (Meera) |
| Tier | S |
| Outcome | She can see counts, MTTR and per-service statistics that agree with the stored data |

| Step | User action | System behaviour | Rules and requirements |
| --- | --- | --- | --- |
| 1 | Opens reliability analytics | Shows open versus resolved counts and severity distribution | PR-ANL-001, PR-ANL-002 |
| 2 | Views MTTR | Shows MTTR under BRL-017, or states that data is insufficient | PR-ANL-003 |
| 3 | Views frequency and per-service statistics | Shows counts by period and by service | PR-ANL-004, PR-ANL-005 |
| 4 | Views recurrence and root-cause category counts | Shows simple counts | PR-ANL-006 |

---

## 9. J-07. Complete a post-incident review (stretch)

| Item | Description |
| --- | --- |
| Persona | PER-02 |
| Tier | S |
| Outcome | A review with lessons and tracked follow-up actions exists for a resolved incident |

| Step | User action | System behaviour | Rules and requirements |
| --- | --- | --- | --- |
| 1 | Opens a Resolved or Closed incident and starts a review | Creates the review. Rejects Open, Investigating or Mitigated incidents, and a second review | PR-PIR-001, BRL-022 |
| 2 | Records summary, root cause, impact, resolution and lessons | Stores them | PR-PIR-002 |
| 3 | Adds follow-up action items | Stores each with description, optional owner and status | PR-PIR-003 |
| 4 | Updates action status as work completes | Stores the changes | PR-PIR-003 |

---

## 10. J-08. Read-only visibility

| Item | Description |
| --- | --- |
| Persona | PER-03, and the Viewer variant |
| Tier | C |
| Outcome | The user can read everything relevant and cannot change anything |

| Step | User action | System behaviour | Rules and requirements |
| --- | --- | --- | --- |
| 1 | Logs in as a Viewer | Issues a token | PR-AUTH-002 |
| 2 | Browses incidents, investigation, services and runbooks | Returns data | PR-INC-008, PR-INC-009, PR-SVC-005, PR-RBK-004 |
| 3 | Attempts to create or edit anything | Rejects the request on the server | PR-AUTH-005, PR-INV-006, PR-RBK-005, BRL-004 |

---

## 11. Journey-to-business traceability

| Journey | Business objectives | Business requirements |
| --- | --- | --- |
| J-01 | BO-001, BO-002, BO-003 | BR-INC-001 to BR-INC-006, BR-INV-001 to BR-INV-004 |
| J-02 | BO-005, BO-006, BO-007 | BR-INT-001 to BR-INT-003, BR-INC-004 |
| J-03 | BO-008 | BR-AUTH-001 to BR-AUTH-004 |
| J-04 | BO-004 | BR-RBK-001 to BR-RBK-003 |
| J-05 | BO-001, BO-006 | BR-SVC-001 to BR-SVC-003 |
| J-06 | BO-006 | BR-ANL-001 to BR-ANL-003 |
| J-07 | BO-003, BO-007 | BR-PIR-001, BR-PIR-002 |
| J-08 | BO-008 | BR-AUTH-002, BR-AUTH-003 |

---

## 12. Open items

| ID | Item |
| --- | --- |
| OI-04 | Severity levels used in J-01 step 1 |
| OI-05 | One service per incident or several |
| OI-07 | Recurrence without confirmed root cause (J-02-A2) |
| OI-12 | Who may maintain services (J-05) |
