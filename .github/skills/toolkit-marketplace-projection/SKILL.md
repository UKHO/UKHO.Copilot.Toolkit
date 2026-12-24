---
name: toolkit-marketplace-projection
description: Check Toolkit marketplace projection and drift, apply separately approved payload updates, or guide an engineer-directed private test-marketplace release of the Toolkit plugin.
user-invocable: false
---

# Toolkit marketplace projection

The Toolkit is the source of the projected agents and Skills. Use this hidden, model-invocable Skill only from the Toolkit; it is excluded from plugin projection. It grants no tools, permissions, approvals or release authority.

## Choose the release route

- **Public `UKHO/ukho-plugin-marketplace`:** Use only the existing separately authorized local projection procedure below. Do not create or switch branches or worktrees. Hand version, changelog and catalog work to the marketplace's existing `release-plugins` Skill under that repository's separate release process. The test-specific steps never authorize public writes or promotion.
- **Private `UKHO/ukho-plugin-marketplace-test`:** Follow the full procedure below for a separately directed release of `ukho-copilot-toolkit` via `release/x.y.z` into test `main` by pull request. Keep the destination standalone and private, distribution opt-in, and publication separate from public promotion.

## Bind the private test release before projection

1. In a permitted RPIR Implement context, bind the inspected approved Plan and accepted decision, the release-specific engineer direction, the exact version and branch, and the full validated Toolkit commit SHA. Require engineer direction for activation and verify the revised Toolkit Skill and [RPIR Script Runner](../../agents/script-runner.agent.md) are actually loaded, not stale or from another copy. Edited policy and Plan or ADR sign-off do not grant activation or operating permission. If stale, ask the engineer to resume manually with the same approved Plan in a refreshed context; rebind the original approval, unchanged Accepted ADR and eligible Interim report if present. If authority, loading or permission is unresolved, hold the dependent effect; do not bootstrap from the old Skill or use another executor.
2. Verify the actual Toolkit projection inputs are clean, committed and at that full SHA, with the validated script and accessible Git history. Preserve dirty authoring records and user changes; use an engineer-supplied clean checkout at the same commit with its own script and verified history, or hold. Do not stash or clean.
3. Bind the engineer-supplied absolute opened test worktree, exact release branch and full base SHA. Verify the sole expected remote and effective fetch and push URLs from local configuration; do not query remotes through the projection or branch operation. Require dated authenticated evidence from the engineer or authorized maintainer for repository identity, privacy, standalone status, intended readership, and effective Write or higher limited to designated maintainers, including inherited organization, team and collaborator access. Verify the permitted branch and PR route. Bind that evidence to the exact hosted `main` SHA, the previously released content and the matching local base. Tracking refs and `FETCH_HEAD` are not hosted evidence. Inspect retained workflows and applicable model-free CI at that exact hosted SHA; public-only pin automation and paid eval workflows, including any triggering job that would invoke them for this release, must be absent. Passing model-free checks alone does not establish that absence. Resolve conflicting work with the engineer without overwriting it or changing access, rules or workflows.
4. Obtain separate explicit engineer direction for Runner to create and select the literal absent release branch. Assign it separately in Implement under the loaded Runner contract's [private test-release operation](../../agents/script-runner.agent.md#private-test-release-branch-operation), not through a checkpoint or general filesystem task. Runner verifies clean local `main` at the confirmed full SHA, absence and no collisions, helper and configuration safety, permission and bounded Git metadata effects. Only same-commit creation and selection without an upstream is allowed. Verify the selected new ref and `HEAD` at that SHA, unchanged `main`, worktree content and logical index, and no unrelated effects. On resume, reuse a recorded successful creation only after verifying the current branch, base and candidate against recorded effects; do not recreate or automatically switch. Hold on an unaccounted branch, stale/non-`main` starting base, conflict, unavailable evidence, unsafe helper or denial; reconcile uncertain effects before retrying. No fetch, worktree creation, cleanup, force or general switching is authorized by this route.

## Check and apply projection (both routes)

1. Confirm engineer direction for the specific local release. Verify the supplied absolute local marketplace Git worktree contains `plugins/ukho-copilot-toolkit`, and verify its expected branch and base locally through the authorized Runner route. In both routes the supplied base must be an ancestor of `HEAD`. For public projection the base may be a local branch name or full commit ID. For the private test release use the confirmed full base SHA and independently verify the exact expected branch tip against the release snapshot in addition to base ancestry. Use individually confirmed absolute report and resolution paths outside both repositories, within the approved existing scratch parent for the test release. Use a distinct absent path for every check, including retries and post-apply checks; preserve each check report unchanged. Stop if required identity or inputs are missing, ambiguous or unverifiable.
2. Ask RPIR Script Runner to run the read-only check, using the supplied absolute paths:

   ```text
   node scripts/project-toolkit-marketplace.cjs check --worktree "<marketplace-worktree>" --branch "<engineer-supplied-branch>" --base "<engineer-supplied-local-base>" --report "<check-report.json>"
   ```

   The checker uses only Toolkit Git history. It reads and classifies files under `com.github.copilot/agents/` and `skills/` in the expected plugin root. It does not update the marketplace during check.
3. Review the machine-readable report. `unchanged`, `stale-expected`, and `added` are expected projection states. Treat `history-unavailable` as drift. Verify the inventory against the approved release's expected projection and surface actual differences to the engineer; do not infer parity from old counts.
4. For each `drift`, `history-unavailable`, or `removed-source` item, present one item at a time with its path, classification, and report diff. Use the shared [question-resolution method](../rpir-agent-question-resolution/SKILL.md). Ask whether to:
   - use the Toolkit version (or delete the exact destination file when no Toolkit source remains);
   - keep the destination unchanged for this run;
   - stop, bring the marketplace change into the Toolkit through normal authoring, and rerun the check;
   - provide another instruction, which must be resolved through normal authoring or a later separately approved plan rather than interpreted as a script action.

   Record only the engineer's actual answers. Every drift, unavailable-history, and removed-source item needs an explicit `use-toolkit`, `keep-destination`, or `stop` action in a separate resolution file bound to this report. If any answer is `stop`, do not run apply.

   Use this JSON shape, preserving the report's exact `reportId` and including one decision for every required path:

   ```json
   {
     "schema": "toolkit-marketplace-projection-resolution/v1",
     "reportId": "<reportId from the check>",
     "decisions": [
       { "path": "skills/example/SKILL.md", "action": "keep-destination" }
     ]
   }
   ```

5. After the engineer has resolved every required item and separately directed and approved apply, ask RPIR Script Runner to run the command below. For test, first refresh both snapshots and confirm recoverability and literal path scope. Independently reverify the actual clean Toolkit inputs at the validated full SHA, base ancestry and the exact expected test branch tip:

   ```text
   node scripts/project-toolkit-marketplace.cjs apply --worktree "<marketplace-worktree>" --branch "<engineer-supplied-branch>" --base "<engineer-supplied-local-base>" --report "<check-report.json>" --resolution "<resolution.json>"
   ```

   Apply rechecks the source and destination snapshots immediately before writing. If either changed, stop, run a new check, obtain decisions bound to that report and obtain separate apply approval again. Review the changed-path or partial-effects output, and reconcile uncertain effects before any retry.
6. For test, verify the resulting projection by readback and a fresh check, including on resume after a recorded successful apply. Verify the approved inventory (18 agents and 25 Skills for `0.2.0`) or reconcile actual differences, and require parity except for explicit `keep-destination` decisions.

## Version and validate the private test candidate

1. After verified projection, use the authorized Implement content-edit route for only `marketplace.json`, `plugins/ukho-copilot-toolkit/plugin.json`, and `plugins/ukho-copilot-toolkit/CHANGELOG.md`. Keep one local catalog entry, the unchanged plugin name, matching `TEST ONLY:` descriptions, matching catalog and manifest versions, and a new changelog heading for that version. Record the full Toolkit source SHA and any kept exceptions; preserve previously released history. Verify the cumulative candidate contains only authorized payload and metadata changes.
2. Inspect the actual retained workflows and scripts. Assign Runner the applicable model-free checks: `npm run lint` with `VALLY_TELEMETRY_OPTOUT=1`, `node --test` over the actual retained test files, `bash .github/scripts/validate-schema.sh`, and `node .github/scripts/check-local-catalog.mjs`. If retained, run `node .github/scripts/check-remote-pins.mjs` with no pins expected and no remote operation. Verify compatible Node and pinned tools; use Git Bash on Windows for the schema check. Assess scope and permission for any dependency restore, bounded public schema or package reads, caches, test fixtures and cleanup before use. Verify the schema actually checked the candidate manifest and the retained tests actually ran; skips, failures and unavailable tooling, access or network are not passes.
3. Checkpoint only the exact validated candidate through the separately authorized Runner checkpoint route under the approved Plan strategy and release direction. A local candidate or commit is not a release.

## Publish and verify the private test release

1. Before push and again before PR creation, recheck dated authenticated access, effective URLs, applicable rules, current hosted base and candidate/head. Verify against the applicable hosted base and exact candidate that public-only pin automation and paid eval workflows cannot be reintroduced. Under separate engineer direction, the engineer or authorized maintainer pushes the exact validated commit to the release branch via approved authenticated Git transport; never force or push to `main`. If transport is unavailable, preserve the local checkpoint; the GitHub UI is not a push route.
2. Verify the hosted release head, then obtain separate direction for the engineer or authorized maintainer to open the PR to test `main` through GitHub UI or authorized CLI. Bind the validated local commit and tree to the hosted PR head, target and applicable required CI. An open PR, pending checks or branch/base drift is not release evidence.
3. Recheck the automation boundary against the current hosted base and candidate before separate engineer direction to merge through normal review and control gates. Independently verify merged test `main` SHA, exact approved payload and metadata bytes, and applicable CI, even if the merge SHA differs. Reconcile uncertain hosted effects before retrying. If needed, use only a covered append-only candidate repair under the approved Plan and repeat applicable checks with the rebound base and candidate. Stop dependent work on missing approvals or evidence rather than claiming publication.

## Projection and safety boundaries

- Only Toolkit agent artifacts mapped to `com.github.copilot/agents/` and included Skill payloads mapped to `skills/` are projected, with the single declared agent-link rewrite.
- The script rejects unsafe path identity, symlink/junction/reparse traversal, paths outside the supplied worktree, and malformed or unsafe report/resolution files. It writes only within those two projected roots.
- Never copy, overwrite or delete `plugin.json`, `README.md`, `CHANGELOG.md`, `LICENSE`, catalog data or files outside the projected roots via projection. The three private test metadata edits are separate from projection; README, LICENSE, workflow, ruleset and access changes are outside this procedure.
- Keep projection local: no network or remote queries, dependency installation, Git mutations or host activation through the projector. The separate test-specific operations above require their own effective authority. Authenticated fetch or local base preparation, push, PR and merge are engineer-owned or performed by an authorized maintainer on engineer direction. No installed VS Code or Copilot behavior is established by this procedure.

## Outputs

- A deterministic JSON check report and the engineer's separate path-by-path resolutions.
- For an authorized apply, a deterministic changed-path result or truthful partial-effects failure.
- For a verified test release, full source and release SHAs, branch and PR evidence, merged `main` verification, and exact-candidate validation and decisions.
- Unresolved differences, stale snapshots, unavailable history, refused operations, and any checks not performed.

## Bundled resource

- [Projection script](../../../scripts/project-toolkit-marketplace.cjs) — local check and resolution-gated apply.
