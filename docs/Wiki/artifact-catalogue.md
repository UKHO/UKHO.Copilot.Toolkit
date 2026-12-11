---
title: Copilot Toolkit artifact catalogue
description: Inventory and activation boundaries for the Toolkit's Copilot customizations
---

## Purpose and audience

**Purpose:** Locate the current GitHub Copilot customization artifacts, understand what each is for and how it activates, and follow the canonical source when maintenance is needed.

**Audience:** Toolkit maintainers and reviewers who need an inventory of the repository's `.github` artifacts. Readers should understand repository-relative paths and the distinction between Toolkit source artifacts, mapped projection content, and marketplace-owned release metadata.

## Prerequisites

- Read [Maintain the Toolkit](maintain-the-toolkit.md) for maintainer orientation before proposing an artifact change.
- Treat `.github/copilot-instructions.md`, the artifact-specific skills, and the lifecycle policy as canonical operational sources; this catalogue is descriptive and does not authorize changes.

## Content

For phase-owned report guidance, see the [RPIR guide](rpir.md) and the lifecycle core's [shared reader-facing rule](../../.github/skills/rpir-lifecycle-core/SKILL.md#reader-facing-outputs). This catalogue describes source artifacts; it does not establish runtime loading or behavior.

### Discovery and projection model

The [discovery script](../../scripts/discover-copilot-artifacts.cjs) is the canonical source inventory and Toolkit-side projection mapping. It discovers agent, Skill, instruction, and optional prompt artifacts from `.github` metadata. The marketplace projection maps agent files and included Skill payloads to their declared plugin paths, applies only the declared relative-link rewrite to agent content, and excludes the exact Skill roots `agent-instruction-refactoring` and `toolkit-marketplace-projection`. The lifecycle instruction is not copied directly; its relevant reference is represented within the lifecycle-core Skill payload. Marketplace-owned metadata and catalog data are outside the projection and remain untouched. This describes the source contract, not destination counts, parity, or runtime activation. The prefix does not turn general capabilities into lifecycle phases. Activation remains governed by each artifact's metadata and Copilot surface:

- **Instructions** are authored to provide repository context when their scope applies. The repository-only root instruction is designated always-on here; the lifecycle-record instruction declares numbered-record `applyTo` patterns. A path match is only a candidate, not verified physical lifecycle identity or write authority. Runtime matching, discovery and attachment are not established here.
- **Agents** are selected by a user or delegated by an explicitly allowed coordinator. Coordinator agents are user-invocable unless metadata says otherwise; worker agents in this catalogue declare `user-invocable: false` and are intended for delegation.
- **Prompt files** are deliberate shortcuts where supported; consult the current discovery inventory for any source files. Availability and behavior depend on the actual Copilot surface.
- **Skills** may be selected when relevant, explicitly loaded by a role or user-invoked when metadata permits. Skills marked `user-invocable: false` are internal workflow capabilities. The five thin RPIR entries explicitly declare `user-invocable: true` and `disable-model-invocation: true`; select the receiving coordinator first, then deliberately invoke its Skill. They are not agent selectors or mandatory replacements for natural-language requests.
- **Toolkit menu metadata** restricts only this Toolkit suite: exactly the five RPIR stage entries are user-invocable, while every other Toolkit Skill declares `user-invocable: false` and retains model invocation. This keeps authoring, maintenance and refactoring capabilities agent-available without adding them to the slash menu; it does not prove installed menu behavior or govern other providers.
- **Subagents and handoffs** are runtime mechanisms, not additional file categories. Permitted-worker and nondelegation instructions are behavioral controls, not proof of a native per-parent filter or isolation. Unexpected exposed tools grant no authority.

### Instructions

| Artifact purpose | Activation model | Canonical source path | Maintenance trigger |
| --- | --- | --- | --- |
| Repository-wide policy and artifact governance | Repository-only guidance for this repository; not part of the mapped marketplace projection | `.github/copilot-instructions.md` | Review when repository policy, lifecycle controls, or customization inventory changes. |
| Numbered RPIR lifecycle-record guidance | Twelve declared `applyTo` candidate patterns: eight for historical `docs/planning/` and `docs/delivery/` records and four broad-prefix suffix shapes for numbered topics under a documentation root's direct `copilot/` child (including evidenced nested roots). An unrelated RPIR-shaped `copilot/` path may match; independent physical lifecycle identity, containment and direct lineage still govern action. Actual matching and attachment are not verified. | `.github/instructions/lifecycle-records.instructions.md` | Review when Research root/parent/topic allocation, shared numbered-record lineage, or phase-output evidence changes. The instruction is not copied directly; the lifecycle-record reference within the lifecycle-core Skill payload is projected. |

### Custom agents

All 18 display names use `RPIR <existing role name>`; the coordinators are **RPIR Research**, **RPIR Plan**, **RPIR Implement** and **RPIR Review**. Phase labels below remain unprefixed, and the physical filenames in the catalogue are unchanged.

| Artifact purpose | Activation model | Canonical source path | Maintenance trigger |
| --- | --- | --- | --- |
| Architecture and design trade-off analysis | Delegated worker; `user-invocable: false` | `.github/agents/architecture-analyst.agent.md` | Review when planning evidence, architecture scope, or delegated tools change. |
| Repository structure and pattern investigation | Delegated worker; `user-invocable: false` | `.github/agents/codebase-investigator.agent.md` | Review when repository research boundaries or source-discovery needs change. |
| Functional and acceptance review | Delegated worker; `user-invocable: false` | `.github/agents/correctness-reviewer.agent.md` | Review when implementation acceptance or correctness criteria change. |
| Domain terminology and trusted-source investigation | Delegated worker; `user-invocable: false` | `.github/agents/domain-investigator.agent.md` | Review when domain evidence or source-trust requirements change. |
| Feasibility, dependency, and compatibility investigation | Delegated worker; `user-invocable: false` | `.github/agents/feasibility-investigator.agent.md` | Review when feasibility evidence or compatibility constraints change. |
| Approved, scoped implementation coordination and local diagnosis | User-selected coordinator; delegates only its explicit worker allow-list; source changes go to RPIR Implementation Worker and commands/tests to RPIR Script Runner | `.github/agents/implement.agent.md` | Review when implementation approval, edit, command, report, or handoff boundaries change. |
| One assigned implementation work package | Delegated worker; `user-invocable: false`; edits only within assigned scope and returns checks to RPIR Implement; no lifecycle or delegation authority | `.github/agents/implementation-worker.agent.md` | Review when worker scope, edit boundaries, or implementation reporting changes. |
| Maintainability and long-term risk review | Delegated worker; `user-invocable: false` | `.github/agents/maintainability-reviewer.agent.md` | Review when documentation, duplication, discoverability, or maintenance criteria change. |
| Plan from identified Research or engineer-chosen material Review scope | User-selected coordinator; delegates only its explicit allow-list for bounded evidence work | `.github/agents/plan.agent.md` | Review when Plan intake, scope, allocation, investigator routing, or handoff boundaries change. |
| Requirements and acceptance analysis | Delegated worker; `user-invocable: false` | `.github/agents/requirements-analyst.agent.md` | Review when requirements extraction or unresolved-decision handling changes. |
| Evidence-based research and supported feasibility | User-selected coordinator; delegates only its explicit worker allow-list after the required intent acknowledgment or engineer-directed deferral | [`.github/agents/research.agent.md`](../../.github/agents/research.agent.md) | Review when research evidence, intent discovery, source validation, or research handoff boundaries change. |
| Independent correctness, security, and maintainability review coordinator | User-selected coordinator; source-read-only independent Review; offers manual original-Plan Implement correction or material-scope Plan handoff, never delegates fixes | `.github/agents/review.agent.md` | Review when review evidence, remediation, acceptance, or handoff boundaries change. |
| Goal-directed RPIR Script Runner | Required executor for bounded commands under the caller's authority; `user-invocable: false`; no source-edit or nested-agent tool | `.github/agents/script-runner.agent.md` | Review when delegated goal scope, phase boundaries, effects inspection or platform permission controls change. |
| Security and policy-boundary review | Delegated worker; `user-invocable: false` | `.github/agents/security-reviewer.agent.md` | Review when tool, delegation, data-exposure, or approval-boundary risks change. |
| Draft completeness and authority-boundary assurance | Delegated worker; `user-invocable: false`; read/search only | `.github/agents/stage-assurance.agent.md` | Review when pre-persistence assurance, draft readiness, or worker boundaries change. |
| Verification and validation strategy | Delegated worker; `user-invocable: false` | `.github/agents/test-strategist.agent.md` | Review when test scenarios or unavailable-check requirements change. |
| Test and verification assessment | Delegated worker; `user-invocable: false` | `.github/agents/test-worker.agent.md` | Review when test-worker scope or no-command boundaries change. |
| Read-only structural implementation validation | Delegated worker; `user-invocable: false` | `.github/agents/validation-worker.agent.md` | Review when structural checks, evidence reporting, or validation boundaries change. |

The [discovery script](../../scripts/discover-copilot-artifacts.cjs) owns projection paths and transformations; source mapping does not establish destination parity or release readiness.

Each agent's source projects one Copilot runtime ID from its [canonical role profile](../../.github/skills/rpir-agent-model-selection/references/role-profiles.md). The four coordinators use `fusion`, standard reasoning and preferred selection; the 14 specialists use `fusion` and omit `reasoning-effort` and `model-policy` so Fusion manages reasoning. These source projections are preferences, not proof of installed dispatch; omission does not clear inherited or external configuration or establish effective effort. Report an unobservable effective model as "not observable" and an observed fallback with unavailable reason as "cause not exposed"; missing telemetry is not evidence of fallback, and a known wrong default is not a pass. Runtime routing and reasoning remain unverified.

Lifecycle identity, physical records, transitions, and authority belong to [repository guidance](../../.github/copilot-instructions.md) and the [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md). A path or metadata match is not lifecycle identity or write authority; static inspection does not prove discovery, attachment, or runtime behavior.

### Prompt files

Prompt files, if present, are discovered source artifacts and deliberate shortcuts where supported. A prefilled suggestion is not a sent request or sign-off; actual availability and behavior depend on the Copilot surface. See the [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) for transition and input rules.

### Skills

| Artifact purpose | Activation model | Canonical source path | Maintenance trigger |
| --- | --- | --- | --- |
| Role-based model recommendations, classification and evidence limits | Internal/model-selected capability; `user-invocable: false`; model preferences and the Fusion-managed reasoning policy are authored profile guidance, not observed routing or effective effort | [`.github/skills/rpir-agent-model-selection/SKILL.md`](../../.github/skills/rpir-agent-model-selection/SKILL.md) | Review when role allocation, model configuration, reasoning policy, supported overrides or evidence changes; runtime behavior remains unverified. |
| Resolve clarification and material decisions using phase-appropriate methods | Internal/model-selected workflow capability; `user-invocable: false` | [`.github/skills/rpir-agent-question-resolution/SKILL.md`](../../.github/skills/rpir-agent-question-resolution/SKILL.md) | Review when question-resolution methods change. |
| Identify architectural choices and assess complete ADR coverage | Internal/model-selected workflow capability; `user-invocable: false`; only Plan authors directly associated Proposed ADRs | [`.github/skills/rpir-architecture-decision-records/SKILL.md`](../../.github/skills/rpir-architecture-decision-records/SKILL.md) | Review when choice identification, coverage, or decision boundaries change. |
| Convert supported requirements and evidence into a bounded implementation plan | Internal/model-selected workflow capability; `user-invocable: false` | [`.github/skills/rpir-architecture-planning/SKILL.md`](../../.github/skills/rpir-architecture-planning/SKILL.md) | Review when planning method or acceptance design changes. |
| Review customization and policy-boundary defects | Internal/model-selected workflow capability; `user-invocable: false` | `.github/skills/rpir-code-review/SKILL.md` | Review when review criteria, severity reporting, or policy-boundary checks change. |
| Research repository structure and constraints and establish a supported viable mechanism before presenting the technical conclusion as ready for delivery conversion | Internal/model-selected workflow capability; `user-invocable: false` | `.github/skills/rpir-codebase-research/SKILL.md` | Review when research procedure, evidence, or source-boundary expectations change. |
| Create and validate a focused custom agent | Internal/model-selected authoring capability; `user-invocable: false` | `.github/skills/rpir-create-copilot-agent/SKILL.md` | Review when agent metadata, tool-boundary, or validation guidance changes. |
| Create and validate a focused custom instruction | Internal/model-selected authoring capability; `user-invocable: false` | `.github/skills/rpir-create-copilot-instruction/SKILL.md` | Review when instruction scope or discovery guidance changes. |
| Create and validate a focused prompt file | Internal/model-selected authoring capability; `user-invocable: false` | `.github/skills/rpir-create-copilot-prompt/SKILL.md` | Review when prompt inputs, activation, or side-effect boundaries change. |
| Create and validate a resource-backed skill | Internal/model-selected authoring capability; `user-invocable: false` | `.github/skills/rpir-create-copilot-skill/SKILL.md` | Review when skill structure, resources, or validation guidance changes. |
| Create or update a human-readable repository Run Book | Internal/model-selected authoring capability; `user-invocable: false`; creates guidance only and cannot authorize Runner execution or commands | `.github/skills/rpir-create-runbook/SKILL.md` | Review when Run Book anatomy or non-authority boundaries change. |
| Deliver an identified approved Plan | Thin manual entry after selecting RPIR Implement; explicit user invocation, automatic model invocation disabled | [`.github/skills/rpir-implement/SKILL.md`](../../.github/skills/rpir-implement/SKILL.md) | Preserve exact bounded Plan/ADR binding, independent metadata recording and original-criteria resume safeguards. |
| Plan-bounded local Git checkpoints | Internal/model-selected workflow capability; `user-invocable: false`; execution remains conditional and RPIR Script Runner alone performs authorized Git effects | [`.github/skills/rpir-local-git-checkpoints/SKILL.md`](../../.github/skills/rpir-local-git-checkpoints/SKILL.md) | Review checkpoint planning and runtime safeguards; a checkpoint is not technical acceptance. |
| Refine wording while preserving Copilot artifact contracts | Internal/model-selected maintenance method; `user-invocable: false`; does not prove semantic equivalence or activate artifacts | `.github/skills/rpir-maintain-copilot-artifacts/SKILL.md` | Review when rule mapping, preservation, or artifact-maintenance guidance changes. |
| Check and, only when separately directed and approved, project Toolkit agents and Skills into a local marketplace worktree | Toolkit-only internal/model-selected capability; `user-invocable: false`; grants no tools, permissions, approval, or release authority; excluded from its own projection | [`.github/skills/toolkit-marketplace-projection/SKILL.md`](../../.github/skills/toolkit-marketplace-projection/SKILL.md) | Review when projection mappings, drift resolution, approval boundaries, or marketplace-owned metadata protections change. |
| Plan from identified Research or engineer-chosen material Review scope | Thin manual entry after selecting RPIR Plan; explicit user invocation, automatic model invocation disabled | [`.github/skills/rpir-plan/SKILL.md`](../../.github/skills/rpir-plan/SKILL.md) | Preserve planning-only sign-off, chosen scope and full physical lineage. |
| Resume supported original-criteria Review corrections | Thin manual entry after selecting RPIR Implement; explicit user invocation, automatic model invocation disabled | [`.github/skills/rpir-remediate-review/SKILL.md`](../../.github/skills/rpir-remediate-review/SKILL.md) | Preserve original Plan/Review binding, existing ADR agreement, fresh evidence and independent re-review. |
| Start discovery from an established or appended objective | Thin manual entry after selecting RPIR Research; explicit user invocation, automatic model invocation disabled | [`.github/skills/rpir-research/SKILL.md`](../../.github/skills/rpir-research/SKILL.md) | Preserve no predecessor sign-off, missing-objective clarification and actual later readback acknowledgment/deferral. |
| Admit an identified implementation report to independent Review | Thin manual entry after selecting RPIR Review; explicit user invocation, automatic model invocation disabled | [`.github/skills/rpir-review/SKILL.md`](../../.github/skills/rpir-review/SKILL.md) | Preserve report intake and independent acceptance; no partial-delivery pass. |
| Apply lifecycle input, provenance, phase boundaries, and guarded recording | Internal/model-selected workflow capability; `user-invocable: false`; this core owns lifecycle transitions and exact-record safeguards | [`.github/skills/rpir-lifecycle-core/SKILL.md`](../../.github/skills/rpir-lifecycle-core/SKILL.md) | Review when lifecycle authority, provenance, sign-off, persistence, or confirmation boundaries change. |
| Assess RPIR draft-stage assurance readiness, supported mechanisms and justified residuals without granting approval or vetoing invocation | Internal/model-selected workflow capability; `user-invocable: false` | `.github/skills/rpir-stage-assurance/SKILL.md` | Review when completeness, traceability, authority, or handoff-readiness checks change. |
| Apply narrow, approved implementation safely | Internal/model-selected workflow capability; `user-invocable: false` | `.github/skills/rpir-safe-implementation/SKILL.md` | Review when implementation scope, validation, or command controls change. |
| Design focused test and validation matrices | Internal/model-selected workflow capability; `user-invocable: false` | `.github/skills/rpir-test-design/SKILL.md` | Review when test scenarios or unavailable-check requirements change. |
| Shared audience-aware documentation-writing guidance that preserves meaning and document-specific requirements | Internal/model-selected writing capability; `user-invocable: false`; complements genre-specific methods | [`.github/skills/rpir-documentation-writing/SKILL.md`](../../.github/skills/rpir-documentation-writing/SKILL.md) | Review when shared prose guidance or its relationship to genre-specific requirements changes. |
| Maintain repository-managed Wiki Markdown | Internal/model-selected maintenance capability; `user-invocable: false` | `.github/skills/rpir-wiki-maintenance/SKILL.md` | Review when page anatomy, source validation, navigation, or RPIR maintenance guidance changes. |
| Refactor one selected or named agent, or all agents directly in `.github/agents/`, while preserving each role's functionality | Repository-only capability; excluded from the projection; `user-invocable: false` and retained model invocation | [`.github/skills/agent-instruction-refactoring/SKILL.md`](../../.github/skills/agent-instruction-refactoring/SKILL.md) | Review when scope selection, per-agent preservation, batch reporting or authoring dependencies change. |

For manual RPIR entry and phase handoffs, see the [RPIR guide](rpir.md); lifecycle input, invocation, and authority rules remain in the [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md). This catalogue does not prove installed discovery, execution, or authority.

## Canonical references

- [Artifact discovery and projection mapping](../../scripts/discover-copilot-artifacts.cjs) — canonical source inventory, mappings, exclusions, and declared transformation.
- [`package.json`](../../package.json) — private Node tooling metadata and test scripts; not the contributor artifact inventory.
- [Repository guidance](../../.github/copilot-instructions.md) — canonical policy, lifecycle boundaries, and Toolkit-to-marketplace projection limits.
- [RPIR lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) — lifecycle authority and phase boundaries.

## Related links

- [Keeping the Wiki current](keeping-the-wiki-current.md) — bounded procedure for updating this catalogue and other Wiki pages.
- [Wiki maintenance skill](../../.github/skills/rpir-wiki-maintenance/SKILL.md) — canonical Wiki scope and maintenance procedure.
- [Wiki page template](../../.github/skills/rpir-wiki-maintenance/templates/wiki-page.md) — required page anatomy.
- [Wiki validation checklist](../../.github/skills/rpir-wiki-maintenance/references/wiki-validation-checklist.md) — manual structure, source, and navigation checks.

## Next steps

- Maintainers should consult the canonical source path before changing an artifact.
- Before a substantive catalogue update, follow [Keeping the Wiki current](keeping-the-wiki-current.md) and the repository RPIR controls.
- Reconcile this inventory when the discovery/projection contract or `.github` artifact metadata changes. Marketplace plugin metadata and release details are maintained separately by the marketplace release process.
