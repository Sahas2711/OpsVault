# ADR-0002: Use the MERN stack (MongoDB, Express, React, Node.js)

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decision makers:** Repository owner (Sahas2711)
- **Related:** [ADR-0001](ADR-0001-modular-monolith.md)

## Context

OpsVault needs a web client, a REST API, and flexible storage for incident
records, timelines, and runbooks. Incident data has nested and changing
shapes, for example event payloads, runbook steps, and affected services.
The project is a timed technical assessment, so one language across client
and server reduces context switching.

## Decision

Use the MERN stack with Mongoose:

| Layer | Choice |
| --- | --- |
| Database | MongoDB, accessed through Mongoose |
| API | Node.js with Express.js, REST, JSON |
| Frontend | React.js with Vite and ES modules |
| Language | JavaScript across client and server |
| Runtime | Node.js 24 (declared in `.nvmrc`) |

The project uses JavaScript, not TypeScript, for this phase. Server code uses
ES modules (`"type": "module"`). Client code will use a Vite React setup.

## Alternatives considered

| Option | Reason not chosen |
| --- | --- |
| PostgreSQL with a relational ORM | Strong choice, but the team direction is MongoDB and incident data is mainly document-shaped. |
| Next.js full-stack | Mixes client and server concerns and adds framework rules that are not needed for a separate Express API. |
| Different languages for client and server | More setup and review overhead in a timed assessment. |

## Consequences

Positive:

- One language and one package ecosystem across the repository.
- JSON data flows naturally from React to Express to MongoDB.
- Express and React have large ecosystems and easy review.

Negative:

- MongoDB has no enforced schema at the database level. Mongoose schemas and
  validators must enforce data rules.
- JavaScript has no compile-time type checks. Clear conventions, input
  validation, and tests are important.

## Rules that follow from this decision

- All database access goes through Mongoose models in the owning module.
- Server configuration is read from environment variables and validated at
  startup.
- Client and server stay separate applications with separate dependencies.
- No secrets are sent to the client.
