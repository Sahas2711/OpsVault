# OpsVault Client

Planned React.js frontend for OpsVault. **Not implemented yet.** This folder
contains the planned architecture, module descriptions, and placeholders only.

The client will use React with Vite (see `docs/ADR/ADR-0002-mern-stack.md`)
and will be organized by feature, not by file type.

## Planned structure

```text
client/
├── public/              # Static assets served as-is
├── src/
│   ├── app/             # App shell: routing, providers, layout, global styles
│   ├── components/      # Shared presentational and layout components
│   ├── features/        # Feature modules (see below)
│   │   ├── auth/
│   │   ├── incidents/
│   │   ├── services/
│   │   ├── runbooks/
│   │   └── analytics/
│   ├── hooks/           # Shared React hooks
│   ├── lib/             # Framework-agnostic helpers (formatters, guards)
│   ├── services/        # Shared API client and HTTP helpers
│   └── types/           # Shared type definitions and JSDoc typedefs
└── README.md
```

## Feature modules (planned)

Each feature module owns its pages, components, hooks, and API calls. A
feature must not import from another feature's internals. Shared code moves
to `components/`, `hooks/`, `lib/`, or `services/`.

| Feature | Planned responsibility |
| --- | --- |
| `features/auth` | Sign-in, sign-out, session state, route guards. |
| `features/incidents` | Incident list, incident detail, lifecycle actions, investigation timeline, similar incident suggestions. |
| `features/services` | Service catalog and service detail views. |
| `features/runbooks` | Runbook list, runbook editor, and runbook detail views. |
| `features/analytics` | Reliability dashboards and charts. |

## Configuration

Client environment variables must start with `VITE_` and are visible in the
browser. Put only public values such as `VITE_API_BASE_URL` in the client
environment. Never place secrets there.

Use the root `.env.example` as the reference for local values.

## Setup

No client dependencies are installed and no client `package.json` exists yet.
When implementation starts:

```bash
cd client
npm create vite@latest . -- --template react
npm install
npm run dev
```

The copy step above is a planned action. It is not done in this phase.
