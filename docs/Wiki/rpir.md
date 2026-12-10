---
title: Research, Plan, Implement and Review (RPIR)
description: How to iterate RPIR evidence, sign off each handoff and handle Review outcomes
---

## Purpose and audience

**Purpose:** Explain who owns each RPIR phase, what evidence it produces, and which decisions remain manual.

**Audience:** Consumers and maintainers who need to plan, implement, or interpret a consequential repository change.

## Prerequisites

- Start Research with the subject you want to investigate. Its [intent-discovery method](../../.github/skills/rpir-agent-question-resolution/references/research-intent-discovery.md) explains how the conversation establishes the objective before investigation.
- Read the [lifecycle evidence and authority reference](lifecycle-evidence-and-authority.md) when interpreting a plan or report.

## Content

RPIR separates evidence, scope, implementation and independent review. Research discovers and investigates; Plan turns supported findings into an approved outcome; Implement delivers within that scope; Review independently assesses the evidence and results.

Select the receiving RPIR coordinator, then deliberately invoke its entry Skill or send a retained natural-language request with the relevant physical input. Inspect the actual numbered record and version; missing, stale or conflicting input needs clarification. Picker/loading, quoted text, tool output and unsent suggestions are not invocation. The [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority) explains the manual transitions and authority boundaries. Effective policy and platform permissions remain controlling; authored guidance is not runtime proof.

### First use

After setup, in a fresh Copilot chat in the consumer project, select **RPIR Research** from the chosen source, then send:

> Investigate how to make our local setup easier to follow.

Research begins by discovering and clarifying your intent. The useful signal is that the conversation is establishing what you want to investigate—not a particular first reply or whether a brief has already been saved.

### Manual entry examples

After selecting the stated role, deliberately send one of these examples; they are not automatic routing syntax. A bare entry needs the same explicit context that an appended request supplies.

| Agent dropdown first | Bare with established context | Appended information |
| --- | --- | --- |
| RPIR Research | `/rpir-research` | `/rpir-research Investigate the stated navigation problem` |
| RPIR Plan | `/rpir-plan` | `/rpir-plan Use the attached Research brief and its identified version` |
| RPIR Implement | `/rpir-implement` | `/rpir-implement Deliver the attached approved Plan within its scope` |
| RPIR Review | `/rpir-review` | `/rpir-review Independently assess the attached implementation report` |
| RPIR Implement | `/rpir-remediate-review` | `/rpir-remediate-review Correct supported original-criteria findings using the attached original Plan and linked Review` |

| Phase | Coordinator | Evidence and manual boundary |
| --- | --- | --- |
| **Research** | RPIR Research | Builds an evidence-backed brief. Entry starts intent discovery; it is not predecessor sign-off or acknowledgment of a later readback. |
| **Plan** | RPIR Plan | Turns findings into scope, acceptance and work. A deliberate request with the inspected brief signs off Research for planning only. |
| **Implement** | RPIR Implement | Delivers the approved outcome. A deliberate request with the inspected approved Plan authorizes only its bounded scope, subject to effective permissions. |
| **Review** | RPIR Review | Independently compares delivery with the Plan. A request with the inspected report admits Review; only a verified clean report with supported evidence records acceptance. Findings do not authorize edits. |

### Records and operating boundaries

Inspect the actual numbered physical predecessor, its substantive version and direct same-folder lineage in the verified lifecycle folder. An attachment, link or paste can locate a candidate but cannot replace that record. Clarify missing or conflicting inputs; never guess a default. Save and read back required records. The [lifecycle evidence and authority reference](lifecycle-evidence-and-authority.md) and [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) explain the record and transition rules.

- Use the [Research method](../../.github/skills/rpir-codebase-research/SKILL.md) for evidence and feasibility; use the [intent-discovery guide](../../.github/skills/rpir-agent-question-resolution/references/research-intent-discovery.md) for the opening conversation.
- Implement retains ordinary diagnosis and repair within the approved outcome; material new scope needs an engineer decision. Source changes are assigned to RPIR Implementation Worker, and commands and tests to [RPIR Script Runner](../../.github/agents/script-runner.agent.md). Neither a phase handoff nor this page overrides platform permissions or a real denial. See the [implementation method](../../.github/skills/rpir-safe-implementation/SKILL.md).
- Architectural agreement, implementation approval and delivery acceptance are distinct. The [ADR capability](../../.github/skills/rpir-architecture-decision-records/SKILL.md) owns coverage and exact-record rules; only Plan has the bounded ADR authorship role.
- A Plan's local checkpoint strategy is conditional; checkpointing is separate from source changes, validation and acceptance. See the [local Git checkpoint capability](../../.github/skills/rpir-local-git-checkpoints/SKILL.md).
- For model configuration, distinguish the assigned preference from observed runtime behavior; see the [role profiles](../../.github/skills/rpir-agent-model-selection/references/role-profiles.md). Authored settings do not prove effective routing or effort.

## Canonical references

- [RPIR lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) — Physical inputs, lineage, transitions and authority.
- [Safe implementation method](../../.github/skills/rpir-safe-implementation/SKILL.md) — Approved scope, repair, validation and reporting.
- [Local Git checkpoint capability](../../.github/skills/rpir-local-git-checkpoints/SKILL.md) — Conditional, Plan-covered checkpoint procedure.
- [RPIR Architecture decision records Skill](../../.github/skills/rpir-architecture-decision-records/SKILL.md) — ADR coverage, authorship and agreement boundaries.
- [Repository Copilot instructions](../../.github/copilot-instructions.md) — Repository policy and least-privilege controls.
- [RPIR Research coordinator](../../.github/agents/research.agent.md) — Research responsibilities and manual Plan handoff.
- [RPIR Plan coordinator](../../.github/agents/plan.agent.md) — Planning scope and manual Implement handoff.
- [RPIR Implement coordinator](../../.github/agents/implement.agent.md) — Approved-scope implementation and reporting boundaries.
- [RPIR Review coordinator](../../.github/agents/review.agent.md) — Independent review and acceptance boundaries.

## Related links

- [Choose an artifact](choose-an-artifact.md) — Select the appropriate customization primitive before entering RPIR.
- [Lifecycle evidence and authority](lifecycle-evidence-and-authority.md) — Learn which lifecycle record or report answers which question.

## Next steps

- Begin with the shared [first-use example](#first-use), then choose the artifact that fits your task.
- For a consequential change, follow the manual phase handoffs above and consult the [lifecycle authority guide](lifecycle-evidence-and-authority.md) before treating a record or finding as permission.
