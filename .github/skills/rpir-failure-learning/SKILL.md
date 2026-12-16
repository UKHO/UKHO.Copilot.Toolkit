---
name: rpir-failure-learning
description: Capture relevant failure evidence from the originating RPIR chat in a self-contained project-local Markdown report.
user-invocable: true
disable-model-invocation: true
---

# Capture RPIR Failure Evidence

Create a focused, self-contained record of an RPIR run failure or disruption for a later, deliberate Research request.

## Trigger and scope

Use this Skill only when deliberately invoked by the engineer in the chat where the failure or disruption occurred. Capture issues that could reasonably be prevented or mitigated by changing Toolkit agents or Skills. If the issue is unrelated to those artifacts and has no plausible artifact change or useful confirming check, explain that it is out of scope instead of creating a report.

## Procedure

1. Use only evidence available in this originating chat and relevant context currently available under the active role's existing permissions. Do not search other chats, recover omitted history, export or reproduce the full transcript, or imply access to unavailable context. If a material excerpt is missing, identify it and, when useful, ask for that specific excerpt in this same chat.
2. Record expected behavior, observed behavior, and impact. Separate observed results and attributed statements from interpretation. Offer the likeliest cause only as a tentative hypothesis; state what evidence supports it, what remains unknown, and a useful artifact change or check that could confirm or disprove it. If evidence does not support a useful estimate, say so rather than inventing one.
3. Include the relevant available context needed to troubleshoot the issue after the report is copied away: concise evidence excerpts, relevant artifact instructions or configuration, and version/provenance details such as repository revision, artifact identity/version, or run context when known. Explain evidence sources in the report itself; local paths and links may supplement but must not be the only explanation. Explicitly name material evidence that is unavailable. Omit or redact unnecessary sensitive information, credentials, and unrelated personal data.
4. Choose an existing, project-appropriate destination in the project where the work occurred. If no suitable destination is evident, ask the engineer for a contained location; do not create a directory or choose a universal fallback.
5. Name the file using a reliable UTC timestamp in `YYYYMMDDTHHmmssZ-failure-report.md` form. If that path already exists, use the next unused suffix before `-failure-report.md`, starting with `-02`, then `-03`, and so on. Never overwrite or modify an existing report. If the timestamp or whether a candidate path is unused cannot be established with currently permitted access, ask or report that saving cannot be safely completed.
6. Save only with the active role's already-permitted editor and within the project. Read back the saved file and verify its content before claiming it was saved. If writing is forbidden, fails, or readback cannot verify the result, state plainly that the report was not saved or remains unverified. Do not retry through another route, request new tools, or use another agent to bypass the limit. Where permitted, provide the report content in this chat while clearly distinguishing it from a verified file.

## Report contents

Use a concise Markdown structure with the applicable details:

- Capture date/time in UTC and project/workflow context, using only known facts.
- Expected behavior, observed behavior, and impact.
- Relevant evidence excerpts, each attributed to its available source and classified as an observed result, an engineer statement, or an inference where appropriate.
- Tentative cause, supporting evidence, unknowns or alternatives, and a practical artifact change or confirming/disconfirming check.
- Relevant available instructions or configuration and version/provenance details (such as repository revision or artifact identity/version), quoted or summarized sufficiently to make the report independently useful.
- Material unavailable evidence and limits on what can be concluded.

## Limits

- MUST remain within the originating chat and currently available, permitted context; treat missing or compacted evidence as unavailable.
- MUST keep the report auxiliary input for a later, deliberate request. It is not a lifecycle record, approval, handoff, phase transition, or authorization to change artifacts.
- MUST NOT invoke or switch RPIR phases, alter historical reports, publish or transfer the report elsewhere, or extend the active role's permissions.
- MUST NOT include a transcript dump, search another chat, or claim a save without successful readback.
