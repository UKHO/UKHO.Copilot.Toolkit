# Repository guidance

## Repository scope and artifact principles

This Toolkit versions GitHub Copilot customizations and their design documentation.

- Treat `.github/` changes as executable policy. Keep roles, tools, delegation, links and frontmatter explicit and reviewable. Keep all agents' `RPIR <existing role name>` display names and physical filenames. Research, Plan, Implement and Review are phase labels.
- Use the [instruction-authoring](skills/rpir-create-copilot-instruction/SKILL.md) and [Skill-authoring](skills/rpir-create-copilot-skill/SKILL.md) Skills when creating or revising customizations; don't duplicate their procedures in every agent.
- Only `rpir-research`, `rpir-plan`, `rpir-implement`, `rpir-review` and `rpir-remediate-review` are phase-entry Skills. Those five exact entries and the exact `rpir-failure-report` Skill are the only user-invocable Toolkit Skills; failure reporting is a manual, non-phase capability, not a phase transition. Hide every other Toolkit Skill from users but retain model invocation. Check exact discovered paths, not just names or counts.

## Shared RPIR guidance

Portable RPIR procedures belong to their packaged owners; use the relevant Skill or agent rather than copying shared phase procedures into repository guidance:

- [Lifecycle core](skills/rpir-lifecycle-core/SKILL.md) and its [lifecycle-records reference](skills/rpir-lifecycle-core/references/lifecycle-records.md): lifecycle identity, transitions, boundaries, and reader-facing outputs.
- [Question resolution](skills/rpir-agent-question-resolution/SKILL.md) and [Research discovery](skills/rpir-codebase-research/references/research-intent-discovery.md).
- [Research](skills/rpir-codebase-research/SKILL.md), [planning](skills/rpir-architecture-planning/SKILL.md), [ADR decisions](skills/rpir-architecture-decision-records/SKILL.md), [implementation](skills/rpir-safe-implementation/SKILL.md), and [Review](skills/rpir-code-review/SKILL.md).
- [Script Runner](agents/script-runner.agent.md) owns phase commands; the [checkpoint Skill](skills/rpir-local-git-checkpoints/SKILL.md) owns shared local Git checkpoint procedure.
- The [scoped lifecycle instruction](instructions/lifecycle-records.instructions.md) supplies the local automatic matching bridge to the packaged reference.
- The sole broad scoped-instruction exception is the [scoped lifecycle instruction](instructions/lifecycle-records.instructions.md): evidenced documentation roots can occur at arbitrary depth, so its broad patterns must end in `copilot/` plus a numbered topic and one of the four exact numbered record suffixes (`[0-9][0-9][0-9]-research-brief.md`, `[0-9][0-9][0-9]-implementation-plan.md`, `[0-9][0-9][0-9]-implementation-report.md`, or `[0-9][0-9][0-9]-review-report.md`). Retain its legacy patterns. Treat matches as candidates only; use the [packaged lifecycle-records reference](skills/rpir-lifecycle-core/references/lifecycle-records.md) for shared applicability and identity safeguards.

## Validation and links

Keep customization files focused and use relative repository links. Check discovery with VS Code Customizations Diagnostics when practical.

## Toolkit-to-marketplace projection

The Toolkit owns customization authoring, tests and Wiki maintenance. Follow the non-user-invocable [Toolkit marketplace projection and test-release Skill](skills/toolkit-marketplace-projection/SKILL.md); it is excluded from projection. This guidance does not authorize marketplace changes.

- After engineer direction and approval, use the engineer-supplied local marketplace worktree, resolve drift item by item with the engineer, and apply only the agreed one-way projection.
- Project only mapped agents and included Skill payloads to the plugin's agent and Skill paths, applying only the declared agent-link rewrite. Projection never edits marketplace metadata.
- For the public marketplace, hand version, changelog and catalog work to the marketplace's existing `release-plugins` process. Only for the private test marketplace, use the separate metadata-edit and `release/x.y.z` pull-request route in the Skill, with engineer-directed publication. The local test-release branch step requires the separately directed, actually loaded Implement-only Script Runner operation, not a checkpoint or general filesystem task.
