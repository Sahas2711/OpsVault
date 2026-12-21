# Deployment Guide
## Prerequisites
- Public GitHub repository.
- Node.js supported LTS version and npm.
- MongoDB Atlas project/cluster and database user.
- Hosting provider for static frontend and Node API (provider selection OI-10).
- Production secrets.

## Local setup
1. Clone repository.
2. Copy server `.env.example` to `.env`; populate local values.
3. Install server and client dependencies.
4. Start MongoDB or configure a development Atlas database.
5. Run server tests, then start API.
6. Set client `VITE_API_BASE_URL` to local API and start React.
7. Run smoke flow: register Viewer, promote with seeded Admin, create service, create incident, investigate, resolve, search similar and create runbook.

## Atlas setup
1. Create dedicated database user with least privilege.
2. Configure network access for development and deployment egress.
3. Create database and indexes.
4. Confirm transaction capability for chosen deployment tier because incident update + audit event atomicity is a design requirement.
5. Store connection URI only in backend environment.

## Release
1. Merge tested branch to main.
2. CI validates lint, tests and build.
3. Deploy backend with env variables.
4. Deploy frontend with public API URL.
5. Verify health endpoint and DB connection.
6. Run smoke tests on public URL with simulated data.
7. Record deployment timestamp, commit SHA and evidence in release notes.

## Troubleshooting
- Mongo connection timeout: check URI, network allow-list, DB user and cluster status.
- JWT invalid: verify matching secret, issuer/expiry and system clock.
- CORS error: exact frontend origin must be in backend allow-list.
- 409 version conflict: reload incident before retry.
- 422 resolution gate: inspect missing confirmed cause/category/summary.
- 429: wait for configured window; verify rate limit settings.
- Empty similarity: verify eligible seed records and factor inputs; never fabricate matches.
