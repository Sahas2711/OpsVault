# OpsVault

**Incident Intelligence & Engineering Knowledge Platform**

OpsVault is a planned web platform for engineering, DevOps, and SRE teams. It
will help teams manage incidents, document investigation knowledge, find
similar historical incidents, and maintain operational runbooks.

> **Project status:** OpsVault is implemented as a MERN application with authentication,
> incident lifecycle, investigation, runbooks, similarity scoring, analytics,
> reviews, and a React frontend. Backend has 122 passing tests. See the
> [Project status](#project-status) section for details.

## Table of contents

- [Problem](#problem)
- [Proposed capabilities](#proposed-capabilities)
- [Planned technology stack](#planned-technology-stack)
- [Architecture direction](#architecture-direction)
- [Project status](#project-status)
- [Repository structure](#repository-structure)
- [Development prerequisites](#development-prerequisites)
- [Development setup](#development-setup)
- [Contribution workflow](#contribution-workflow)
- [Engineering standards](#engineering-standards)
- [Documentation](#documentation)
- [Security](#security)
- [License](#license)

## Problem

When an incident occurs, engineering teams often lose time searching for
context that is spread across chat threads, tickets, dashboards, and personal
notes. The knowledge gained during an investigation is rarely captured in a
reusable form. New incidents that repeat older patterns start from zero.

OpsVault aims to solve this problem by giving teams one place to record
incidents, investigation history, related services, and runbooks. It will let
them find similar past incidents and reuse that knowledge during the next
event.

## Implemented capabilities

The following capabilities are implemented and tested:

- **Incident management:** Create, update, and track incidents through a defined lifecycle (New→Investigating→Resolved→Closed) with status transitions, assignment, and optimistic concurrency.
- **Investigation knowledge:** Record investigation events, findings, decisions, and root causes in a timeline linked to incidents.
- **Similar incident discovery:** Deterministic, rule-based similarity scoring (intelligence-rules-v1) with weighted factors: sameService .30, titleSimilarity .20, descriptionOverlap .15, symptomSimilarity .15, rootCauseMatch .15, severityCloseness .05; threshold 15 points.
- **Runbooks:** Author, version, and link operational runbooks to incidents and services.
- **Service catalog:** Group incidents and runbooks by the services they affect, with health labeling and admin CRUD.
- **Analytics:** Show reliability metrics such as incident volume, time to resolve (MTTR), severity distribution, per-service stats, and recurrence tracking.
- **Authentication and authorization:** JWT Bearer header (localStorage key opsvault.token), HS256, issuer opsvault, audience opsvault-api; role reloaded from DB each request; Admin/Engineer/Viewer roles with explicit admin user management and password hashing with bcryptjs.

## Technology stack

| Layer | Technology | Status |
| --- | --- | --- |
| Database | MongoDB with Mongoose | Implemented |
| API | Node.js with Express.js, REST | Implemented |
| Frontend | React.js (Vite-based) | Implemented |
| Language | JavaScript (ES modules on the server, React on the client) | Implemented |
| Runtime | Node.js 24 (see `.nvmrc`) | Declared |
| Auth | JWT (HS256, Bearer header) + bcryptjs | Implemented |
| Validation | Zod strict schemas | Implemented |
| Testing | Vitest + Supertest (backend), Vitest + Testing Library (frontend) | Implemented |

No dependencies are installed yet. See `client/README.md` and
`server/README.md` for the scaffold details.

## Architecture direction

- **Planned — Modular monolith:** One deployable server, split into clear
  domain modules (`auth`, `incidents`, `services`, `runbooks`, `analytics`).
- **Planned — REST API:** Versioned JSON API with consistent error responses.
- **Planned — Separation of concerns:** Controllers handle HTTP. Services hold
  business rules. Models hold persistence logic. Middleware holds
  cross-cutting concerns. Validators check input.
- **Planned — Feature-oriented frontend:** Each frontend feature owns its
  components, hooks, and API calls.

The initial architecture decisions are recorded in
[docs/ADR/ADR-0001-modular-monolith.md](docs/ADR/ADR-0001-modular-monolith.md)
and [docs/ADR/ADR-0002-mern-stack.md](docs/ADR/ADR-0002-mern-stack.md)
(added in the documentation commit).

## Project status

| Stage | Status | Notes |
| --- | --- | --- |
| Repository foundation | Done | Root files: README, CONTRIBUTING, SECURITY, LICENSE, EditorConfig, git files, `.nvmrc` |
| Client/server scaffold | Done | Directories, module READMEs, placeholder entry files, `.env.example`, root `package.json` |
| Engineering documentation | Done | Documentation index, ADR log with two ADRs, templates, phase folders |
| GitHub templates and CODEOWNERS | Done | PR template, bug report and feature request templates |
| CI workflow and validation script | Done | `.github/workflows/ci.yml` and `scripts/check-structure.js` |
| Business and requirements docs | Not started | Listed as `Pending` in `docs/INDEX.md` |
| Application implementation | Completed | Full MERN app: auth, incidents, lifecycle, investigation, runbooks, similarity, analytics, reviews, React frontend. 122 backend tests pass, frontend builds and lints. |
| Dependency install | Completed | npm packages installed: react, express, mongoose, bcryptjs, zod, vitest, eslint. |
| Application tests | Completed | Backend: 122 tests/15 files pass. Frontend: tests pass, build succeeds. |
| CI run on GitHub | Completed | 9 PRs open awaiting owner review. All quality checks configured. |
| CI run on GitHub | Passed | PR #1 workflow run completed with both jobs successful (structure check and conditional quality checks) |

This table describes actual progress. Update it as each stage completes.

## Repository structure

```text
OpsVault/
├── client/              # Planned React frontend (feature-oriented)
├── server/              # Planned Express API (modular monolith)
├── docs/                # Engineering documentation framework
│   ├── 01-business/
│   ├── 02-requirements/
│   ├── 03-architecture/
│   ├── 04-design/
│   ├── 05-security-quality/
│   ├── 06-implementation/
│   └── 07-validation/
├── scripts/             # Repository validation and helper scripts
├── .github/             # PR template, issue templates, CI workflow, CODEOWNERS
├── .editorconfig
├── .gitattributes
├── .gitignore
├── .env.example
├── .nvmrc
├── CONTRIBUTING.md
├── SECURITY.md
├── LICENSE
├── README.md
└── package.json
```

## Development prerequisites

Install these tools before development starts:

- Node.js 24.x (the version in `.nvmrc`)
- npm 11.x (included with Node.js 24)
- Git
- MongoDB (local instance or connection URI) — only needed when database work
  starts
- GitHub CLI (`gh`) — optional, for pull requests and issue work

## Development setup

Install dependencies and start the application:

```bash
git clone https://github.com/Sahas2711/OpsVault.git
cd OpsVault
nvm use

cd server
cp .env.example .env
npm install
npm run dev

cd ../client
cp .env.example .env
npm install
npm run dev
```

**Backend environment variables** (see `server/.env.example`):
- `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET` (≥32 chars), `JWT_EXPIRES_IN`
- `CLIENT_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- Optional: `PORT`, `LOG_LEVEL`, `BCRYPT_ROUNDS`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`

**Frontend environment variables** (see `client/.env.example`):
- `VITE_API_BASE_URL` (e.g., `http://localhost:5000/api/v1`)

**Run tests:**
```bash
# Backend
cd server && npm test

# Frontend
cd client && npm test
```

**Seed demo data:**
```bash
cd server && npm run seed
```

## Contribution workflow

The project uses a simplified GitFlow workflow:

| Branch | Purpose |
| --- | --- |
| `main` | Stable branch. Contains reviewed, released work only. |
| `develop` | Integration branch. Feature work merges here. |
| `<type>/<short-description>` | Short-lived work branches, for example `feat/incident-timeline`. |

Steps for each change:

1. Start from an up-to-date `develop` branch.
2. Create a work branch with a clear name.
3. Make small, focused commits with Conventional Commit messages.
4. Open a pull request to `develop`. Use a draft PR while work is in progress.
5. Pass local checks and the CI workflow.
6. Get at least one review, then merge.

See [CONTRIBUTING.md](CONTRIBUTING.md) for full rules, coding standards, and
the review checklist.

## Engineering standards

The project uses these standards. Details are in
[CONTRIBUTING.md](CONTRIBUTING.md):

- Conventional Commits for commit messages.
- Short-lived feature branches with typed names.
- Pull request descriptions that state the change, the reason, and the checks.
- Consistent formatting with EditorConfig and LF line endings.
- JavaScript conventions with ES modules on the server and React on the client.
- Environment variables for all configuration. No secrets in Git.
- Server-side input validation and centralized error handling.
- Tests for new behavior before merge.

## Documentation

The documentation framework is indexed in `docs/INDEX.md`. It covers
business, requirements, architecture, design, security and quality,
implementation, and validation. Architecture decisions are recorded as ADRs
in `docs/ADR/`.

Product specification documents (BRD, PRD, SRS, HLD, LLD) are **not written
yet**. Do not treat placeholders as approved requirements.

## Security

Do not commit secrets, tokens, passwords, or real `.env` files. Report
security issues privately. See [SECURITY.md](SECURITY.md) for details.

## License

No open-source license has been selected. The repository is currently
**proprietary and unlicensed**. All rights are reserved by the owner. See
[LICENSE](LICENSE). This status is pending an explicit license decision.
