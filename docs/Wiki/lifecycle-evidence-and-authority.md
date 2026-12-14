---
title: Lifecycle evidence and authority
description: What RPIR records show and what they authorize
---

## Purpose and audience

**Purpose:** Explain what each RPIR record tells you and what it does not approve.

**Audience:** Anyone reading or contributing to RPIR records, especially when deciding whether a record supports a next step.

## Prerequisites

- Read [RPIR](rpir.md) for phase responsibilities and handoffs.
- Use the actual saved phase document in the verified lifecycle folder. An attachment, link or pasted text can help you find it, but does not replace the document.

## Content

### What is an RPIR record?

An RPIR record is the numbered Markdown document a phase coordinator saves to capture that phase's outcome and evidence. It is the document inspected at the next handoff—not the chat conversation, an attachment, or a link by itself.

| Phase | Saved phase document | What it contains and how it is used |
| --- | --- | --- |
| **Research** | Numbered Research brief | Records the objective, evidence, feasibility, options and recommendation. Plan uses the inspected brief. Research starts from the objective; it has no earlier phase document to approve. |
| **Plan** | Numbered implementation plan | Defines the agreed outcome, scope, acceptance criteria and work. A deliberate Implement request with the inspected approved plan authorizes only that bounded outcome, subject to effective permissions. |
| **Implement** | Numbered implementation report | Records what was delivered, what remains, important corrections and validation results. Only an inspected report in verified `Finalized` state is eligible for Review. The Plan's file list guides work but does not exclude related repairs within scope; material new scope needs an engineer decision and Plan-owned resolution. |
| **Review** | Numbered Review report | Records an independent comparison of delivery with the Plan and its evidence. Only a verified clean report with supporting evidence records acceptance. Review findings do not authorize edits or accept partial delivery. |

### Inspect the actual record

Before a handoff, inspect the actual saved, numbered phase document in the verified lifecycle folder. Confirm its type, subject, version and direct link to its predecessor. Research selects and verifies the folder; later phases continue there rather than choosing another.

If the document is missing, inaccessible, stale or conflicts with another version, ask for clarification instead of guessing. Save and read back required documents. Do not overwrite an approved Plan or finalized report. A file path alone does not prove that a document is the right phase record, can authorize an action or was saved successfully.

The [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) explains how record identity, lineage and handoffs are verified. A remote link, attachment, paste or chat response may point to a phase document, but is not itself the saved lifecycle record.

### Implementation report states

A routine Work Item boundary does not by itself trigger a report or a prompt to continue. Implement writes a report at a genuine stop or on Plan completion:

- **`Interim`:** An engineer-directed pause or unresolved stop before delivery ends. There is at most one eligible working report per exact approved Plan. On resume, Implement updates the same report after verifying its exact Plan binding, `Interim` state and unchanged content before the edit. Implement saves it and reads back the full report and its links. If the report's identity is ambiguous or edits conflict, hold the report write rather than overwrite, choose by recency or create a duplicate. Independent permitted work can continue.
- **`Finalized`:** Plan completion or an explicit engineer direction to end delivery, including an early end with work remaining. Never revise a finalized report. A distinct delivery pass after finalization uses a new report. Independent Review requires a deliberate request with the inspected physical report in verified `Finalized` state; finalization does not establish completion or acceptance.

See the [shared report rules](../../.github/skills/rpir-lifecycle-core/SKILL.md#implementation-report-continuation-and-state) for the full contract.

### Evidence is not approval

- Research evidence informs Plan; it does not authorize implementation. Plan defines the outcome, scope, acceptance criteria and work.
- Only the Implement coordinator may update existing progress markers in the approved Plan, using the guarded procedure. Markers show reported progress; they do not prove tests passed, grant approval or record acceptance. A failed required check leaves its related acceptance criterion unmet. See the [safe implementation method](../../.github/skills/rpir-safe-implementation/SKILL.md).
- Review is read-only. Its findings may support a decision, but do not change the Plan or authorize edits. For supported fixes within the original criteria, return to Implement with the original approved Plan and linked Review. Use a fresh report for that correction and request independent Review after finalization. After a material replan, delivery and its fresh report bind to the new approved Plan version instead.
- Reports must distinguish checks that passed, failed, were unavailable or were not run. A partial outcome records what remains; it is neither completed delivery nor a Git checkpoint.

### Keep decisions and effects separate

Architectural agreement, implementation approval and delivery acceptance are separate decisions. Only Plan may prepare a related Proposed ADR under its guarded process. The Plan must identify the decision and its conditions; a phase request or clean Review does not create architectural agreement. See the [ADR capability](../../.github/skills/rpir-architecture-decision-records/SKILL.md).

RPIR Implement assigns source changes to RPIR Implementation Worker and commands and tests to [RPIR Script Runner](../../.github/agents/script-runner.agent.md). An approved Plan or phase handoff does not bypass platform permissions or a denial.

Local Git checkpoints are conditional on the approved Plan and are separate from source changes, saving records, validation and acceptance. See the [local Git checkpoint capability](../../.github/skills/rpir-local-git-checkpoints/SKILL.md). These written rules describe intended guidance; they do not prove installed behavior.

## Canonical references

- [RPIR lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) — Record identity, lineage, authority and phase transitions.
- [Repository Copilot instructions](../../.github/copilot-instructions.md) — Repository scope, permissions and policy.
- [Lifecycle record instructions](../../.github/instructions/lifecycle-records.instructions.md) — Guidance for numbered records; it does not prove runtime attachment.
- [Safe implementation method](../../.github/skills/rpir-safe-implementation/SKILL.md) — Approved scope, progress markers, repair and validation.
- [ADR capability](../../.github/skills/rpir-architecture-decision-records/SKILL.md) — Architectural choices and decision boundaries.
- [Local Git checkpoint capability](../../.github/skills/rpir-local-git-checkpoints/SKILL.md) — Conditional, Plan-covered checkpoint effects.
- [RPIR Script Runner](../../.github/agents/script-runner.agent.md) — Bounded command and filesystem effects.

## Related links

- [RPIR](rpir.md) — Follow phase responsibilities and manual handoffs.
- [Choose an artifact](choose-an-artifact.md) — Select a customization or workflow mechanism.

## Next steps

- Inspect the actual record and its direct lineage before relying on its scope.
- For a handoff, deliberately request the next phase with the inspected version. Keep permission, validation and acceptance separate.
