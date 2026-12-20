# Contributing to OpsVault

Thank you for your interest in OpsVault. This guide defines the rules for
branches, commits, code style, and reviews. Follow it for every change.

## 1. Branching model

The project uses a simplified GitFlow workflow:

- `main` — stable branch. Only reviewed work lands here.
- `develop` — integration branch. Feature and fix branches merge here.
- Work branches — short-lived branches created from `develop`.

Branch naming: `<type>/<short-kebab-description>`

| Type | Use for |
| --- | --- |
| `feat` | New product behavior |
| `fix` | Bug fix |
| `chore` | Setup, tooling, dependencies, repository maintenance |
| `docs` | Documentation only |
| `refactor` | Code change without behavior change |
| `test` | Test additions or fixes |
| `ci` | CI and workflow changes |
| `perf` | Performance improvement |

Examples: `feat/incident-timeline`, `fix/runbook-slug-validation`,
`chore/project-foundation`.

Rules:

- Never commit directly to `main` or `develop`.
- Delete a work branch after its pull request merges.
- Do not force-push shared branches. Do not rewrite remote history.

## 2. Commit messages: Conventional Commits

Format:

```text
<type>(optional-scope): <short summary>

[optional body]

[optional footer]
```

Rules:

- Use a lowercase type from the branch type list.
- Keep the summary in the imperative mood, 72 characters or less, with no
  trailing period.
- Add a body when the reason is not obvious. Explain **why**, not **what**.
- Reference issues in the footer, for example `Refs: #12`.
- One logical change per commit.

Examples:

```text
chore: initialize OpsVault repository foundation
docs: establish product and engineering documentation structure
ci: add GitHub templates and repository quality checks
feat(incidents): add incident status transition validation
fix(auth): reject expired refresh tokens
```

## 3. Pull requests

- Open pull requests against `develop`, not `main`.
- Use the pull request template.
- Open a draft PR while work is in progress. Mark it ready only after checks
  pass.
- Include: summary, reason, scope, screenshots for UI changes, checks run,
  and what is deliberately not included.
- Keep a pull request focused. Split large changes.
- Do not merge without review. Do not merge your own PR when a reviewer is
  required.
- Use squash merge or merge commit as the repository policy requires. Never
  rewrite merged history.

## 4. Code formatting

- EditorConfig rules apply: UTF-8, LF line endings, 2-space indentation,
  final newline, trim trailing whitespace.
- Keep lines at or below 100 characters where practical.
- Use semicolons and single quotes in JavaScript.
- Add a formatter and linter configuration before application code grows.
  Run them before you commit.
- Do not reformat unrelated files in a focused change.

## 5. JavaScript conventions

- Server: Node.js ES modules (`import` / `export`). No CommonJS `require`.
- Client: React function components with hooks. ES modules.
- Use `const` by default. Use `let` only when reassignment is needed.
- Use clear camelCase names. Use PascalCase for components and classes.
- Use `async` / `await`. Handle rejected promises.
- Keep files small and single-purpose.
- Do not use `var`. Do not use `==` except when comparing to `null`.
- Prefer named exports. Use default exports only where a framework requires
  them.
- Avoid deep nesting. Return early.

## 6. Environment variables and configuration

- All configuration comes from environment variables. Do not hard-code hosts,
  ports, credentials, or feature flags.
- Keep a single documented `.env.example` with safe placeholder values.
- Read and validate environment variables at server startup. Fail fast when a
  required value is missing.
- Never commit `.env` or `.env.*` files. Only `.env.example` is tracked.
- Client build-time variables must use the `VITE_` prefix. Never put secrets
  in client variables because they are visible in the browser.

## 7. Secret management

- Never commit API keys, tokens, passwords, private keys, or connection
  strings with credentials.
- Use local `.env` files for development and platform secret stores for
  deployment.
- Use GitHub Actions secrets for CI. Do not echo secrets in workflow logs.
- If a secret is committed by mistake, revoke and rotate it first, then
  remove it from history.
- Report suspected secret exposure as a security issue. See
  [SECURITY.md](SECURITY.md).

## 8. Error handling

Server rules (for future implementation):

- Use one shared application error class with an HTTP status and a stable
  error code.
- Pass errors to the centralized error middleware with `next(error)`.
- Never send stack traces or database errors to clients in production.
- Log server errors with context, but never log secrets or tokens.
- Return a consistent JSON error shape, for example:
  `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }`.
- Async route handlers must always forward errors.

Client rules (for future implementation):

- Show clear, user-safe messages. Do not show raw server payloads.
- Keep loading, empty, and error states for every data view.
- Handle network failure and expired sessions.

## 9. Input validation

- Validate every request body, query parameter, and route parameter on the
  server. Client validation is for UX only and is never a security control.
- Use a dedicated validator layer per module. Return `422` or `400` with
  clear field-level details.
- Normalize values before saving, for example trim strings and lowercase
  emails.
- Reject unknown or malformed ObjectIds before they reach the database.
- Limit payload sizes and text lengths.

## 10. Test expectations

- Add tests for new logic and bug fixes before merge.
- Test expected behavior, edge cases, and failure paths.
- Keep unit tests fast and isolated. Use integration tests for API behavior.
- Name tests by behavior, for example `returns 404 when incident is missing`.
- Report only tests that actually ran. Never claim a check passed without
  running it.
- Do not skip or weaken a test to make a build pass.

## 11. Review checklist

Reviewers check these items:

- [ ] The change matches the linked issue or requirement.
- [ ] Commits follow Conventional Commits and are logically grouped.
- [ ] No secrets, `.env` files, or credentials are present.
- [ ] Input is validated on the server.
- [ ] Errors use the shared error handling.
- [ ] Tests cover the new behavior and pass.
- [ ] CI checks pass.
- [ ] Documentation is updated when behavior changes.
- [ ] No unrelated files or formatting changes are included.
- [ ] Unimplemented parts are labeled as planned, not described as working.

## 12. Guidance for future feature implementation

These rules apply when the related features are built. They are not
implemented in the foundation phase.

### Authentication and authorization

- Store password hashes with a strong adaptive algorithm. Never store plain
  passwords.
- Prefer short-lived access tokens and rotated refresh tokens. Never put
  tokens in URLs.
- Authenticate every protected route through middleware. Check roles in the
  service or route guard.
- Model roles explicitly, for example `admin`, `responder`, `viewer`.
- Add rate limiting to auth endpoints and log auth failures without
  credentials.

### Incident lifecycle state transitions

- Define allowed states in one place, for example `open`, `investigating`,
  `mitigated`, `resolved`, `closed`.
- Model transitions as an explicit table. Reject invalid transitions in the
  service layer.
- Record who changed the state, when, and why in the incident history.
- Do not allow direct status writes that bypass the transition rules.

### Investigation event history

- Store investigation events as an append-only timeline with actor,
  timestamp, type, and payload.
- Do not mutate past events. Corrections add new events.
- Use consistent event types so the frontend and analytics can read them.

### Similar incident scoring

- Keep the scoring function in a dedicated service with a documented formula.
- Return a score plus the reasons for the score so users can judge relevance.
- Make weights and thresholds configurable. Add test cases for representative
  incident pairs.
- Treat similar incidents as suggestions, not as facts.

### Runbook management

- Validate runbook structure and step fields on the server.
- Track ownership and last review date. Support linking runbooks to services
  and incidents.
- Do not execute runbook commands automatically. Runbooks are advisory text.

### Reliability analytics

- Compute metrics from persisted incident data in a service layer. Document
  each metric definition, for example time to mitigate and time to resolve.
- Handle time zones and date boundaries consistently.
- Show the data range and definition next to each metric.

## 13. Reporting issues

Use the GitHub issue templates for bug reports and feature requests. Report
security issues privately as described in [SECURITY.md](SECURITY.md).
