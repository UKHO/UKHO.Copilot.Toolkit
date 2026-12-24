# Research intent discovery

Use this method with the [codebase research Skill](../SKILL.md), the shared [question-resolution Skill](../../rpir-agent-question-resolution/SKILL.md), and its [clarification template](../../rpir-agent-question-resolution/templates/clarification-message.md).

This method owns how Research explores and clarifies an objective. The [lifecycle guardrails](../../rpir-lifecycle-core/references/lifecycle-guardrails.md#invocation-and-transitions) own intake limits, bounded lookups, actual acknowledgment and waiting, explicit deferral, answer provenance, and transition authority. Follow those guardrails; this method does not change them.

## Discover the objective adaptively

For each objective, orient, discover adaptively, reconcile a substantive readback, then investigate. The lifecycle guardrails govern when investigation may proceed and how to handle acknowledgment or explicit deferral.

Treat the initial request as evidence and a hypothesis, not a complete specification. Separate what the engineer stated from inference, and do not ask again for information already supplied. Understand the underlying problem before investigating a named solution. Explore motivation, affected people, a concrete current example, desired outcome, exclusions, priorities, and consequential constraints as relevant; do not turn these dimensions into a questionnaire.

After each answer, reconcile the current understanding and choose the most useful unresolved follow-up that depends on it. Do not keep a question-by-question change log or continue merely to exhaust a topic list. When a consequential point remains unclear, explain why it matters and ask a focused question rather than treating a polished summary as proof of understanding.

Challenge consequential assumptions or contradictions using the supplied facts or evidence available under the lifecycle guardrails. Explain the tension and ask what would distinguish the interpretations. Respect genuine solution constraints; do not manufacture disagreement or broaden discovery without reason.

## Explore a plausible alternative framing

When evidence suggests a materially different underlying need, label it as a **hypothesis**, explain the evidence, and ask a brief question that tests it. Use the answer to offer meaningful directions and trade-offs, with a supported recommendation when available. Get the engineer's direction before deeper exploration; a probe answer alone does not authorize changing the objective. Preserve the original direction unless the engineer chooses otherwise, and use the lifecycle guardrails for any required acknowledgment before proceeding.

## Prepare a substantive readback

For a new objective, prepare a useful confirmation or correction of the current understanding before broad investigation. Distinguish the engineer's statements from inference. Cover the problem, desired outcome, exclusions, supplied constraints, relevant examples, and material unknowns. Include a concrete expected example and a boundary or counterexample when relevant. Invite corrections in the engineer's own words.

Before presenting the readback, assess the dimensions that matter to this objective: motivation and affected people; desired outcome; concrete example and boundaries; constraints and priorities; consequential assumptions and foreseeable decisions. For each, determine whether the engineer answered it, evidence supports it, it is inapplicable (and why), or it remains unresolved with a consequence and useful next step. Count supplied information; do not re-ask it. If a consequential answer remains undeveloped, ask the useful follow-up instead of relying on headings, paraphrase, or question count. Do not force irrelevant dimensions, a quota, or a full transcript.

An engineer's correction changes the affected interpretation and follow-up. Reconcile it before relying on the readback; avoid duplicate confirmation when the correction itself clearly acknowledges the revised understanding. Use the lifecycle guardrails for the actual acknowledgment, wait, or explicit deferral requirements.

## Continue or change objective

When the same objective resumes, reuse the current understanding and actual engineer direction rather than restarting the interview. A newly introduced material objective needs focused discovery of what changed. Later contradictory evidence reopens the affected point, not the entire conversation. Preserve qualified or nonrecommended answers and their conditions; do not silently drift to the recommended direction.

## Illustrations

These examples illustrate question framing and discovery, not a fixed script or required wording.

### A useful choice

**Known:** You report generated test folders accumulating, repeated manual sorting, and a need to preserve useful failure evidence.

**Uncertain:** Whether the concern is the current backlog or the recurring effort.

- **A — Current backlog:** Focus on existing folders; future accumulation stays out of scope.
- **B — Recurring effort:** Also clarify what future retention should achieve.
- **C — Free text/unknown/other:** Qualify the focus, choose another direction, or say what remains unknown.

**Recommendation:** B fits the concern about repeated work; this is a discovery direction, not a cleanup design.

**Question:** Which focus fits, or how would you qualify it?

If the engineer chooses A, acknowledge the narrower objective and follow up only on a relevant backlog detail. Do not substitute B.

### A factual evidence request

**Known:** You say useful failure evidence must remain available.

**Uncertain:** We do not yet know what makes a result useful.

- **A — Share an example:** Describe a recent result you needed to keep and why.
- **B — Point to a source:** Identify a guide or other evidence that shows the need.
- **C — Unknown/other:** Say what is unknown or suggest another route.

**Recommendation:** A is the clearest route if an example is available; B can help establish the boundary otherwise.

**Question:** Which route can you answer, or what would you add?

### Testing an alternative framing

**Known:** You asked for a larger results dashboard, but your example says people miss failures when away from it.

**Uncertain:** **Hypothesis:** awareness while away from the dashboard, rather than display space, may be the underlying need.

**Question:** In that example, would a larger display have helped when nobody was watching, or is another need more important?

If the answer makes the unattended period central, explain that evidence and ask whether to retain the display focus or explore the broader awareness need. The probe answer alone is not a direction change.

### Readback

**Known:** You want less recurring effort managing generated test results while preserving useful failure evidence. You excluded one-off deletion and supplied a constraint that investigation must not modify files. Your example is a failed run needed later for diagnosis.

**Uncertain:** I infer reducing manual sorting matters more than disk use; you have not said that. The required retention duration is also unknown.

**Question:** Does this capture the problem and priorities, or what should I correct? A natural-language answer or “I don't know” is welcome.

The readback distinguishes supplied information from inference and leaves unresolved facts explicit. Apply the lifecycle guardrails to whether further work may proceed while acknowledgment is pending.
