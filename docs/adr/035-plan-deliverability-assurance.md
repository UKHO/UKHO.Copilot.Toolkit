# ADR 035: Require independent assurance before a Plan is offered as ready

| Field | Value |
|---|---|
| Status | Accepted |
| Substantive version | 0.1 |
| Authored | 2026-12-22 |
| Decision date | 2026-12-22 |
| Author | RPIR Plan coordinator |
| Participants | Engineer direction is recorded in the linked Research brief; individual identity is not recorded here |
| Agreement evidence | The engineer deliberately invoked RPIR Implement with `docs/copilot/053-rpir-plan-deliverability/001-implementation-plan.md` version 1.0, which binds this exact ADR 035 substantive version 0.1 Proposed preimage. The invocation records agreement to D1, subject to its stated conditions. |
| Affected systems | RPIR planning and Stage Assurance guidance |
| Related decisions | [ADR 009](009-rpir-handoff-reliability.md), [ADR 011](011-research-complete-technical-handoffs.md), [ADR 015](015-material-rpir-question-contract.md), [ADR 019](019-specialist-led-rpir-coordination.md), [ADR 021](021-test-protection-and-gating-strategy.md), [ADR 022](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md) |
| Source revisions | [Research brief revision 3](../copilot/053-rpir-plan-deliverability/001-research-brief.md); [implementation Plan version 1.0](../copilot/053-rpir-plan-deliverability/001-implementation-plan.md) |

## Context and problem

The Research brief documents failures in which a Plan omitted prerequisites, coupled files, or a supported route for a required check. The approved Plan's scope could not be silently expanded during Implement to repair those omissions. Existing guidance permits Stage Assurance but does not require an independent final assessment before a Plan is presented as ready. The current Stage Assurance guidance also describes assessment as useful when requested, not as a mandatory check for every ready Plan.

The engineer's direction, recorded in the Research brief, is to require an independent deliverability check of every Plan offered as ready, including amendments, and to repeat the check after delivery-relevant revisions. The check is an internal Plan activity; it must not become a new phase, delivery Review, or second approval.

## Decision and conditions

**D1 — Require independent deliverability assurance before presenting a Plan as ready.**

This ADR proposes that the Plan coordinator request the existing RPIR Stage Assurance role to assess the actual saved Plan version before offering any Plan as ready for engineer review. The Plan coordinator should use the existing role because its established read-only remit and checklist support this assessment; creating a new role would duplicate that route. This role reuse is the Plan's selected implementation approach, based on the Research recommendation and inspected repository guidance.

The assessment request must identify the exact saved Plan version, its inspected predecessor, applicable ADRs, relevant constraints, and supporting evidence. The reviewer must inspect those sources independently rather than rely only on the coordinator's summary. The assessment should cover prerequisites and sequence, availability of required people and inputs, executable validation routes, observable acceptance, coupled-file and checkpoint fit, approval language, and remaining decisions.

The Plan coordinator owns all findings and corrections. After any delivery-relevant change, the coordinator must send the revised version for an independent recheck of the findings and affected dependencies. A check of an earlier version does not establish readiness for a revised version. The final Plan handoff records the checked version and outcome; it does not create a separate approval or lifecycle record.

If Stage Assurance is unavailable or the coordinator cannot resolve a material finding, the coordinator must use the shared question-resolution method to ask one focused engineer question about the missing evidence or decision and its affected work. The coordinator must not claim readiness, substitute self-review, bypass a denial, or declare the Plan blocked. Independent permitted planning may continue. Only the engineer may declare the Plan blocked.

A check that legitimately requires the delivered change may remain pending only when the Plan specifies a supported execution route, how each result will be interpreted, and the in-scope responses. Interim drafts may be saved as unfinished without a readiness assessment. Historical Plans are not subject to retroactive checks or rewriting.

Stage Assurance remains read-only and advisory. Its findings do not approve or veto a Plan, authorize a phase transition, change scope, or grant command or edit authority. Research, Plan, Implement, and Review transitions remain deliberate and manual.

## Alternatives and reasoning

| Option | Benefits | Costs, risks, and disposition |
|---|---|---|
| Coordinator self-review or optional second opinion | Lowest coordination cost; permits rapid handoff. | Does not provide the required independent check for every Plan and may leave missing prerequisites or stale evidence undetected. Not selected. |
| Create a new deliverability-only specialist | Could provide a narrowly named reviewer. | Duplicates the existing Stage Assurance role and requires additional role configuration without evidence of a capability gap. Not selected. |
| Require the existing Stage Assurance role before every ready handoff | Meets the engineer's direction while reusing an existing read-only specialist and checklist. | Adds time to Plan completion and depends on reviewer availability. Unavailability or unresolved findings use the question-resolution route rather than a false readiness claim. Proposed. |

## Consequences

- Plan coordinators must account for the assessment and any correction/recheck before offering a Plan as ready.
- The final substantive Plan version and its outcome are traceable in the existing Plan handoff.
- Findings may require additional planning time. The assessment remains advice, not a separate approval or phase gate.
- Static guidance cannot prove that a live session dispatches an independent reviewer, that the reviewer is available, or that manual transitions are followed.
- A supported check that requires implementation can remain a bounded delivery-time observation; an essential missing executor, input, permission, or interpretation is not converted into a Plan task by this decision.

## Standards and practice alignment

This proposal complements [ADR 009](009-rpir-handoff-reliability.md#d1--evidence-backed-readiness-and-faithful-decision-reuse) on evidence-backed handoffs, [ADR 011](011-research-complete-technical-handoffs.md#d1--research-establishes-the-viable-mechanism-plan-formalizes-executable-delivery) on Research and Plan responsibilities, [ADR 019](019-specialist-led-rpir-coordination.md#d1--require-named-specialists-to-perform-significant-work) on named specialists, [ADR 015](015-material-rpir-question-contract.md#d1--ask-one-material-decision-at-a-time-using-a-structured-non-forcing-presentation) on material questions, [ADR 022](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md#d1---deliberate-manual-skill-invocation-is-an-additional-previous-phase-sign-off-route) on manual phase entry, and [ADR 021](021-test-protection-and-gating-strategy.md#d1---retain-mechanical-and-executable-automation-remove-authored-english-recognition) on mechanical automation. Those decisions do not themselves establish the mandatory assurance cadence in D1.

## Open items and decision conditions

| Item | Affected work | Resolution evidence or route | State |
|---|---|---|---|
| Runtime availability and independent dispatch of RPIR Stage Assurance | D1 and its dependent Plan guidance | Confirm through the actual supported role invocation when used; static repository checks cannot establish runtime availability or context separation. If unavailable, the Plan coordinator uses question resolution and does not present the Plan as ready. | Runtime fact not established by this ADR |

No material choice about ADR location, naming, or template remains: the Plan uses the repository's existing `docs/adr/` convention and template. At the time this statement was recorded, the ADR's decision remained Proposed pending the applicable agreement and status-recording safeguards; the record metadata now states Accepted.

## References and implementation binding

- Research evidence and the engineer's direction: [Research brief revision 3](../copilot/053-rpir-plan-deliverability/001-research-brief.md), especially “Intent and discovery,” “ADR inputs and remaining gaps,” and “Required check and correction loop.”
- Proposed delivery binding: [implementation Plan version 1.0](../copilot/053-rpir-plan-deliverability/001-implementation-plan.md), Work Item WI-1.
- The Plan binds D1 to this exact record, substantive version 0.1, Proposed state, and the agreement evidence above. Any required status update and its readback are separate from this proposal and follow the applicable RPIR lifecycle safeguards.

## Status clarification — 2026-12-22

The record metadata states **Accepted** for substantive version 0.1. References above to this ADR as `Proposed`, to the proposal or pending status recording, and to its pre-sign-off state remain historical and do not describe the current status. Acceptance records a decision at a point in time: later changes belong in separate linked ADRs, do not imply a universal `Superseded` status, and do not block unrelated work solely because applicability changed. This clarification changes no decision, condition, substantive version, or historical date. The date here is the clarification edit date.
