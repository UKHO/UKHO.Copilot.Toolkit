---
title: Research, Plan, Implement and Review (RPIR)
description: How to use RPIR phases, handoffs, and Review outcomes
---

RPIR separates investigation, scope, delivery and independent review. Use it to move from an understood objective to an approved plan, a validated implementation and an evidence-based review.

## RPIR at a glance

| Phase | Purpose and evidence | Handoff |
| --- | --- | --- |
| **Research** | Clarify the objective and establish evidence, feasibility and realistic options in a Research brief. | Start with the problem to investigate; Research has no predecessor. |
| **Plan** | Turn supported Research findings into an outcome, acceptance criteria and bounded work in an implementation plan. | A deliberate Plan request with the inspected Research brief approves it for planning only. |
| **Implement** | Deliver the approved outcome, validate the work and report what was actually completed. | A deliberate Implement request with the inspected approved Plan authorizes only its bounded outcome. |
| **Review** | Independently assess the implementation against the approved Plan and its evidence. | A deliberate Review request admits the review. Only a verified clean review records acceptance; findings do not authorize edits. |

## Start with Research

In a fresh Copilot chat in the project where you will work, select **RPIR Research** from the Agent dropdown and send:

> Investigate how to make our local setup easier to follow.

Research begins by discovering and clarifying your intent. Look for a conversation that is establishing what you want to investigate—not a particular first reply or whether a brief has already been saved. The [intent-discovery method](../../.github/skills/rpir-agent-question-resolution/references/research-intent-discovery.md) explains this opening step.

## Make a deliberate handoff

Select the coordinator for the phase you want, then deliberately invoke its entry Skill or send a natural-language request. For Plan, Implement and Review, provide the relevant inspected physical record and version. A bare entry needs that context to be clear in the conversation; an appended request can identify it directly.

| Coordinator | Bare entry with established context | Example with context |
| --- | --- | --- |
| RPIR Research | `/rpir-research` | `/rpir-research Investigate the stated navigation problem` |
| RPIR Plan | `/rpir-plan` | `/rpir-plan Use the inspected Research brief and its identified version` |
| RPIR Implement | `/rpir-implement` | `/rpir-implement Deliver the inspected approved Plan within its scope` |
| RPIR Review | `/rpir-review` | `/rpir-review Independently assess the inspected implementation report` |
| RPIR Implement (Review remediation) | `/rpir-remediate-review` | `/rpir-remediate-review Correct supported original-criteria findings using the original Plan and linked Review` |

These are deliberate examples, not automatic routing syntax. Selecting a coordinator, loading a Skill, quoting an invocation, receiving a report or suggestion, or leaving an unsent prefill does not start a phase or approve its work. Effective policy and platform permissions still apply.

## Records and decision boundaries

At each handoff, inspect the actual numbered physical record, its substantive version and its direct lineage in the verified lifecycle folder. An attachment, link or paste can help locate a candidate but does not replace the record. Clarify missing, stale, ambiguous or conflicting inputs instead of guessing. Save and read back required records. See the [lifecycle evidence and authority guide](lifecycle-evidence-and-authority.md) and [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) for the record and transition rules.

- **Implement within the approved outcome.** RPIR Implement can diagnose ordinary failures and correct attributable mistakes within the Plan. Material new scope needs an engineer decision; new evidence that changes feasibility may require Research. Source changes are assigned to RPIR Implementation Worker, and commands and tests to [RPIR Script Runner](../../.github/agents/script-runner.agent.md). Command execution does not authorize source changes or other effects. See the [implementation method](../../.github/skills/rpir-safe-implementation/SKILL.md).
- **Keep decisions distinct.** Architectural agreement, bounded implementation approval and delivery acceptance are separate. Plan owns architectural decision coverage and its bounded Proposed ADR preparation; the [ADR capability](../../.github/skills/rpir-architecture-decision-records/SKILL.md) explains the safeguards.
- **Treat findings as evidence, not permission.** For supported Review findings within the original criteria, return to Implement with the original approved Plan and linked Review context. Produce fresh implementation evidence and request a fresh independent Review. Material changes need a Plan-owned decision, with Research where new evidence is required.
- **Keep checkpoints conditional.** Local Git checkpoints must be covered by the approved Plan and are separate from source changes, validation and acceptance. See the [local Git checkpoint capability](../../.github/skills/rpir-local-git-checkpoints/SKILL.md).

## Further reading

- [RPIR lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) — Physical inputs, lineage, transitions and authority.
- [Research method](../../.github/skills/rpir-codebase-research/SKILL.md) — Evidence and feasibility.
- [Implementation method](../../.github/skills/rpir-safe-implementation/SKILL.md) — Approved scope, validation and reporting.
- [Lifecycle evidence and authority](lifecycle-evidence-and-authority.md) — What each lifecycle record or report establishes.
