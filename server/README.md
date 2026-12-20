# OpsVault Server

Planned Node.js and Express.js REST API for OpsVault. **Not implemented yet.**
This folder contains the planned architecture, module descriptions, and
placeholder entry files only.

The server follows a modular monolith design (see
`docs/ADR/ADR-0001-modular-monolith.md`). One deployable process holds
domain modules with clear boundaries.

## Planned structure

```text
server/
├── src/
│   ├── config/          # Environment loading, database connection, server constants
│   ├── modules/         # Domain modules (see below)
│   │   ├── auth/
│   │   ├── incidents/
│   │   ├── services/
│   │   ├── runbooks/
│   │   └── analytics/
│   ├── middleware/      # Auth guard, validation, error handler, request logging
│   ├── utils/           # Shared helpers (errors, response helpers, pagination)
│   ├── app.js           # Express app factory: middleware and route mounting
│   └── server.js        # Process entry point: load config, connect DB, listen
└── README.md
```

## Module layout (planned)

Each domain module in `src/modules/<name>/` will use the same internal layout:

| File | Responsibility |
| --- | --- |
| `<name>.routes.js` | Route definitions. Map HTTP methods and paths to controllers. |
| `<name>.controller.js` | HTTP layer. Read validated input, call the service, send the response. |
| `<name>.service.js` | Business rules and orchestration. No HTTP objects here. |
| `<name>.model.js` | Mongoose schema and model. Persistence rules only. |
| `<name>.validator.js` | Input validation rules for this module. |

## Domain modules (planned)

| Module | Planned responsibility |
| --- | --- |
| `auth` | Registration or invite-based access, sign-in, token refresh, roles. |
| `incidents` | Incident CRUD, lifecycle transitions, investigation events, similar incident lookup. |
| `services` | Service catalog that incidents and runbooks reference. |
| `runbooks` | Runbook CRUD, steps, ownership, and review metadata. |
| `analytics` | Aggregated reliability metrics computed from incident data. |

## Layer rules (planned)

- Controllers never call models directly. They call services.
- Services never read `req` or `res`. They accept plain arguments.
- Models never import controllers or services.
- Middleware handles cross-cutting concerns: authentication, validation,
  error handling, and logging.
- Shared error handling uses one application error type. Async handlers
  forward errors with `next(error)`.

## Environment

All configuration comes from environment variables. Copy the root
`.env.example` to `.env` and adjust values. Required variables include
`NODE_ENV`, `PORT`, `CLIENT_ORIGIN`, `MONGODB_URI`, and the JWT settings.

Validate required variables at startup and fail fast when one is missing.

## Current state

- `src/app.js` exports `createApp()`, which throws a not-implemented error.
- `src/server.js` imports `createApp()` and calls it, so it also throws.
- No dependencies are installed and no server `package.json` exists yet.
- No MongoDB connection, routes, or authentication exist.

When implementation starts:

```bash
cd server
npm init -y
npm install express mongoose dotenv
npm install --save-dev nodemon
```

The install commands are planned. They are not run in this phase.
