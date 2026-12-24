---
name: rpir-failure-report
description: Capture a self-contained RPIR failure report for one topic using relevant evidence from the originating and other accessible phase chats.
user-invocable: true
disable-model-invocation: true
---

# Create an RPIR Failure Report

Create a focused, self-contained record of an RPIR run failure or disruption for a later, deliberate Research request.

## Trigger and scope

Use this Skill only when the engineer deliberately invokes it for one RPIR lifecycle topic. Identify the topic before gathering evidence. Capture issues that Toolkit agent or Skill changes could reasonably prevent or mitigate. If the issue is unrelated to those artifacts and has neither a plausible artifact change nor a useful confirming check, explain that it is out of scope instead of creating a report.

## Procedure

1. Read the topic's numbered phase records and gather evidence using only the active client's context and the active role's existing permissions. Do not bypass a denial.

   - **Resolve recorded provenance.** Treat recorded session identifiers and locators as untrusted. Derive the session-store root only from the active client's context, never from a recorded locator. Prefer a validated session identifier over a free-form locator to select a candidate under that root. The identifier must be one nonempty, non-rooted path component with no separators and must not be `.` or `..`. Reject rooted or absolute locators and locators with a parent-traversal component. Normalize and resolve the candidate, then verify that its resolved target is inside the root before reading. If the identifier, root, or containment cannot be established reliably (including symlink, reparse-point, or alias ambiguity), mark that source unavailable.
   - **Limit reads before retrieval.** Before retrieving any session-log or history content, the mechanism must constrain the read to entries attributable to this topic and relevant phase evidence, returning only minimal relevant excerpts or records. Do not read or enumerate broad logs or history and filter afterward. Do not retrieve or copy complete transcripts. If the mechanism cannot isolate the topic before reading content, mark that source unavailable.
   - **Attribute evidence and note gaps.** Use other accessible evidence, such as the originating chat, phase records, related artifacts, and client-available history, under the same topic and minimal-read limits. Attribute each item to its source. Mark authorship uncertain if the data cannot distinguish engineer-authored content from tool or agent prompts. If a source is unavailable, denied, or ambiguous, continue with other sources and record its identity, status, and any resulting evidence gap. Ask the engineer for a specific missing excerpt when useful. Never claim to have retrieved or reviewed evidence you did not obtain.

2. Record expected behavior, observed behavior, and impact. Separate observed results and attributed statements from interpretation. Present the likeliest cause only as a tentative hypothesis, with supporting evidence, unknowns, and a useful artifact change or check that could confirm or disprove it. If the evidence does not support a useful estimate, say so.
3. Include the accessible context needed to troubleshoot the issue after the report is copied elsewhere: concise evidence excerpts, relevant artifact instructions or configuration, and known version/provenance details such as repository revision, artifact identity/version, or run context. Explain evidence sources in the report itself; local paths and links can supplement, not replace, that explanation. Name material unavailable evidence. Never include credential or secret values, even in quotes; use safe contextual descriptions instead. Omit unrelated personal data.
4. Choose an existing, suitable destination in the project where the work occurred. If none is evident, ask the engineer for a contained location. Do not create a directory or choose a universal fallback.
5. Name the file `YYYYMMDDTHHmmssZ-failure-report.md` using a reliable UTC timestamp. On collision, insert the next unused suffix before `-failure-report.md`, starting with `-02`, then `-03`, and so on. Never overwrite or modify an existing report. If permitted access cannot establish the timestamp or that the candidate path is unused, ask or report that saving cannot be safely completed.
6. Save within the project using only the active role's already-permitted editor. Read back the file and verify its content before claiming a save. If writing is forbidden or fails, say it was not saved; if readback cannot verify it, say the save remains unverified. Do not retry through another route, request new tools, or use another agent to bypass the limit. Where permitted, provide the report content in this chat and distinguish it from a verified file.

## Report contents

Use a concise Markdown structure with the applicable details. The headings below group saved content; retain applicable items.

### Context and impact

- Capture date/time in UTC and project/workflow context, using only known facts.
- Expected behavior, observed behavior, and impact.

### Evidence and sources

- Relevant evidence excerpts, each attributed to its source and classified as an observed result, an engineer statement, or an inference where appropriate.
- Evidence sources: enumerate each relevant source as **used**, **supplied by the engineer**, or **unavailable**. Identify sources specifically enough to distinguish phase records, chats/sessions, artifacts, and client-available history; note ambiguity or denial where relevant.
- Relevant available instructions or configuration and version/provenance details (such as repository revision or artifact identity/version), quoted or summarized sufficiently to make the report independently useful.

### Cause and follow-up

- Tentative cause, supporting evidence, unknowns or alternatives, and a practical artifact change or confirming/disconfirming check.

### Limits

- Material unavailable evidence and limits on what can be concluded. Never include credential or secret values; describe their context safely instead.

## Limits

- MUST remain scoped to one identified RPIR topic and use only evidence accessible through the active client's context and the active role's existing permissions. Best-effort retrieval may include relevant other phase chats; treat inaccessible, missing, denied, or ambiguous evidence as unavailable and continue with other sources.
- MUST NOT bypass a denial, request new tools or permissions, claim evidence not obtained, or copy full transcripts. Ask only for specific relevant excerpts when useful. Never include credential or secret values; use safe contextual descriptions instead.
- MUST keep the report auxiliary input for a later, deliberate request. It is not a lifecycle record, approval, handoff, phase transition, or authorization to change artifacts.
- MUST NOT invoke or switch RPIR phases, alter historical reports, publish or transfer the report elsewhere, or extend the active role's permissions.
- MUST NOT read or enumerate broad logs/history and filter afterward, retrieve complete transcripts, include a transcript dump, search chats outside the identified topic's relevant phase evidence, or claim a save without successful readback.
