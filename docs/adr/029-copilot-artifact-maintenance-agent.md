# ADR 029: Copilot artifact maintenance agent

## Record metadata

- **Status:** Accepted
- **Substantive version or snapshot:** v0.1
- **Authored:** 2026-12-15
- **Decision date:** 2026-12-15
- **Author:** RPIR Plan coordinator
- **Decision participants and roles:** Engineer as decision authority; RPIR Plan as bounded author. Research findings and specialist evidence are advisory, not agreement.
- **Agreement evidence:** The engineer's deliberate RPIR Implement continuation request on 2026-12-15 stated, "Sign off this ADR and continue. It is approved," with this complete exact Proposed substantive v0.1 preimage attached and the inspected associated Implementation Plan v1. This records agreement to this preimage only; Implement verified the unchanged decision content before recording the metadata.
- **Affected systems:** Workspace custom agents, Copilot authoring Skills, role-profile and contract verification, catalogue/discovery, and exact marketplace projection.
- **Related decisions:** [ADR 013](013-copilot-role-capabilities-and-research-setup.md) for explicit role tools and named-Skill boundaries; [ADR 026](026-five-entry-toolkit-skill-menu.md) for hidden non-stage Skills and the five-entry menu; [ADR 027](027-toolkit-marketplace-projection.md) for repository-only distribution and exact projection exclusions.
- **Source revisions:** [Research brief](../copilot/047-copilot-artifact-refactoring/001-research-brief.md), inspected substantive v1; [Implementation Plan](../copilot/047-copilot-artifact-refactoring/002-implementation-plan.md), substantive v1.

## Context and problem

The Toolkit needs a direct repository-only maintenance route for existing Copilot agents, instructions, prompts, and Skills. The current agent-specific refactoring Skill is too narrow, while eager loading of all four authoring Skills would broaden context and weaken artifact-specific ownership. Repository-only distribution must remain distinct from marketplace projection, and direct edits must preserve role, tool, handoff, attachment, input, output, and loading contracts.

The viable mechanism is a dedicated workspace custom agent that uses the repository and relevant authoring/maintenance Skills on demand. Static evidence supports the native route, but actual Skill loading and tool exposure remain separately observable.

## Decision and conditions

### D1 - Direct repository-only maintenance role

- **Choice and rationale:** Add `copilot-artifact-maintainer.agent.md` with display name `Copilot Artifact Maintainer`. It may inspect repository artifacts, edit directly authorized targets and necessary shared owners, run relevant local static checks, and report preservation/count evidence. It is repository-only and excluded by exact path from marketplace projection.
- **Realistic alternatives and reasoning:** An additional RPIR coordinator would add lifecycle and approval surfaces that the engineer did not select. A prompt would not own sustained role/tool boundaries. A repository-only Script or broad single Skill would be less explicit as a directly selected workspace role and would still need a protected artifact-specific method.
- **Actual selection or pending state:** Proposed v0.1; not signed off until the exact implementing request binds this substantive snapshot.
- **Conditions and affected Work Items:** Work Items 1 and 3 depend on exact role identity, profile classification, `user-invocable` visibility, exact projection exclusion, and no lifecycle/RPIR/Git/marketplace authority. Work Item 4 independently verifies static contracts.

### D2 - On-demand authoring-Skill loading

- **Choice and rationale:** Do not preload the four authoring Skills in the maintenance agent. The agent may request only the applicable Skill: agent, instruction, prompt, or Skill authoring. Mixed folders permit each applicable type. Loading is based on native `skill` capability and repository body instructions, not a Markdown link or presumed parent inheritance.
- **Realistic alternatives and reasoning:** Preloading all four increases context and can blur ownership. Links alone do not prove loading. Copying all four procedures into the agent would duplicate owners and weaken maintainability. A manual read is not claimed to be native invocation.
- **Actual selection or pending state:** Proposed v0.1; pending exact sign-off and actual runtime observation.
- **Conditions and affected Work Items:** Work Item 1 adds the on-demand contract and Work Items 2-4 validate it. If a required Skill cannot be loaded, affected work is reported and no equivalence or fallback is silently assumed.

### D3 - Preservation and immediate-folder safeguards

- **Choice and rationale:** Apply the existing bidirectional maintenance method, preserve all protected interfaces, inventory only explicit targets and immediate matching folder children, exclude deeper recursion by default, distinguish unchanged/refactored/blocked results, and report both aggregate words and characters using one method. Any known behavior change or aggregate count increase is not applied.
- **Realistic alternatives and reasoning:** A count-only compression goal could remove obligations; a full-folder recursive rewrite could exceed the selected boundary; and silent deletion or rule relocation could change behavior. The selected method combines artifact-specific checks with the shared preservation owner.
- **Actual selection or pending state:** Proposed v0.1; pending exact sign-off.
- **Conditions and affected Work Items:** Work Items 2-4 enforce artifact-specific preservation and aggregate-count validation. The repository-only agent may proceed with safe targets while unknown runtime/loading facts remain outside the static delivery contract.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
| --- | --- | --- | --- |
| Direct repository-only maintenance agent with on-demand Skills | Matches direct selection and narrow loading; separates role identity and edit authority. | Runtime tool/Skill exposure remains unobserved; profile and projection contracts need explicit changes. | Proposed and recommended. |
| Extend the current agent-only refactoring Skill | Reuses an existing agent preservation route. | Does not cover instructions, prompts or Skills; a single artifact-specific entry remains too narrow. | Rejected for the primary route; retain as repository-only fallback owner. |
| Preload all four authoring Skills | Makes relevant procedures immediately available. | Broadens context and can blur owner boundaries. | Rejected. |
| Copy all procedures into one agent | Provides a standalone route without skill loading. | Duplicates portable owners and repeated policy. | Rejected. |

## Consequences

- **Benefits:** A direct, discoverable maintenance role can cover the four artifact types while preserving existing authoring owners and the RPIR menu.
- **Risks and technical debt:** Runtime availability and loading behavior are not established by source or static checks. Count comparison also depends on an explicit repeatable word/count method.
- **Operational impact:** The agent, role profile, authoring Skills, discovery/verifier, tests, and catalogue change together. The real marketplace and live host remain outside this delivery.
- **Reversibility and recovery constraints:** Source changes remain normal repository edits and can be reverted by ordinary Git recovery; this ADR does not authorize external projection or publication.
- **Dependencies:** Exact direct-agent tools and profile; native Skill exposure; a verified repository contract; and separately authorized runtime observation if loading/effective model claims are needed.

## Standards and practice alignment

Uses the existing repository conventions for workspace agents, hidden repository Skills, exact discovery/projection, and numbered Markdown ADRs. It does not establish a security boundary or guarantee VS Code runtime behavior. Runtime effect guarantees require separate observation.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
| --- | --- | --- | --- | --- |
| Native agent tool and Skill loading | D1-D2 runtime claims and affected static contract | Engineer/Implement under the approved Plan; separately authorized host observation | Fresh-session observation and reported exposure/loading/unavailable evidence | Open; no implementation blocker for static work |
| Effective model routing | Profile/runtime reporting only | Engineer/Implement when observable | Separately authorized observation of actual effective model and effort | Open; no fallback is inferred |
| Marketplace/runtime compatibility | No source work beyond exact exclusion | Engineer through separate projection/release work | Verified marketplace and host checks | Out of this Plan |

## References and implementation binding

- [Research brief](../copilot/047-copilot-artifact-refactoring/001-research-brief.md), inspected substantive v1.
- [Implementation Plan](../copilot/047-copilot-artifact-refactoring/002-implementation-plan.md), substantive v1.
- **Associated Plan:** [002-implementation-plan.md](../copilot/047-copilot-artifact-refactoring/002-implementation-plan.md), substantive v1.
- **Coverage binding:** D1-D3 -> Work Items 1-4: D1 and D2 are primarily W1/W2, D3 is W2/W4, and W3 reconciles exact discovery/projection/menu. The exact Proposed substantive v0.1 snapshot is complete; it is not Accepted until Implement records exact sign-off.
- **Renderer or consumer convention:** Existing `docs/adr/` Markdown convention and no additional renderer or approval matrix established.

## Status clarification — 2026-12-22

The record metadata states **Accepted** for substantive version v0.1. References above to the exact snapshot as `Proposed`, to pending sign-off, or to acceptance not yet recorded describe its pre-sign-off state and remain historical. Later changes are separate linked decisions; they do not rewrite this historical decision or make it proof of current applicability. No universal `Superseded` status is inferred, and changed applicability alone does not block unrelated work. This clarification changes no decision, condition, substantive version, or historical date. The date here is the clarification edit date.
