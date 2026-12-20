# Environment Configuration
## Server variables
| Variable | Required | Description |
|---|---|---|
| NODE_ENV | Yes | development/test/production |
| PORT | Yes | Express listen port |
| MONGODB_URI | Yes | Atlas or local MongoDB URI; secret |
| JWT_SECRET | Yes | random signing secret; secret |
| JWT_EXPIRES_IN | Yes | access-token lifetime; proposed e.g. 30m |
| CLIENT_ORIGIN | Yes | exact frontend origin(s), comma-separated allow-list |
| ADMIN_EMAIL | Setup | initial Admin email |
| ADMIN_PASSWORD | Setup | initial Admin password; secret; never commit |
| LOG_LEVEL | No | structured log level |
| RATE_LIMIT_WINDOW_MS | No | auth/API rate limit window |
| RATE_LIMIT_MAX | No | request ceiling |
| BCRYPT_ROUNDS | No | password hash work factor |
## Client variables
| Variable | Required | Description |
|---|---|---|
| VITE_API_BASE_URL | Yes | public API base URL; never a secret |
## Rules
- Commit `.env.example` with placeholders only.
- Add `.env`, `.env.*` (except example), build output and credentials to `.gitignore`.
- Validate required variables at startup; fail with safe config key names.
- Never expose MONGODB_URI, JWT_SECRET, ADMIN_PASSWORD or private credentials to frontend.
- Rotate any credential that has entered Git history.
- Production uses HTTPS and a restricted Atlas network access policy.
