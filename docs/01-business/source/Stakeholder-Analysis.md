# Stakeholder Analysis

**OpsVault — Incident Intelligence & Engineering Knowledge Platform**

| Item | Value |
| --- | --- |
| Document ID | OPSVAULT-STAKEHOLDERS |
| Version | 0.1 (Draft for review) |
| Phase | 2 of 8 |
| Date | 2026-12-20 |
| Source of truth | Phase 1 Product Discovery Report (approved), Section 3 |
| Related documents | BRD.md (Section 7), User-Personas.md, User-Journeys.md |

**Evidence labels:** **Confirmed** (in the brief), **Proposed**, **Assumption**, **Open**. Stakeholder goals, pain points and influence ratings are **Assumptions** because no stakeholders have been interviewed. Influence and interest ratings are qualitative judgements (High, Medium, Low), not measurements.

---

## 1. Stakeholder register

| ID | Stakeholder | Description | Role in OpsVault | Basis |
| --- | --- | --- | --- | --- |
| SH-01 | On-call engineer / SRE | Responds to alerts and resolves incidents | Engineer | Assumption |
| SH-02 | Incident commander | Coordinates response, assignment and status | Engineer | Assumption |
| SH-03 | Service owner / team lead | Owns a service's reliability and follow-ups | Engineer or Admin | Assumption |
| SH-04 | Engineering manager | Wants visibility into trends and recurring problems | Viewer or Admin | Assumption |
| SH-05 | Platform administrator | Manages users, roles and the service catalogue | Admin | Assumption |
| SH-06 | Stakeholder reader (support, product) | Reads incident status and reviews | Viewer | Assumption |
| SH-07 | Assessment reviewers | Judge architecture, quality, testing, documentation and CodeZero use | Not a role | Confirmed |

The three application roles (Admin, Engineer, Viewer) are **Confirmed**. The mapping of real-world stakeholders to roles is **Proposed**.

---

## 2. Stakeholder interests and concerns

| ID | Primary goal | Main pain point | Concern about the product |
| --- | --- | --- | --- |
| SH-01 | Diagnose and resolve quickly, record what was done | Context scattered, no past fixes at hand | Entering data must not slow response |
| SH-02 | One view of open incidents and their state | No single place for status and ownership | Status and assignment must be reliable |
| SH-03 | Know the service's reliability and own follow-ups | Follow-up actions are not tracked | Runbooks and history must stay accurate |
| SH-04 | See trends, MTTR and recurring problems | Reports are assembled by hand | Numbers must be trustworthy and defined |
| SH-05 | Control who can do what | Access control is ad hoc | Roles must be enforced on the server |
| SH-06 | Know what is broken and what was learned | No visibility into outages | Read access must not allow changes |
| SH-07 | Judge a working, well-structured, tested, documented delivery | Not applicable | Scope must be coherent, not a long list of unfinished features |

---

## 3. Influence and interest

| ID | Influence on MVP | Interest in MVP | Engagement approach |
| --- | --- | --- | --- |
| SH-07 | High (decisive for this delivery) | High | Meet the assessment criteria. Provide a public repository, deployment, README, tests and CodeZero log |
| SH-01 | High | High | Design flows around the on-call journey (J-01, J-02) |
| SH-02 | Medium | High | Reliable lifecycle and assignment (J-01) |
| SH-03 | Medium | High | Services and runbooks (J-04, J-05) |
| SH-05 | Medium | Medium | Seeded Admin, role management (J-03) |
| SH-04 | Medium | Medium | Analytics in stretch scope (J-06) |
| SH-06 | Low | Low | Read-only access (J-08) |

```mermaid
quadrantChart
    title Stakeholder influence and interest (qualitative)
    x-axis Low interest --> High interest
    y-axis Low influence --> High influence
    quadrant-1 Manage closely
    quadrant-2 Keep satisfied
    quadrant-3 Monitor
    quadrant-4 Keep informed
    SH-07 Reviewers: [0.92, 0.92]
    SH-01 On-call engineer: [0.88, 0.78]
    SH-02 Incident commander: [0.8, 0.58]
    SH-03 Service owner: [0.75, 0.55]
    SH-05 Administrator: [0.5, 0.52]
    SH-04 Manager: [0.5, 0.45]
    SH-06 Reader: [0.2, 0.2]
```

Positions are illustrative placements of the qualitative ratings above, not measured values.

---

## 4. Stakeholder requirements and conflicts

### 4.1 What each stakeholder needs from the product

| Stakeholder | Key requirements |
| --- | --- |
| SH-01, SH-02 | BR-INC-001 to BR-INC-006, BR-INV-001 to BR-INV-004, BR-INT-001 to BR-INT-003 |
| SH-03 | BR-SVC-001 to BR-SVC-003, BR-RBK-001 to BR-RBK-003, BR-INT-002 |
| SH-04 | BR-ANL-001 to BR-ANL-003 (stretch), BR-INT-002 |
| SH-05 | BR-AUTH-001 to BR-AUTH-004 |
| SH-06 | BR-AUTH-003, read access across modules (BRL-004) |
| SH-07 | BR-GEN-001 to BR-GEN-005, SC-006, SC-009, SC-010 |

### 4.2 Conflicts between stakeholder needs

| ID | Conflict | Proposed resolution | Basis |
| --- | --- | --- | --- |
| CON-A | Responders want minimal friction, while managers and service owners want complete root-cause data | Require data only at resolution (BRL-008), not at creation. Creation needs only title, severity and service | Proposed |
| CON-B | Reviewers value breadth of features, while the window supports depth | Protect depth in the committed core and cut stretch first (Product-Scope.md Section 5) | Proposed |
| CON-C | Managers want analytics, but analytics needs enough resolved data | Keep analytics in stretch and demonstrate with labelled simulated data | Proposed |

The identifiers CON-A to CON-C belong to this document only.

---

## 5. Governance and approvals

| Item | Position |
| --- | --- |
| Decision authority for scope and requirements | The project owner, at the end of each phase |
| Reviewers | Assessment reviewers evaluate the final delivery. No review of interim documents is assumed |
| Change control | Any scope change follows the rules in Product-Scope.md, Section 5 |

Approval gates in this programme are the end of each of the eight phases. Later phases do not start without approval.

---

## 6. Open items

| ID | Item |
| --- | --- |
| OI-08 | Whether Admin may deactivate users, and protection for the last Admin |
| OI-10 | Any evaluation rubric or hosting preference from Frigga, which would sharpen SH-07's criteria |
| OI-12 | Whether Engineers may create and edit services |
