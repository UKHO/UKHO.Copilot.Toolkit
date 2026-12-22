# ADR 031: Cross-chat RPIR failure-report evidence

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.1
- **Authored:** 2026-12-16
- **Decision date:** 2026-12-16
- **Author:** RPIR Plan coordinator
- **Decision participants and roles:** The engineer chose the `rpir-failure-report` name, defined one piece of work as one RPIR lifecycle topic, and chose cross-chat evidence in a self-contained report. They also suggested recording a session-folder locator when one is available, and directed that retrieval be tested at runtime after the updated Skill exists. In the Plan chat they selected best-effort evidence gathering (D2). No other decision authority is evidenced.
- **Agreement evidence:** The engineer's deliberate `/rpir-implement` invocation on 2026-12-16 with Plan 001 v0.1, visibly bound to this exact Proposed v0.1 snapshot, records agreement to this decision.
- **Affected systems:** the failure-report Skill and its menu/visibility contract; the repository instruction, contract verifier, tests and artifact catalogue; and the provenance fields in the four RPIR phase-output templates.
- **Related decisions:** [ADR 030](030-failure-learning-capture.md), Proposed v0.1, not signed off. This ADR covers the renamed Skill in full and replaces ADR 030's originating-chat boundary for it. ADR 030 is not edited. [ADR 026](026-five-entry-toolkit-skill-menu.md), Accepted v0.1, D1, defines the exact five-entry menu. [ADR 022](022-rpir-manual-skill-entry-and-previous-phase-sign-off.md), Accepted v0.3, separates phase entries from other capabilities.
- **Source revisions:** The saved contents of Research brief 001 in `docs/copilot/050-rpir-failure-report-chat-correlation/`, inspected 2026-12-16. That brief has no version label.

## Context and problem

The Toolkit has a manually invoked, non-phase Skill, `rpir-failure-learning`. It records a self-contained report of an RPIR run that failed or was disrupted, for a later Research request. Today it may use evidence only from the chat where it is invoked.

One RPIR lifecycle topic is usually worked through separate chats, one per phase. Evidence about a failure may therefore exist only in an earlier phase's chat. The engineer wants the report to collect relevant evidence from those chats while it is being created, so that later readers can rely on the report alone. They also chose the clearer name `rpir-failure-report`.

What is known so far about retrieval:

- In the GitHub Copilot app, a current-session ID mapped to a local `session-state/<id>/` folder containing a machine-readable `events.jsonl`. A narrow lookup found the engineer's earlier message.
- Event type alone did not distinguish engineer-authored messages from tool prompts.
- No second phase chat, cross-session read or VS Code session was tested. It is not established that a session ID identifies exactly one chat, that VS Code exposes an equivalent, or that an agent will be permitted to read another session.
- Official client documentation describes user-facing history search but no agent API for retrieving an exact chat.

The test chats that would settle these questions do not yet exist. The engineer chose to test with the updated Skill. The decision must therefore stay safe and useful even if retrieval fails in one or both clients.

## Decision and conditions

### D1 - Rename the visible non-phase Skill to `rpir-failure-report`

- **Choice and rationale:** The exact manually invoked, non-phase Skill becomes `.github/skills/rpir-failure-report/SKILL.md`, with `name: rpir-failure-report`, `user-invocable: true` and `disable-model-invocation: true`. The repository's exact-path menu contract, verifier, tests, instruction and catalogue name it in place of `rpir-failure-learning`. It stays the only visible Skill besides the five phase entries. Invoking it does not select a coordinator, sign off a predecessor or start a phase.
- **Realistic alternatives and reasoning:** Keeping the old name conflicts with the engineer's selection. Keeping both names would add a second visible non-phase Skill and break the exact-path contract. A prompt file or agent was already rejected for this capability, and the new requirement gives no reason to revisit that.
- **Actual selection or pending state:** The engineer selected the name in Research. Exact sign-off of this snapshot is pending.
- **Conditions and affected Work Items:** Plan 001, Work Item 1. The old manifest is removed rather than kept as an alias. Historical lifecycle records and ADR 030 keep the old name.

### D2 - Gather cross-chat evidence on a best-effort basis

- **Choice and rationale:** When invoked for an RPIR topic, the Skill gathers relevant evidence on a best-effort basis from whatever it can access:
  1. Read the topic's numbered phase records. Use the chat/session provenance they record (D3) to try to reach each phase's chat, for example by reading that session's event log through the active role's existing permissions.
  2. Use any other evidence the active role can legitimately access: the originating chat, the phase records themselves, artifacts, and any history the client makes available.
  3. Extract only evidence relevant to the failure. Attribute each item to its source (client, phase record, session or chat). Mark authorship as uncertain where the data does not distinguish engineer messages from tool or agent prompts.
  4. If a session ID cannot be used, or a source is unavailable, denied or ambiguous, carry on with the rest of the evidence. Record in the report which sources were used and which were unavailable. Optionally ask the engineer for specific excerpts.

  Injecting session IDs is an opportunistic aid. If they work, the report is richer. If they don't, the result is no worse than having no IDs. The report stays self-contained either way.
- **Realistic alternatives and reasoning:**
  - Reading only recorded sessions after explicit engineer confirmation, with a required excerpt fallback, is more controlled. However, it adds steps the engineer did not want, and a failure blocks or slows the report.
  - Recorded sessions with no other sources would discard evidence that is otherwise accessible.
  - Manual excerpts only leaves nothing to test and gives up the low-friction goal.
  - Keeping originating-chat-only evidence (ADR 030 D2) contradicts the new requirement.
- **Actual selection or pending state:** The engineer selected this best-effort approach in the Plan chat on 2026-12-16, choosing it in place of the proposed confirm-and-fallback option. Exact sign-off of this snapshot is pending.
- **Conditions and affected Work Items:** Plan 001, Work Item 3. Best effort means using any source the active role can access; it never permits bypassing a denial, requesting new tools or permissions, or claiming evidence that was not obtained. Do not copy full transcripts. Never include credential or secret values; replace them with a safe description. Whether session-ID retrieval works in each client is a runtime fact. Failure is an expected, acceptable outcome, not a defect.

### D3 - Record optional chat/session provenance on phase outputs

- **Choice and rationale:** Each RPIR phase-output template gains an optional **Chat/session provenance** entry: the client; the runtime session identifier, exactly as exposed to the agent; and a session-store-relative folder locator such as `session-state/<id>/`. Each value is recorded only when it is actually exposed in the agent's context. Otherwise the entry says `not exposed`. Absolute or user-specific paths are not recorded, and the identifier is called a session identifier, not a chat ID, unless testing proves it identifies one chat. The topic folder remains the work identity; this entry identifies which session produced a record.
- **Realistic alternatives and reasoning:**
  - A mandatory field would block outputs when a client exposes nothing.
  - Absolute paths are user-specific and expose local account details.
  - A separate registry file adds a second record type to keep in step.
  - Using no metadata leaves D2 nothing to locate.
- **Actual selection or pending state:** The engineer suggested recording the session folder when it is available. The optional form, `not exposed` value and relative locator are this Plan's proposal, which follows the brief. Exact sign-off is pending.
- **Conditions and affected Work Items:** Plan 001, Work Item 2. Records created before this change do not have the entry; D2's best-effort gathering covers them. Historical records are not backfilled.

### D4 - Persist the report locally, as before

- **Choice and rationale:** This keeps ADR 030 D3's persistence rules for the renamed Skill, so that this record stands alone:
  - Save in a project-local destination using the active role's existing permitted editor.
  - Name the file `YYYYMMDDTHHmmssZ-failure-report.md`, using the next unused `-02`, `-03` suffix on a collision.
  - Never overwrite an existing report, and read the file back before claiming it was saved.
  - The report is auxiliary input, not a lifecycle record.
- **Realistic alternatives and reasoning:** Chat-only output does not meet the persistence requirement. Central storage or new write tools would widen authority.
- **Actual selection or pending state:** The engineer selected these rules in prior Research. They are restated here without change; exact sign-off is pending.
- **Conditions and affected Work Items:** Plan 001, Work Item 3.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
| --- | --- | --- | --- |
| Best effort: injected session IDs plus any accessible evidence | Low friction; testable; never worse than having no IDs | Completeness varies by client and permissions | Selected by the engineer (D2) |
| Recorded, engineer-confirmed sessions plus a required excerpt fallback | More controlled | Extra steps; slower when retrieval fails | Not selected by the engineer |
| Recorded sessions only | Simple | Discards other accessible evidence | Not selected |
| Manual excerpts only | Lowest exposure | Nothing to test; more manual effort | Not selected; remains an optional supplement |
| Originating chat only (ADR 030 D2) | Already designed | Conflicts with the new requirement | Replaced for this Skill |

## Consequences

- **Benefits:** Failure reports can draw on evidence from the whole topic and stay readable without access to the chats. A retrieval failure never makes the report worse than having no session IDs.
- **Risks and technical debt:** Reports may hold sensitive excerpts, which the relevance and credential rules limit. Best-effort access relies on the active role's existing permissions and client prompts, rather than an extra confirmation step, to bound what is read. Event authorship can be ambiguous. Locator formats differ between clients and may change.
- **Operational impact:** The visible menu entry is renamed, and the catalogue, tests and instruction change with it. Phase coordinators fill one extra optional entry. Releasing to the marketplace is not part of this decision.
- **Reversibility and recovery constraints:** The provenance entry and the cross-chat procedure can be removed later. The rename means users must invoke the new name.
- **Dependencies:** Client exposure of session identifiers, and the active role's read permission outside the workspace. These are runtime facts; best-effort gathering tolerates their absence.

## Standards and practice alignment

Follows the repository's numbered Markdown ADR convention and the ADR template. It is consistent with the exact-path menu contract in ADR 026 and the phase-entry separation in ADR 022. No privacy or governance standard beyond the repository's own guidance is established.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
| --- | --- | --- | --- | --- |
| Exact sign-off of this v0.1 snapshot | Dependent effects in Plan 001 Work Items 1-3 | Engineer; the Implement coordinator records it | Deliberate Implement request with Plan 001 listing this snapshot | Pending |
| Session-ID retrieval in each client | How much evidence D2 obtains; failure is acceptable | Engineer, using test chats after implementation | Post-implementation runtime test in Plan 001 | Open; not a precondition |
| Whether a session identifier identifies exactly one chat | Accuracy of attribution | Engineer runtime test | The same test, including a multi-chat session | Open |

## References and implementation binding

- [Research brief 001](../copilot/050-rpir-failure-report-chat-correlation/001-research-brief.md), saved contents inspected 2026-12-16.
- **Associated Plan:** [001-implementation-plan.md](../copilot/050-rpir-failure-report-chat-correlation/001-implementation-plan.md), v0.1.
- **Coverage binding:** D1 → Work Item 1; D3 → Work Item 2; D2 and D4 → Work Item 3; this snapshot is Proposed v0.1.
- **Renderer or consumer convention:** Numbered Markdown records in `docs/adr/` and `.github/skills/rpir-architecture-decision-records/templates/adr.md`.

## Status clarification — 2026-12-22

The record metadata states **Accepted** for substantive version v0.1. References above to this ADR or its exact snapshot as `Proposed`, to pending sign-off, or to agreement not yet claimed describe its pre-sign-off state and remain historical. ADR 030 remains a separate linked record with the status stated in its own metadata; this decision does not change it. Acceptance records a decision at a point in time: later changes belong in separate linked ADRs, do not imply a universal `Superseded` status, and do not block unrelated work solely because applicability changed. This clarification changes no decision, condition, substantive version, or historical date. The date here is the clarification edit date.
