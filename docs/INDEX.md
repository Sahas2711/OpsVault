# OpsVault Documentation Index

This is the inventory of OpsVault documentation. It states what exists and
what is planned.

## Status key

| Status | Meaning |
| --- | --- |
| `Approved` | Reviewed and accepted as the current source of truth. |
| `Draft` | In progress. Content may change and is not approved. |
| `Pending` | Planned. The document does not exist yet. |
| `Superseded` | Replaced by a newer document. |

## Current documents

| Document | Phase | Status | Notes |
| --- | --- | --- | --- |
| [docs/README.md](README.md) | Framework | Approved | Documentation guide and folder map. |
| [docs/INDEX.md](INDEX.md) | Framework | Approved | This inventory. |
| [docs/ADR/README.md](ADR/README.md) | 03-architecture | Approved | Decision log process and list. |
| [docs/ADR/ADR-0001-modular-monolith.md](ADR/ADR-0001-modular-monolith.md) | 03-architecture | Approved | Modular monolith architecture style. |
| [docs/ADR/ADR-0002-mern-stack.md](ADR/ADR-0002-mern-stack.md) | 03-architecture | Approved | MongoDB, Express, React, Node.js stack. |
| [docs/templates/requirement-template.md](templates/requirement-template.md) | Templates | Approved | Template for requirement documents. |
| [docs/templates/adr-template.md](templates/adr-template.md) | Templates | Approved | Template for ADRs. |
| [docs/templates/api-template.md](templates/api-template.md) | Templates | Approved | Template for API endpoint specifications. |
| [docs/templates/test-case-template.md](templates/test-case-template.md) | Templates | Approved | Template for test cases. |

## Planned documents by phase

All documents below are **Pending**. They are not written yet. Their content
is not approved, and nothing in this repository should be read as their
content.

### 01-business

| Document | Status | Planned purpose |
| --- | --- | --- |
| `01-business/BRD.md` | Pending | Business requirements: problem, goals, stakeholders, success measures. |
| `01-business/scope.md` | Pending | In-scope and out-of-scope summary for the 72-hour assessment. |

### 02-requirements

| Document | Status | Planned purpose |
| --- | --- | --- |
| `02-requirements/PRD.md` | Pending | Product requirements, target users, feature descriptions. |
| `02-requirements/SRS.md` | Pending | Software requirements: functional and non-functional requirements. |
| `02-requirements/user-stories.md` | Pending | User stories with acceptance criteria. |

### 03-architecture

| Document | Status | Planned purpose |
| --- | --- | --- |
| `03-architecture/HLD.md` | Pending | High-level architecture: components, boundaries, data flow. |
| `03-architecture/LLD.md` | Pending | Low-level design: modules, sequences, data model. |
| `03-architecture/data-model.md` | Pending | MongoDB collections and relationships. |
| `03-architecture/api-design.md` | Pending | REST API conventions and endpoint list. |
| `03-architecture/ADR/*` | Pending | Future decisions on auth, similar-incident scoring, and more. |

### 04-design

| Document | Status | Planned purpose |
| --- | --- | --- |
| `04-design/ux-flow.md` | Pending | Key user flows and screen map. |
| `04-design/ui-guidelines.md` | Pending | Visual and component guidelines. |

### 05-security-quality

| Document | Status | Planned purpose |
| --- | --- | --- |
| `05-security-quality/security-model.md` | Pending | Authn, authz, data protection, and threat notes. |
| `05-security-quality/quality-strategy.md` | Pending | Test levels, quality gates, and review rules. |

### 06-implementation

| Document | Status | Planned purpose |
| --- | --- | --- |
| `06-implementation/implementation-plan.md` | Pending | Build order and milestones for the 72-hour window. |
| `06-implementation/development-guide.md` | Pending | Local setup and module conventions. |

### 07-validation

| Document | Status | Planned purpose |
| --- | --- | --- |
| `07-validation/test-plan.md` | Pending | Planned test scope and environments. |
| `07-validation/test-results.md` | Pending | Actual executed test results. |
| `07-validation/demo-checklist.md` | Pending | Demo script and acceptance checks. |

## How to add a document

1. Pick the correct phase folder, or `ADR/` for a decision.
2. Start from the matching file in `docs/templates/`.
3. Set the status to `Draft`.
4. Add a row to this index. Change the status when the document is approved.
5. Link the document from related pages.
