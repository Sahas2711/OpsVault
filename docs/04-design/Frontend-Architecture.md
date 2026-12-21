# Frontend Architecture
## Structure
```text
client/src/
  app/             router, providers, app bootstrap
  api/             fetch/axios client, auth header, error mapping
  features/
    auth/
    incidents/
    investigation/
    services/
    runbooks/
    intelligence/
    analytics/     stretch
    reviews/       stretch
  components/      reusable non-domain components
  hooks/
  utils/
  tests/
```
## Responsibilities
- React handles navigation, input state, rendering and user feedback.
- API client centralizes base URL, credentials, JSON parsing and error normalization.
- Feature modules own their API functions and domain state.
- Route guards improve navigation but never replace server authorization.
- Incident edit requests carry expectedVersion; 409 handling prompts refresh/reconciliation.
- Similarity UI renders score and each factor contribution; no opaque recommendation card.
- Client must not compute authoritative incident state, role permissions or audit records.
- No screen mockups, visual styling system or UI specification is included.
