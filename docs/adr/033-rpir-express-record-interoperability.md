# ADR 033: RPIR Express record interoperability

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.1, 2026-12-16
- **Authored:** 2026-12-16
- **Decision date:** 2026-12-22
- **Author:** RPIR Plan coordinator
- **Agreement evidence:** Research revision 5 records the engineer's choices to retain the four numbered lifecycle records and enable standard RPIR to pick them up if Express fails or direction changes. The engineer also selected one confirmation for the Express run, not automatic transfer to the manual coordinators. The contract below proposes how to retain those choices without fabricating a standard phase invocation. The engineer's deliberate 2026-12-22 RPIR Implement invocation with approved Plan `docs/copilot/054-adr-signoff-repeat-failure/001-implementation-plan.md` v1.4 signs off this exact Proposed v0.1 preimage under the effective exact-snapshot policy. Only the permitted status/date/agreement metadata changed; the decision text and substantive version are unchanged.
- **Affected systems:** Shared lifecycle records, evidence and predecessor admission; Express production of those records and handback to the existing coordinators.

## Context and problem

An engineer must not have to start from scratch when an Express run encounters a missing capability, material decision or change of direction. Manual RPIR normally inspects a physical predecessor and obtains approval from deliberate receiving-role invocation. A self-authored “approved” label on an Express record does not establish that a human inspected it or invoked a standard coordinator. Shared record semantics let the workflows interoperate if approval basis, state and actual lineage remain distinguishable.

## Decision and conditions

### D1 - Produce canonical records with attributable evidence and unchanged states

- **Choice and rationale:** Express writes and reads back the same four standard numbered record kinds in the verified topic, with direct same-folder links and substantive versions. It records the producer, the real engineer-confirmed request evidence and material bounds, and how the run and exact Plans relate to it. Downstream records link the inspected evidence rather than repeating it or inventing human approval of a later Plan. Records may be short but retain required Work Item gates, markers, validation, checkpoint dispositions and approval limitations. At a genuine pause maintain one eligible `Interim` report per exact Plan; finalize only on delivery completion or an engineer-directed end, including a partial end. Preserve finalized reports. An Express reviewer is independent and read-only; Express can record acceptance only after a verified saved clean Review supported by separate review evidence. An in-scope correction preserves the original Plan and criteria and produces a new finalized report and a fresh independent Review.
- **Alternatives:** Express-only files require migration/re-entry and discard established mechanics. Treating every local file or finding as authority makes interruption and Review unsafe. Using existing records with producer/authority evidence preserves provenance without a parallel schema or registry.
- **Agreement and conditions:** The engineer selected shared records and takeover in Research; precise provenance, state rules and in-run correction implement the selected one-session workflow and are Proposed. Applies to Work Items 1-3. Retain [ADR 028 D1](028-implement-continuation-and-single-report.md) (Accepted v0.1) for report handling and [ADR 009 D2](009-rpir-handoff-reliability.md) (Accepted v0.1) for correction evidence and unresolved findings. The departure from manual in-run correction is scoped to Express under [ADR 032 D2-D3](032-rpir-express-workflow-and-authority.md).

### D2 - Reuse eligible predecessors through deliberate standard RPIR entry

- **Choice and rationale:** The last eligible physical record determines the handback route, not its age or producer. The engineer selects and deliberately invokes the appropriate existing receiving coordinator. That coordinator independently checks the actual identity, lineage, substantive version, eligibility, authority and freshness. An eligible Express Research brief supports standard Plan. A saved eligible Express Plan supports standard Implement, with the receiving request supplying approval of the inspected Plan for that pass; Express confirmation is evidence of the previous run, not a substitute. For an eligible `Interim` report on that same exact Plan, Implement can inspect the partial evidence and reuse it in place when compatible with the requested scope and authorized approval basis, preserving the original Express provenance. `Interim` cannot admit standard Review. A verified `Finalized` report with complete Plan/Research lineage may admit standard Review after deliberate invocation; verify authority for the reviewed delivery against the Express evidence and bounded Plan, without requiring a fictional past manual Implement invocation. Original-criteria remediation needs the original Plan and linked Review; changed scope follows standard RPIR planning/research as appropriate.
- **Alternatives:** Requiring a second Research/Plan for all Express work loses the intended recovery path. Automatically transferring to a standard coordinator, or trusting an Express label as manual approval, breaks [ADR 022 D1-D2](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md), Accepted v0.3.
- **Agreement and conditions:** Standard takeover is selected; the admission map and basis are Proposed. Applies to Work Items 1-3. Hold any dependent effect when record identity, provenance, approval, state or prior effects cannot be established. Do not create an exception to exact ADR agreement or to the normal state requirements. No retroactive approval, rewriting finalized history, fabricated rejection, or special transfer command.

## Consequences and verification

Standard entries stay manual. The shared lifecycle contract needs only the Express provenance and eligibility bridge; policy effective at each request controls, and edits do not upgrade an active session. Use authored negative cases for an unconfirmed run, missing provenance/lineage, stale Plan, wrong receiver and an `Interim` report offered for Review. Actual admission and interpretation have to be observed in an authorized runtime handback; authored structure alone does not prove them.

## References and implementation binding

- [Research brief 001](../copilot/051-lightweight-autonomous-task-workflow/001-research-brief.md), revision 5, 2026-12-16, “Intent and discovery” and “Records and acceptance” under “ADR inputs and remaining gaps” (local evidence).
- [Associated implementation Plan 001](../copilot/051-lightweight-autonomous-task-workflow/001-implementation-plan.md), v0.2, 2026-12-16 (local); sole delivery hierarchy. D1-D2 bind to the Work Items above.
- **Exact sign-off:** The engineer's deliberate standard RPIR Implement request with the inspected Plan visibly binding this complete Proposed v0.1 snapshot supplies exact sign-off under already-effective policy; only the Implement coordinator separately records and reads back the allowed metadata before dependent source effects. No live invocation, source effect or delivery acceptance is granted by this Proposed record.
