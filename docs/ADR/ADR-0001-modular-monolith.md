# ADR-0001: Use a modular monolith architecture

- **Status:** Accepted
- **Date:** 2026-12-20
- **Decision makers:** Repository owner (Sahas2711)
- **Related:** [ADR-0002](ADR-0002-mern-stack.md)

## Context

OpsVault is a 72-hour technical assessment project. It needs clear domain
boundaries and a structure that can grow, but it must also stay simple to
build, run, and review within the time limit.

The planned domains are auth, incidents, services, runbooks, and analytics.
Some features, such as similar incident lookup and analytics, read data from
other domains. A single deployable process with clear module boundaries keeps
these interactions direct.

## Decision

Use a modular monolith for the server.

- One Express.js application and one deployable process.
- Domain code lives under `server/src/modules/<module>/`.
- Each module owns its routes, controller, service, model, and validator.
- Modules call other modules through their service layer. They do not reach
  into another module's model directly.
- Cross-cutting concerns live in `src/middleware/` and `src/config/`.
- Each frontend feature is separate under `client/src/features/<feature>/`.

## Alternatives considered

| Option | Reason not chosen |
| --- | --- |
| Single unstructured monolith | Weak boundaries make the code hard to review and extend. |
| Microservices | Adds network, deployment, and data-consistency cost that is not justified for a 72-hour project. |
| Serverless functions | Splits business rules across handlers and complicates local development. |

## Consequences

Positive:

- Simple local development and single-command deploy later.
- Clear ownership per module.
- Easy to review in a time-boxed assessment.
- Modules can be extracted into services later if a real need appears.

Negative:

- Module boundaries depend on discipline and review. Nothing enforces them
  at runtime.
- One process is one failure and scaling unit.

## Rules that follow from this decision

- Controllers call services. Controllers do not call models.
- Services hold business rules and accept plain arguments. They do not use
  `req` or `res`.
- Models handle persistence only.
- Shared helpers go in `src/utils/` only when at least two modules use them.
- No module imports another module's model. Add a service method instead.
