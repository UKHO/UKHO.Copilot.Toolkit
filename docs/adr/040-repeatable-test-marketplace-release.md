# ADR 040: Repeatable Toolkit test-marketplace release

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.1, 2026-12-24
- **Authored:** 2026-12-24
- **Decision date:** 2026-12-24
- **Author:** RPIR Plan coordinator
- **Agreement evidence:** On 2026-12-24, the engineer deliberately invoked `/rpir-implement` with physical Plan 057 / 002 v0.4, which binds this complete ADR 040 v0.1 preimage, D1–D3. This invocation signs off that exact decision snapshot under the effective Implement policy. The Research selections and Plan confirmations are recorded in [Research v0.1](../copilot/057-test-marketplace-release-skill/001-research-brief.md#intent-and-discovery) and the Plan; hosted operations and release-specific directions remain separate.
- **Affected systems:** Toolkit authoring and projection, the RPIR Script Runner contract, and the private `UKHO/ukho-plugin-marketplace-test` release process.
- **Related decisions:** [ADR 027 v0.2](027-toolkit-marketplace-projection.md#decision-and-conditions), [ADR 039 v0.2](039-test-marketplace-adopt-existing-repository.md#decision-and-conditions), [ADR 018 v0.1](018-phase-scoped-script-runner-execution-and-directory-setup.md#decision-and-conditions), [ADR 023 v0.1](023-bounded-script-runner-filesystem-effects.md#decision-and-conditions), and [ADR 034 v0.1](034-plan-covered-commit-authorization.md#decision-and-conditions), all Accepted. Preserve all earlier records.

## Context and problem

The Toolkit authors the agents and Skills used by public and private test plugins. A deterministic projector maps only approved artifacts and does not edit marketplace metadata. The private test marketplace no longer ships `release-plugins`. A repeatable test release needs a maintained procedure for the metadata, a branch for pull-request review, and source artifacts which work before and after projection. The public marketplace remains separate.

## Decision and conditions

### D1: Guide metadata only for the private test marketplace

Extend the existing hidden, model-invocable Toolkit projection Skill, still excluded from the plugin. It guides separate edits to the test catalog, plugin manifest and changelog after resolution-gated projection. Keep public releases with `release-plugins` and keep the projector's mapped write scope unchanged. The engineer selected this over restoring a second copy of `release-plugins` in the test repository or moving public release ownership to the Toolkit. Restoring a separate Skill would split maintenance; changing public ownership would expand the release boundary. This prospectively replaces ADR 027 D3 and ADR 039 D1 only for the test metadata handoff. Work Items 2–3.

### D2: Use a release branch and one narrow Runner operation

For this private test release route, deliver from `release/x.y.z` into test `main` by pull request. The engineer chose review and CI on a distinct branch over operating directly on `main`, and chose Runner-created branches over engineer-prepared branches. Replace ADR 039 D1's test-channel branch exception only for this procedure. The engineer retains authenticated fetch or preparation of the local base, push and pull request direction; normal maintainer permissions, required reviews and CI still apply. No public promotion or access change follows from this decision.

Add a prospective Implement-only Runner exception outside checkpoint and general filesystem authority. It permits one create-and-select operation for the exact absent test release branch, at the same full commit as the current verified clean local `main`. The Implement coordinator binds the approved Plan, actual updated role and release Skill, separate explicit release direction covering that branch effect, opened private worktree, literal branch name and verified `main` SHA. Runner checks local identity and state, absence and collisions, configuration and potential helpers, effective permission and expected Git metadata effects. It verifies the new branch and `HEAD` at the same SHA and that tracked content and the logical index did not change. Hold on conflict, unexpected effects, stale base, denial or unavailable evidence; reconcile before retrying. No general switch, worktree creation, fetch, upstream configuration, cleanup, force action, remote write or new tool grant. Keep ADR 018 phase routing, ADR 023's general filesystem restriction and ADR 034's checkpoint authorization unchanged. This is an authored behavioral limit, not a host enforcement or activation claim. Work Items 2–3.

### D3: Author links that work before and after projection

For projected `SKILL.md` files, keep local Markdown links within their own Skill and use explicit plain-text names for sibling Skills. Resource links may still cross between shipped Skills if the target resolves in both layouts. Do not link from projected resources to the repository-only instruction or ADR paths. The engineer chose source-side plain text to keep both layouts usable. Projector rewrites for these resources would increase transformation scope; relaxing marketplace lint would not repair broken plugin links. This preserves ADR 027 D2/D4, including the existing agent-link rewrite, and adds no new tooling dependency. Work Item 1.

## Consequences and delivery binding

- The repeatable procedure records the exact Toolkit source commit and checks the actual candidate. An open pull request is not release evidence. Keep private access, opt-in distribution and separate public promotion under ADR 039 D2–D3. This decision does not close or change topic 056 or attest to its unrun checks.
- Author and validate the narrow Runner change before attempting to use it. An updated file or Git commit does not upgrade a loaded role. Actual loading, authority and permission must be established before the operation; unavailable evidence holds the release operation while preserving validated Toolkit work. Any partial branch effect must be observed and reconciled; no automatic rollback or cleanup is authorized.
- [Associated Plan 057 / 002](../copilot/057-test-marketplace-release-skill/002-implementation-plan.md) owns delivery hierarchy and acceptance. This complete v0.1 Proposed snapshot binds D1–D3 to the Work Items above. Only a qualifying deliberate Implement request with the inspected Plan and this exact snapshot under effective policy can sign it off; verified Accepted metadata recording is separate. Operational approvals are separate from both.
