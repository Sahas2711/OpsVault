# Risk Register
| ID | Risk | Likelihood | Impact | Mitigation / trigger | Status |
|---|---|---|---|---|---|
| R-01 | Committed core exceeds 72-hour capacity; 44h estimate vs ~40h budget before offsets | High | High | Protect core, cut H then G then service health then runbook linking; quantify D-03 offsets (OI-02) | Open |
| R-02 | Product appears generic if differentiators are cut | Medium | High | Protect resolution gate and explainable similarity | Open |
| R-03 | Phase 2 approval/refinement ambiguity | High | High | Resolve OI-01; maintain approved/proposed labels | Open |
| R-04 | Severity/category enumerations delayed | Medium | Medium | Obtain OI-04/OI-06 decisions before schema/API freeze | Open |
| R-05 | Single-service cardinality conflicts with actual workflow | Medium | Medium | Resolve OI-05 before final data model | Open |
| R-06 | Recurrence semantics unclear when current incident has no cause | Medium | Medium | Resolve OI-07 and test explicit rule | Open |
| R-07 | Hosting provider or evaluation access not decided | Medium | High | Resolve OI-10; test public access before deadline | Open |
| R-08 | Atlas transaction capability not configured | Medium | High | Confirm Atlas replica set and transaction behaviour early | Open |
| R-09 | Similarity factor weights produce unhelpful rankings | Medium | High | Deterministic fixtures, explain weights, no accuracy claim | Open |
| R-10 | Audit trail can diverge from incident update without atomicity | Medium | High | Use transaction/conditional write and failure tests | Open |
| R-11 | Embedded timeline/actions grow beyond document bounds | Medium | Medium | Bound arrays for MVP; revisit separate collection if growth occurs | Open |
| R-12 | JWT storage choice creates XSS/CSRF exposure | Medium | High | Make token transport decision and test chosen mitigations | Open |
| R-13 | Service permissions ambiguous | High | Medium | OI-12; temporary Admin-only write policy | Open |
| R-14 | Simulated seed data mistaken for real operational data | Low | High | Label records, list in README and demo | Open |
| R-15 | Scope creep consumes testing/deployment time | High | High | Apply SCR-001..004 and cut order | Open |
