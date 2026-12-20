# OpsVault

**Incident Intelligence & Engineering Knowledge Platform**

OpsVault is a planned web platform for engineering, DevOps, and SRE teams. It
will help teams manage incidents, document investigation knowledge, find
similar historical incidents, and maintain operational runbooks.

> **Project status:** Repository foundation only. No application features are
> implemented yet. This repository is being initialized as part of a 72-hour
> technical assessment project. Items marked **Planned** below describe the
> intended direction. They do not describe working software.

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

## Proposed capabilities

All items in this list are **planned** and not implemented:

- **Planned — Incident management:** Create, update, and track incidents
  through a defined lifecycle.
- **Planned — Investigation knowledge:** Record investigation events,
  findings, decisions, and root causes in a timeline.
- **Planned — Similar incident discovery:** Compare a new or active incident
  with historical incidents and show a relevance score with the reasons.
- **Planned — Runbooks:** Author, version, and link operational runbooks to
  incidents and services.
- **Planned — Service catalog:** Group incidents and runbooks by the services
  they affect.
- **Planned — Analytics:** Show reliability metrics such as incident volume,
  time to resolve, and repeat incident patterns.
- **Planned — Authentication and authorization:** Sign-in and role-based
  access for team members.

## Planned technology stack

| Layer | Planned technology | Status |
| --- | --- | --- |
| Database | MongoDB with Mongoose | Planned |
| API | Node.js with Express.js, REST | Planned |
| Frontend | React.js (Vite-based) | Planned |
| Language | JavaScript (ES modules on the server, React on the client) | Planned |
| Runtime | Node.js 24 (see `.nvmrc`) | Declared |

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
| Application implementation | Not started | No product features exist. `app.js` and `server.js` throw a not-implemented error |
| Dependency install | Not started | No client or server `package.json` or lock files exist yet |
| Application tests | Not run | No test suite exists yet |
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

The scaffold is planned. These commands are the intended setup steps once
`package.json` scripts exist:

```bash
git clone https://github.com/Sahas2711/OpsVault.git
cd OpsVault
nvm use
cp .env.example .env
npm install
```

The `client` and `server` dependencies are not installed and no application
start command exists yet.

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
