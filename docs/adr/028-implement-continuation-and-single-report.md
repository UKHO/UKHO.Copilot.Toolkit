# ADR 028: Implement continuation and one working report per Plan

## Record metadata

- **Status:** Accepted.
- **Substantive version:** v0.1, 2026-12-11.
- **Authored:** 2026-12-11.
- **Decision date:** 2026-12-11.
- **Author:** GitHub Copilot, acting as the active Plan coordinator.
- **Decision participants and roles:** The engineer supplied the requirements recorded in Research. The Plan coordinator proposes the detailed lifecycle contract; no additional decision authority or approval body is evidenced.
- **Agreement evidence:** The engineer deliberately invoked `/rpir-implement` on 2026-12-11 with the inspected approved physical Plan v0.1, which binds this complete ADR 028 D1 Proposed v0.1 preimage. The engineer's selected outcome and conditions are recorded in Research brief v1.0 and the Plan; the Plan resolves finalized-only Review admission as the necessary consequence for preserving a frozen Review snapshot.
- **Affected systems:** Toolkit Implement and Review guidance, shared RPIR lifecycle policy, implementation-report schema, assurance scenarios, contract verification, regression tests, and RPIR user guidance.
- **Related decisions:** [ADR 001](001-upfront-adrs-and-work-item-commits.md), Proposed v0.1, establishes architectural coverage and Work Item checkpoint planning, not report reuse. [ADR 009](009-rpir-handoff-reliability.md), Accepted v0.1, establishes correction and fresh evidence, not an interim-report lifecycle. [ADR 010](010-concise-rpir-output-contract.md), Accepted v0.1, establishes concise phase-owned outputs and preservation of finalized records, not mutable working reports. [ADR 022](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md), Accepted v0.3, establishes manual transitions and correction lineage, not report finalization.
- **Source revisions:** [Research brief](../copilot/045-implement-continuation-and-single-report/001-research-brief.md), v1.0, 2026-12-11; associated [implementation Plan](../copilot/045-implement-continuation-and-single-report/001-implementation-plan.md), working v0.1, 2026-12-11.

## Context and problem

The Research brief reports that Implement sometimes stops at Work Item boundaries and creates multiple implementation reports for one Plan. Its repository evidence shows the authored loop already proceeds to the next unit, while per-Work-Item close-out is substantial, “checkpoint” refers both to Git commits and partial reports, and the report handoff calls for a fresh numbered record without defining when it should be written. These observations plausibly contribute to the symptoms; no affected-run example, transcript, or loaded-guidance version was available to establish the actual runtime trigger.

The engineer's recorded direction is to continue through routine Work Item boundaries without a report or “continue?” prompt, write a report only when delivery genuinely stops or completes, and update an existing interim report in place when work resumes. Review freezes the inspected report version, and finalized lifecycle records are preserved. Therefore a working report must be distinguishable from a finalized report, and Review must not admit a report that is expected to change on resume.

This is a public lifecycle contract because it changes record creation, mutation, finalization, and Review admission. The associated Plan remains the sole delivery hierarchy and acceptance authority.

## Decision and conditions

### D1 — Continue routine work and maintain one active working report per exact Plan

- **Choice and rationale:** At a routine Work Item boundary, complete the required gate, existing Plan-marker tracking, and applicable Git checkpoint disposition, then select the next eligible unit in the same delivery pass. Do not write a report or ask whether to continue solely because a Work Item ended. Reserve “checkpoint” for a local Git commit; call a report written before finalization an “interim report.”
- **Report creation and reuse:** Create a numbered implementation report only at the first genuine stop or Plan completion, bound to the exact approved Plan version. For one exact Plan, maintain at most one eligible, unfinalized working report. On resumption, inspect and update that same report in place with preimage, save, and full-readback safeguards. Allocate another report only if no eligible working report exists, or the prior report is finalized and a distinct delivery pass begins. Ambiguous identity or conflicting edits hold only the report write; never select by recency or silently overwrite.
- **Genuine stop and finalization:** A genuine stop is Plan completion, an engineer-directed pause, a pending material decision with no independent permitted work remaining, or no useful permitted route remaining. A hold on one effect is not a stop while independent permitted work remains. Plan completion and an engineer-directed end to delivery finalize the report; a pause or unresolved stop produces an interim report. The report schema identifies the state as `Interim` or `Finalized`. A later pass after an early finalized outcome uses a new report and does not rewrite the finalized record.
- **Review and lineage:** Review admits only a `Finalized` report. A Review request against an `Interim` report is clarified and held; an engineer who wants Review of a partial outcome first directs Implement to end delivery, which finalizes that partial report. Original-criteria Review correction uses fresh implementation evidence in a new report under the original Plan and retains the Review context. A material replan binds subsequent delivery to the new approved Plan. No finalized report is revised.
- **Realistic alternatives and reasoning:** Adding “continue” emphasis alone leaves the fresh-report trigger and mutable-report conflict unresolved. Reporting only at Plan completion loses evidence at a genuine pause. Creating an immutable report for every stop preserves each snapshot but reproduces the duplicate reports the engineer rejected and conflicts with updating the existing interim report. A single mutable interim report per Plan, finalized only at completion or an explicit early end, matches the recorded direction while keeping Review-bound and finalized evidence stable.
- **Actual selection or pending state:** The Research brief records the engineer's selection of the one-working-report approach and the update-on-resume condition. Finalized-only Review admission is the necessary lifecycle consequence of updating interim reports in place and preserving the frozen Review snapshot; the Plan resolves this derived rule, and this Proposed ADR makes it explicit. This exact ADR remains Proposed until any eligible exact-snapshot sign-off and separately verified recording.
- **Conditions and affected Work Items:** The associated Plan binds D1 to its Work Items 1–3. Preserve existing authority for Plan-marker updates, conditional Git checkpoints, manual transitions, exact Plan identity, non-overwriting saves, direct lineage, independent Review, and in-scope original-criteria correction. Do not claim that authored wording guarantees runtime continuation or prevents context, turn, or delegation limits from ending a pass.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
| --- | --- | --- | --- |
| Add continuation emphasis only | Small wording change; existing loop already selects the next unit | Does not define report timing, reuse, or interim/final Review eligibility | Not selected; leaves the reported duplicate-report mechanism unresolved |
| Write reports only at Plan completion | Avoids interim report churn | Loses durable evidence when delivery genuinely stops | Not selected; conflicts with the recorded requirement to report genuine stops |
| Create a new immutable report at every genuine stop | Preserves each temporary snapshot | Produces multiple reports for one Plan and cannot update the existing interim report on resume | Not selected; conflicts with the engineer's recorded direction |
| Maintain one interim report per exact Plan and finalize at completion or explicit early end | Reuses the existing report on resume and keeps Review-bound/finalized records stable | Requires explicit stop/finalization states, guarded in-place updates, and Review admission checks | Proposed; best matches the recorded outcome and existing lineage safeguards |

## Consequences

- **Benefits:** Routine Work Item completion is no longer a report or turn boundary by itself; resumed delivery can maintain one current interim account for its Plan. These are intended effects, not measured runtime outcomes.
- **Risks and technical debt:** Authors must distinguish an interim pause from an engineer-directed end to delivery. Incorrect finalization could either freeze temporary evidence or permit mutation after Review. Static and scenario checks cannot prove live behavior.
- **Operational impact:** Existing roles, tools, manual transitions, Plan-marker rules, and conditional Git checkpoint ownership remain unchanged. Review may require clarification when given an interim report.
- **Reversibility and recovery constraints:** Correct an interim report only after inspecting its exact Plan binding and unchanged preimage; preserve finalized reports and their Review lineage. Resolve ambiguous or conflicting candidates without overwriting or choosing a newer record.
- **Dependencies:** Existing Implement/Review ownership, report save/readback safeguards, Plan identity, lifecycle lineage, and the associated Plan's validation. No dependency, runtime service, or new tool is introduced.

## Standards and practice alignment

Uses the inspected consumer convention of numbered Markdown ADRs in `docs/adr/` and the self-contained template at `.github/skills/rpir-architecture-decision-records/templates/adr.md`. No external standard, enterprise approval matrix, special renderer, or new status convention is claimed.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
| --- | --- | --- | --- | --- |
| Exact-snapshot ADR sign-off and persisted status | Only effects dependent on this architectural decision | Engineer; Implement coordinator for metadata-only recording | A qualifying deliberate Implement request with the inspected approved Plan visibly binding this complete Proposed v0.1; separately inspect authority, conditions, permission, and conflicts, then perform permitted metadata save and full readback | Proposed; no sign-off or persistence asserted |
| Runtime cause and effectiveness | Runtime behavior claims only | Engineer for any separately authorized observation | Obtain an appropriately authorized, sanitized run trace with loaded-guidance version; do not infer causation or effectiveness from this authored delivery | Unverified; outside this Plan's acceptance |

## References and implementation binding

- [Research brief v1.0](../copilot/045-implement-continuation-and-single-report/001-research-brief.md), 2026-12-11, especially “Intent and discovery,” “Architectural choice,” and “Recommendation and validation.”
- **Associated Plan:** [001-implementation-plan.md](../copilot/045-implement-continuation-and-single-report/001-implementation-plan.md), working substantive v0.1, 2026-12-11; the Plan is the sole delivery hierarchy and acceptance authority.
- **Coverage binding:** D1, this complete Proposed substantive v0.1 snapshot → Work Items 1–3. The Plan binds this path, D1, inspected snapshot, Proposed state, Research-recorded selection/conditions, and affected Work Items. Related ADRs 001, 009, 010, and 022 are context, not additional coverage or sign-off targets.
- **Renderer or consumer convention:** Existing numbered Markdown `docs/adr/` convention; no special renderer or additional governance requirement established.

This Proposed record does not authorize implementation, Git effects, publication, Review acceptance, or runtime evaluation. Only a qualifying deliberate Implement request under policy effective before invocation can sign off this exact visibly bound snapshot; only the separately guarded Implement-coordinator effect can record status metadata. Preserve this decision text and accepted history.

## Status clarification — 2026-12-14

ADR 028 D1, substantive version v0.1, is **Accepted** as of 2026-12-11. The references to `Proposed` in the decision body, alternatives table, open-items table, and closing paragraph describe the pre-sign-off snapshot. They are retained as history and do not state the current status.

The 2026-12-11 Implement request with the inspected [Plan v0.1](../copilot/045-implement-continuation-and-single-report/001-implementation-plan.md) signed off that exact snapshot. The [implementation report](../copilot/045-implement-continuation-and-single-report/001-implementation-report.md) records that the Accepted status, decision date, and agreement evidence were saved and read back separately. This clarification changes neither the decision nor its conditions and does not constitute delivery acceptance.
