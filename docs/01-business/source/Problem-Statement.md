# Problem Statement and Opportunity Analysis

**OpsVault — Incident Intelligence & Engineering Knowledge Platform**

| Item | Value |
| --- | --- |
| Document ID | OPSVAULT-PROBLEM |
| Version | 0.1 (Draft for review) |
| Phase | 2 of 8 |
| Date | 2026-12-20 |
| Source of truth | Phase 1 Product Discovery Report (approved), Sections 2 to 6 |
| Related documents | BRD.md (Sections 3 and 4), Stakeholder-Analysis.md, User-Journeys.md |

**Evidence labels:** **Confirmed** (in the brief), **Proposed** (a decision), **Assumption**, **Open**, **Future**. Every problem in this document is an **Assumption** unless stated otherwise. The brief states that OpsVault is inspired by common operational challenges. This document does not claim that Frigga Cloud Labs has confirmed these problems or requested this product, and it quotes no statistics because none were supplied or verified.

---

## 1. Problem statement

Engineering, DevOps and SRE teams resolve production incidents under time pressure, then lose most of what they learned. Information sits in chat threads, tickets and individual memory. Root causes and corrective actions are recorded unevenly. Past incidents cannot be found easily by symptom, service or cause, and runbooks live apart from the incidents that should improve them. As a result the same failures are diagnosed repeatedly, preventive actions are forgotten, and responders start from zero each time.

**Core need (Assumption):** a single place where an incident is recorded through a controlled lifecycle, where its cause and fix are captured in a reusable form, and where past incidents and runbooks can be found again from a new incident.

---

## 2. Context

| Aspect | Description | Basis |
| --- | --- | --- |
| Environment | Cloud-native engineering teams operating production services | Confirmed (brief) |
| Users | Engineering, DevOps and SRE teams | Confirmed |
| Delivery context | MERN technical assessment, 72-hour window | Confirmed |
| Positioning | System of record for incidents and their knowledge. Not a paging, alerting or chat tool | Proposed (D-01) |

---

## 3. Problem decomposition

The four problems P1 to P4 are unchanged from Phase 1.

### P1. Incident data is scattered

| Aspect | Description |
| --- | --- |
| What happens | Detection, discussion, findings and decisions are spread across chat, tickets, dashboards and memory |
| Who is affected | On-call engineers, incident commanders, anyone joining an incident late |
| Consequence | Responders reconstruct context instead of fixing the fault |
| Addressed by | BR-GEN-001, BR-INC-001, BR-INV-001, BR-INV-002 |

### P2. Root causes and actions are recorded inconsistently

| Aspect | Description |
| --- | --- |
| What happens | Closing notes omit the cause and the fix. Corrective and preventive actions live in separate documents or nowhere |
| Who is affected | Service owners, engineering managers, future responders |
| Consequence | Fixes are not verified and preventive actions are forgotten |
| Addressed by | BR-INC-003, BR-INV-003, BR-INV-004, BR-PIR-001, BR-PIR-002 |

### P3. Past incidents are hard to find

| Aspect | Description |
| --- | --- |
| What happens | History is searchable only by whoever remembers where it was written |
| Who is affected | On-call engineers facing a failure that may have happened before |
| Consequence | A recurring failure is treated as new each time |
| Addressed by | BR-INC-004, BR-INT-001, BR-INT-002, BR-INT-003, BR-RBK-003 |

### P4. Runbooks are detached from incidents

| Aspect | Description |
| --- | --- |
| What happens | Troubleshooting guides sit in wikis or documents that are not tied to services or live incidents, and are rarely updated from real events |
| Who is affected | Service owners, on-call engineers |
| Consequence | Guides go stale and are not trusted |
| Addressed by | BR-RBK-001, BR-RBK-002, BR-INT-003 |

---

## 4. Why the problem persists

These are **Assumptions** about causes, offered to explain why the proposed design takes the form it does.

| Cause | Effect on the problem | Design response |
| --- | --- | --- |
| Time pressure during an incident | Documentation is the first thing dropped | Capture is built into the lifecycle, so resolution requires it (BRL-008) |
| Information is unstructured | It cannot be searched or compared reliably | Structured fields for severity, service, root-cause category and actions |
| No link between incident, service and guide | Knowledge does not flow back into runbooks | Incidents link to services and runbooks (BRL-010, BRL-024) |
| No feedback loop from resolved incidents | Each incident is treated as a one-off | Similarity and recurrence use past incidents as input (BRL-018, BRL-019) |

---

## 5. Current alternatives and why they fall short

Detail is in Phase 1, Section 5. All entries are **Assumptions** and cover categories of tools, not named products.

| Alternative | Limitation for this problem |
| --- | --- |
| Chat channels | Unstructured, hard to search later, no lifecycle or ownership |
| Spreadsheets | No workflow rules, no access control, no audit trail |
| General ticketing | Generic fields, weak link to services and runbooks, no similarity discovery |
| Wiki or document store | Not linked to live incidents, goes stale |
| Known Error Database | Usually curated after the fact, a lookup table rather than part of live response |
| Commercial incident platforms | Out of scope for this build. Their features and integrations are not claimed here |

OpsVault targets the gap between ticketing, wikis and Known Error Databases. It does not attempt to match commercial platforms.

---

## 6. Opportunity analysis

The opportunity is qualitative. No market size, revenue or time-saving estimate is made, because none is supported by evidence available to this project.

| ID | Opportunity | Why it is credible | Limit or dependency | Tier |
| --- | --- | --- | --- | --- |
| OPP-001 | Convert closure into knowledge capture through the resolution gate | The mechanism is a simple state rule and is cheap to build | Users may enter minimal text to pass the gate. The gate enforces presence, not quality | C |
| OPP-002 | Retrieve relevant past incidents from a new one with explainable scoring | A transparent rule-based model can be built and tested in the window | With little history the results are thin. Demonstration needs simulated seed data, labelled as such (BRL-020) | C |
| OPP-003 | Close the loop between resolved incidents and runbooks | Links between incident, service and runbook are straightforward data relationships | Runbook quality still depends on people. Versioning is Future | C |
| OPP-004 | Show recurrence of the same failure on the same service | Follows from structured root-cause categories | Needs a confirmed root cause (OI-07) | C |
| OPP-005 | Provide reliability measures from the same data | Aggregations over structured incident data | Meaningful only with enough resolved incidents | S |
| OPP-006 | Make follow-up actions visible after major incidents | A structured review with tracked action items | Depends on reviews actually being completed | S |

### 6.1 Differentiation recap

Compared with a conventional incident tracker or Known Error Database (Phase 1, Section 6), OpsVault's proposed differences are the resolution gate, explainable similarity, and the loop between incidents, services and runbooks. These are **Proposed** design decisions. Their value is not proven and is not claimed here.

---

## 7. Desired outcomes and non-goals

### 7.1 Desired outcomes

| ID | Outcome | Verified by |
| --- | --- | --- |
| DO-001 | Every resolved incident carries a confirmed root cause and a resolution summary | SC-001 |
| DO-002 | A responder can see similar past incidents with reasons and past resolutions | SC-004 |
| DO-003 | Recurrence on the same service is identified | SC-005 |
| DO-004 | Runbooks are findable and linked to services and incidents | SC-011 |
| DO-005 | Incident changes can be reviewed afterwards | PR-INC-010 |

### 7.2 Non-goals

| ID | Non-goal | Basis |
| --- | --- | --- |
| NG-001 | Replace paging, alerting or real-time chat | Proposed (D-01) |
| NG-002 | Integrate with any external system | Proposed (D-01) |
| NG-003 | Provide semantic or AI-driven analysis | Confirmed |
| NG-004 | Claim a measured reduction in incident duration or recurrence | Confirmed (no invented metrics) |
| NG-005 | Deliver UI design, mockups or visual styling in this programme | Confirmed |

---

## 8. Validation of the problem

The problem statements are Assumptions. They have not been validated with practising teams. This table states how they could be validated after the assessment. It is a plan, and none of it has been done.

| Assumption | Possible validation | Status |
| --- | --- | --- |
| P1 to P4 reflect real team pain | Short interviews with engineers who run on-call, and a review of how a team's recent incidents were recorded | Not done |
| The typical workflow in Phase 1 is representative | Compare with a team's actual incident process | Not done |
| The resolution gate improves capture without causing excessive friction | Observe use with real incidents | Not done |

---

## 9. Problem-to-requirement traceability

| Problem | Business objectives | Business requirements |
| --- | --- | --- |
| P1 | BO-001, BO-002 | BR-GEN-001, BR-INC-001, BR-INV-001, BR-INV-002 |
| P2 | BO-003, BO-007 | BR-INC-003, BR-INV-003, BR-INV-004, BR-PIR-001, BR-PIR-002 |
| P3 | BO-005, BO-006 | BR-INC-004, BR-INT-001, BR-INT-002, BR-INT-003, BR-RBK-003 |
| P4 | BO-004, BO-007 | BR-RBK-001, BR-RBK-002, BR-INT-003 |

---

## 10. Open items

| ID | Item |
| --- | --- |
| OI-01 | Confirm no Phase 1 corrections beyond the approved recommendations, or supply them |
| OI-07 | Treatment of recurrence when no confirmed root cause exists |
| OI-09 | Size of the seeded dataset needed to show similarity and recurrence |
