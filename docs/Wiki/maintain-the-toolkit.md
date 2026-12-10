# Maintain the Toolkit

## Purpose and audience

**Purpose:** Orient maintainers who create, review, or update GitHub Copilot customization artifacts in this repository.

**Audience:** Toolkit maintainers who understand basic Markdown and VS Code customization concepts. This page is an orientation, not a replacement for repository policy or authoring Skills.

## Prerequisites

- Start with the repository [contribution and governance policy](../../.github/copilot-instructions.md).
- Confirm the approved outcome, material boundary and handoff before editing. For consequential work, use the repository's Research → Plan → Implement → Review lifecycle rather than treating this page as authorization; an anticipated file list need not predict every in-boundary correction.

## Content

### Keep customizations focused and least-privileged

Choose the smallest artifact that fits the need: an instruction for stable context or conventions, a prompt for a deliberate local shortcut, a Skill for a reusable resource-backed capability, and an agent for a durable role or meaningful tool boundary. Use the narrowest applicable scope and avoid broad personas, duplicated guidance, unnecessary tools, and speculative artifacts.

For agents, grant only justified, supported tools; an empty or missing list can mean all tools on the inspected Copilot path. Delegation and non-invocable settings are not proof of isolation, and unexpected tools grant no authority. See the [agent authoring guidance](../../.github/skills/rpir-create-copilot-agent/SKILL.md) and [repository policy](../../.github/copilot-instructions.md).

Use the [model selection capability](../../.github/skills/rpir-agent-model-selection/SKILL.md) and its [single role profile](../../.github/skills/rpir-agent-model-selection/references/role-profiles.md) when adding or maintaining a role: justify its capability/consequence classification and update the profile. The current profile assigns the four coordinators `fusion`/standard/preferred and the 14 specialists `hydrafusion` with Fusion-managed reasoning. Projected configuration is not observed dispatch. Report an unobservable effective model as "not observable" and an observed fallback with unavailable reason as "cause not exposed"; missing telemetry is not evidence of fallback, and a known wrong default is not a pass. Do not assume root effort reaches children. Preserve supported overrides and authority boundaries; model choice and effort grant no authority. Runtime routing and effort consumption remain unverified.

### Make metadata and transitions explicit

Make identity, applicability, activation, inputs, outputs, exclusions, side effects, and validation clear. Use the artifact-specific authoring Skills linked below for metadata and resource guidance. For lifecycle transitions and manual handoffs, follow [RPIR](rpir.md), [Lifecycle evidence and authority](lifecycle-evidence-and-authority.md), and the [repository policy](../../.github/copilot-instructions.md) rather than duplicating their procedures here.

Use lifecycle guidance for the manual receiving-role and handoff rules. Repository policy and the relevant Skills own the Toolkit's invocation metadata conventions; structural fixtures check fields and links, not English consent meaning or runtime activation.

### Prefer composition and canonical links

Link to canonical policy and authoring guidance instead of copying procedures. Keep repository links relative and descriptive. This page is orientation only; linked sources remain authoritative, and customization files guide a probabilistic model rather than providing deterministic security enforcement.

When adding a resource-backed Skill, include only resources that materially improve repeatability, place detailed material in the appropriate resource directory, and link it from `SKILL.md`. Review links, metadata, tool boundaries, discovery, and representative behavior when platform support or dependencies change.

### Diagnose and validate Toolkit source

Use repository policy and the [implementation guidance](../../.github/skills/rpir-safe-implementation/SKILL.md) for approved scope, source-edit ownership, diagnosis, and validation. Assign commands and tests to [RPIR Script Runner](../../.github/agents/script-runner.agent.md); checks do not authorize Git effects or runtime activation.

The [structural check](../../scripts/verify-copilot-contracts.cjs) (`npm run verify-copilot-contracts`) checks artifact structure, metadata, resource references, model/profile projections and local inline Markdown links. The [contract fixture suite](../../tests/test-copilot-contracts.cjs) (`npm run test-copilot-contracts`) exercises those checks and entry-point wiring with controlled in-memory fixtures. Neither establishes semantic policy coverage or validates the actual checkout by fixture success alone.

The [projection contract fixtures](../../tests/test-projection-contract.cjs) cover source mapping, exclusions, link rewriting, and containment. The optional [marketplace projection fixtures](../../tests/test-toolkit-marketplace-projection.cjs) use temporary local repositories and do not access a real marketplace; neither suite is an additional mandatory CI gate.

These are bounded source checks, not full YAML/Markdown parsing or proof of conversation compliance, installed loading, permissions, runtime safety, hosted CI, or hosted Wiki behavior. Review authored obligations and architectural coverage manually; any installed evaluation needs separate authorization.

The Toolkit is the source for authoring and testing; a future one-way projection is separately directed and approved, while plugin release metadata and release work remain marketplace-owned. See the [projection Skill](../../.github/skills/toolkit-marketplace-projection/SKILL.md) for its boundaries; neither this page nor that Skill authorizes an actual marketplace operation. Do not infer hosted CI results or installed behavior from local checks or workflow text.

## Canonical references

- [Repository guidance](../../.github/copilot-instructions.md) — authoritative repository scope, least-privilege, approval, lifecycle, and link-boundary rules.
- [Create a custom agent](../../.github/skills/rpir-create-copilot-agent/SKILL.md) — role, tools, explicit workers, and manual handoff authoring guidance.
- [Create a custom instruction](../../.github/skills/rpir-create-copilot-instruction/SKILL.md) — narrow applicability and metadata guidance.
- [Create a prompt file](../../.github/skills/rpir-create-copilot-prompt/SKILL.md) — explicit inputs, selected agent, side-effect boundaries, and stop conditions.
- [Create an Agent Skill](../../.github/skills/rpir-create-copilot-skill/SKILL.md) — resource-backed Skill structure, relative resource links, and validation guidance.

## Related links

- [Artifact catalogue](artifact-catalogue.md) — current maintainer inventory of artifact purposes, activation models, and canonical paths.
- [Keeping the Wiki current](keeping-the-wiki-current.md) — current guidance for bounded Wiki maintenance and manual validation.
- [Wiki home](index.md) — current entry point and audience routes.

## Next steps

- Use the [artifact catalogue](artifact-catalogue.md) to locate the relevant canonical customization.
- Read the matching authoring Skill above before proposing a change.
- Follow the approved lifecycle handoff and have the result reviewed against the canonical sources and exact target scope.
- Record performed, failed, unavailable and not-run checks honestly, and seek fresh independent Review after supported original-Plan corrections. A partial report is not the promised deliverable.
