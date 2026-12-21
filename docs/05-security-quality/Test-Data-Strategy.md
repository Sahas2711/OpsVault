# Test Data Strategy
## Dataset classes
1. Unit fixtures: tiny, deterministic objects for pure functions.
2. Integration fixtures: one Admin, one Engineer, one Viewer; two services; incidents across all five states.
3. Similarity fixture: same service/same category match, same service/different category, different service/same category, and no-overlap case.
4. Demonstration seed: fictional records clearly labelled **SIMULATED** in the application and README.

## Data rules
- Never use real customer, employee or production incident records.
- Use reserved `.invalid` email domains.
- Use fixed timestamps only in tests; production timestamps come from server.
- Seed Admin credentials from environment; do not store default password in repository.
- Seed scripts must be idempotent or require explicit reset flag.
- Keep test DB name separate from dev/prod DB.
- Include enough resolved incidents to demonstrate recurrence and explainable similarity; exact seed count remains OI-09.
