---
title: Lifecycle evidence and authority
description: How RPIR records show provenance, approved outcomes and acceptance
---

## Purpose and audience

**Purpose:** Clarify which lifecycle record governs an approved outcome, how evidence is preserved, and what constitutes acceptance.

**Audience:** Anyone reading or contributing to RPIR records, especially consumers deciding whether a document permits an action.

## Prerequisites

- Read [RPIR](rpir.md) for phase ownership and manual transitions.
- Inspect the actual numbered physical predecessor and substantive version in the verified Research-created lifecycle folder. An attachment, link or paste can locate a candidate but cannot replace that record.

## Content

### What is authoritative

For each handoff, select the receiving RPIR coordinator and deliberately invoke its entry Skill or send a retained request with the inspected physical input. Verify the actual receiving role and use the policy effective at invocation. Picker/loading, quoted text, worker or tool output, automatic continuation and unsent suggestions are not invocation. Missing, stale or conflicting inputs require clarification, never a newest/default-file guess. See the [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority) for the canonical transition and authority rules.

| Phase | What its record establishes | What it does not establish |
| --- | --- | --- |
| **Research** | Evidence, feasibility, alternatives and a recommendation for planning. | Edit approval or acknowledgment of a later readback. Research entry starts intent discovery; it does not sign off a predecessor. |
| **Plan** | The approved outcome, acceptance criteria, work and material boundaries. | Permission beyond the approved outcome or effective platform permissions. A deliberate request to Implement with the inspected approved Plan authorizes its bounded outcome. |
| **Implement** | Delivered and remaining work, consequential corrections and validation evidence. | Review acceptance. The approved Plan is not an exhaustive repair-file list; material new scope needs an engineer decision and Plan-owned resolution. |
| **Review** | An independent comparison with the original criteria and evidence. | Edit authority or partial acceptance. A deliberate request admits Review; only a verified clean report with supported evidence records acceptance. Findings do not authorize changes. |

### Physical records and lineage

Follow the actual verified lifecycle folder. Inspect each numbered physical predecessor, its kind, subject, substantive version and direct same-folder link before a dependent handoff; successors inherit that folder rather than reconstructing a path. Missing or ambiguous identity, inaccessible records or conflicting lineage require clarification. Save and read back required records, without overwriting approved Plans or finalized reports. A path alone does not establish identity, permission or successful persistence.

Research selects and verifies the lifecycle location; later phases use the verified location and predecessor. The [lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) owns the detailed allocation, containment and record procedure. Its rules do not make a remote link, pasted text or chat response a canonical physical record.

### Evidence is not approval

- Research findings support Plan; they do not authorize implementation. Plan owns scope, acceptance and delivery work.
- Only the Implement coordinator updates existing Plan progress markers under the guarded procedure. Markers record supported progress, not test proof, approval, a transition or acceptance; a failed required check keeps its dependent gate unmet. See the [safe implementation method](../../.github/skills/rpir-safe-implementation/SKILL.md).
- Review is source-read-only. Its findings inform a manual decision but cannot expand scope, revise the Plan or authorize edits. For supported original-criteria corrections, use the original approved Plan and linked Review, then seek fresh independent Review.
- Reports describe results and remaining work. Distinguish performed, failed, unavailable and not-run checks; a partial report is a checkpoint, not completed delivery.

### Separate effects and decisions

Architectural agreement, implementation approval and delivery acceptance are distinct. Only Plan may draft a directly associated Proposed ADR under its guarded exception; the Plan must bind the relevant decision and conditions. A phase request or clean Review does not create architectural agreement. See the [ADR capability](../../.github/skills/rpir-architecture-decision-records/SKILL.md) for coverage, exact-record and agreement rules.

Implement assigns source changes to RPIR Implementation Worker and every command and test to [RPIR Script Runner](../../.github/agents/script-runner.agent.md). Effective platform permissions remain controlling; a Wiki page, handoff or approved outcome does not bypass a denial or grant unrestricted effects. These summaries do not prove installed behavior. Local Git checkpoints are conditional and distinct from source changes, record persistence, validation and acceptance; see the [checkpoint capability](../../.github/skills/rpir-local-git-checkpoints/SKILL.md).

## Canonical references

- [RPIR lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) — Physical record identity, lineage, authority and phase transitions.
- [Repository Copilot instructions](../../.github/copilot-instructions.md) — Scope, permissions and repository policy.
- [Lifecycle record instructions](../../.github/instructions/lifecycle-records.instructions.md) — Candidate guidance for numbered physical records; not runtime attachment proof.
- [Safe implementation method](../../.github/skills/rpir-safe-implementation/SKILL.md) — Approved scope, progress markers, repair and validation.
- [ADR capability](../../.github/skills/rpir-architecture-decision-records/SKILL.md) — Architectural choice coverage and phase-specific boundaries.
- [Local Git checkpoint capability](../../.github/skills/rpir-local-git-checkpoints/SKILL.md) — Conditional Plan-covered checkpoint effects.
- [RPIR Script Runner](../../.github/agents/script-runner.agent.md) — Bounded command and filesystem effects.

## Related links

- [RPIR](rpir.md) — Follow phase ownership and manual transitions.
- [Choose an artifact](choose-an-artifact.md) — Select a customization primitive.

## Next steps

- Inspect the record and direct physical lineage before relying on its scope or authority.
- Request the next phase with the inspected version you agree to use; keep effect-specific permission, validation and acceptance separate.
