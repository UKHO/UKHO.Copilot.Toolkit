# ADR 027: Toolkit-to-marketplace plugin projection

## Record metadata

- **Status:** Accepted.
- **Substantive version:** v0.2, 2026-12-09 (supersedes working v0.1 after engineer direction on drift handling and VSIX history).
- **Authored:** 2026-12-09.
- **Decision date:** 2026-12-09.
- **Author:** RPIR Plan coordinator.
- **Decision participants and roles:** The inspected Research brief records engineer selections for the distribution topology, one-way sync, and script-backed release Skill. During planning on 2026-12-09 the engineer directed that drift be detected by a check before any marketplace update, followed by a Q&A session to resolve any issue, and stated that the VSIX was never distributed other than to the engineer for testing and can be removed. No additional decision authority or approval matrix is established.
- **Agreement evidence:** Engineer-sent `/rpir-implement` invocation on 2026-12-09 with inspected [Plan](../copilot/040-repository-purpose-transition/001-implementation-plan.md), substantive v0.2, signing off only this exact Proposed ADR 027 v0.2 preimage (D1-D5) as listed in the handoff.
- **Affected systems:** Toolkit artifact discovery, validation, maintainer guidance, and the proposed projection to the `ukho-copilot-toolkit` plugin in the marketplace repository.
- **Related decisions:** [ADR 002](002-local-vsix-candidate-archive.md) and [ADR 003](003-confirmed-release-preparation-workflow.md) are Proposed VSIX decisions; this proposal records a different distribution direction and does not alter those files or their status. [ADR 026](026-five-entry-toolkit-skill-menu.md) is Accepted and supports hiding the Toolkit-only Skill while retaining model invocation; it does not cover the projection mechanism. [ADR 021](021-test-protection-and-gating-strategy.md) constrains testing changes.
- **Source revisions:** Research brief at the link above and the associated [Plan](../copilot/040-repository-purpose-transition/001-implementation-plan.md), substantive v0.2. Both are local lifecycle evidence; the choices below were proposed before this ADR's sign-off, and this ADR is now Accepted.

## Context and problem

The Toolkit is selected as the authoring, testing, and usage-Wiki source. Tested changes are to be transferred one way to a marketplace branch or worktree, where the plugin is released. The VS Code VSIX path is to be retired. Research records a verified one-time mapping from Toolkit files to the marketplace plugin, but reports no existing copy automation.

The mapping includes transformed agent links, an exact Toolkit-only Skill exclusion, and representing the scoped lifecycle instruction through its existing Skill reference. Marketplace-owned release metadata must remain outside the projection. A one-time comparison does not, by itself, distinguish intended Toolkit changes from marketplace-only edits on later runs. The engineer directed that this be handled by a check before any marketplace update, with drift not expected but resolved through Q&A when it is found. D4 records the proposed mechanism.

## Decision and conditions

### D1 — Keep Toolkit authoring separate from marketplace release

- **Choice and rationale:** Keep Toolkit as the source for authoring, testing, and the usage Wiki. Release the plugin from the marketplace, with each release based on a new marketplace branch or worktree from current marketplace `main`. Do not distribute the Toolkit as a VSIX.
- **Alternatives and reasoning:** Continuing VSIX distribution conflicts with the selected marketplace release destination. Releasing directly from Toolkit would conflate the source and release repositories.
- **Actual selection:** Research records this topology as engineer-selected.
- **Conditions and affected Work Items:** The destination repository identity and current base must be verified for each future release. External branch/worktree and file effects require the engineer's direction for that release. The associated Plan's W1-W4 cover Toolkit source changes; none authorizes a marketplace operation.

### D2 — Project an explicit artifact set with declared transformations

- **Choice and rationale:** Use the Research-recorded mapping rather than copying all of `.github` or reusing the former VSIX inventory:
  - `.github/agents/*.agent.md` maps to `com.github.copilot/agents/`, with `](../skills/` rewritten to `](../../skills/`.
  - Complete Skill directories map to `skills/` without content transformation.
  - The lifecycle instruction is represented by its existing Skill reference, not copied as a separate scoped instruction.
  - Toolkit-only Skills are excluded by exact path. `plugin.json`, `README.md`, `CHANGELOG.md`, `LICENSE`, and catalog data remain marketplace-owned.
- **Alternatives and reasoning:** Blindly copying `.github` or the former VSIX inventory can include unintended artifacts and does not preserve the observed destination layout. Copying marketplace-owned metadata would duplicate release ownership.
- **Actual selection:** Research records this mapping as verified against the marketplace snapshot it inspected. Current destination parity has not been reverified. The source currently reports 23 distributed Skills, while Research records 22 destination Skills and 48 of 49 Skill files matching; no additional exclusion is inferred.
- **Conditions and affected Work Items:** W2 covers the source-side inventory and mechanical mapping checks. The reported discrepancy is not reconciled during implementation; the D4 pre-update check surfaces it on the first real run, where the engineer resolves it through Q&A.

### D3 — Use a hidden Toolkit-only Skill and deterministic projection script

- **Choice and rationale:** Provide a Toolkit-only, hidden Skill backed by a deterministic Node script for the projection. Keep the Skill available to authorized agents without adding it to the marketplace projection. Hand version, changelog, and catalog work to the marketplace's existing `release-plugins` Skill rather than duplicating that responsibility.
- **Alternatives and reasoning:** A guidance-only manual copy was rejected in Research as error-prone. A script that also owns versioning and catalog changes was rejected as duplicating the marketplace Skill's role.
- **Actual selection:** Research records option (b) as engineer-selected.
- **Conditions and affected Work Items:** W3 implements the Skill and script and tests them only against local temporary fixtures. Running the Skill against the real marketplace is a separate engineer-directed release operation. This ADR does not authorize external repository access, branch creation, commits, pushes, publication, version edits, or catalog changes.

### D4 — Sync one way after a pre-update drift check and engineer Q&A

- **Choice and rationale:** Transfer Toolkit changes to the marketplace only, and never sync marketplace edits back. Before writing any destination file, run a read-only drift check on the engineer-supplied marketplace worktree. Drift is not expected; when it is found, the Skill leads a Q&A with the engineer and applies nothing until every item is resolved.
  - **Classification without a stored baseline:** For every path under the plugin's projected areas (`com.github.copilot/agents/` and `skills/`), compare the current destination content with the new projection. Where they differ, compare the destination content with the same declared projection of each earlier committed Toolkit version of that source path, using Git history and line-ending normalization.
    - **Stale but expected:** The destination matches an earlier Toolkit projection, so this is an ordinary source update.
    - **Removed source:** The destination has a file whose Toolkit source existed historically but has since been removed. This is an expected removal and is reported for confirmation.
    - **Drift:** The destination content matches no Toolkit projection, or the destination has a projected-area file with no Toolkit source history. This includes same-file conflicts, where the destination was edited and the Toolkit also changed.
  - **Q&A resolution:** The Skill presents each drift item one at a time, with its path, its classification and a diff. The engineer can:
    - accept the Toolkit version for that path;
    - keep the destination file and exclude it from this run;
    - stop so the marketplace change can be brought into the Toolkit by normal authoring, then rerun the check;
    - give a free-text instruction.
    The script's apply mode refuses to run while any drift item has no recorded resolution. It writes only resolved and expected paths, and never touches marketplace-owned files.
- **Alternatives and reasoning:**
  - **Bidirectional sync:** Rejected in Research because it adds a second direction to maintain.
  - **Unconditional overwrite:** Rejected because it could lose marketplace-only edits.
  - **Baseline manifest in the Toolkit after each release:** Rejected because it adds release bookkeeping and only records the outcome after a successful transfer.
  - **Showing every difference for Q&A:** Rejected because routine source updates would look like drift, contrary to the engineer's expectation that drift should not normally occur.
  - **Git-history matching:** Selected because it needs no extra stored state, and history is already in the Toolkit.
- **Actual selection:** The one-way sync is engineer-selected in Research. The pre-update check and Q&A resolution are engineer-directed during planning. The history-matching classification is the Plan's recommended mechanism for that direction. It is signed off only by a qualifying Implement request that lists this v0.2 snapshot.
- **Conditions and affected Work Items:** W3. Matching may be shallow if Toolkit history is unavailable, for example in a shallow clone. In that case, the script must report an unavailable classification, and the Skill must treat every affected difference as drift for Q&A, rather than guessing. The first real run is expected to raise the Research-reported 22-versus-23 Skill and 48-of-49 file observations for engineer resolution.

### D5 — Retire the VSIX path while preserving historical evidence

- **Choice and rationale:** Retire VSIX packaging, its tooling and its generated VSIX artifacts. No migration or support window is needed because the engineer confirmed the VSIX was never distributed except to the engineer for testing. Historical ADRs and existing changelog entries remain as evidence. A new changelog entry records the retirement and clarifies the scope of the earlier test-only VSIX.
- **Alternatives and reasoning:** Keeping the VSIX path conflicts with the selected marketplace release topology. Deleting historical records would erase decision evidence.
- **Actual selection:** Retirement is selected in Research. Removal of the VSIX artifacts and the test-only history were confirmed by the engineer during planning.
- **Conditions and affected Work Items:** W1 removes:
  - VSIX tooling;
  - the ignored root `ukho-copilot-toolkit-1.0.0.vsix`;
  - the tracked `src/ukho-copilot-toolkit-1.0.0.zip`, which contains only that same VSIX;
  - the ignored `releases/` VSIX candidate archive.

  The ignored `.test-staging/` directory is removed only if inspection shows that it is solely output from the retired VSIX tooling and has no active lock owner. Otherwise it is retained and reported. W4 aligns active guidance. Existing ADRs 002 and 003 remain unchanged and Proposed; this record does not assign them a `Superseded` status.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
| --- | --- | --- | --- |
| Keep VSIX as the release destination | Reuses existing package tooling. | Conflicts with the selected marketplace release topology and source/Wiki boundary. | Not selected in Research. |
| Manually copy artifacts | Minimal implementation. | Repeats link rewrites and inventory work, increasing transfer error risk. | Rejected in Research in favor of a script-backed Skill. |
| Copy all Toolkit files or all `.github` content | Simple broad selection. | Does not preserve the verified mapping or marketplace-owned boundaries; risks including Toolkit-only artifacts. | Not selected; use the explicit projection. |
| Bidirectional sync or overwrite destination differences | May accommodate marketplace edits. | Adds a second sync direction or can silently destroy destination-only edits. | Rejected; sync one way. |
| Baseline manifest stored in the Toolkit after each release | Explicit prior state. | Extra bookkeeping; only records the outcome after a successful transfer. | Not selected. |
| Treat every destination difference as drift for Q&A | Simplest check. | Routine source updates would appear as drift on every release. | Not selected. |
| Pre-update check classifying differences against Toolkit Git history, with Q&A for drift | No stored state; distinguishes stale destination content from real drift; engineer resolves the rare drift case. | Depends on available Toolkit history; unavailable history must degrade to treating differences as drift. | Recommended; follows engineer direction. |

## Consequences

- **Expected benefits:** Toolkit remains the authoring and testing source; the marketplace remains the release owner; a checked mapping can avoid repeated manual transformations.
- **Risks and debt:** The prior marketplace snapshot is not current evidence. The reported 22-versus-23 Skill inventory discrepancy and the single differing file are deliberately left for the first real pre-update check. User-reported host testing is not a fresh runtime check.
- **Operational impact:** The proposed Skill must remain Toolkit-only. A real release requires a separately directed marketplace operation and current repository/base verification. Marketplace version, changelog, and catalog changes remain with `release-plugins`.
- **Reversibility and recovery constraints:** The tracked ZIP remains recoverable from Git history. The ignored root VSIX and `releases/` archive are not recoverable after removal; the engineer has confirmed they are test-only. The projection never overwrites unresolved drift and never syncs back.
- **Dependencies:** Toolkit Git history for classification; an engineer-supplied marketplace worktree for any real run.

## Standards and practice alignment

The proposal reuses the repository's existing Markdown ADR convention and template. The selected projection is aligned with the marketplace file layout described in the inspected Research snapshot, not with a current runtime or marketplace validation. No new standard, publication method, or enterprise approval process is established.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
| --- | --- | --- | --- | --- |
| Marketplace inventory discrepancy (22 vs 23 Skills, 48 of 49 files) | First real release | Engineer, through the D4 Q&A | Surfaced by the first pre-update check against a verified current worktree | Deferred to first run by design |
| `.test-staging/` provenance | W1 removal scope | Implement | Inspect producers and lock owner; remove only if solely retired-VSIX output with no active owner | Bounded execution check |
| Existing ADR 002/003 status treatment | Historical traceability | Engineer, if wanted | Separate request to mark them Superseded; not changed by this Plan | Unchanged |
| Current marketplace runtime compatibility | Future release confidence | Engineer, when separately authorized | Current marketplace validation and separate host/runtime observation | Not checked here |

## References and implementation binding

- [Research brief](../copilot/040-repository-purpose-transition/001-research-brief.md), inspected physical snapshot on 2026-12-09, sections “Evidence and reasoning,” “Patterns and options,” and “ADR inputs and remaining gaps.”
- **Associated Plan:** [001-implementation-plan.md](../copilot/040-repository-purpose-transition/001-implementation-plan.md), substantive v0.2.
- **Coverage binding:** D1-D5 bind to the associated Plan's W1-W4 as specified above. This record is Proposed v0.2; agreement and status are not inferred from Research or Plan invocation.
- **Consumer convention:** `docs/adr/` and `.github/skills/rpir-architecture-decision-records/templates/adr.md`, inspected in this repository. Existing Proposed records are preserved; no `Superseded` status change is made.

This Accepted ADR records the selected direction and explicit gaps. Its status is not permission to access or modify another repository, or evidence that a release or runtime check occurred.
