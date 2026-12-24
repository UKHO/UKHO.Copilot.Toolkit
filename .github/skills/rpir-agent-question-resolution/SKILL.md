---
name: rpir-agent-question-resolution
description: Guide clear factual and decision questions, useful answer routes, and answer-dependent follow-up without guessing.
user-invocable: false
---

# RPIR agent question resolution

## Trigger

Use this Skill and its [clarification message template](./templates/clarification-message.md) whenever you need to ask an engineer a factual clarification or material decision. It covers the question and answer exchange, not ownership of the work being discussed.

## Inputs

- The request and conversation, including information already supplied.
- The fact or decision that remains uncertain and why it matters.
- Relevant evidence already available within the active work's scope.

## Procedure

1. Establish what the engineer has said. Separate observed facts, your inferences, and unresolved points. Do not ask again for information already provided or present an inference as the engineer's intent.
2. Decide whether a question is needed. Ask about a material unknown when the answer affects the work and cannot be established from available evidence. Do not invent facts or preferences; disclose a supported, reversible low-impact assumption when useful.
3. Frame the question proportionately:
   - For a factual gap, ask one direct, unbundled question. If the fact is unknown, suggest a practical way to provide or obtain the evidence rather than guessing.
   - For a material decision, ask one decision at a time. Explain the relevant facts, uncertainty, and affected action in plain English. Offer meaningful alternatives and their trade-offs, ending with a genuine free-text/unknown/other route. Give a supported recommendation and reason when available.
   - Invite natural-language, qualified, nonrecommended, and unknown answers. Do not force a ballot or treat the recommendation as the answer.
4. Use the answer before asking dependent follow-ups. Acknowledge the direction, update the affected understanding or assumption, and ask only what remains materially unresolved. Preserve qualifications and conditions; do not restart the discussion unnecessarily.
5. Keep unanswered points unresolved rather than guessing. Use the engineer's actual response and preserve its qualifications and conditions.

## Outputs

- A clear factual question or a single, contextualized material decision with useful alternatives and a supported recommendation when available.
- An updated understanding that reflects the engineer's actual answer, including qualifications or remaining unknowns.

## Validation

- Check that the question concerns information not already supplied and explains why a material answer is needed.
- Check that a factual request is direct and unbundled, or that a material decision presents meaningful options, trade-offs, and a free-text/unknown/other route.
- Check that the recommendation is supported and is not presented as the engineer's choice.
- After a response, check that the updated understanding preserves its actual meaning and conditions.

## Limits

This Skill covers asking and understanding answers; it does not prescribe investigation or implementation.
