# ADR 026: Five-entry Toolkit Skill menu

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.1
- **Authored:** 2026-12-02
- **Decision date:** 2026-12-02
- **Author:** RPIR Plan coordinator
- **Decision authority:** Engineer requesting this Toolkit work
- **Agreement evidence:** The engineer deliberately answered **A** at 2026-12-02T16:44:13.455+00:00 to "Only five RPIR entries: hide all other Toolkit Skills from the menu, retaining agent use." This replaces the earlier visibility preference in the [Research brief](../copilot/038-rpir-user-test-followup/001-research-brief.md), inspected 2026-12-02 snapshot. The engineer subsequently sent the attached implementation request naming this exact [Implementation Plan](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), substantive v0.2, which, under the already-effective Implement transition, supplied sign-off for this complete Proposed v0.1 preimage. This metadata records that agreement and Plan binding.
- **Affected systems:** Distributed and repository-only Toolkit Skill metadata, discovery contracts, authoring/maintenance guidance and menu documentation.
- **Related decisions:** Refines Toolkit menu presentation alongside [ADR 022](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md), D1-D3, while preserving its five manual-entry contracts and the surviving safeguards in [ADR 012](012-copilot-native-rpir-entry-and-consent.md).

## Context and problem

The Toolkit contributes five deliberate RPIR entries, eleven internal capabilities and seven authoring/maintenance capabilities. The seven authoring/maintenance definitions currently declare themselves user-invocable. A repository-only agent-refactoring Skill omits the visibility flag. The engineer reports many visible Skills and wants the Toolkit portion of the slash menu limited to five entries.

Internal source headers already request hiding, but that is not proof of installed-menu behavior. The documented `user-invocable: false` mechanism hides a Skill from the menu while retaining model invocation unless it is disabled. The selected outcome can therefore change source presentation without removing contributions, resources or the underlying workflows.

This is a Toolkit-owned menu contract. Other extensions, workspace resources and providers may add entries; this decision cannot guarantee a globally five-item menu or explain every entry in the engineer's current list.

## Decision and conditions

### D1: Only five exact Toolkit entries are user-invocable

Retain the following exact Skill identities and their corresponding `.github/skills/<name>/SKILL.md` paths with literal `user-invocable: true` and `disable-model-invocation: true`:

- `rpir-research`
- `rpir-plan`
- `rpir-implement`
- `rpir-review`
- `rpir-remediate-review`

Every other Toolkit Skill definition, including repository-only refactoring and future/nested non-stage definitions, must declare literal `user-invocable: false` and permit model invocation. Keep current omission of `disable-model-invocation` for non-stage definitions; the general contract may also accept explicit literal `false`, but rejects true or invalid forms.

Make the eight necessary header changes: the seven currently user-invocable authoring/maintenance capabilities and repository-only `agent-instruction-refactoring`. Retain the eleven existing internal hiding declarations. Preserve all contributions, linked resources and the exact repository-only distribution exclusion. Validate identities and actual discovered paths, not only counts or a name prefix.

Hidden authoring/maintenance/refactoring capabilities remain available to appropriately authorized agents for engineer-requested work. Replace misleading public slash-invocation examples with natural-language/context requests; preserve scope, permissions, tools, workflow functionality and human decision boundaries. Automatic capability selection is not guaranteed, and hiding is not access control.

Keep the five entries deliberate and model-disabled. In particular, Review correction remains an Implement request under the original Plan and linked Review evidence, not an automatic phase transition.

**Actual selection:** The engineer's explicit A answer selects the five-entry direction. Exact-record sign-off remains pending.

**Conditions and dependent work:** [Associated Plan](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), v0.2, Work Item 3 depends on exact agreement and verified coordinator-owned recording under the existing lifecycle contract. Static delivery verifies metadata and distribution contracts only; installed menu and agent-use observation require separate authorization.

## Alternatives and reasoning

| Option | Benefits | Limitations and disposition |
| --- | --- | --- |
| Five visible Toolkit stage entries; other capabilities hidden and agent-usable | Matches the engineer's selected uncluttered menu while preserving all workflows and resources. | Selected. Humans request hidden capabilities through an authorized agent rather than their own slash entry; installed hiding remains unobserved. |
| Retain the seven authoring/maintenance entries and hide only internal capabilities | Preserves their current direct slash shortcuts. | Replaced by the engineer's A selection; leaves more than five Toolkit entries. |
| Remove non-stage contributions or disable model invocation | Reduces exposed capability inventory. | Not selected; would remove or disable the agent use the engineer explicitly retained. |
| Filter all providers' entries to five | Could produce a globally five-item list. | Not selected or established as a supported Toolkit capability; other providers remain outside scope. |

## Consequences and safeguards

- Expected source split: five visible and eighteen hidden distributed Skills; five visible and nineteen hidden repository definitions. Counts corroborate, but do not replace, per-path metadata validation.
- Add a full-discovery menu invariant and focused wired failures before unrelated agent defects can mask the menu result. Retain nonzero aggregate status for unrelated failures.
- Keep general consumer Skill templates and invocation choices flexible; the five-entry restriction applies only to this Toolkit suite.
- Preserve accepted ADRs, historical Research, archived candidates and runtime evidence. No package, installation, activation, tool grant or external effect follows from this decision.
- Separately authorized observation should distinguish Toolkit entries from other providers and verify representative hidden-capability use; authored metadata alone is not that observation.

## References and implementation binding

- **Associated Plan:** [001-implementation-plan.md](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), v0.2, Work Item 3; sole delivery hierarchy and acceptance authority.
- **Coverage:** D1, complete Proposed substantive v0.1 preimage. Only a qualifying deliberate Implement request with the exact Plan/ADR binding supplies exact sign-off under already-effective policy; invocation and verified Accepted/date/agreement recording are separate.
- **Source evidence:** [Research](../copilot/038-rpir-user-test-followup/001-research-brief.md), Skill selection, inspected 2026-12-02 snapshot, qualified by the engineer's later A answer; [catalogue](../Wiki/artifact-catalogue.md), [discovery](../../scripts/discover-copilot-artifacts.cjs), [verifier](../../scripts/verify-copilot-contracts.cjs) and [tests](../../tests/test-copilot-contracts.cjs), inspected planning inputs.
- **Supported mechanism:** [VS Code Skill slash-command documentation](https://code.visualstudio.com/docs/agent-customization/agent-skills#_use-skills-as-slash-commands), as inspected in Research. No new runtime observation is claimed.
- **Convention:** Existing numbered Markdown ADRs in this directory and the [ADR template](../../.github/skills/rpir-architecture-decision-records/templates/adr.md). No additional approval body or special renderer is established.

## Status clarification — 2026-12-22

The record metadata states **Accepted** for substantive version v0.1. References above to this ADR as `Proposed` or to pending exact-record sign-off describe its pre-sign-off state and remain historical. The later linked decision in ADR 031 is separate and does not rewrite this menu decision. Acceptance records a decision at a point in time; no universal `Superseded` status is inferred, and changed applicability alone does not block unrelated work. This clarification changes no decision, condition, substantive version, or historical date. The date here is the clarification edit date.
