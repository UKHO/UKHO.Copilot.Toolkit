---
description: "Template for an initial or material Review-origin RPIR implementation plan"
---

# Implementation plan

For new Plans: [planning method](./SKILL.md), [reader-facing output rule](../rpir-lifecycle-core/SKILL.md#reader-facing-outputs), and [documentation-writing Skill](../rpir-documentation-writing/SKILL.md). Omit inapplicable fields and empty examples; keep required actions and material gaps visible.

## Outcome and boundaries

- **Outcome and acceptance:** `<observable deliverable and original success criteria>`
- **Change boundary:**
  - **Affected areas and owners:** `<areas, owners and likely files>`
  - **Inclusions and exclusions:** `<included effects and material exclusions>`
  - **Compatibility and security:** `<commitments and constraints>`
  - **External effects and dependencies:** `<consequential effects and dependencies, or why not applicable>`
- **Approach:** `<selected mechanism and why it is feasible here, with applicable Research and repository evidence; distinguish selections from recommendations>`
- **Architectural choice coverage and ADR binding:**
  - **Choice and disposition:** `<each Research or Plan choice, its actual selection or pending decision; or evidence that all choices are routine>`
  - **ADR identity and rationale:** `<inspected standalone ADR path/ID and section for rationale and alternatives>`
  - **Snapshot and decision state:** `<substantive version/snapshot and state>`
  - **Agreement and conditions:** `<actual agreement evidence and decision-critical conditions>`
  - **Affected Work Items:** `<existing Work Item IDs constrained by the choice>`
  - A complete Proposed ADR can await sign-off at handoff; remaining Proposed after qualifying sign-off is not an implementation requirement or acceptance criterion. See the [ADR method](../rpir-architecture-decision-records/SKILL.md).
- **Architecture boundaries and unresolved conditions:** `<material architectural constraints; unresolved choice, missing source or essential feasibility gap, with evidence, dependent work or effects, resolution route and independent work that can continue>`
- **Local Git checkpoint strategy:**
  - **Strategy reference:** `<stable identifier>`
  - **Authorization:** The deliberate Implement request with this inspected Plan is the engineer's explicit approval and commit request for the covered checkpoints. Phase-record checkpoints require a separate explicit bounded grant.
  - **Repository/worktree and branch selection:** `<intended repository/worktree and branch-selection rule>`
  - **Covered content and effects:** `<bounded local staging/append-only scope and included content>`
  - **Exclusions:** `<excluded content and prohibited effects>`
  - **Executor and candidate validation:** `<RPIR Script Runner ownership and candidate-relevant validation standard>`
  - **Local policy and helpers:** `<consumer policy, identity/signing expectations and consequential hooks, filters or helper effects>`
  - **Validity and revocation:** `<validity, revalidation and revocation conditions>`
  ([checkpoint capability](../rpir-local-git-checkpoints/SKILL.md))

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

**Commit plan:**
- **Strategy reference:** `<shared strategy ID>`
- **Normal post-validation boundary:** `<when the candidate is considered>`
- **Coherent content and purpose:** `<candidate content and why it is a useful unit>`
- **Combination, deferral or no-commit exception (if applicable):** `<actual constraint/reason, affected IDs, validation/dependency consequence, why the normal boundary is unsuitable, and any later boundary>`

**Residual factual unknown (if applicable):**
- **Supported mechanism and evidence:** `<mechanism and existing evidence>`
- **Why it remains unknown:** `<why this material fact reasonably remains open>`
- **Bounded observation and interpretation:** `<observation and what each result establishes>`
- **Affected Work Items, effects and acceptance:** `<dependent scope and criteria>`
- **Permitted responses and escalation:** `<in-scope responses, engineer decision condition and route>`
- **Independent work:** `<work that can continue, or why none can>`

## Execution guidance and validation

- **Evidence and assumptions:** `<inspected predecessor and repository sources; facts, assumptions and open decisions>`
- **Execution alignment scans:** `<purpose, relevant roots, active owners, historical exclusions and completion condition>`
- **Useful checks:** `<shared checks and expected results, evidence limits and unavailable checks>`
- **Safety and recovery:** `<material risks, external effects, safeguards and rollback considerations>`
- **Questions and handoff:** `<open engineer questions, effects awaiting a decision and next manual action>`
- **Plan readiness assurance:** `<for a ready Plan: exact saved version independently checked by RPIR Stage Assurance, assessment outcome, findings and coordinator reconciliation/rechecks; if unavailable or a material finding remains unresolved, the focused question and no readiness claim. This is advisory, not a separate approval or record>`

## Identity and lineage

- **Receiving entry and exact subject:** `<verified RPIR Plan role, deliberate request, inspected physical Research snapshot or engineer-selected material Review scope, and qualifications>` ([core entry contract](../rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority))
- **Subject and Plan version:** `<substantive version and actual contained numbered Plan identity when local>`
- **Direct predecessor:** `<inspected Research identity/version and direct same-folder link when local; for material Review scope, inspected identities/versions and direct links for Review -> implementation report -> prior Plan -> original Research>`
- **Provenance:** `<original source locator or channel; no local path for a non-local source>`
- **Chat/session provenance (optional):** Client: `<exposed value or "not exposed">`; session identifier: `<exact exposed value or "not exposed">`; session-store-relative folder locator: `<exposed relative locator without user-specific paths, or "not exposed">`
- **Physical output:** `<actual save/readback result for identity, content and direct links, or draft limitation>`
- **Authority:** `<bounded scope for the next deliberate engineer-sent Implement request with this inspected physical Plan version>`

