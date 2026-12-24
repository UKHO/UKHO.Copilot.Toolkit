# ADR 030: RPIR failure-learning capture

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.1
- **Authored:** 2026-12-15
- **Decision date:** 2026-12-22
- **Author:** RPIR Plan coordinator
- **Decision participants and roles:** The engineer selected the manually invoked Skill and the same-chat, relevant-evidence, self-contained project-local report boundaries. No additional decision authority is evidenced.
- **Agreement evidence:** [Research brief v0.2](../copilot/048-failure-learning-capture/001-research-brief.md), “Provenance and direction,” “Answer and scope,” and “ADR inputs and remaining gaps.” Research/Plan invocation is not exact-ADR sign-off. The engineer's deliberate 2026-12-22 RPIR Implement invocation with approved Plan `docs/copilot/054-adr-signoff-repeat-failure/001-implementation-plan.md` v1.4 signs off this exact Proposed v0.1 preimage under the effective exact-snapshot policy. Only the permitted status/date/agreement metadata changed; the decision text and substantive version are unchanged.
- **Affected systems:** Toolkit Skill discovery and visibility, repository menu contracts, tests, artifact catalogue, and the project-local auxiliary failure report produced by the Skill.
- **Related decisions:** [ADR 026](026-five-entry-toolkit-skill-menu.md), Accepted v0.1 D1; [ADR 022](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md), Accepted v0.3 D1/D3; [ADR 027](027-toolkit-marketplace-projection.md), Accepted v0.2 D2.
- **Source revision:** The complete physical Research brief v0.2 in `docs/copilot/048-failure-learning-capture/001-research-brief.md`, inspected 2026-12-15. It is local RPIR evidence.

## Context and problem

The engineer selected a manually invoked plugin Skill to capture relevant evidence from an RPIR run that failed or was disrupted, in the chat where that run occurred. The resulting Markdown report must remain understandable when copied away from the project. It is intended as input to a later deliberate Research request, not as a lifecycle record or automatic handoff.

The selected mechanism conflicts with the current exact-five visible Toolkit Skill policy in ADR 026 D1 and its repository instruction, verifier, tests and catalogue. Existing accepted decisions also distinguish phase-entry Skills from other capabilities and define the normal Skill payload projection. This ADR records a narrow non-phase exception without rewriting accepted history or changing the meaning of any RPIR phase entry.

The available evidence may be incomplete after context compaction. No repository or platform behavior grants access to other chats, omitted history, a full transcript or additional file-write permission. The report must use only evidence actually available and make its limits explicit.

## Decision and conditions

### D1 - Add one visible non-phase failure-learning Skill

- **Choice and rationale:** Add the exact `rpir-failure-learning` Skill as a manually user-invocable plugin capability, with automatic model invocation disabled. Keep it separate from the five phase-entry Skills; invocation does not select a coordinator, approve a predecessor, start another phase or authorize other effects.
- **Realistic alternatives and reasoning:** A dedicated agent adds an unneeded role and tools; a prompt file is not the selected plugin mechanism; leaving the Skill hidden would not provide the selected manual Skill invocation. Treating it as a phase entry would conflate reporting with RPIR transition and approval.
- **Actual selection or pending state:** The engineer selected a manually invoked plugin Skill and user-invocable selected Skills when needed. This ADR records the capture Skill as that one selected non-phase exception. The exact ADR preimage remains Proposed pending a qualifying Implement request.
- **Conditions and affected Work Items:** The associated [Plan 001](../copilot/048-failure-learning-capture/001-implementation-plan.md), substantive v0.1, Work Item 1, binds this decision. Repository checks must admit only the five exact phase-entry paths plus this exact non-phase manifest; all other Toolkit Skills remain hidden and model-invocable. Preserve accepted ADR 026 text.

### D2 - Keep evidence within the originating chat and report only relevant available material

- **Choice and rationale:** Capture only from the originating chat. Use relevant available evidence, distinguish observed behavior from engineer statements and inference, mark causal estimates tentative, explain supporting and unknown evidence, and identify material unavailable information. Include enough actual context, excerpts, artifact instructions/configuration and version/provenance information for the report to be useful when copied away.
- **Realistic alternatives and reasoning:** Searching other chats or exporting a complete transcript could recover more context but violates the selected same-chat boundary and increases exposure. A report that relies only on local links would not be self-contained. Omitting uncertainty would overstate what the available transcript or runtime evidence establishes.
- **Actual selection or pending state:** Same-chat-only capture, relevant evidence rather than transcript dumping, a tentative evidence-based cause, and a self-contained report are engineer-selected in Research. No runtime evidence source beyond the originating chat is selected.
- **Conditions and affected Work Items:** Plan 001, Work Item 1. If material context is unavailable, state that; optionally request a specific excerpt in the same chat. Never imply access to omitted evidence or silently search elsewhere.

### D3 - Persist an auxiliary report locally without widening authority

- **Choice and rationale:** Save a Markdown report within the project where the work occurred, using the active role's already-permitted editor and an appropriate project-local location. Use a UTC timestamp prefix in `YYYYMMDDTHHmmssZ-failure-report.md` form. On collision, choose the next unused numeric suffix before `-failure-report.md`; never overwrite. Read back the saved file before claiming persistence. The report is not a canonical RPIR record.
- **Realistic alternatives and reasoning:** Chat-only output does not meet the selected project-local persistence direction. Cross-chat collection or central storage is outside scope. Granting new tools, using another agent to bypass a denied write, or changing the active role's rules is not an acceptable persistence fallback.
- **Actual selection or pending state:** Project-local persistence and a self-contained Markdown report are engineer-selected. The exact timestamp and collision rules are Plan-owned refinements. If the active role cannot write, the save fails, or readback is unavailable, report the limitation truthfully and do not try another route.
- **Conditions and affected Work Items:** Plan 001, Work Item 1. Prefer an existing project-appropriate destination; if none is clear, ask for a contained destination rather than creating a directory. No report publication, historical lifecycle edit or marketplace operation is authorized.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
| --- | --- | --- | --- |
| Manually invoked plugin Skill, limited to originating-chat evidence and a self-contained local report | Matches the engineer's selected primitive, trigger and evidence boundary. | Adds one visible non-phase Skill and remains subject to active role write permissions. | Selected in Research; this ADR records the exact prospective contract. |
| Dedicated agent or prompt file | Could provide a separate entry or authored shortcut. | Adds a role/tools or relies on a nonselected plugin mechanism; neither supplies access to omitted chat evidence. | Not selected in Research. |
| Hidden Skill selected by the model, cross-chat recovery or central report collection | Could reduce the visible menu item or recover more context. | Conflicts with deliberate manual invocation and/or the same-chat, project-local boundary; behavior and permissions are not established. | Not selected; excluded by the Research direction. |
| Chat-only report or permission expansion for saving | Avoids some filesystem limitations or guarantees a save attempt. | Chat-only omits selected persistence; permission expansion is unapproved and violates role boundaries. | Not selected; use honest in-chat/unpersisted output when permitted saving is unavailable. |

## Consequences

- **Benefits:** A deliberate, bounded way to preserve useful RPIR failure evidence without altering phase records or searching other chats.
- **Risks and technical debt:** A self-contained report can contain sensitive context if relevance is not enforced. Context compaction may make a complete report impossible. Static checks do not establish installed discovery, conversational compliance or file-write permission.
- **Operational impact:** The visible Skill inventory and exact-path menu contract change; inventory, tests and catalogue must remain aligned. The normal Skill projection includes this payload, but this ADR authorizes no release.
- **Reversibility and recovery constraints:** The Skill and its exact visibility exception are removable in a future approved change. Reports are separate project files; never overwrite existing reports or rewrite historical lifecycle evidence.
- **Dependencies:** Repository exact-path contracts and the active role's existing editor permissions. Runtime/plugin observations require separate authorization.

## Standards and practice alignment

Reuse the repository's numbered Markdown ADR convention and `.github/skills/rpir-create-copilot-skill` authoring pattern. Preserve lifecycle boundaries in the lifecycle core and the existing exact-path validation style. No universal report directory, runtime guarantee, new approval body or permission model is established.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
| --- | --- | --- | --- | --- |
| Exact-preimage agreement and recording | Dependent implementation in Plan 001 Work Item 1 | Engineer and Implement coordinator under existing ADR safeguards | Deliberate Implement request with the exact Plan and this Proposed v0.1 binding; separately verify any permitted metadata recording | Pending |
| Installed Skill behavior and actual editor permission | Runtime confidence only; static Work Item acceptance is independently verifiable | Engineer, if runtime observation is separately authorized | Bounded same-chat invocation and permitted/denied save observation; report actual evidence and limits | Unperformed; no runtime authorization claimed |

## References and implementation binding

- [Research brief v0.2](../copilot/048-failure-learning-capture/001-research-brief.md), inspected 2026-12-15, especially “Answer and scope,” “Feasibility and recommendation,” and “ADR inputs and remaining gaps.”
- **Associated Plan:** [001-implementation-plan.md](../copilot/048-failure-learning-capture/001-implementation-plan.md), working substantive v0.1.
- **Coverage binding:** D1-D3 -> Plan 001 Work Item 1; complete Proposed v0.1 preimage. Actual Research selections and conditions are stated above; exact-ADR sign-off and any Accepted/date/agreement metadata recording remain separate.
- **Renderer or consumer convention:** Existing numbered Markdown records in `docs/adr/` and `.github/skills/rpir-architecture-decision-records/templates/adr.md`.

This Proposed ADR records the selected direction and its limits. It is not implementation approval, exact-ADR sign-off, permission to access another chat, or evidence of installed runtime behavior.
