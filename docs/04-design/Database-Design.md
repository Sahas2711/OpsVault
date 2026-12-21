# Database Design
## 1. Storage conventions
- Database: one OpsVault database in MongoDB Atlas.
- Mongoose schema strict mode enabled; `timestamps: true` where appropriate.
- ObjectId references use `ref` and are checked by service layer.
- All persisted timestamps are UTC BSON Date values; API emits ISO-8601 UTC.
- User email and Service name are normalized before unique index checks.
- No tenant key exists (D-09).

## 2. Collections
### users
Purpose: identity and role.
Fields: `_id:ObjectId`, `name:String` required, `email:String` required unique normalized lowercase, `passwordHash:String` required/select:false, `role:String` enum Admin|Engineer|Viewer default Viewer, `createdAt:Date`, `updatedAt:Date`.
No password or passwordHash appears in response DTOs.

### services
Purpose: service catalogue.
Fields: `_id:ObjectId`, `name:String` required unique normalized, `description:String` optional, `environment:String` required enum pending approval (proposed Development|Staging|Production), `ownerUserId:ObjectId` required ref User, `criticality:String` required enum pending approval (proposed Critical|High|Medium|Low), `healthStatus:String` optional enum (Healthy|Degraded|Down|Unknown), `healthSource:String` optional enum (Manual|Simulated), timestamps.
Health is not monitored automatically.

### incidents
Purpose: canonical incident and investigation aggregate.
Fields: `_id:ObjectId`, `title:String`, `description:String`, `severity:String`, `status:String`, `serviceId:ObjectId`, `assigneeId:ObjectId|null`, `createdBy:ObjectId`, `createdAt:Date`, `updatedAt:Date`, `resolvedAt:Date|null`, `version:Number`, `symptoms:[String]`, `impact:String`, `suspectedRootCauses:[{description:String,createdBy:ObjectId,createdAt:Date}]`, `confirmedRootCause:{description:String,category:String,confirmedBy:ObjectId,confirmedAt:Date}|null`, `resolutionSummary:String|null`, `timeline:[{_id:ObjectId,body:String,authorId:ObjectId,createdAt:Date}]`, `actions:[{_id:ObjectId,description:String,type:String(Corrective|Preventive),status:String(Open|InProgress|Done),ownerId:ObjectId|null,createdAt:Date,updatedAt:Date}]`.
Required constraints: one service per incident (proposed OI-05); initial status Open; version starts 1; severity enum requires OI-04 approval; root cause category requires OI-06 approval. Investigation arrays must be bounded in MVP; suggested maximum 100 timeline entries and 50 action items per incident is a proposed safeguard requiring approval.

### incidentEvents
Purpose: immutable incident history/audit records.
Fields: `_id:ObjectId`, `incidentId:ObjectId` required ref Incident, `actorId:ObjectId` required ref User, `eventType:String` enum (CREATED, FIELD_UPDATED, STATUS_CHANGED, ASSIGNEE_CHANGED, SEVERITY_CHANGED, INVESTIGATION_UPDATED, ROOT_CAUSE_CONFIRMED), `field:String|null`, `oldValue:Mixed|null`, `newValue:Mixed|null`, `occurredAt:Date`, `version:Number`.
Application API has create-only access; no update/delete route. Restrict model write path to event service.

### runbooks
Purpose: reusable operational instructions.
Fields: `_id:ObjectId`, `title:String`, `category:String`, `instructions:String`, `serviceIds:[ObjectId]`, `incidentIds:[ObjectId]`, `createdBy:ObjectId`, `updatedBy:ObjectId`, timestamps.
Category enum is proposed and requires approval. Links are many-to-many per BRL-024.

### postIncidentReviews (stretch only)
Purpose: one retrospective per resolved/closed incident.
Fields: `_id:ObjectId`, `incidentId:ObjectId` unique ref Incident, `summary:String`, `rootCause:String`, `impactAssessment:String`, `resolutionDetails:String`, `lessonsLearned:String`, `actions:[{description:String,ownerId:ObjectId|null,status:String(Open|InProgress|Done)}]`, `createdBy:ObjectId`, `updatedBy:ObjectId`, timestamps.
Do not create/use collection in committed MVP unless stretch starts.

## 3. Embedded vs referenced
Embed timeline, root-cause details and investigation actions because they are read with the incident and belong to its lifecycle. Reference users/services to avoid copying mutable identity/catalogue data. Store audit events separately to preserve append-only history and avoid rewriting a large incident document on every audit read. Runbook links use ObjectId arrays; ensure referenced IDs exist and deduplicate.

## 4. Data integrity
Use schema validation plus service validation. Cross-document rules (service exists, assignee role, eligible review status) belong in service layer. Unique indexes enforce normalized email, service name and review incident uniqueness. Incident version conditional update protects against lost writes.
