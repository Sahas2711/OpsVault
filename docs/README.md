# OpsVault Documentation

This folder holds the engineering documentation for OpsVault. It is organized
by project phase so that every document has a clear home and owner.

**Important:** Most product documents are **not written yet**. `docs/INDEX.md`
is the inventory of planned documents and their status. A `Pending` status
means the document does not exist and its content is not approved. Do not
treat any placeholder as a requirement.

## Folder layout

| Folder | Purpose |
| --- | --- |
| `01-business/` | Business context: problem, goals, stakeholders, scope. |
| `02-requirements/` | Requirements: BRD, PRD, SRS, user stories, acceptance criteria. |
| `03-architecture/` | High-level and low-level architecture, data model, API design. |
| `04-design/` | UX and UI design, design system, interaction notes. |
| `05-security-quality/` | Security model, threat notes, quality and test strategy. |
| `06-implementation/` | Implementation plan, module notes, setup and operations guides. |
| `07-validation/` | Test plans, test results, validation evidence, demo scripts. |
| `ADR/` | Architecture Decision Records. One file per decision. |
| `templates/` | Reusable templates for requirements, ADRs, APIs, and test cases. |

## Where to start

- Read `docs/INDEX.md` for the full document inventory and status.
- Read `docs/ADR/README.md` for the decision log and how to add an ADR.
- Use `docs/templates/` to create new documents with a consistent shape.

## Documentation rules

- Record only real decisions and approved requirements. Do not invent
  specifications.
- Give each document a clear status: `Draft`, `In Review`, `Approved`,
  `Pending`, or `Superseded`.
- Update `docs/INDEX.md` when you add a document.
- Link documents to each other instead of duplicating content.
- Use plain, direct language. Keep one idea per section.
- Never add secrets, real hostnames, customer data, or credentials to docs.
