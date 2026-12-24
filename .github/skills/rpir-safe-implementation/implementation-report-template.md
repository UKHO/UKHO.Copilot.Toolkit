---
description: "Template for a prospective RPIR implementation report"
---

# Implementation report: <short title>

**Report state:** `Interim` | `Finalized`

## Authoring guidance

Use the [Documentation Writing Skill](../rpir-documentation-writing/SKILL.md) for layout; this template owns the required implementation-report content. Use prospectively; do not rewrite historical reports. Create or update a report only when delivery genuinely stops or completes, not solely at a routine Work Item boundary. Follow the [shared reader-facing rule](../rpir-lifecycle-core/SKILL.md#reader-facing-outputs): report delivered/remaining work and actual results, not a retelling of Research or Plan. Link inspected predecessors and ADR rationale instead of copying them; identify material sections/versions. Omit irrelevant fields/headings and repeated empty entries, but keep required failed, unavailable and not-run checks, partial delivery, consequential corrections/rechecks, unsaved tracking and every expected Git checkpoint disposition visible. Required actions still occur; routine successful edit/save narration may be omitted. This report is evidence, not scope, approval or acceptance.

Set **Report state** to `Interim` for a genuine stop before delivery ends, or `Finalized` on Plan completion or an explicit engineer direction to end delivery (including an early partial outcome). A pause or unresolved stop is Interim, not an instruction to end delivery. At most one eligible, unfinalized working report may exist for an exact approved Plan: create it at the first genuine stop, then inspect and update that same Interim report on resume. Before updating, verify exact Plan identity, Interim state and unchanged preimage; save and fully read back the report and links. If identity is ambiguous or edits conflict, do not overwrite or choose by recency; hold only the report write. Never revise a Finalized report. A distinct delivery pass after finalization uses a new report.

For validation, use a compact table or prose, not compulsory empty categories. Keep each required check's actual state and consequence explicit, including failures corrected by a relevant recheck; static passes do not prove live behavior. Omit only inapplicable empty rows, never required failed, unavailable or not-run checks. Include material limits/risks, refused effects and unresolved next actions without repeating the delivery account.

Preserve actual checkpoint evidence and timing. Assess earlier coherent validated Task opportunities as well as every expected Work Item boundary. Do not infer chronology from final history or markers, authority from silence or prohibition/unapproved options, or success from exit status. A commit is not a technical acceptance gate. The report's physical-outcome and lineage fields must represent actual containment, permission, non-overwriting selection, save/readback and direct links; optional status mirrors do not determine acceptance.
Include genuine open questions when they remain, with affected effects and evidence; do not manufacture a ceremonial question section.

**Output skeleton**

## Delivered outcome and progress

- **Approved outcome:** `<link inspected original physical Plan identity/version and deliberate engineer-sent Implement request; assess its criteria/boundaries without repeating them; for correction link inspected Review context>`.
- **Actual files and behavior:** `<changed files, completed IDs/outcomes and delivered principal artifact with existence/content evidence; if absent explain why>`.
- **Remaining Plan work:**
  - `<remaining IDs/outcomes and reasons>`.
  - `<for each hold, distinguish decision, evidence, ADR content/agreement/persistence, capability and permission limits; identify the affected effect, supporting evidence and next permitted route>`.
  - `<identify independently authorized work and its authority, or why none exists; independent investigation is not source-edit authority>`.
  - `<an unavailable route or recorded refusal is not an observed platform denial>`.
  - An Interim report documents a genuine stop; it does not mean delivery succeeded or is complete.
- **Plan marker tracking:**
  - `<checked Steps/Tasks and Work Items with supporting outcomes/gate evidence>`.
  - `<where ordered evidence exists, distinguish completion-to-save/readback before unrelated later work, observed late reconciliation, and unverified timing>`.
  - `<record remaining/reopened markers and reasons>`.
  - `<disclose affected IDs with denied/failed/conflicting/unverified saves as unsaved tracking, distinct from delivered work>`.
- **Corrections:**
  - `<consequential issue and diagnosis; actual authorized attributable repair without overwriting user work; relevant recheck and actual result>`.
  - `<unresolved dependency and next permitted route where repair or recheck cannot proceed>`.
  - `<do not defer unpredicted files/debugging to the report or evade optional advice; omit routine successful editing narration, not a material failure or remaining effect>`.
- **Architectural choice coverage and ADR evidence:**
  - `<assess complete architectural choice coverage against Research, the approved Plan and actual changes, including missing or partial coverage even when a valid ADR is bound>`.
  - `<reconcile each choice to inspected ADR identity/section/version/state, actual agreement/conditions and affected Work Items, or an explicit gap and resolution route>`.
  - `<for unexpected uncovered or changed architecture, record engineer-directed Plan resolution before dependent architectural effects; continue independent approved work>`.
  - `<routine naming, helper extraction and architecture-preserving repairs remain Implement-owned without ADR reference; resolve material classification ambiguity with the engineer using evidence>`.
  - `<give an evidence-supported routine-only disposition if no architecture is identified, not None merely because no ADR is bound>`.
  - `<preserve exact binding; report material mismatch, unavailable content or unsatisfied conditions without floating versions, invented approval or Implement ADR authorship>`.
- **ADR sign-off and persistence:**
  - `<state whether the deliberate manual Implement/remediation Skill invocation or natural-language request qualifies under policy effective before it>`.
  - `<for fresh agreement, identify only listed complete exact Plan-bound Proposed snapshots and actual authority/conditions>`.
  - `<record separate coordinator-only Accepted/date/agreement metadata save and complete per-record readback, or the actual failure/unavailable outcome>`.
  - `<on correction/resume, verify unchanged already-recorded Accepted postimages, original exact Plan binding and original agreement/recording evidence without requiring Proposed, re-signing or rewriting metadata>`.
  - `<distinguish invocation from persistence; changed/superseded content, uncertain agreement, failed/denied/conflicting/unverifiable recording holds only dependent effects and does not erase independent successes>`.
  - `<no retroactivity, duplicate routine approval or worker/Runner/Review/helper ADR authority>`.

## Validation

| State | Actual evidence and consequence |
| --- | --- |
| Performed | `<check, result and relevant inspected snapshot>` |
| Failed | `<check, observed failure, authorized correction/recheck or remaining consequence>` |
| Unavailable | `<required check/capability, reason, affected acceptance and next route>` |
| Not run | `<required/available check not attempted, reason and affected acceptance>` |

## Execution and review evidence

- **Commands, if any:** `<actual permitted route, command/cwd, permission outcome, exit, sanitized output, observed generated/tracked/untracked and external effects, inspection limits; link the relevant check evidence instead of repeating it>`. Execution is not validation.
- **Planned-versus-actual checkpoint accounting:**
  - `<inspected approved Plan/version, explicit strategy/approval and required phase-invocation reference, or actual absence/prohibition without inferring authority>`.
  - `<for each expected boundary: Work Item/Task IDs, planned post-validation boundary, coherent content/purpose and strategy reference or planned justified exception, actual disposition and evidence before unrelated work>`.
  - `<assess earlier coherent validated Task opportunities as well as every expected Work Item boundary, even with no commits>`.
  - `<for combination/deferral/no-commit departures: actual constraint/reason, affected IDs, validation/dependency consequence, later boundary if any, and why the normal boundary was unsuitable>`.
  - `<flag missing/empty/generic or unexplained blanket exceptions as prospective planning defects while respecting actual prohibitions, including historical ones; no fabricated future obstacles or retrospective substantive approved-Plan exceptions; runtime obstacles are fresh implementation evidence>`.
  - `<distinguish timely handling, observed late/omitted handling and unverified chronology; final history/markers or silence do not prove timing>`.
  - `<preserve actual outcomes: not attempted; skipped—not applicable/no eligible changes; unavailable/unresolved; failed; no commit verified; verified (actual ID/parent/purpose/content/relevant validation); verified with unexpected effects; or completion uncertain with reconciliation needed>`.
  - `<state covered scope and remaining uncommitted/local-only work; do not infer authority from silence/prohibition/unapproved options or success from exit status>`.
  - `<no commit-count technical acceptance gate; if no boundary applies, explain with evidence rather than omit accounting>`.
  - `<separately granted phase-record effects name their bounded grant; unchanged Plan-covered effects need no duplicate grant>`.
- **Independent review:** `<fresh Review needed, or reviewed findings and their resolution/uncertainty; no self-acceptance>`.

## Identity, direct lineage and next action

- **Receiving entry:** `<actual verified RPIR Implement role, deliberate manual entry or natural-language request, explicit contextual/appended physical Plan and qualifications, independently inspected/frozen substantive subject and already-effective policy. Clarification of missing/inaccessible/ambiguous/stale/conflicting inputs precedes dependent effects; never newest/default selection or placeholders. Loading/picker/quote/tool-worker-output/automatic continuation/unsent text is not invocation; mismatch requires manual selection, not impersonation or automatic delegation.>` Follow the [core entry contract](../rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority).
- **This report:** `<kind, subject/pass, inspected version and actual numbered physical location if saved>`.
- **Plan and predecessors:** `<inspected Plan identity/version and direct same-folder link to the real physical Plan; its Research lineage; for original-criteria correction link the inspected Review/report context, for material Review-origin Plan name its Review, prior report, previous Plan and Research>`.
- **Physical outcome and provenance:** `<original channel/locator or inspected predecessor provenance link; never manufacture a local path/link from a remote label. Verify actual containment/permission, non-overwriting selection/collision resolution and full readback of content/links; briefly state saved and checked, or disclose unfinished/failed persistence and affected work>`. Preserve finalized records; optional status mirrors do not determine acceptance. Assess preservation of original criteria and unrelated work alongside actual changed files, not a repeated procedural diary.
- **Chat/session provenance (optional):** Client: `<client value as exposed in agent context, or "not exposed">`; session identifier: `<session identifier exactly as exposed in agent context, or "not exposed">`; session-store-relative folder locator: `<relative locator such as "session-state/<id>/" if exposed in agent context, or "not exposed">`. Record each value only if exposed in agent context; otherwise write `not exposed`. Never record an absolute or user-specific path. Call it a session identifier, not a chat ID.
- **Next action:** `<for an Interim report, the permitted resume or resolution route, not Review; only after verified Finalized save/readback, a deliberate engineer-sent request to RPIR Review with this inspected physical report version. An explicitly ended partial outcome is eligible for assessment, not presumed accepted; publication does not admit Review>`.
