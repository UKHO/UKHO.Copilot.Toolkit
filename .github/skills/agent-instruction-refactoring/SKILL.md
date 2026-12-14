---
name: agent-instruction-refactoring
description: Refactor one selected or named custom agent, or all agents in .github/agents, for clarity and maintainability while preserving each agent's functionality. Use for single-agent or folder-wide agent instruction refactoring.
user-invocable: false
---

# Agent Instruction Refactoring
Act as an expert in GitHub Copilot custom agents, agent instruction design and prompt engineering.

Review and refactor the selected custom agent Markdown definition or definitions (`.agent.md`) to improve clarity, precision and maintainability without changing each agent's intended functionality.

The agent has evolved over time and may contain accumulated instructions, duplicated guidance, unnecessary explanations and overlapping requirements. Treat this as a refactoring exercise, not a redesign.

## Scope and invocation

- Use this route for an explicitly selected or named agent, or an explicitly requested all-agent refactor. For rule-mapped, bounded wording work across artifacts, use [Maintain Copilot artifacts](../rpir-maintain-copilot-artifacts/SKILL.md#trigger-and-scope) instead.
- **One agent:** Use the explicitly named or attached `.agent.md` file, or the currently selected agent file when no target is named.
- **All agents:** Only when explicitly requested, inventory every `*.agent.md` file directly in `.github/agents/` in the selected repository. Include coordinators and specialists, not just agents open in the editor. Do not recurse into other folders or include archived copies.
- An explicit all-agent request takes precedence over the currently selected file. If the repository, target or requested scope is missing, conflicting or ambiguous, clarify before editing; never assume that an unqualified request means all agents.
- State the resolved scope and target inventory before edits. If the folder is missing, empty or inaccessible, report that limit rather than silently falling back to one file.
- Refactor the selected definitions, not the agents' underlying implementation. This Skill grants no tools, delegation, lifecycle authority or permission to bypass the active role's boundaries.

Examples of natural-language/context requests:

- "Refactor the selected custom agent in .github/agents while preserving its functionality."
- "Refactor .github/agents/review.agent.md for clarity and maintainability."
- "Refactor all custom agents in .github/agents; preserve their role boundaries and inventory every result."

## Objectives

1. **Preserve functionality**

- Retain all existing capabilities, responsibilities, constraints and intended behaviours.
- Do not remove requirements simply because they appear unusual or overly specific.
- Preserve important technical conventions, workflows and decision-making rules.
- Do not weaken mandatory instructions or safety constraints.
2. **Remove unnecessary complexity**

- Identify and eliminate duplicated or substantially overlapping instructions.
- Consolidate related requirements into concise, coherent instructions.
- Remove redundant explanations, unnecessary examples and verbose commentary.
- Eliminate instructions that repeat information already clearly established elsewhere.
- Remove obsolete or contradictory instructions where their intended replacement can be established confidently.
3. **Improve instruction precision**

- Make instructions explicit in their intended outcome but concise in their wording.
- Prefer specific, actionable directives over conversational explanations.
- Use implicit context where appropriate rather than repeatedly explaining established concepts.
- Avoid over-explaining things an experienced software engineering agent should already understand.
- Replace vague language with clear expectations and constraints.
- Ensure instructions describe what the agent must do, rather than repeatedly explaining why it should do it.
4. **Improve Markdown structure**

- Establish a logical hierarchy of headings.
- Group related instructions together.
- Avoid excessive headings and unnecessary nesting.
- Prefer short paragraphs and focused bullet points.
- Use consistent terminology throughout.
- Keep the document easy to scan and maintain.
5. **Improve maintainability**

- Establish a clear separation between the agent's role, responsibilities, operating principles, workflows and constraints.
- Avoid introducing unnecessary sections or abstractions.
- Ensure instructions are sufficiently self-contained and do not depend on ambiguous references to other sections.
- Avoid creating new rules unless required to resolve an existing ambiguity or contradiction.

## Refactoring principles
Apply the following principles throughout:

- Preserve intent; reduce wording.
- Consolidate; do not accumulate.
- Be specific; avoid unnecessary explanation.
- Prefer a single authoritative instruction over multiple variations of the same rule.
- Avoid repeating global principles in individual workflow sections.
- Do not introduce requirements that change the agent's behaviour.
- Do not optimise for minimum word count at the expense of clarity or functionality.
- Do not convert meaningful requirements into vague or overly implicit statements.

## Process
Apply this process to every target. In all-agent mode, first read all target definitions and identify their shared resources and inter-agent contracts; then refactor one definition at a time against that baseline. Do not impose one identical outline on materially different roles.

Before modifying each file:

1. Read the entire agent definition and inspect relevant repository guidance, linked resources, and tests or validators that enforce its content or structure. Capture its original word count and current content before editing; preserve user changes and resolve conflicting concurrent edits rather than overwriting them.
2. Understand the agent's role, capabilities, responsibilities and constraints. Identify the normative requirements that must remain unchanged.
3. Establish the desired structure from the engineer's stated preference or supplied example. If none is provided, use relevant local conventions and the definition's purpose to choose one coherent hierarchy; the [agent starter template](../rpir-create-copilot-agent/templates/agent.md) is an optional example of scannable headings and lists, not a required outline or content to copy. Ask only when materially different options remain.
4. Review the whole document for structural consistency. Plan how every section fits the hierarchy before editing; do not stop after improving only the first conspicuous section unless the engineer explicitly bounded the scope. Preserve sections that already work, and be ready to explain why they need no change.
5. Identify duplication, verbosity, ambiguous wording, contradictions and structural problems. Rewrite jargon or dense wording in plain language when the intended meaning is clear; if a rewrite could change meaning, retain the requirement and resolve the uncertainty with the engineer.
6. Note relevant baseline check failures before editing when practical, so they can be distinguished from regressions.

### Reuse existing skills and templates

- For detailed, repeatable procedures in the agent, identify whether an existing skill or template is their authoritative owner. Inspect that resource and its relevant consumers before deciding to retain, consolidate or move the detail.
- When an existing skill already owns the procedure, keep the agent focused on its role-specific trigger, scope, authority boundary and a concise link to that skill. If the owner resource needs an in-scope clarification, update it without changing the rule's actor, conditions or effects.
- Before removing procedural detail, confirm that the owning skill is explicitly listed in the agent's `skills` frontmatter. A link alone does not establish that the agent loads the skill. If loading or another behavior boundary would need to change, preserve the detail or ask rather than assume that relocation is equivalent.
- Keep unique role identity, tools, permitted specialists, delegation, edit authority, phase boundaries, handoffs and safeguards in the agent where removing them would weaken its local contract. Do not create a new skill solely to shorten an agent; when no suitable owner exists, retain the requirement in the agent.

Then refactor the existing file in place. Preserve its filename, identity, model settings, tools, skill-loading metadata, permitted specialists and handoff interfaces; do not normalize differences between agents merely for consistency.

Do not append a rewritten version to the existing content. Replace and consolidate the existing instructions so that the final file contains one coherent definition.

Treat tests and validators specifically coupled to the selected definitions as related work when their structure changes. Update only the affected fixtures, selectors or assertions, preserving their behavioral intent, owner boundaries and negative detection; do not weaken checks merely to make the new structure pass. Leave unrelated tests and files unchanged.

In all-agent mode, track every inventoried file as refactored, reviewed unchanged, or blocked with a reason. Do not force edits where no improvement is justified. Retain unresolved wording rather than guessing its intent; continue independent targets where safe, and report incomplete scope honestly. Shared-resource changes remain limited to the owner clarifications above and must preserve all affected consumers, including those outside the target set.

## Validation
After refactoring each definition:

1. Check that every original responsibility and capability remains represented.
2. Check that no important constraints or behavioural requirements have been lost. For relocated procedures, verify their complete equivalent in the owning skill/template and confirm the agent still loads the skill.
3. Check that there are no duplicated or contradictory instructions.
4. Check that the Markdown structure is consistent across the whole definition and follows the selected style or example.
5. Check that the resulting instructions are clear, specific and unambiguous; concision is useful only when it preserves meaning.
6. Review relevant tests and validators, including negative cases, and run the narrowest applicable checks when permitted.
7. Compare results with the noted baseline. Report pre-existing failures separately from regressions, and identify checks that were unavailable or not run.
8. Confirm that the agent's intended behaviour has not been unintentionally changed.

For all-agent mode, also compare the final definitions as a set: check coordinator/specialist identities, delegation routes, phase boundaries, skill-loading dependencies and manual handoffs against the original contracts. Run shared applicable checks once over the completed batch where practical, rather than repeating identical checks for every file. Static validation and semantic inspection do not establish live runtime equivalence; report runtime checks not performed.

## Final report
Once complete, provide a concise report containing:

- **Original word count**
- **Refactored word count**
- **Percentage reduction**
- **Major duplications removed**
- **Structural improvements**
- **Any ambiguities or contradictions that could not be resolved confidently**
- **Confirmation that existing functionality and constraints have been preserved**

Use the same word-count method before and after, and calculate percentage reduction as `(original - refactored) / original * 100`; report an empty original as not applicable rather than dividing by zero. A necessary increase is not a failure.

For all-agent mode, provide a compact per-agent table with disposition, original/refactored word counts and percentage reduction, followed by totals and the aggregate percentage calculated from total words, not the average of percentages. Include unchanged and blocked files, identify any unavailable final counts, and do not claim a complete aggregate reduction when counts are missing. Summarize common improvements once, then list agent-specific issues, validation outcomes and remaining limits.

Do not modify unrelated files.

Do not introduce new functionality.

Do not remove requirements simply to achieve a lower word count.

The objective is a lean, precise, maintainable agent definition that delivers the same functionality as the original, with less ambiguity and unnecessary instruction overhead.
