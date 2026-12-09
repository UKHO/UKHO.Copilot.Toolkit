---
name: toolkit-marketplace-projection
description: Check and, only when separately directed and approved, project Toolkit agents and Skills into an engineer-supplied local marketplace worktree. Use for the Toolkit marketplace projection or pre-update drift check.
user-invocable: false
---

# Toolkit marketplace projection

Use this Toolkit-only Skill to prepare a one-way projection check for a separately engineer-directed marketplace release. The Toolkit is the source; marketplace metadata and release work remain marketplace-owned.

## Required inputs

- The engineer must explicitly supply the absolute local marketplace worktree path, its expected local branch, and its base as a local branch name or full commit ID. Verify those exact values locally through the already-authorized RPIR Script Runner route before using the script. The supplied base must be an ancestor of the worktree's current HEAD. Do not create or switch branches or worktrees.
- The marketplace worktree must be a local Git worktree containing `plugins/ukho-copilot-toolkit`.
- Check and resolution report files must be explicit absolute paths outside both repositories. Preserve the check report unchanged while resolving it.

If any identity is missing, ambiguous, or cannot be verified locally, stop before running the script. This Skill grants no tools, permissions, approval, or release authority.

## Procedure

1. Confirm the engineer's direction covers the specific local release. Confirm the supplied worktree path, branch, and base against the local repository without querying remotes or the network.
2. Ask RPIR Script Runner to run the read-only check, using the supplied absolute paths:

   ```text
   node scripts/project-toolkit-marketplace.cjs check --worktree "<marketplace-worktree>" --branch "<engineer-supplied-branch>" --base "<engineer-supplied-local-base>" --report "<check-report.json>"
   ```

   The checker uses only Toolkit Git history. It reads and classifies files under `com.github.copilot/agents/` and `skills/` in the expected plugin root. It does not update the marketplace during check.
3. Review the machine-readable report. `unchanged`, `stale-expected`, and `added` are expected projection states. Treat `history-unavailable` as drift. Do not infer or reconcile the previously reported 22-versus-23 Skill or 48-of-49 file discrepancy; surface actual first-run differences to the engineer.
4. For each `drift`, `history-unavailable`, or `removed-source` item, present one item at a time with its path, classification, and report diff. Use the shared [question-resolution method](../rpir-agent-question-resolution/SKILL.md). Ask whether to:
   - use the Toolkit version (or delete the exact destination file when no Toolkit source remains);
   - keep the destination unchanged for this run;
   - stop, bring the marketplace change into the Toolkit through normal authoring, and rerun the check;
   - provide another instruction, which must be resolved through normal authoring or a later separately approved plan rather than interpreted as a script action.

   Record only the engineer's actual answers. Every drift, unavailable-history, and removed-source item needs an explicit `use-toolkit`, `keep-destination`, or `stop` action in a separate resolution file bound to this report. If any answer is `stop`, the apply operation makes no changes.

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

5. Only after the engineer has resolved every required item and separately directed and approved the update, ask RPIR Script Runner to run:

   ```text
   node scripts/project-toolkit-marketplace.cjs apply --worktree "<marketplace-worktree>" --branch "<engineer-supplied-branch>" --base "<engineer-supplied-local-base>" --report "<check-report.json>" --resolution "<resolution.json>"
   ```

   Apply rechecks the source and destination snapshots immediately before writing. If either changed, stop, run a new check, and resolve that report instead. Review its changed-path or partial-effects output; never repeat an uncertain operation until its effects are reconciled.
6. Hand plugin version, changelog, and catalog work to the marketplace's existing `release-plugins` Skill under that repository's separate release process.

## Projection and safety boundaries

- Only Toolkit agent artifacts mapped to `com.github.copilot/agents/` and included Skill payloads mapped to `skills/` are projected, with the single declared agent-link rewrite.
- The script rejects unsafe path identity, symlink/junction/reparse traversal, paths outside the supplied worktree, and malformed or unsafe report/resolution files. It writes only within those two projected roots.
- Never copy, overwrite, or delete `plugin.json`, `README.md`, `CHANGELOG.md`, `LICENSE`, catalog data, or any file outside the projected roots. Marketplace-owned plugin files are preserved.
- Never query network/remotes, create branches or worktrees, install dependencies, commit, push, publish, or perform runtime checks through this Skill.
- This implementation's Plan authorizes no marketplace access or update. A future real release requires its own explicit engineer direction, approval, and locally verified worktree identity.

## Outputs

- A deterministic JSON check report and the engineer's separate path-by-path resolutions.
- For an authorized apply, a deterministic changed-path result or truthful partial-effects failure.
- Unresolved differences, stale snapshots, unavailable history, refused operations, and any checks not performed.

## Bundled resource

- [Projection script](../../../scripts/project-toolkit-marketplace.cjs) — local check and resolution-gated apply.
