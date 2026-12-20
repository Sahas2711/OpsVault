# Requirement Traceability Audit
| Layer | Coverage status | Notes |
|---|---|---|
| BR objectives → BR requirements | Source mapping present | BRD source provides objective/requirement mappings. |
| BR → PRD | Source mapping present | PRD contains business-to-product traceability table. |
| PRD → SRS | Mapped | All PRD IDs included in Functional-Requirements.md and SRS groups. |
| SRS → modules | Mapped | Module boundary and dependency matrix supplied. |
| SRS → API | Partial | Core PR groups have endpoint mappings; several granular actions (symptoms, impact, causes, actions) are represented as nested service operations but not all are separately expanded in OpenAPI. |
| API → MongoDB | Partial | Resource-level fields map to collections; API contract needs completion after enumerations and service cardinality approval. |
| MongoDB → ERD | Partial | Embedded subdocuments are represented as attributes, not standalone entities; diagram is conceptual. |
| Authorization → routes | Partial | Role matrix is complete at capability level; OI-12 unresolved. |
| Acceptance → tests | Mapped | AT and TC identifiers supplied; no execution evidence. |
| MVP scope → roadmap | Mapped | Stretch cut first; scope gap R-01 retained. |

## Unmapped or partially mapped requirements
- PR-INV-002..005 require explicit request schemas/endpoint detail for symptoms, impact, suspected/confirmed root causes and actions. These are modelled in database and test strategy but the current OpenAPI YAML does not expose every nested endpoint separately.
- PR-SVC-003/004 depend on unapproved enumeration values.
- PR-RBK-002 depends on unapproved category enumeration.
- PR-INT-003 weights and factor definitions require formal approval; the current similarity design is a proposed baseline.
- PR-GEN-005 requires a `dataOrigin` field or equivalent label propagation; current schema examples do not fully formalize the marker.
- PR-INC-002 says edits appear in history; event coverage must include key fields, not only status/severity/assignee.
- PR-INC-012 and BRL-017 depend on OI-11 reopening semantics.
