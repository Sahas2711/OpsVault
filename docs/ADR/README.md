# Architecture Decision Records (ADR)

This folder records important architecture decisions for OpsVault. Each ADR
describes one decision, its context, the options considered, and the result.

## Why ADRs

ADRs keep the reasoning behind the architecture visible. Future contributors
can see what was decided, when, and why. A decision that changes later gets a
new ADR that supersedes the old one.

## Index

| ADR | Title | Status | Date |
| --- | --- | --- | --- |
| [ADR-0001](ADR-0001-modular-monolith.md) | Use a modular monolith architecture | Accepted | 2026-12-20 |
| [ADR-0002](ADR-0002-mern-stack.md) | Use the MERN stack (MongoDB, Express, React, Node.js) | Accepted | 2026-12-20 |

## How to add an ADR

1. Copy `docs/templates/adr-template.md`.
2. Name the file `ADR-NNNN-short-title.md` with the next number.
3. Set the status to `Proposed`.
4. Add a row to the index table above.
5. Discuss the ADR in a pull request. Set the status to `Accepted` or
   `Rejected` when the decision is made.

## Status values

| Status | Meaning |
| --- | --- |
| `Proposed` | Open for discussion. Not yet decided. |
| `Accepted` | Decided and in effect. |
| `Rejected` | Considered and not adopted. |
| `Superseded` | Replaced by a later ADR. Link the replacement. |
