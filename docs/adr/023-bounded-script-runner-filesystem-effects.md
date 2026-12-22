# ADR 023: Bounded Script Runner filesystem effects

## Record metadata

- **Status:** Accepted.
- **Substantive version or snapshot:** v0.1, 2026-12-01; the complete physical document is the exact Proposed preimage.
- **Authored:** 2026-12-01.
- **Decision date:** 2026-12-01.
- **Author:** AI assistant using Copilot SDK in VS Code, acting as RPIR Plan coordinator.
- **Decision participants and roles:** The engineer supplies the workflow requirements and decision authority. Planning specialists supply evidence and recommendations, not agreement.
- **Agreement evidence:** Research v0.1 records the engineer's confirmed broader filesystem objective and retained phase boundaries. During planning on 1 December 2026, the engineer selected Git as the normal recovery basis, explaining that recovery should be possible in most cases. This selects neither universal recoverability nor unrestricted deletion. On 1 December 2026 at 13:36:06.942 UTC, the engineer deliberately invoked `/rpir-implement` in RPIR Implement with the physical `docs/copilot/037-script-runner-filesystem-operations/001-implementation-plan.md`, substantive v0.1, 2026-12-01. Under the already-effective exact-sign-off policy, that invocation agreed to this complete unchanged Proposed v0.1, 2026-12-01 preimage, D1-D2, visibly bound by that Plan to Work Item 1. The Implement coordinator separately recorded only Accepted status, this decision date and agreement evidence; the decision text and other metadata retain the signed-off preimage.
- **Affected systems:** Runner and Implement contracts, repository policy, lifecycle and implementation methods, checkpoint-boundary clarification and related user documentation.
- **Related decision:** [ADR 018](018-phase-scoped-script-runner-execution-and-directory-setup.md), Accepted metadata, substantive v0.1, 2026-11-17. This proposal prospectively replaces only D1's deletion exclusion for the bounded effects below. Retain its execution route, D2, D3 and other safeguards; do not edit its historical body or metadata.
- **Source revisions:** [Research v0.1](../copilot/037-script-runner-filesystem-operations/001-research-brief.md), 2026-12-01, and associated [Plan v0.1](../copilot/037-script-runner-filesystem-operations/001-implementation-plan.md), 2026-12-01. Lifecycle records may be local-only and absent from another checkout.

## Context and problem

Script Runner already receives bounded phase-scoped command goals and declares `read`, `search` and `execute`. Its authored prohibition on deleting data and cleanup prevents ordinary project filesystem work, including removal of inspected empty directories. The same prohibition appears in repository and user guidance. It is an authority restriction, not evidence that Windows or the runtime refused an operation.

The engineer requires create, copy, move, rename and delete operations on project files and directories, including bounded populated-directory effects. Empty-directory-only permission would not satisfy that objective. Command execution must remain with Runner; Research, Plan and Review must not acquire general source-mutation authority.

Deletion and replacement can lose content. Git is the engineer-selected normal recovery route, but repository membership or tracked status alone does not establish that the exact current content is recoverable. Untracked files, uncommitted changes, ignored descendants and nested content may not be represented in a usable Git snapshot. Moving a directory also affects its source and is not harmless merely because the destination remains.

This is an authored behavioral contract, not a filesystem enforcement library, sandbox or claim of atomic operations.

## Decision and conditions

### D1 - Extend the existing executor to bounded filesystem effects

- **Choice and rationale:** Permit Runner-assigned create, copy, move, rename and delete effects on project files and directories, including inspected populated content and covered destination replacement. The calling coordinator assigns effects only within its actual phase authority, approved outcome where applicable, material constraints, local policy and effective permission. Approve the intended effect and destructive/replacement boundary; select concrete literal candidates at execution rather than demanding every future path or command in the Plan.
- **Retained topology:** Reuse ADR 018's existing phase-scoped command route and D2 declarations. Do not change tools, role identities, delegation, models or executor topology. Implement continues assigning source-content implementation to its permitted worker and command effects to Runner; no coordinator or worker command fallback is introduced.
- **Phase and special-effect limits:** General project mutation remains Implement-bound. Research/Plan retain only their existing separately guarded, selected single-directory setup exceptions, not general copy/move/rename/delete authority. Review remains source-read-only. Filesystem authority does not transfer lifecycle-record, Plan-marker or ADR authorship to Runner, authorize removal or relocation of canonical records/finalized reports/ADR history, or permit Git-administrative mutation. Git checkpoint execution remains separately authorized and source-read-only, including against helpers.
- **Realistic alternatives and reasoning:** Manual cleanup preserves the current restriction but leaves the confirmed capability gap. Empty-directory-only removal is narrower but insufficient. Another executor or coordinator-shell fallback duplicates a supported route and broadens permissions without established need. Unrestricted effects discard phase, ownership and permission boundaries. Retaining the route while changing only its covered effects is the smallest supported design.
- **Actual selection and conditions:** The engineer confirmed the broader operations and existing phase restrictions in Research. These exact limits and candidate rules are the complete Proposed design, pending qualifying exact-preimage agreement. They do not upgrade this loaded session or authorize cleanup of the motivating historical work.
- **Affected work:** Associated Plan Work Item 1.

### D2 - Use inspected candidates and verified recovery, normally from Git

- **Choice and rationale:** Before consequential effects, inspect literal source/destination identities and containment, affected content and ownership/state, destination collisions/replacement, source/destination overlap and relevant indirection. Directory inspection accounts for hidden entries and affected descendants. A contained pathname, recursive command capability, generated label or Git status is not sufficient authority.
- **Recovery basis:** Use Git as the normal recovery route. Establish that the exact content at risk is represented in an accessible, usable recovery source before destructive execution; a tracked path with uncommitted edits is not enough. A separately evidenced recovery mechanism can also satisfy preservation without a universal backup ritual. Do not create a commit, stash or backup automatically to make deletion eligible. Git mutations still require their own checkpoint authority and preservation still requires appropriate effect authority.
- **Unrecoverable or uncertain content:** Preserve it and hold only the dependent destructive/replacement effect for a bounded recovery or disposal decision. This proposal does not preauthorize permanent loss merely because the content is inside the workspace. A genuinely new permanent-disposal permission needs explicit engineer direction and any material Plan change; it is not inferred from the Git preference.
- **Empty directories:** Verify childlessness immediately before nonrecursive removal. Nested empty directories may be removed bottom-up, with each candidate checked. If content appears, do not switch to recursive deletion under empty-directory authority.
- **Populated content and replacement:** Inspect the exact bounded content and recovery/preservation basis before deleting it, removing a move source or replacing a destination. Preserve unrelated and concurrent user work. Reject destructive broad/root-directory targets, including the workspace/repository root, filesystem root, home root and session-state roots.
- **Drift and indirection:** Establish both lexical and resolved containment from proportionate evidence. Stop affected effects where symlink/junction/reparse-point behavior, aliasing, overlap, ownership ambiguity or state drift makes the actual effect uncertain. Recheck relevant state before consequential execution; do not promise race-free atomicity.
- **Partial effects, denial and results:** Inspect both endpoints and remaining content after partial copy/move/replacement or uncertain completion before source removal, repetition or recovery. Do not blindly retry, overwrite concurrent work during rollback or change routes after a real denial. Verify actual postconditions and preserved content; report partial effects, failures, unavailable checks and residual limitations separately from command exit status.
- **Realistic alternatives and reasoning:** Blanket workspace permission assumes recoverability that Git does not supply. Requiring a fresh backup for every effect is more restrictive than the selected Git-based approach and adds an unsupported universal ritual. Exhaustive future-path approval and duplicate per-command confirmation conflate approval with execution-time identity. Proportionate candidate/recovery evidence preserves useful operation scope without those defaults.
- **Actual selection and conditions:** Git as the normal recovery route is the engineer's planning selection. Exact-content verification and preservation on uncertainty refine the previously confirmed protection of user work; the complete wording remains Proposed until exact sign-off. Runtime candidate facts and permissions are operation-time prerequisites, not unresolved architectural choices.
- **Affected work:** Associated Plan Work Item 1.

## Consequences and practice alignment

- Runner can support all five fundamental operations without another tool, dependency, service or filesystem helper.
- Guidance must change coherently: removing Runner's ban alone would leave conflicting active policy and documentation.
- Git-based recovery is useful but conditional. Ignored, untracked, generated and tracked-but-modified content is not automatically disposable or recoverable; unsupported destructive effects wait while independent work continues.
- Current accepted ADR history, narrow lifecycle setup and Git checkpoint restrictions survive. No reciprocal edit to ADR 018 is authorized.
- Instructions cannot prove that a live agent selects safe commands or handles every race. Static structural verification and semantic walkthroughs support only authored consistency. Activation, live filesystem tests and effective loading require separate authorization.
- Policy wording can be revised prospectively through the appropriate lifecycle, but an executed destructive effect may not be reversible. Recovery evidence must precede that effect, not be invented after failure.
- No external standard, enterprise approval body or platform-enforced isolation is asserted.

## Decision conditions and implementation binding

- **Exact agreement:** Pending a deliberate engineer-sent RPIR Implement request with the associated physical Plan v0.1 visibly binding this complete Proposed v0.1, 2026-12-01 record, D1-D2, under policy effective before that request. Planning, clarification, publication and worker output are not sign-off.
- **Separate recording:** Only the Implement coordinator may record qualifying Accepted/date/agreement metadata after checking the exact preimage, authority, conditions, containment, conflict absence and effective permission. Preserve decision text and other metadata; save without overwriting conflicting work and fully read back the postimage before dependent source effects. Report invocation separately from each persistence outcome.
- **Resume:** Verify an unchanged already-recorded Accepted postimage against the original exact Plan binding and actual agreement/recording evidence. Do not require Proposed state, re-sign or rewrite it. A changed, superseded or unverifiable target holds only dependent effects.
- **Associated Plan:** [001-implementation-plan.md](../copilot/037-script-runner-filesystem-operations/001-implementation-plan.md), working substantive v0.1, 2026-12-01; sole delivery hierarchy and acceptance authority.
- **Coverage:** D1-D2 cover Work Item 1. Retained execution topology and narrow setup reuse inspected ADR 018 D1-D3, excluding its deletion prohibition only as prospectively replaced by D1 here.
- **Consumer convention:** Existing numbered Markdown records in `docs/adr/`, explicit status/version/agreement metadata and the repository ADR template. No new directory, register, renderer, publication or governance process is introduced.
- **Evidence:** Research v0.1, especially "Confirmed direction," "Recommended contract and affected guidance," "ADR inputs and remaining gaps" and "Validation and carry-forward"; the engineer's 1 December planning clarification about Git recovery.

This Proposed record grants no current filesystem operation, Git effect, implementation, activation or runtime acceptance. Preserve accepted history and apply the policy actually effective at each receiving invocation.

## Status clarification — 2026-12-22

The record metadata states **Accepted** for substantive version v0.1. References above to this ADR as `Proposed`, to pending exact-snapshot agreement/recording, or to an unaccepted draft describe its pre-sign-off state and remain historical. This decision prospectively changes only the stated part of ADR 018; neither record's history is rewritten. Later decisions remain separate and linked, no universal `Superseded` status is inferred, and changed applicability alone does not block unrelated work. This clarification changes no decision, condition, substantive version, or historical date. The date here is the clarification edit date.
