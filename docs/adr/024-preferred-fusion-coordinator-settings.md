# ADR 024: Preferred Fusion settings for RPIR coordinators

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.2
- **Authored:** 2026-12-02
- **Decision date:** 2026-12-02
- **Author:** RPIR Plan coordinator
- **Decision authority:** Engineer requesting this Toolkit work
- **Agreement evidence:** The inspected [Research brief](../copilot/038-rpir-user-test-followup/001-research-brief.md), 2026-12-02 snapshot, records the engineer's selection of Research's `fusion` / `preferred` / `standard` configuration for the four coordinators. The engineer subsequently sent the attached implementation request naming this exact [Implementation Plan](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), substantive v0.2, which, under the already-effective Implement transition, supplied sign-off for this complete Proposed v0.2 preimage. This metadata records that agreement and Plan binding.
- **Affected systems:** Toolkit coordinator definitions, authoritative model profile, authoring guidance and contract verification.
- **Related decisions:** Prospectively replaces [ADR 020](020-fixed-rpir-coordinator-models.md), D1, for coordinator configuration only. Retains its D2 specialist decision and the native mechanism and observation safeguards in [ADR 014](014-copilot-model-preferences-and-support-baseline.md). Accepted history is not edited.

## Context and problem

The four phase coordinators own consequential planning, delivery and acceptance boundaries. The previous allocation selected GPT-6.1 Sol, high reasoning and required model selection for each coordinator. Current source is inconsistent with that allocation: Research declares Fusion/preferred/standard, Plan retains Sol/required/high, and Implement and Review declare Fusion/required/standard.

The engineer reported successful Research use and selected its configuration for all four coordinators after an Implement model-availability error. The screenshot proves an availability error, not the loaded definition, effective model, fallback cause or causal relationship with the authored preference. Archived candidate headers support the configuration comparison but do not establish installed dispatch.

The repository already uses one authoritative role profile and a scalar native model preference. Its contract verifier currently rejects specialist projection drift before reaching coordinators. Changing coordinator settings must not conceal that failure or imply permission to change specialists.

## Decision and conditions

### D1: Four coordinators use Fusion/preferred/standard

Configure RPIR Research, Plan, Implement and Review with scalar `model: fusion`, `model-policy: preferred` and `reasoning-effort: standard`. Align coordinator profile entries, projections, authoring and maintenance guidance, directly related documentation and verification expectations with that tuple.

Keep the existing role classifications, single-profile mechanism, VS Code support baseline and explicit authority boundaries. Preserve the specialist decision of `hydrafusion` with Fusion-managed reasoning and the current specialist declarations unchanged; their existing `fusion` projection drift remains an explicitly reported discrepancy, not an authorized repair.

`preferred` is less restrictive than `required`. It is not a guarantee of availability, dispatch, effort enforcement or fallback. Do not infer fallback from missing telemetry or describe the original error as fixed by static alignment. Existing supported-override and truthful-observation safeguards remain applicable, without introducing a router, fallback list, global setting or task-call override.

**Actual selection:** The engineer-selected tuple recorded in Research is adopted as the complete Proposed direction. Exact-record sign-off remains pending.

**Conditions and dependent work:** [Associated Plan](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), v0.2, Work Item 1 depends on exact agreement and verified coordinator-owned recording under the existing lifecycle contract. Runtime activation, model/account queries and release preparation remain outside this decision's delivery authorization.

## Alternatives and reasoning

| Option | Benefits | Limitations and disposition |
| --- | --- | --- |
| Fusion/preferred/standard for four coordinators | Implements the engineer's selected, reportedly successful Research configuration; removes the authored required-model restriction. | Selected. Adequacy and resolution for other coordinators remain unobserved. |
| Retain Sol/high/required | Preserves the previous fixed coordinator allocation and strict selection policy. | Not selected; does not follow the engineer's direction. Availability remains unestablished. |
| Fusion/required/standard | Shares Research's model and effort while retaining strict selection. | Not selected; retains the policy distinction the engineer chose to remove. The original failure's cause is still unknown. |
| Omit explicit model or effort preferences | Reduces authored configuration and permits host defaults. | Not selected; creates a different contract from the supplied Research tuple. |

## Consequences and safeguards

- Expected benefit: a consistent authored coordinator policy matching the selected direction.
- Risk: a preferred policy may permit different resolution, and standard reasoning is not established as equivalent to the previous high preference for every coordinator.
- Verification must expose actual coordinator-native results independently of specialist drift, while retaining specialist assertions and a nonzero aggregate result when that drift fails.
- Static delivery acceptance is limited to the selected configuration and its checks. It does not establish a globally conforming checkout or runtime error resolution.
- Reversal requires a separately authorized prospective decision and attributable source changes; do not rewrite accepted decisions, archived candidates or historical lifecycle evidence.

## References and implementation binding

- **Associated Plan:** [001-implementation-plan.md](../copilot/038-rpir-user-test-followup/001-implementation-plan.md), v0.2, Work Item 1; sole delivery hierarchy and acceptance authority.
- **Coverage:** D1, complete Proposed substantive v0.2 preimage. Only a qualifying deliberate Implement request with the exact Plan/ADR binding supplies exact sign-off under already-effective policy; invocation and verified Accepted/date/agreement recording are separate.
- **Source evidence:** [Research](../copilot/038-rpir-user-test-followup/001-research-brief.md), sections Required model unavailable and ADR inputs and remaining gaps, 2026-12-02 snapshot; [model-selection Skill](../../.github/skills/rpir-agent-model-selection/SKILL.md) and [profile](../../.github/skills/rpir-agent-model-selection/references/role-profiles.md), inspected planning inputs.
- **Convention:** Existing numbered Markdown ADRs in this directory and the [ADR template](../../.github/skills/rpir-architecture-decision-records/templates/adr.md). No additional approval body or special renderer is established.

## Status clarification — 2026-12-22

The record metadata states **Accepted** for substantive version v0.2. References above to this ADR as `Proposed`, to pending exact-record sign-off, or to a proposed configuration describe its pre-sign-off state and remain historical. This later coordinator configuration decision is separately linked to ADR 020 and does not rewrite its history or change specialist decisions outside its stated scope. No universal `Superseded` status is inferred, and changed applicability alone does not block unrelated work. This clarification changes no decision, condition, substantive version, or historical date. The date here is the clarification edit date.
