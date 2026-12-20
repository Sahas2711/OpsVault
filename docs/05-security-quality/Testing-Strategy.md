# Testing Strategy
## Test layers
- Unit: domain services, state transition function, resolution gate, similarity factors, pagination parser and validators.
- API integration: Express routes with test database, middleware, status codes, response envelopes and persistence.
- Security: auth required, role denied, object references, injection/mass assignment, rate limit and secret exposure.
- Database: required fields, enum, unique indexes, reference validation and optimistic concurrency.
- End-to-end: registration/login, Admin promotion, incident investigation/resolution, similarity, runbook search.
- Stretch: analytics calculations and review uniqueness/eligibility only after committed core is complete.

## Test data
- Use isolated test database; never run destructive test setup against production Atlas.
- Factory-generated records with stable identifiers.
- Seed demonstration data explicitly marked `dataOrigin: "SIMULATED"` (if persisted field is approved) and visibly labelled in product/README.
- Similarity fixture must include same-service and different-service cases, root cause matches, severity differences and no-match case.
- Use `.invalid` emails and fictional service names.
- Clean up between tests; do not use real personal data.

## Quality gates
1. Formatting/lint.
2. Unit tests.
3. API integration tests.
4. Build.
5. Dependency and secret scan.
6. Manual smoke test on deployed URL.
No gate is considered passed until the actual pipeline result is recorded.
