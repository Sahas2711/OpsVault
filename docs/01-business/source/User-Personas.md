# User Personas

**OpsVault — Incident Intelligence & Engineering Knowledge Platform**

| Item | Value |
| --- | --- |
| Document ID | OPSVAULT-PERSONAS |
| Version | 0.1 (Draft for review) |
| Phase | 2 of 8 |
| Date | 2026-12-20 |
| Source of truth | Phase 1 Product Discovery Report (approved), Section 3 |
| Related documents | Stakeholder-Analysis.md, User-Journeys.md, PRD.md |

**Important:** these personas are **fictional and illustrative**. They are **Assumptions** built from the Phase 1 stakeholder analysis. They are not derived from interviews, surveys or data, and the first names are placeholders. Their purpose is to keep requirements anchored to a user's goals. They carry no statistics.

Phase 1 specified that three personas are elaborated (on-call engineer, service owner, engineering manager) and that the Viewer persona is a reduced form of the manager. This document adds a short administrator persona because the Admin role has distinct tasks.

| ID | Persona | Role | Priority | Stakeholder |
| --- | --- | --- | --- | --- |
| PER-01 | Asha, on-call engineer | Engineer | Primary | SH-01, SH-02 |
| PER-02 | Rohan, service owner | Engineer or Admin | Primary | SH-03 |
| PER-03 | Meera, engineering manager | Viewer or Admin | Secondary | SH-04, SH-06 |
| PER-04 | Vikram, platform administrator | Admin | Secondary | SH-05 |

---

## PER-01. Asha, on-call engineer

| Attribute | Description |
| --- | --- |
| Role in OpsVault | Engineer |
| Context | Takes part in an on-call rotation for production services and is the first to respond when something breaks |
| Goals | Understand what is happening, find what worked before, fix the fault, and leave a record that helps the next responder |
| Frustrations (assumed) | Piecing context together from several places. Not knowing whether this failure has happened before. Writing up the incident long after it ends |
| Key tasks | Create an incident, set severity and service, investigate and add notes, check similar incidents and runbooks, move the incident through its lifecycle, record root cause and resolution |
| What she needs from the product | Fast incident creation with few required fields. Similar incidents with reasons shown. Runbooks next to the incident. Clear rejection messages when a transition is not allowed |
| Success looks like | She resolves the incident and the root cause and resolution are already recorded because the workflow required them |
| Main journeys | J-01, J-02 |
| Main requirements | PR-INC-001, PR-INC-004, PR-INC-005, PR-INV-001 to PR-INV-005, PR-INT-001 to PR-INT-007 |
| Permissions | Create and edit incidents and investigation data. Cannot manage users |

**Design implication (Proposed):** require rich data only at resolution, not at creation (see Stakeholder-Analysis.md, conflict SC-A).

---

## PER-02. Rohan, service owner

| Attribute | Description |
| --- | --- |
| Role in OpsVault | Engineer or Admin, depending on how the organisation assigns service administration (OI-12) |
| Context | Owns the reliability of one or more services and is accountable for follow-up work after incidents |
| Goals | Keep the service's record accurate, see its incident history, keep runbooks useful, and make sure preventive actions get done |
| Frustrations (assumed) | Follow-up actions that vanish after an incident. Runbooks that no longer match reality. No single view of what has gone wrong with his service |
| Key tasks | Register and maintain a service, review its incidents, write a runbook from a resolved incident, link runbooks to services and incidents, review recurrence on his service |
| What he needs from the product | Service pages that show related incidents. Runbooks linked to services. A recurrence flag |
| Success looks like | A recurring failure on his service is flagged, and the runbook for it is one click from the incident |
| Main journeys | J-04, J-05, J-07 (stretch) |
| Main requirements | PR-SVC-001 to PR-SVC-006, PR-RBK-001 to PR-RBK-004, PR-INT-006, PR-PIR-001 to PR-PIR-004 (stretch) |
| Permissions | Edit runbooks and incident data. Service permissions pending OI-12 |

---

## PER-03. Meera, engineering manager

| Attribute | Description |
| --- | --- |
| Role in OpsVault | Viewer, or Admin if she also manages access |
| Context | Responsible for a team's reliability and for reporting on it, but does not usually respond to incidents herself |
| Goals | See what is open, what keeps recurring, and how long resolution takes, using defined measures |
| Frustrations (assumed) | Reports compiled by hand. Unclear definitions of measures such as MTTR |
| Key tasks | Browse open and resolved incidents, read post-incident reviews, view counts and MTTR (stretch) |
| What she needs from the product | Read-only access. Clearly defined measures (BRL-017). Honest reporting when data is insufficient |
| Success looks like | She can answer "what has gone wrong most often on this service" from the product, without compiling it manually |
| Main journeys | J-06 (stretch), J-08 |
| Main requirements | PR-ANL-001 to PR-ANL-007 (stretch), PR-INC-008, PR-INC-009, PR-INT-006 |
| Permissions | Read across modules. Cannot change data unless also an Admin |

**Reduced form, the Viewer.** The stakeholder reader (SH-06, for example support or product staff) shares Meera's read-only access but needs only incident status and reviews. No separate persona is elaborated, as specified in Phase 1.

---

## PER-04. Vikram, platform administrator

| Attribute | Description |
| --- | --- |
| Role in OpsVault | Admin |
| Context | Sets up the platform, manages accounts and keeps the service catalogue in order |
| Goals | Make sure the right people have the right access and that the catalogue is correct |
| Frustrations (assumed) | Ad hoc access control. Accounts with more permission than they need |
| Key tasks | Use the seeded Admin account, review registered users, promote Viewers to Engineers, maintain services |
| What he needs from the product | A role list he can change. Clear separation between Viewer, Engineer and Admin. Server-enforced access |
| Success looks like | A new colleague registers, is promoted to Engineer, and can then work incidents. Everyone else stays read-only |
| Main journeys | J-03, J-05 |
| Main requirements | PR-AUTH-006, PR-AUTH-007, PR-SVC-001, PR-SVC-002 |
| Permissions | Full access |

---

## Persona-to-requirement coverage

| Persona | Committed core | Stretch |
| --- | --- | --- |
| PER-01 | Yes | No |
| PER-02 | Yes | Reviews (J-07) |
| PER-03 | Read access to incidents and recurrence | Analytics (J-06) |
| PER-04 | Yes | No |

Every committed module serves at least one primary persona. Stretch modules serve secondary personas first, which is consistent with their lower tier.

---

## Open items

| ID | Item |
| --- | --- |
| OI-12 | Whether Engineers may edit services. This decides what Rohan can do as an Engineer |
