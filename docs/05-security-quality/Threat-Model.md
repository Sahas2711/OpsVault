# Threat Model
Method: lightweight STRIDE review of the single-organisation web application. This is a design analysis, not a penetration-test result.
| Asset / boundary | Threat | Impact | Mitigation | Test |
|---|---|---|---|---|
| User credentials | Credential stuffing/brute force | Account compromise | Auth rate limit, bcrypt, generic errors | SEC-T01 |
| JWT | Forged/stolen token | Unauthorized access | Strong secret, expiry, HTTPS, secure storage decision | SEC-T02 |
| Role data | Privilege escalation by edited client role | Admin/Engineer abuse | Role read from DB; role mutation Admin-only | SEC-T03 |
| Incident IDs | IDOR/object access | Data exposure/change | Authenticated read policy; object existence and permission checks | SEC-T04 |
| Request body | Mass assignment | Status/role/audit spoofing | Allow-list command mapping; reject unknown fields | SEC-T05 |
| Mongo filters | NoSQL injection | Data exfiltration or bypass | Typed validators; never pass raw req.query/body to Mongoose | SEC-T06 |
| CORS/browser | Malicious origin | Token/session misuse | Exact origin allow-list; credentials policy | SEC-T07 |
| API availability | Request flooding | Service unavailable | Rate limits, body bounds, pagination | SEC-T08 |
| Audit history | Event tampering | Loss of accountability | Append-only app interface, least-privilege DB user | SEC-T09 |
| Concurrent updates | Lost update | Incorrect incident state | Version conditional writes | SEC-T10 |
| Resolution gate | Race between root cause and resolve | Invalid resolved record | Atomic validation/conditional update or transaction | SEC-T11 |
| Secrets | Repository leakage | DB/API compromise | Env config, gitignore, secret scanning | SEC-T12 |
| Error output | Stack/driver detail leakage | Information disclosure | Central error mapper | SEC-T13 |
| Seed data | Mistaken for real incidents | Misleading demo | Simulated label in records and UI | SEC-T14 |

## Residual risks
- A compromised Admin can change roles; no approval workflow exists.
- No MFA or password reset in MVP.
- Database administrators can alter records outside application audit controls; application-level immutability is not cryptographic tamper-proofing.
- No formal security assessment has been performed.
