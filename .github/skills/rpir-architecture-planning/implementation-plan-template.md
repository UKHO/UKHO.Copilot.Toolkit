---
description: "Template for an initial or material Review-origin RPIR implementation plan"
---

# Implementation plan

For new Plans: [planning method](./SKILL.md) and [reader-facing output rule](../rpir-lifecycle-core/SKILL.md#reader-facing-outputs). Omit inapplicable fields and empty examples; keep required actions and material gaps visible.

## Outcome and boundaries

- **Outcome and acceptance:** `<observable deliverable and original success criteria>`
- **Change boundary:** `<affected areas and owners, likely files, material exclusions, compatibility/security commitments and consequential external effects>`
- **Approach:** `<selected mechanism and why it is feasible here, with applicable Research and repository evidence; distinguish selections from recommendations>`
- **Architectural choice coverage and ADR binding:** `<each Research or Plan choice: actual selection or pending decision, inspected standalone ADR path/ID and section for rationale and alternatives, substantive version/snapshot, decision state, actual agreement evidence, conditions and affected Work Item IDs; or evidence that all choices are routine>`
  - A complete Proposed ADR can await sign-off at handoff; remaining Proposed after qualifying sign-off is not an implementation requirement or acceptance criterion. See the [ADR method](../rpir-architecture-decision-records/SKILL.md).
- **Architecture boundaries and unresolved conditions:** `<material architectural constraints; unresolved choice, missing source or essential feasibility gap, with evidence, dependent work or effects, resolution route and independent work that can continue>`
- **Local Git checkpoint strategy:** `<stable strategy reference; bounded local staging/append-only scope, repository/worktree/branch selection, included and excluded content, RPIR Script Runner ownership, candidate validation, local policy, validity and revocation>` ([checkpoint capability](../rpir-local-git-checkpoints/SKILL.md))

## Planned work

One authoritative Work Item register, with progress markers initially unchecked.

| Completion and ID | Intended result and affected area | Source / acceptance criterion |
| --- | --- | --- |
| [ ] Work Item 1 | `<result and likely locations>` | `<Research/requirements evidence and observable acceptance>` |

## Detailed work items

One matching detail section per register row, with ordered Task and Step IDs.

### Work Item 1: `<intended result>`

- [ ] **Task 1.1: `<meaningful outcome>`**
  1. [ ] **Step 1.1.1:** `<intended action or useful checkpoint>`

**Dependencies:** `<relevant dependencies; omit when inapplicable>`

**Acceptance:** `<observable item-level result linked to the source/criterion above>`

**Exit gate:** `<acceptance is met and each required validation has its specified successful result; identify evidence>`

**Validation:** `<relevant check and expected result, or reason unavailable>`

**Commit plan:** `<strategy reference; post-validation boundary, coherent content and purpose; or justified combination, deferral or no-commit exception with actual constraint, affected IDs, validation/dependency consequence, why the normal boundary is unsuitable and any later boundary>`

**Residual factual unknown (if applicable):** `<supported mechanism, evidence and why the material fact remains unknown; bounded observation, interpretation and permitted responses; affected Work Items, effects and acceptance; escalation condition and independent work>`

## Execution guidance and validation

- **Evidence and assumptions:** `<inspected predecessor and repository sources; facts, assumptions and open decisions>`
- **Execution alignment scans:** `<purpose, relevant roots, active owners, historical exclusions and completion condition>`
- **Useful checks:** `<shared checks and expected results, evidence limits and unavailable checks>`
- **Safety and recovery:** `<material risks, external effects, safeguards and rollback considerations>`
- **Questions and handoff:** `<open engineer questions, effects awaiting a decision and next manual action>`

## Identity and lineage

- **Receiving entry and exact subject:** `<verified RPIR Plan role, deliberate request, inspected physical Research snapshot or engineer-selected material Review scope, and qualifications>` ([core entry contract](../rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority))
- **Subject and Plan version:** `<substantive version and actual contained numbered Plan identity when local>`
- **Direct predecessor:** `<inspected Research identity/version and direct same-folder link when local; for material Review scope, inspected identities/versions and direct links for Review -> implementation report -> prior Plan -> original Research>`
- **Provenance:** `<original source locator or channel; no local path for a non-local source>`
- **Chat/session provenance (optional):** Client: `<exposed value or "not exposed">`; session identifier: `<exact exposed value or "not exposed">`; session-store-relative folder locator: `<exposed relative locator without user-specific paths, or "not exposed">`
- **Physical output:** `<actual save/readback result for identity, content and direct links, or draft limitation>`
- **Authority:** `<bounded scope for the next deliberate engineer-sent Implement request with this inspected physical Plan version>`

