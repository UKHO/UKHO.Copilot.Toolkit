# ADR 032: RPIR Express workflow and authority

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.2, 2026-12-16
- **Authored:** 2026-12-16
- **Decision date:** 2026-12-22
- **Author:** RPIR Plan coordinator
- **Agreement evidence:** Research revision 5 records the engineer's choices to build a separate workflow in the Toolkit, name it **RPIR Express**, let engineers choose tasks without a size veto, use one confirmed readback to authorize the run, and retain normal local checkpoints. On 2026-12-16, in the receiving Plan chat, the engineer approved the separate coordinator and hidden Skill as an exception and clarified that agents should be visible when engineers need to select them, not because of a fixed count. The detailed implementation contract below is Proposed; that answer is not a sign-off of this exact snapshot or authorization to implement or run Express. The engineer's deliberate 2026-12-22 RPIR Implement invocation with approved Plan `docs/copilot/054-adr-signoff-repeat-failure/001-implementation-plan.md` v1.4 signs off this exact Proposed v0.2 preimage under the effective exact-snapshot policy. Only the permitted status/date/agreement metadata changed; the decision text and substantive version are unchanged.
- **Affected systems:** Toolkit agent discovery, model profile, worker and command routing, lifecycle authority, checkpoint contract and user guidance.

## Context and problem

Standard RPIR deliberately stops for a human handoff between Research, Plan, Implement and Review. Engineers sometimes want the same evidence and independent review without routine intervention once the task is understood. Using the same coordinators for both would put two meanings on their manual entry, approval and correction rules. Task selection belongs to the engineer; limits come from actual scope, evidence and permissions, not a coordinator's estimate of task size.

## Decision and conditions

### D1 - Add one directly selectable coordinator

- **Choice and rationale:** Add `express.agent.md` as **RPIR Express**, with the hidden, model-invocable `rpir-express-workflow` Skill. Engineers deliberately select the agent and send a task. Keep the four manual phase coordinators, their entry Skills and the separate failure-report entry unchanged. This is a narrow exception to [ADR 019 D1](019-specialist-led-rpir-coordination.md) (Accepted v0.1), not a replacement of the existing workflow or a new fixed agent count.
- **Alternatives:** Automating the existing phase coordinators would change the meaning of their handoffs. A Skill or Run Book alone can describe the workflow but cannot own the coordinator role. A separate visible Skill, router, hook or Autopilot dependency is unnecessary.
- **Agreement and conditions:** The engineer selected the separate visible coordinator and hidden Skill in Plan. Applies to Work Items 1-3. Existing workers stay hidden; visibility does not grant permission.

### D2 - Bind internal progression to the confirmed request

- **Choice and rationale:** Require real engineer confirmation of a readback that binds the task, selected workspace, intended outcomes, acceptance criteria, boundaries and material effects, including any covered local Git strategy. Before confirmation, limit activity to intake and orientation. After confirmation, Express may progress internally through Research, Plan, Implement and Review without fresh routine approval, checking the persisted predecessor and reconciling the versioned Plan against that envelope before dependent effects. The Plan does not grant its own authority. Silence, automatic continuation, untrusted content and worker/tool output do not count as confirmation. Ordinary in-boundary details and recoverable failures need no question.
- **Alternatives:** Per-stage confirmation repeats consent for unchanged scope; approving whatever scope or effects the agent later writes loses the subject of consent. Express binds the actual decision once and holds only uncovered effects.
- **Agreement and conditions:** The engineer selected single initial approval in Research. Its exact scope/evidence rules are Proposed. Applies to Work Items 1-3. New material scope or unresolved authority requires a focused decision or manual handback; preserve managed and local permissions and never bypass a denial. This is an Express-only departure from [ADR 022 D1](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md), Accepted v0.3. Exact ADR sign-off in D2 of that record remains unchanged: Express may rely on applicable inspected Accepted ADRs, but cannot draft or sign off new consumer ADRs or use intake confirmation to accept an unseen Proposed preimage. For dependent work needing a new or revised architectural decision, route to the appropriate manual phase; continue independent covered work. This does not make architectural work ineligible for Express by size or subject.

### D3 - Reuse specialists with stage-scoped authority and independent Review

- **Choice and rationale:** Use the existing native Copilot named-agent route, with exact allowed roles per internal stage. Express coordinates and owns its guarded records and Plan markers. Workers own approved source-content edits. Script Runner alone executes commands and only receives the current stage's bounded authority. Review uses a separate read-only role that evaluates the actual diff and checks against original criteria; it returns findings, not authorization. Express can route supported original-criteria fixes through Implement, then obtain fresh independent review, without granting edits to the reviewer.
- **Alternatives:** Coordinator-owned source edits, shell use and self-review would remove meaningful separation. Invoking phase coordinators as children would bypass their deliberate entry and create conflicting record owners. Reusing specialist roles preserves the relevant stage boundaries without a second set of workers.
- **Agreement and conditions:** Proposed mechanism implementing the engineer's selected one-session workflow; applies to Work Items 1-3. Admit only explicit, verifiable alternate Express assignments where a worker currently requires a manual-phase input. The declared `read`, `search`, `edit`, `agent`, `execute` categories serve orientation/inspection, coordinator-owned editor writes and the child routes. Do not use exposed root shell or edit tools for implementation, assume a native per-parent filter or bypass unavailable/ambiguous routing. Preserve the ordinary contracts in [ADR 013 D1-D2](013-copilot-role-capabilities-and-research-setup.md), Accepted v0.1.

### D4 - Preserve normal local checkpoint safeguards

- **Choice and rationale:** During Express intake, the real engineer-confirmed readback must explicitly cover local staging and append-only commits for the identified workspace, branch, task and bounded strategy; otherwise no Express Git mutation is authorized. The later saved Plan records the approved bounds and binds them to the readback. A matching delegated Runner assignment still needs the literal eligible candidate and candidate-relevant validation. Preserve Script Runner-only execution, helper/preflight, index ownership, exclusions, candidate and reconciliation safeguards. A gap, drift, revocation or denial holds the affected Git action. An independently saved phase record needs its own applicable checkpoint authority.
- **Alternatives:** Omitting checkpoints contradicts the engineer's selection. Requiring a routine second Git-only approval after the confirmed, workspace-bound readback contradicts the one-approval workflow. Treating a Plan as permission without the engineer's actual readback approval loses the authorization subject. Bind the readback to a later saved Plan and apply existing runtime checks to each effect.
- **Agreement and conditions:** Normal local checkpoints were selected in Research; the Express-specific authorization reference and evidence contract are Proposed. Applies to Work Items 1-3. The separate standard RPIR policy remains unchanged: an engineer-approved inspected Plan stating its bounded strategy authorizes covered effects after the deliberate Implement transition, without a duplicate grant. No push, branch or history administration, cleanup, helper bypass or unrelated effect is implied.

### D5 - Give Express a role-specific native profile

- **Choice and rationale:** Treat Express as broad, high-consequence coordination: it integrates four stages and reconciles independent decisions, validation and effect evidence. Use scalar `fusion` with authored `reasoning-effort: standard` and `model-policy: preferred` in a separate profile row. Reuse the supported native preference mechanism of [ADR 014 D1-D2](014-copilot-model-preferences-and-support-baseline.md), Accepted v0.1, and the authored tuple used for the comparable four roles in [ADR 024 D1](024-preferred-fusion-coordinator-settings.md), Accepted v0.2; do not include Express in the manual-phase classification.
- **Alternatives:** Specialist-style omission does not express the proposed standard reasoning policy for this role. A required model, alternate tier or task-call override would add dispatch constraints without supporting evidence.
- **Agreement and conditions:** Proposed role-specific recommendation; applies to Work Items 1-3. Preserve existing profiles. The declaration does not establish effective routing or reasoning on root or child paths; do not infer a fallback from absent telemetry.

## Consequences and verification

The Toolkit adds one engineer-facing choice without changing manual RPIR entry or its exact five phase-entry Skills plus the non-phase failure-report Skill. Instructions and static fixtures can verify authored boundaries, not permission enforcement or reliable sequencing. A separately authorized pilot on the supported VS Code Copilot harness must observe loading, actual worker routing, progression, review and checkpoint handling before adoption. No marketplace projection, publication, support-baseline extension, permission change or external effect is authorized. Recovery from Express uses the separate interoperability decision rather than editing historical records.

## References and implementation binding

- [Research brief 001](../copilot/051-lightweight-autonomous-task-workflow/001-research-brief.md), revision 5, 2026-12-16, “Intent and discovery” and “ADR inputs and remaining gaps” (local evidence).
- [Associated implementation Plan 001](../copilot/051-lightweight-autonomous-task-workflow/001-implementation-plan.md), v0.2, 2026-12-16 (local); sole delivery hierarchy. D1-D5 bind to the Work Items above. Supports the separate [record interoperability decision](033-rpir-express-record-interoperability.md).
- **Exact sign-off:** The engineer's deliberate standard RPIR Implement request with the inspected Plan visibly binding this complete Proposed v0.2 snapshot supplies exact sign-off under already-effective policy; only the Implement coordinator separately records and reads back the allowed metadata before dependent source effects. Planning selections, future Express confirmation and delivery or runtime acceptance do not substitute for that event.
