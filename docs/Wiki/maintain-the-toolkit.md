# Maintain the Toolkit

## Purpose and audience

**Purpose:** Help maintainers make focused, well-documented changes to the Toolkit's Copilot customizations.

**Audience:** Toolkit maintainers who know basic Markdown and VS Code customization concepts.

## Prerequisites

- Read the repository [contribution and governance policy](../../.github/copilot-instructions.md).
- Agree the intended outcome and scope before editing. For consequential changes, use the [RPIR workflow](rpir.md). This page is guidance, not approval to make a change.

## Content

### Choose the right customization

Use the smallest artifact that fits:

- **Instruction:** stable repository facts or conventions.
- **Prompt:** a deliberate shortcut for a specific task.
- **Skill:** a reusable capability with optional reference material or templates.
- **Agent:** a sustained role or a meaningful tool boundary.

Keep scope narrow and avoid broad personas, duplicated instructions, unnecessary tools and speculative artifacts. See [Choose an artifact](choose-an-artifact.md) for more detail.

### Set clear boundaries

Make each customization's purpose, scope, activation, inputs, outputs, exclusions, effects and validation clear. Use the relevant authoring guidance below.

For agents, allow only the tools they need and that the Copilot surface supports. An empty or missing tool list may expose all tools on that surface. Delegation and `user-invocable: false` do not prove isolation; unexpected tools grant no authority. See [Create a custom agent](../../.github/skills/rpir-create-copilot-agent/SKILL.md) and the [repository policy](../../.github/copilot-instructions.md).

When adding or changing an agent role, use the [model selection guidance](../../.github/skills/rpir-agent-model-selection/SKILL.md) and its [role profile](../../.github/skills/rpir-agent-model-selection/references/role-profiles.md). Treat authored model settings as preferences, not proof of actual runtime routing or reasoning. Missing telemetry does not prove a fallback, and model choice does not grant authority.

Keep RPIR transitions deliberate and manual. Follow [RPIR](rpir.md), [Lifecycle evidence and authority](lifecycle-evidence-and-authority.md) and repository policy rather than copying their procedures here. Structural checks can verify fields and links; they cannot prove that wording conveys consent or that a customization activates at runtime.

### Reuse guidance and resources

Link to policy and authoring guidance instead of copying it. Use descriptive repository-relative links. Customizations guide Copilot; they do not enforce security by themselves.

For a resource-backed Skill, include only resources that help make the capability repeatable. Put detailed material in suitable reference or template files, and link them from `SKILL.md`. When platform support or dependencies change, review affected links, metadata, tool boundaries and discovery.

### Validate changes

Use repository policy and the [implementation guidance](../../.github/skills/rpir-safe-implementation/SKILL.md) to stay within the approved scope and validate the actual changes. Assign commands and tests to [RPIR Script Runner](../../.github/agents/script-runner.agent.md). Running a check does not authorize Git changes or prove runtime activation.

Available source checks include:

- [`npm run verify-copilot-contracts`](../../scripts/verify-copilot-contracts.cjs) — checks artifact structure, metadata, resource references, model-profile projections and supported inline Markdown links.
- [`npm run test-copilot-contracts`](../../tests/test-copilot-contracts.cjs) — tests those checks and entry-point wiring with controlled in-memory fixtures. Fixture success does not validate the current checkout by itself.
- The [projection contract tests](../../tests/test-projection-contract.cjs) — cover source mapping, exclusions, link rewriting and containment.
- The optional [marketplace projection tests](../../tests/test-toolkit-marketplace-projection.cjs) — use temporary local repositories and do not access a real marketplace. These projection tests are not additional mandatory CI gates.

These checks do not fully parse YAML or Markdown, prove policy coverage or conversation compliance, or establish installed behavior, permissions, runtime safety, hosted CI or hosted Wiki behavior. Review important obligations and architectural coverage manually. Any installed evaluation needs separate authorization.

### Keep Toolkit and marketplace work separate

The Toolkit is the source for authoring and testing customizations. The [Toolkit marketplace projection and test-release Skill](../../.github/skills/toolkit-marketplace-projection/SKILL.md) describes separately approved projection, which never edits release metadata.

- **Public marketplace:** Use the marketplace's existing `release-plugins` process for version, changelog and catalog work.
- **Private test marketplace:** Follow the Skill for separate test metadata edits and a pull request from `release/x.y.z` to test `main`. The local branch operation requires separate engineer direction and the verified updated Implement-only Runner route. It is not a checkpoint. Publication remains engineer-directed.

Neither this page nor the Skill grants marketplace access or release authority. Local checks and an open pull request do not establish hosted CI, a merged release or installed behavior.

## Canonical references

- [Repository guidance](../../.github/copilot-instructions.md) — Repository scope, least privilege, approvals and RPIR controls.
- [Create a custom agent](../../.github/skills/rpir-create-copilot-agent/SKILL.md) — Agent roles, tools, delegation and handoffs.
- [Create a custom instruction](../../.github/skills/rpir-create-copilot-instruction/SKILL.md) — Instruction scope and metadata.
- [Create a prompt file](../../.github/skills/rpir-create-copilot-prompt/SKILL.md) — Prompt inputs and side-effect boundaries.
- [Create an Agent Skill](../../.github/skills/rpir-create-copilot-skill/SKILL.md) — Skill structure and resources.
- [Model selection guidance](../../.github/skills/rpir-agent-model-selection/SKILL.md) — Role profiles and model-setting boundaries.

## Related links

- [Artifact catalogue](artifact-catalogue.md) — Find customization purposes, activation models and source paths.
- [Keep the Wiki current](keeping-the-wiki-current.md) — Maintain Wiki pages and navigation.
- [Wiki home](index.md) — Browse consumer and maintainer guidance.

## Next steps

- Find the artifact in the [catalogue](artifact-catalogue.md) and read its authoring guidance before changing it.
- Follow the agreed RPIR handoff and review the result against its scope and canonical sources.
- Report which checks passed, failed, were unavailable or were not run. After an in-scope correction from Review, provide fresh implementation evidence and request a fresh independent Review; a partial report is not completed delivery.
