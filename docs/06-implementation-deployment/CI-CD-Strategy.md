# CI/CD Strategy
## Pull-request pipeline
1. Checkout repository.
2. Install dependencies with lockfile (`npm ci`).
3. Lint backend and frontend.
4. Run backend unit tests.
5. Run API integration tests against isolated MongoDB service/test database.
6. Build React client and verify server build.
7. Dependency audit and secret scan.
8. Upload test/build artifacts where supported.

## Main-branch deployment
- Deploy only after PR checks pass.
- Use host-managed environment secrets.
- Run health check and post-deploy smoke test.
- Keep rollback path to previous deployment.
- Database schema changes must be backward-compatible or deployed with coordinated migration scripts.

## Example workflow outline
```yaml
name: validate
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --runInBand
      - run: npm run build
```
Adapt commands to actual workspace scripts. The sample is a template, not a verified pipeline. Pin third-party actions to reviewed immutable SHAs for a hardened production pipeline.
