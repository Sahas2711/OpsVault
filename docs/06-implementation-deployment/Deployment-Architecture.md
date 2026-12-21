# Deployment Architecture
## Target topology
Browser → HTTPS static React hosting → HTTPS Express API hosting → MongoDB Atlas.
This is a deployment topology, not a microservices architecture. The API is one modular monolith process. Provider selection is open (BDEP-004/OI-10); do not claim a specific provider is approved.

## Environments
- Local: React dev server + Express + local MongoDB or dedicated Atlas development database.
- Test: isolated test database; never share production records.
- Production/demo: deployed frontend and backend, dedicated Atlas database, environment secrets configured in host dashboard.

## Network and secrets
- Atlas accepts connections only from backend host egress/IP policy where feasible; avoid broad allow-list in production.
- Browser never connects directly to Atlas.
- API host stores MONGODB_URI/JWT_SECRET/ADMIN_PASSWORD as secrets.
- Frontend only receives public API URL.
- Configure exact CORS origin and HTTPS.
