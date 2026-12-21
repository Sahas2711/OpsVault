# Non-Functional Requirements
## NFR catalogue
| ID | Requirement | Verification |
|---|---|---|
| NFR-SEC-001 | Passwords shall be stored using bcrypt or equivalent adaptive password hashing; never plaintext or reversible encryption. | Inspect model and test registration/login |
| NFR-SEC-002 | JWT signing secret shall be environment-only, sufficiently random, and absent from source control. | Secret scan/config inspection |
| NFR-SEC-003 | Every protected request shall authenticate and authorize server-side. | Endpoint role matrix tests |
| NFR-SEC-004 | Object IDs and nested references shall be validated and scoped to the requested resource; no mass assignment. | Negative integration tests |
| NFR-SEC-005 | API input shall be allow-listed, length-bounded and schema-validated before database access. | Validator tests |
| NFR-SEC-006 | MongoDB filters shall be constructed from typed allow-listed values; never pass request objects directly to Mongoose queries. | Code review and injection tests |
| NFR-SEC-007 | CORS shall allow only configured frontend origins in production. | Configuration and preflight test |
| NFR-SEC-008 | Authentication endpoints shall be rate-limited; other API rate limits shall be conservative and configurable. | Integration test |
| NFR-SEC-009 | API errors shall not expose stack traces, secrets, hashes or internal database messages. | Forced-error test |
| NFR-DATA-001 | Incident status, severity, assignee and key-field changes shall create immutable actor/timestamp/old/new audit events. | Audit tests |
| NFR-DATA-002 | Incident writes shall use optimistic concurrency and reject stale versions. | Concurrent update test |
| NFR-DATA-003 | Timeline and audit history shall be append-only through the application API. | Route/model tests |
| NFR-DATA-004 | Resolution gate validation and status update shall be atomic from the application's perspective. | Transaction or conditional-update test |
| NFR-REL-001 | Every API list shall be bounded; default page size 20 and maximum 100 (proposed). | Pagination tests |
| NFR-REL-002 | Similarity shall be deterministic for identical persisted inputs and configuration. | Repeatability test |
| NFR-MAINT-001 | Code shall be organised as a modular monolith with explicit module boundaries and service-layer business logic. | Architecture review |
| NFR-MAINT-002 | Controllers shall not contain business rules or raw database query construction. | Code review |
| NFR-MAINT-003 | Validation and error handling shall be centralized and response formats consistent. | Integration tests |
| NFR-TEST-001 | Each committed module shall have at least one main-flow and one negative automated test (SC-009). | Test report |
| NFR-OPS-001 | Configuration shall be environment-driven; `.env` shall not be committed. | Repository scan |
| NFR-OPS-002 | Local setup, Atlas configuration, deployment and troubleshooting shall be documented. | README review |
| NFR-OPS-003 | Logs shall be structured and exclude passwords, JWTs and sensitive request bodies. | Log inspection |
| NFR-UX-001 | Error responses shall identify invalid fields in a concise, stable format. | API contract tests |
| NFR-COMP-001 | Browser client shall consume documented REST contracts; API remains authoritative. | Contract tests |
## Explicit limits
No numeric latency, throughput, availability, RTO, RPO or user-capacity target was supplied. Do not invent service-level guarantees. The page-size values above are proposed implementation bounds, not source-approved business targets.
