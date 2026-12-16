---
name: rpir-failure-report
description: Capture a self-contained RPIR failure report for one topic using relevant evidence from the originating and other accessible phase chats.
user-invocable: true
disable-model-invocation: true
---

# Create an RPIR Failure Report

Create a focused, self-contained record of an RPIR run failure or disruption for a later, deliberate Research request.

## Trigger and scope

Use this Skill only when deliberately invoked by the engineer for one RPIR lifecycle topic. Identify the topic before gathering evidence. Capture issues that could reasonably be prevented or mitigated by changing Toolkit agents or Skills. If the issue is unrelated to those artifacts and has no plausible artifact change or useful confirming check, explain that it is out of scope instead of creating a report.

## Procedure

1. Read the topic's numbered phase records. Treat recorded session identifiers and locators as untrusted. Derive the session-store root only from the active client's context, never from a recorded locator. Prefer a validated session identifier—one nonempty, non-rooted path component with no separators or `.`/`..` component—to select a candidate under that root, rather than trusting a free-form locator. Reject rooted or absolute locators and any locator containing a parent-traversal component; normalize and resolve the candidate, then verify that its resolved target remains inside the root before reading. If the identifier, root, or containment cannot be established reliably—including because of symlink, reparse-point, or alias ambiguity—mark that source unavailable. Before retrieving any session-log or history content, the available mechanism must constrain the read to entries attributable to this RPIR topic and relevant phase evidence, returning only minimal relevant excerpts or records. Do not read or enumerate a broad log or history and filter afterward, and do not retrieve a complete transcript. If the mechanism cannot isolate the topic before content is read, mark that source unavailable. Use only the active client's context and the active role's existing permissions; do not bypass a denial. Also use other accessible evidence, such as the originating chat, phase records, related artifacts, and client-available history, subject to the same topic and minimal-read limits. Attribute each item to its source; mark authorship uncertain when the available data cannot distinguish engineer-authored content from tool or agent prompts. If a source is unavailable, denied, or ambiguous, continue with other sources and record the source, its status, and any resulting evidence gap in the report. When useful, ask the engineer for a specific missing excerpt. Never claim to have retrieved or reviewed evidence that was not obtained, or copy full transcripts.
2. Record expected behavior, observed behavior, and impact. Separate observed results and attributed statements from interpretation. Offer the likeliest cause only as a tentative hypothesis; state what evidence supports it, what remains unknown, and a useful artifact change or check that could confirm or disprove it. If evidence does not support a useful estimate, say so rather than inventing one.
3. Include the relevant accessible context needed to troubleshoot the issue after the report is copied away: concise evidence excerpts, relevant artifact instructions or configuration, and version/provenance details such as repository revision, artifact identity/version, or run context when known. Explain evidence sources in the report itself; local paths and links may supplement but must not be the only explanation. Explicitly name material evidence that is unavailable. Never include credential or secret values, even in quoted evidence; replace them with a safe contextual description. Omit unrelated personal data.
4. Choose an existing, project-appropriate destination in the project where the work occurred. If no suitable destination is evident, ask the engineer for a contained location; do not create a directory or choose a universal fallback.
5. Name the file using a reliable UTC timestamp in `YYYYMMDDTHHmmssZ-failure-report.md` form. If that path already exists, use the next unused suffix before `-failure-report.md`, starting with `-02`, then `-03`, and so on. Never overwrite or modify an existing report. If the timestamp or whether a candidate path is unused cannot be established with currently permitted access, ask or report that saving cannot be safely completed.
6. Save only with the active role's already-permitted editor and within the project. Read back the saved file and verify its content before claiming it was saved. If writing is forbidden, fails, or readback cannot verify the result, state plainly that the report was not saved or remains unverified. Do not retry through another route, request new tools, or use another agent to bypass the limit. Where permitted, provide the report content in this chat while clearly distinguishing it from a verified file.

## Report contents

Use a concise Markdown structure with the applicable details:

- Capture date/time in UTC and project/workflow context, using only known facts.
- Expected behavior, observed behavior, and impact.
- Relevant evidence excerpts, each attributed to its source and classified as an observed result, an engineer statement, or an inference where appropriate.
- Evidence sources: enumerate each relevant source as **used**, **supplied by the engineer**, or **unavailable**. Identify sources specifically enough to distinguish phase records, chats/sessions, artifacts, and client-available history; note ambiguity or denial where relevant.
- Tentative cause, supporting evidence, unknowns or alternatives, and a practical artifact change or confirming/disconfirming check.
- Relevant available instructions or configuration and version/provenance details (such as repository revision or artifact identity/version), quoted or summarized sufficiently to make the report independently useful.
- Material unavailable evidence and limits on what can be concluded. Never include credential or secret values; describe their context safely instead.

## Limits

- MUST remain scoped to one identified RPIR topic and use only evidence accessible through the active client's context and the active role's existing permissions. Best-effort retrieval may include relevant other phase chats; treat inaccessible, missing, denied, or ambiguous evidence as unavailable and continue with other sources.
- MUST NOT bypass a denial, request new tools or permissions, claim evidence not obtained, or copy full transcripts. Ask only for specific relevant excerpts when useful. Never include credential or secret values; use safe contextual descriptions instead.
- MUST keep the report auxiliary input for a later, deliberate request. It is not a lifecycle record, approval, handoff, phase transition, or authorization to change artifacts.
- MUST NOT invoke or switch RPIR phases, alter historical reports, publish or transfer the report elsewhere, or extend the active role's permissions.
- MUST NOT read or enumerate broad logs/history and filter afterward, retrieve complete transcripts, include a transcript dump, search chats outside the identified topic's relevant phase evidence, or claim a save without successful readback.
