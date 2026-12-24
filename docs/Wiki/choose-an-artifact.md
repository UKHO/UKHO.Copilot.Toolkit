---
title: Choose an artifact
description: Choose a Copilot customization or workflow mechanism for the task
---

## Purpose and audience

**Purpose:** Help readers choose the smallest GitHub Copilot customization or workflow mechanism that fits their need.

**Audience:** Toolkit consumers deciding whether they need repository context, a reusable capability, a shortcut, a role, delegated work or a deliberate workflow transition.

## Prerequisites

- Identify the task or repository problem you want to address.
- For a consequential customization change, understand the [RPIR workflow](rpir.md).

## Content

Choose by the job to be done. Instructions, Skills, prompt files and custom agents are customization files; subagent invocations and handoffs are runtime mechanisms, not separate file types.

| Need | Choose | Activation and source form |
| --- | --- | --- |
| Stable repository facts or conventions available across tasks | **Instruction** | Applied according to its scope where supported, or attached manually; for example, `.github/copilot-instructions.md` or `.github/instructions/*.instructions.md`. |
| A repeatable capability with references, templates or other resources | **Skill** | Model-selected when relevant, or deliberately user-invoked when its metadata permits; `.github/skills/<skill-name>/SKILL.md` with optional resources. |
| A saved shortcut for a specific task | **Prompt file** | User-invoked where supported; `.github/prompts/<name>.prompt.md`. The Toolkit currently contributes no prompt files. |
| A sustained role with explicit tools or meaningful capability boundaries | **Custom agent** | User-selected or delegated by an authorized coordinator; `.github/agents/<name>.agent.md`. |
| Parallel or role-specific work delegated by a parent | **Subagent invocation** | Runtime delegation, not a file type; a custom agent may provide its configuration. |
| A deliberate transition between workflow stages | **Handoff** | A user-controlled transition declared by an agent, not background delegation. |

Use an instruction for stable context, a Skill for a repeatable resource-backed capability, a prompt for a deliberate shortcut, and a custom agent when a sustained role or meaningful capability boundary is needed. Delegate work when separating it or assigning a distinct role provides a concrete benefit.

Customizations guide Copilot; they do not provide deterministic security or approval. Keep tools, scope, inputs, outputs, exclusions and effects explicit. For RPIR, select the receiving coordinator, then deliberately invoke its entry Skill or send a natural-language request with the inspected physical input. Selecting or loading an item, quoted text and unsent suggestions are not invocation. Clarify missing or conflicting input; actual role, effective policy and platform permissions remain controlling.

See [how to make a deliberate RPIR handoff](rpir.md#make-a-deliberate-handoff) and the [lifecycle evidence and authority guide](lifecycle-evidence-and-authority.md). Authored guidance does not prove runtime behavior.

## Canonical references

- [Repository Copilot instructions](../../.github/copilot-instructions.md) — Canonical repository governance, least-privilege, approval and scope boundaries.
- [Create a custom agent](../../.github/skills/rpir-create-copilot-agent/SKILL.md) — Guidance for defining a role, tools and delegation boundaries.
- [RPIR lifecycle core](../../.github/skills/rpir-lifecycle-core/SKILL.md) — Canonical phase transitions, inputs and authority boundaries.

## Related links

- [RPIR](rpir.md) — Understand the workflow before making a consequential customization change.
- [Artifact catalogue](artifact-catalogue.md) — Find current Toolkit artifacts and their canonical paths.
- [Lifecycle evidence and authority](lifecycle-evidence-and-authority.md) — Interpret plans, reports and other lifecycle evidence.

## Next steps

- Choose the smallest suitable customization, then inspect its canonical authoring guidance before editing.
- For a consequential change, begin with Research and follow the manual RPIR handoffs using the inspected lifecycle records.
