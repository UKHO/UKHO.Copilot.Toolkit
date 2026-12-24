---
description: "Template for a prospective RPIR Research brief"
---

# Research brief

## Authoring guidance

Use the [Documentation Writing Skill](../rpir-documentation-writing/SKILL.md) for layout; this template owns the required Research content. Keep the current understanding, not a running discovery/Q&A history or per-answer change account. Omit irrelevant fields rather than fill empty headings.

Follow the [Research intent-discovery method](./references/research-intent-discovery.md), including for detailed, apparently factual or solution-led requests; develop consequential reasoning rather than treating a dimension list, formatted paraphrase or question count as proof of understanding. Record actual acknowledgment or explicit deferral, not an emitted readback as consent. Silence, uncertainty, prompt clarity or generic “keep going” pressure is not confirmation or deferral. A truthfully provisional brief is valid evidence, not a transition approval; unresolved questions do not suppress eligible persistence or authorize broader pre-acknowledgment work. Initial investigability is distinct from technical readiness, and neither grants Research Plan-owned outcome, scope, acceptance or hierarchy. Use the [shared reader-facing rule](../rpir-lifecycle-core/SKILL.md#reader-facing-outputs) for plain English, concise chat, links and evidence that may not be omitted.

For readiness, connect proportionate feasibility investigation pursued, realistic alternatives and trade-offs, recommendation, and actual engineer direction, including qualified or nonrecommended answers. Establish an evidence-supported viable mechanism and decision-critical feasibility before presenting the technical conclusion as ready for delivery conversion. Unestablished essential feasibility or mechanism, architectural or not, is unfinished Research: identify affected effects and a supported evidence route, not a ready implementation task. For each material carry-forward, explain what was investigated, why it reasonably remains, the downstream consequence and supported resolution route. Identify the supported mechanism it tests; execution-dependent, newly exposed or permission-limited facts may reasonably remain, but a bounded route alone does not justify accessible essential research left undone. Neither proof that prior discovery was impossible nor zero unknowns is required. Do not substitute a recommendation for an answer or invent certainty; no exhaustive prototype, investigation quota, second register or new approval gate is required. Preserve intake limits and Plan-owned scope/acceptance/hierarchy. Correct supported issues in this eligible working brief and recheck the correction; do not rewrite historical records or downstream source.

Resolve foreseeable engineer-owned architectural choices where practicable. For each choice, record cited drivers/rationale, realistic alternatives and reasoning, actual engineer selection or explicit pending state, conditions, likely affected work, and existing ADR evidence/gaps. Distinguish unresolved architectural choices from factual unknowns; do not present an unresolved architectural choice as a factual unknown. Do not treat a complete Proposed ADR as missing decision content merely because sign-off is pending. For each material factual gap, give current evidence, consequence, and a supported next check/acquisition route; the Plan records the bounded per-Work-Item route when the fact remains material at planning. The Plan adds planning discoveries, verifies existing/grouped coverage without duplicates or hidden individual choices, and binds inspected ADR path/ID, section, substantive version/snapshot, state, actual agreement/conditions and affected Work Item IDs. Research identifies likely work, not a formal hierarchy. If no architectural choices are identified, give an evidence-supported routine-only disposition. Reuse answers/citations rather than repeat questions. The shared [coverage map](../rpir-architecture-decision-records/references/research-input-coverage.md) guides relevant inputs, not a field quota. Proportionality controls detail, not architectural coverage, even for small reversible spikes. Topology, frontend technology/toolchain baselines, public numeric contracts and security/data boundaries are architecture examples; dependency/test-framework changes require context. Naming, helper extraction and architecture-preserving repairs remain routine coding without ADR reference. Resolve material classification ambiguity with the engineer using evidence. Attribute statements, label assumptions and record unknowns with dependent effects and resolution routes, not invented coverage or a phase-wide veto. Preserve discovery/acknowledgment or explicit-deferral limits; this handover grants no early investigation or ADR authorship. Plan alone owns authorized associated Proposed drafts and the formal delivery hierarchy under the [ADR capability](../rpir-architecture-decision-records/SKILL.md).

Before acknowledgment, absent explicit deferral, allow operating/context reads and supplied examples only, plus question-supporting lookups that state the uncertainty and next-question purpose before execution, bound the source/search, and stop to return to dialogue. Do not broaden into factual/solution search, delegation, implementation comparison or substantive solution advice. End the turn and wait for a pending material answer or readback acknowledgment; eligible truthful brief persistence remains allowed under existing lifecycle guards, not as a reason to continue investigation.

Do not invent local paths for other sources. Keep provenance within what is actually exposed; never record an absolute or user-specific path. Call a session identifier a session identifier, not a chat ID. Optional status bookkeeping is not authority; preserve agreed substantive versions and finalized reports.

**Output skeleton**

## Answer and scope

- **Current understanding and answer:** `<agreed problem, intended outcome, concrete example/boundary, supplied constraints and evidence-based conclusion; distinguish engineer statements from inference and label provisional understanding>`.
- **Boundaries and unknowns:** `<included/excluded investigation, material assumptions and what remains unproved with affected work and next route>`.
- **Provenance:** `<initiating deliberate rpir-research invocation or natural-language request under already-effective policy, actual channel/locator, established contextual or appended objective with qualifications, verified RPIR Research role and inspected sources; ask for a genuinely missing objective, no invented predecessor>`. Entry starts discovery with no predecessor sign-off and cannot acknowledge the later readback or defer discovery; loading, picker selection, quote, worker/tool output, automatic continuation and unsent text are not invocation. Role mismatch needs manual receiving selection, not impersonation/automatic delegation; edits do not self-upgrade the session. Follow the [core entry contract](../rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority).

## Chat/session provenance (optional)

- **Client:** `<client value as exposed in agent context, or "not exposed">`.
- **Session identifier:** `<session identifier exactly as exposed in agent context, or "not exposed">`.
- **Session-store-relative folder locator:** `<relative locator such as "session-state/<id>/" if exposed in agent context, or "not exposed">`.

Record each value only if it is exposed in agent context; otherwise write `not exposed`. Never record an absolute or user-specific path. Call it a session identifier, not a chat ID.

## Intent and discovery

- **Actual direction and conditions:** `<material qualified or nonrecommended selections and their conditions; keep recommendation distinct from the answer, not a conversation history>`.
- **Alternative framing:** `<when material: resulting retained/revised objective or unresolved direction and consequence; the method still requires a labelled hypothesis, brief probe and engineer direction choice before deeper exploration, not a reconstructed conversation>`.
- **Acknowledgment or deferral:** `<actual engineer acknowledgment/correction and reconciled interpretation, pending acknowledgment, or actual explicit engineer-directed deferral with its provisional objective and scope/timing; sending a readback is not acknowledgment; never label provisional understanding confirmed>`.

## Evidence and reasoning

| Fact or observation | Source | Relevance / limitation |
| --- | --- | --- |
| `<observed fact>` | `<file, symbol, result or cited source>` | `<implication and limits>` |

- **Patterns and options:** `<reusable components, material alternatives and trade-offs; omit irrelevant options>`.
- **Assumptions and risks:** `<what is inferred, what would change the recommendation and relevant security/compatibility constraints>`.

### ADR inputs and remaining gaps

- **Readiness evidence:** `<cited proportionate feasibility investigation pursued; realistic alternatives and trade-offs; recommendation distinct from actual engineer direction, including qualified or nonrecommended answers; supported viable mechanism and decision-critical feasibility; any unfinished essential feasibility/mechanism, affected effects and evidence route; for each material carry-forward, what was investigated, why it reasonably remains, the supported mechanism it tests, downstream consequence and resolution route; distinguish execution-dependent, newly exposed or permission-limited residual facts from accessible essential research left undone>`.
- **Architectural choices and remaining gaps:** `<each choice's cited drivers/rationale, realistic alternatives and reasoning, actual selection or explicit pending state, conditions, likely affected work and ADR evidence/gaps; distinguish choices from factual unknowns; a complete Proposed ADR is not missing decision content because sign-off is pending; for each material factual gap, current evidence, consequence and supported next check/acquisition route; Plan-owned per-Work-Item routes and formal hierarchy; routine-only disposition if supported by evidence>`.

## Recommendation and validation

- **Recommended approach:** `<evidence-supported viable mechanism, decision-critical feasibility, realistic alternatives and expected benefit; distinguish actual engineer selections and conditions from this recommendation. If essential feasibility remains unestablished, state unfinished Research, affected effects and evidence route instead of ready delivery work; not implementation approval>`.
- **Checks:** `<performed results, failed, unavailable and not-run evidence as applicable; do not imply static inspection establishes runtime behavior>`.
- **Questions:** `<genuine material decisions or factual uncertainties with affected effects and supported next-step advice; use rpir-agent-question-resolution and its template for every engineer-facing question in every phase. Capture actual acknowledgment or explicit engineer-directed deferral as above, not approval>`.

## Identity, physical outcome and next action

- **Subject and version:** `<working Research identity and inspected substantive revision>`.
- **Lifecycle folder:** `<selected opened root and evidenced documentation root; reuse suitable docs/ or another established documentation directory, otherwise conditionally create docs/; verify/reuse or create its direct copilot/ parent and numbered topic under the lifecycle core. Preserve legacy verified folders>`.
- **Physical brief:** `<actual contained numbered Research path if saved, non-overwriting selection/collision resolution, effective permission, saved content and full readback; if absent or failed, state unfinished>`. Do not invent local paths for other sources. Research has no phase predecessor; its initiating request is provenance.
- **Transition:** `<select the Plan coordinator and deliberately send a Plan request with this inspected physical version; no publication-only approval>`. Optional status bookkeeping is not authority; preserve agreed substantive versions and finalized reports.
