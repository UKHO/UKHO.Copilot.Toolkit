# ADR 025: Practical lettered question routes in RPIR Research

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.2
- **Authored:** 2026-12-02
- **Decision date:** 2026-12-02
- **Author:** RPIR Plan coordinator
- **Decision authority:** Engineer requesting this Toolkit work
- **Agreement evidence:** The inspected [Research brief](../copilot/038-rpir-user-test-followup/001-research-brief.md), 2026-12-02 snapshot, records the engineer's preference for lettered options whenever practical in Research, including simple questions. The engineer subsequently sent the attached implementation request naming this exact [Implementation Plan](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), substantive v0.2, which, under the already-effective Implement transition, supplied sign-off for this complete Proposed v0.2 preimage. This metadata records that agreement and Plan binding.
- **Affected systems:** Research question presentation, shared question owner and linked resources, policy summaries and assurance examples.
- **Related decisions:** Prospectively refines [ADR 015](015-material-rpir-question-contract.md), D1, for Research factual-question presentation only. Preserves its material-choice, actual-answer and waiting obligations and the manual-entry boundaries in [ADR 022](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md).

## Context and problem

The shared RPIR question contract requires meaningful lettered alternatives for material decisions but permits direct, unlettered factual requests. The engineer wants Research to offer options more broadly whenever practical. A bare factual exception does not communicate that default, while mandatory letters for every question can create cosmetic choices or fabricated competing facts.

Research's existing discovery resource demonstrates useful factual evidence routes: supply an example, identify a bounded source, or explain that the evidence is unknown or unavailable. Those routes can improve question usability without pretending the agent knows the missing fact. Shared ownership prevents conflicting Research and lifecycle templates.

## Decision and conditions

### D1: Research defaults to meaningful lettered routes whenever practical

Make lettered routes the Research default whenever they offer useful ways to answer or supply evidence, including simple factual requests. For an unknown fact, offer evidence-supply or bounded evidence-acquisition routes rather than invented factual alternatives, with a genuine free-text/unknown/other route.

Preserve a direct, unbundled Research factual question where no useful alternatives exist. Do not require cosmetic ballots, compulsory labels, a letter-only reply or a fixed number of choices. This exception does not relax the existing material-choice obligations.

Retain the shared question-resolution Skill and clarification template as owners, with an explicitly Research-qualified default and aligned discovery guidance, summaries and assessment examples. Plan, Implement and Review keep their existing contextual clarification behavior; do not import Research's intake interview or broaden their lettering requirements.

Preserve one material decision at a time, plain-English facts and uncertainty, supported recommendations, actual qualified/nonrecommended/unknown answers, bounded pre-acknowledgment lookups, readback acknowledgment, explicit deferral and end-turn waiting. Tool output, automatic continuation and unsent prefills remain neither answers nor consent.

**Actual selection:** Research-only practical lettering recorded in Research; the above wording is its complete Proposed delivery interpretation. Exact-record sign-off remains pending.

**Conditions and dependent work:** [Associated Plan](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), v0.2, Work Item 2 depends on exact agreement and verified coordinator-owned recording under the existing lifecycle contract. Static wording and synthetic examples establish authored expectations, not observed agent behavior.

## Alternatives and reasoning

| Option | Benefits | Limitations and disposition |
| --- | --- | --- |
| Research-only practical lettering, with a useful direct-question exception | Implements the selected preference while preserving factual honesty and shared ownership. | Selected. Requires semantic assessment of useful versus cosmetic routes. |
| Keep the current factual exception without a Research default | Minimal wording change and concise factual questions. | Not selected; does not express the engineer's broader preference. |
| Require letters for every Research question | Uniform appearance. | Not selected; risks artificial options, compulsory ballots and invented facts. |
| Extend practical lettering to all four phases | A common presentation default. | Not selected; expands the explicitly Research-scoped request. |

## Consequences and safeguards

- Expected benefit: Research questions offer useful response paths more consistently, including when the engineer lacks the requested evidence.
- Risk: poorly chosen routes can disguise speculation or pressure the engineer into the recommendation; retain free text and unknown answers.
- Use paired synthetic factual/material examples and the existing assurance rubric. Avoid brittle prose regexes or an invented behavioral harness.
- Preserve phase authority and the five manual stage-entry contracts. Non-stage Toolkit menu visibility is separately governed by [ADR 026](026-five-entry-toolkit-skill-menu.md); this question decision does not select visibility. No tools, delegation, model settings or runtime permissions are added.
- Any future cross-phase presentation change requires its own engineer direction. Preserve accepted ADR history and finalized lifecycle records.

## References and implementation binding

- **Associated Plan:** [001-implementation-plan.md](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), v0.2, Work Item 2; sole delivery hierarchy and acceptance authority.
- **Coverage:** D1, complete Proposed substantive v0.2 preimage. Only a qualifying deliberate Implement request with the exact Plan/ADR binding supplies exact sign-off under already-effective policy; invocation and verified Accepted/date/agreement recording are separate.
- **Source evidence:** [Research](../copilot/038-rpir-user-test-followup/001-research-brief.md), sections Research question options and ADR inputs and remaining gaps, 2026-12-02 snapshot; [question owner](../../.github/skills/rpir-agent-question-resolution/SKILL.md), [clarification template](../../.github/skills/rpir-agent-question-resolution/templates/clarification-message.md) and [discovery resource](../../.github/skills/rpir-codebase-research/references/research-intent-discovery.md), inspected planning inputs.
- **Convention:** Existing numbered Markdown ADRs in this directory and the [ADR template](../../.github/skills/rpir-architecture-decision-records/templates/adr.md). No additional approval body or special renderer is established.

## Status clarification — 2026-12-22

The record metadata states **Accepted** for substantive version v0.2. References above to this ADR as `Proposed` or to pending exact-record sign-off describe its pre-sign-off state and remain historical. The decision remains limited to Research question presentation and does not replace the linked material-question or manual-entry decisions. Acceptance records a decision at a point in time; later changes belong in separate linked ADRs, no universal `Superseded` status is inferred, and changed applicability alone does not block unrelated work. This clarification changes no decision, condition, substantive version, or historical date. The date here is the clarification edit date.
