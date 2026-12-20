# Security Policy

## Reporting a vulnerability

Do not report security issues in public GitHub issues, pull requests, or
discussions.

Use GitHub private vulnerability reporting for this repository:
<https://github.com/Sahas2711/OpsVault/security/advisories/new>

Include these details when possible:

- A short description of the issue.
- The affected file, route, or component.
- Steps to reproduce the issue.
- The possible impact.
- Any suggested fix or mitigation.

## Scope

This policy applies to the OpsVault repository, its source code, scripts,
configuration, and documentation.

## Project status and security expectations

OpsVault is in the repository-foundation stage. No application features,
authentication flows, database connections, or integrations are implemented
yet.

When implementation starts, the project will follow these minimum rules:

- Never commit secrets, API keys, tokens, passwords, or real `.env` files.
- Keep configuration in environment variables. Provide safe placeholder
  values only in `.env.example`.
- Validate and sanitize all user input on the server.
- Authenticate and authorize every protected API route.
- Do not log secrets, tokens, or personal data.
- Report dependency vulnerabilities through GitHub Dependabot alerts or
  the private reporting link above.

## Supported versions

No released versions exist yet. This section will be updated when the first
release is published.
