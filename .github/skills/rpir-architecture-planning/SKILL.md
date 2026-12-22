---
name: rpir-architecture-planning
description: Convert approved requirements and repository evidence into a file-level implementation plan with trade-offs, risks, and acceptance criteria. Use when planning a feature, refactor, or customization workflow before edits.
user-invocable: false
---

# RPIR architecture planning

## Trigger

Use this Skill before edits when approved requirements need an implementation plan. The engineer should be able to tell what will change and why, Implement should know which decisions are settled and which details it owns, and Review should know what evidence would demonstrate success.

## Inputs

Start from approved requirements, relevant repository evidence, and the engineer's actual selections and qualifications. The predecessor is either an inspected Research snapshot or an inspected Review with engineer-chosen material scope and the lineage described under [Limits](#limits). Deliberate Plan entry with the inspected predecessor authorizes planning only; the lifecycle core defines [transitions and outcome authority](../rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority).

## Procedure

Use the [documentation-writing Skill](../rpir-documentation-writing/SKILL.md) as shared editorial guidance, without replacing the Plan-specific requirements below. Use the [implementation plan template](./implementation-plan-template.md) to answer three questions:

**What result are we committing to?** Describe the observable change, its acceptance criteria, and its material boundaries. Connect each requirement to the files, symbols, interfaces, or documentation it affects. Show why the approach is feasible here: cite still-applicable Research and repository evidence, the patterns worth reusing, the alternatives considered, and the trade-offs that matter. Identify owners, dependencies, risks, and any sequencing, rollout, or mitigation the outcome depends on. For an alignment scan, name its purpose, active owners and source roots, historical exclusions, and what counts as finished.

**Which decisions can Implement rely on?** A complete Plan accounts for every architectural choice, including discoveries during planning. Use the [ADR method](../rpir-architecture-decision-records/SKILL.md) to bind each choice to the applicable inspected record, section, version, state, actual agreement, conditions, and affected Work Items. Where all choices are routine, say why. Complete Proposed content may await sign-off; a material choice still awaiting selection belongs in [Resolve material planning gaps](#resolve-material-planning-gaps). Implement owns ordinary details and repairs within the agreed boundaries, including aligning routine contradictions. A new material commitment belongs with the engineer.

**How will we know the work is done?** Give each intended result one place in the Work Item register and matching, proportionate Work Item → Task → Step detail. Each Work Item has an explicit exit gate: observable acceptance **and** the specified successful result of every required check. Ground those checks in the repository's actual build, test, or script capabilities. Give each item its normal post-validation checkpoint or a justified exception under one bounded [local checkpoint strategy](../rpir-local-git-checkpoints/SKILL.md). Start markers unchecked. Under the [implementation method](../rpir-safe-implementation/SKILL.md), Implement marks Steps and Tasks as outcomes are achieved and the Work Item only when its gate passes. Markers track progress; validation and Review acceptance rest on evidence.

### Delegated analyst boundary

The analyst's entire deliverable is a cited, non-persistent assessment of the assigned question. Its value is what the coordinator learns from read-only investigation: which options fit the requirements and affected areas, where the risks or uncertainties lie, and how the approach could be checked. For an architectural choice, distinguish the alternatives from the actual selection or pending decision, its conditions, and the work it affects.

The RPIR Plan coordinator alone authors the canonical Plan. It uses brief orientation and engineer dialogue to frame decisions and bounded assignments, reconciles the findings, and writes and verifies the Plan and any eligible associated Proposed ADR. Significant investigation, analysis, and report drafting belong to permitted specialists; commands and checks belong to RPIR Script Runner. If a required specialist is unavailable or ambiguous, report that to the engineer for an alternate route. These are role boundaries, not platform-enforced isolation.

### Physical Plan persistence and output

A canonical Plan is a contained, numbered record in the verified Research folder whose identity, content, and direct same-folder links the coordinator has read back. Preserve existing records: on collision, recheck the inventory and use an absent number in the same topic only while identity and ownership remain clear. Apply the [lifecycle core](../rpir-lifecycle-core/SKILL.md) for permissions and record safeguards. If the destination, save, or readback cannot be verified, the result is an unfinished draft; report the limitation and continue independent safe planning.

### Resolve material planning gaps

A useful account of a gap tells the engineer what the evidence establishes, what remains open, which work depends on it, and what can proceed independently.

- **A decision is needed.** Preserve the engineer's actual answers, including qualified or nonrecommended selections. Where new evidence reopens a commitment, explain what changed. Use [question resolution](../rpir-agent-question-resolution/SKILL.md) to ask the engineer only for the outstanding decision or fact. Reflect the answer in the working Plan's scope or acceptance; clarification resumes planning, not the next phase.
- **The proposed solution lacks essential evidence.** If the mechanism or its feasibility was never established, or new evidence genuinely reopens it, identify the gap and recommend scoped, engineer-directed Research. The conclusion is unfinished Research, not an Implement task or an automatic phase restart.
- **A fact can reasonably be checked during delivery.** A suitable named read-only specialist handles significant investigation within planning scope. If a material fact still reasonably remains open (for example, actual runtime availability), its Work Item explains what mechanism the evidence supports and why this fact remains unknown. What bounded observation will settle it? What would each result mean for the affected work, and which responses are already in scope? Identify when the engineer must decide, particularly if the result changes architecture or essential feasibility. This route allows independent work to proceed; it requires neither zero unknowns nor proof that earlier discovery was impossible. It cannot replace accessible essential research.

Before offering any Plan as ready—including an amendment—the coordinator resolves Plan-owned selections and prepares any necessary directly associated Proposed ADR under the ADR safeguards. Reuse an applicable record and established consumer convention; if no convention is evidenced, obtain the engineer's selection before drafting. Directory permission, file permission, save, and readback remain separate.

The coordinator must save and read back the candidate, then request an independent, separate-context, read-only assessment from RPIR Stage Assurance of that exact saved version, its inspected predecessor, applicable ADRs, constraints, and supporting evidence. The coordinator owns findings and corrections. After any delivery-relevant change, send the revised saved version for an independent recheck of the findings and affected dependencies; an assessment of an earlier version does not establish readiness. Offer the Plan as ready only when the assessment covers the final substantive version and no deliverability issue remains unresolved. Record the checked version, outcome, and findings/recheck reconciliation in the existing Plan handoff, not a separate approval or lifecycle record.

If Stage Assurance is unavailable or a material finding cannot be resolved, use the [question-resolution method](../rpir-agent-question-resolution/SKILL.md) for one focused question about the missing evidence or decision and its affected work. Do not substitute self-review, claim readiness, or declare the Plan blocked; only the engineer may declare it blocked. Continue independent permitted planning. An unfinished draft may be saved without claiming readiness or obtaining an assessment. A check that legitimately requires delivered code may remain pending only when the Plan gives a supported execution route, interpretation for each result, and in-scope responses. Historical Plans are not subject to retroactive assessment or rewriting. This assessment is advisory, creates no approval or phase transition, and does not change the deliberate Research → Plan → Implement → Review transitions.

## Limits

For material Review scope, identify the inspected versions and direct relationships from Review to implementation report to prior Plan to original Research. A supported correction to original criteria instead returns manually to Implement with the original approved Plan and inspected Review. Preserve mixed or unclear findings and finalized history; acceptance belongs to verified clean Review.

Planning changes the working Plan and, under their own guards, directly associated Proposed ADRs and eligible lifecycle bookkeeping. It grants no source or configuration edits; Research and Review remain source-read-only. Publication and optional status mirrors do not authorize a transition or implementation.

## Validation

Could Implement act within the stated boundaries and could Review distinguish success from partial delivery using the cited criteria and checks? Confirm feasibility against inspected evidence. Describe known consequential command or external effects. Respect actual denials and reconcile uncertain destructive or external effects before any retry.

## Outputs

An analyst returns findings to the coordinator. For the coordinator's Plan and chat, follow the [reader-facing output rule](../rpir-lifecycle-core/SKILL.md#reader-facing-outputs). Lead with the deliverable, its scope, and how it will be accepted. Link the exact ADR bindings and make clear what any decision or evidence gap holds up and how it can be resolved. State what the checks can establish and how each Work Item fits the checkpoint strategy. Close with the actual [save/readback result](#physical-plan-persistence-and-output) and the next manual action for RPIR Implement. Distinguish cited facts from assumptions, recommendations, and decisions.
