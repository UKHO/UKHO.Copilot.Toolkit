# ADR 036: Plan-bounded corrections to Accepted ADR records

## Record metadata

- **Status:** Accepted.
- **Substantive version:** v0.3, 2026-12-22.
- **Authored:** 2026-12-22.
- **Decision date:** 2026-12-22.
- **Author:** RPIR Plan coordinator.
- **Decision participants and roles:** The engineer selected correction of Accepted ADRs for this plan on 2026-12-22. No additional decision authority or approval matrix is established.
- **Agreement evidence:** The engineer's direct Plan-stage direction, “Accepted ADR need to be updated/corrected during this plan,” selects inclusion of the accepted-record corrections in the associated Plan. This is not an Implement invocation, exact-ADR sign-off or persisted Accepted state for this ADR. The engineer's deliberate 2026-12-22 RPIR Implement invocation with approved Plan `docs/copilot/054-adr-signoff-repeat-failure/001-implementation-plan.md` v1.4 signs off this exact Proposed v0.3 preimage under the effective exact-snapshot policy. Only the permitted status/date/agreement metadata changed; the decision text and substantive version are unchanged.
- **Affected systems:** The listed Markdown ADR records in `docs/adr/` and the bounded RPIR plan-to-implementation handoff for those corrections.
- **Related decisions:** [ADR 005](005-implement-invocation-adr-sign-off.md) defines exact-Proposed-snapshot sign-off; [ADR 028](028-implement-continuation-and-single-report.md) contains an additive status-clarification example. Neither establishes general authority to revise Accepted ADRs.
- **Source revisions:** [Research brief 054 v1.3](../copilot/054-adr-signoff-repeat-failure/001-research-brief.md) records the audit and correction recommendation. The engineer's Plan-stage direction on 2026-12-22 selects the Accepted-record corrections.

## Context and problem

Research brief 054 audited ADRs 001–035 and found stale proposal-era wording, outdated cross-record status descriptions, broken internal Skill links and malformed table separators. Eight records still have Proposed status; other audited records are already Accepted. The engineer has confirmed that ADRs 001–035 are accepted from their perspective and has directed that Accepted ADRs be corrected within this plan.

An ADR records a decision at a point in time. Correcting its current status description or mechanical formatting must not erase the decision's history, alter its rationale, invent its original decision date, or imply that a later decision retroactively changed it. ADR 028 demonstrates an appended status clarification, but that example alone is not general authority. This ADR proposes a route bounded to the exact records and correction types in the associated Plan.

## Decision and conditions

### D1 — Treat Accepted ADRs as point-in-time decisions

- **Choice and rationale:** Accepted records preserve the decision agreed at that point in time. A later change is a separate decision linked to the earlier record; it does not erase the earlier rationale or make historical acceptance proof of current applicability. Changed applicability affects dependent work only, not unrelated work.
- **Realistic alternatives and reasoning:** Treating acceptance as permanent current applicability would hide later decisions and misstate historical records. Rewriting the earlier decision to match a later one would destroy the original rationale. Separate linked decisions preserve both chronology and traceability.
- **Actual selection or pending state:** Research brief 054 v1.3 records the engineer's selection of this point-in-time model and confirms that ADRs 001–035 are accepted from their perspective. The policy interpretation is proposed here for exact-record coverage; no historical date or runtime event is inferred.
- **Conditions and affected Work Items:** Bind D1 to this exact ADR path, section, substantive version v0.3, Proposed state, the Research-recorded selection and its conditions. WI-2 aligns durable guidance; WI-3 applies the rule in status clarifications. Do not invent a universal `Superseded` status or imply that a later decision retroactively changes an earlier one.

### D2 — Permit only the associated Plan's bounded, history-preserving ADR corrections

- **Choice and rationale:** Under the associated approved Plan, correct only the listed ADR status descriptions, cross-record status references, internal Skill link targets and ADR 034 table separators. Keep the existing decision, rationale, alternatives, conditions, original dates and history intact. Add a dated status clarification where proposal-era wording needs context; make only the explicitly listed status-label, link-target and table-separator repairs. The Plan remains the sole delivery hierarchy and acceptance authority.
- **Realistic alternatives and reasoning:** Leaving the audited Accepted ADRs unchanged would not deliver the engineer-selected correction scope. Rewriting decision prose or replacing original dates would damage historical evidence and is not acceptable. The bounded correction route addresses the observed defects without establishing a general permission to rewrite Accepted ADRs.
- **Actual selection or pending state:** The engineer selected the need to update/correct Accepted ADRs during this plan on 2026-12-22. The exact file-level method is proposed here and remains pending the qualifying exact-snapshot Implement sign-off and separate guarded metadata recording.
- **Conditions and affected Work Items:** Bind D2 to this exact ADR path, section, substantive version v0.3, Proposed state, the engineer's direction and the affected Work Items. WI-3 and WI-4 are limited to this Plan's enumerated record paths and changes. Preserve all original decision content and dates; a clarification's date is its actual edit date and does not assert an original decision date. Inspect each exact preimage, save without overwriting, read back the complete file, and verify that the diff contains only the permitted correction. A mismatch, conflict, unavailable record or denial holds that record's edit; do not use an alternate path or infer permission. Continue independent authorized work. This ADR grants no ongoing or general authority for future Accepted-record changes.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
| --- | --- | --- | --- |
| Treat Accepted as permanent current applicability | Keeps a single apparent state | Hides later decisions and can misstate historical records | Rejected; preserve decision chronology |
| Rewrite historical decisions to match later choices | May make current direction appear uniform | Erases original rationale and can imply retroactive agreement | Rejected |
| Preserve point-in-time decisions and record later changes separately with links | Retains decision history and makes later applicability traceable | Requires clear relationships and continued separation of old and new decisions | Selected in Research; proposed as D1 |
| Leave audited Accepted ADR defects unchanged | Preserves current files exactly | Fails the engineer-selected correction scope | Not selected for this Plan |
| Correct only the exact audited defects under this Plan | Addresses the identified status, cross-reference, link and table defects with bounded per-file safeguards | Requires exact Plan binding, per-file preimage/readback and a narrow exception rather than a general rule | Selected scope; exact correction method proposed as D2 |

## Consequences

- **Benefits:** The audited corrections can be delivered without rewriting the underlying decisions or conflating historical agreement with current applicability. Later decisions remain traceable without erasing earlier rationale.
- **Risks and technical debt:** This scoped route does not establish a reusable Toolkit-wide amendment policy. Static text and file comparisons cannot prove historical runtime behavior or original decision dates.
- **Operational impact:** The work is limited to the exact ADR files and changes named in the associated Plan. No tool, permission, workflow role, general authority, external effect or lifecycle transition is added.
- **Reversibility and recovery constraints:** Preserve original decision history. If a correction cannot be verified or exceeds the approved diff, stop that file's edit and report the gap; do not silently revert or broaden scope.
- **Dependencies:** The exact approved Plan, a qualifying Implement request under policy effective before invocation, the separate exact-ADR status recording safeguards, and per-record preimage/readback verification.

## Standards and practice alignment

The repository uses numbered Markdown records in `docs/adr/` and the ADR template at `.github/skills/rpir-architecture-decision-records/templates/adr.md`. ADR 028 supplies an existing additive clarification example, not general amendment authority. No enterprise approval matrix, universal amendment policy or special renderer is established.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
| --- | --- | --- | --- | --- |
| Exact-snapshot sign-off and metadata persistence | WI-2's dependent decision guidance and WI-3/WI-4 corrections | Engineer and Implement coordinator under existing safeguards | Deliberate Implement request with the inspected approved Plan visibly binding both Proposed decisions in this v0.3 snapshot; separately verify applicable conditions, save only allowed metadata and read back fully | Pending; no Accepted state or write authority claimed |
| Individual record identity, current content and edit permission | Each affected ADR file | Implement coordinator and assigned implementation worker within approved scope | Reinspect the exact file and allowed diff before each edit; stop only that file's edit if identity, freshness or permission is unresolved | Checked per file during delivery |

## References and implementation binding

- [Research brief 054 v1.3](../copilot/054-adr-signoff-repeat-failure/001-research-brief.md), especially “ADR inputs and remaining gaps” and “Recommendation and validation.”
- **Associated Plan:** [001-implementation-plan.md](../copilot/054-adr-signoff-repeat-failure/001-implementation-plan.md), version 1.4; the Plan owns the sole delivery hierarchy, enumerated corrections and acceptance criteria.
- **Coverage binding:** D1 → Plan WI-2 and WI-3. D2 → Plan WI-3 and WI-4. The Plan binds this exact path, each identifiable section, substantive version v0.3, Proposed state, actual agreement evidence, conditions and affected Work Items.
- **Renderer or consumer convention:** Existing numbered Markdown ADR convention; no special renderer.

This Proposed ADR is supplementary. It is not a canonical RPIR predecessor, approval, phase transition, implementation authorization, general ADR authorship grant or delivery acceptance. Only a qualifying exact-snapshot Implement request and separately verified metadata recording can establish its Accepted state under the applicable lifecycle safeguards.
