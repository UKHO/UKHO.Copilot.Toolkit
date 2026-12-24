# ADR 039: Adopt the existing Toolkit test marketplace repository

## Record metadata

- **Status:** Accepted
- **Substantive version:** v0.2
- **Authored:** 2026-12-23
- **Decision date:** 2026-12-23
- **Author:** RPIR Plan coordinator
- **Agreement evidence:** The engineer selected a separate non-public Toolkit-only channel, UKHO opt-in, unchanged plugin identity, and deliberate test-before-public promotion. They selected the catalog name, the public UKHO marketplace rather than the starter as the seed, and engineer-owned clone, remote changes and pushes. The earlier request to update the Plan after the setup discrepancy authorized planning only. On 2026-12-23 the engineer deliberately invoked `/rpir-implement` in RPIR Implement with the physical [Plan v0.10](../copilot/056-toolkit-test-marketplace/003-implementation-plan.md). Under the policy effective at invocation, that request signed off only this exact complete Proposed ADR 039 v0.2 preimage, D1-D3, visibly bound by the Plan. The Implement coordinator separately recorded Accepted after the repository creator supplied dated authenticated GitHub evidence for the private standalone destination and its `main` ref, and the Runner verified the local base and pinned seed content. This records agreement on the design, not verification of the remaining Actions, branch rules, or access gates and not permission to publish.
- **Affected systems:** The private test marketplace, the public source marketplace, the Toolkit checkout, VS Code and the GitHub Copilot app.
- **Related decisions:** [Proposed ADR 038 v0.6](038-toolkit-test-marketplace.md) is the original proposal, preserved with its Plan. [Accepted ADR 027 v0.2](027-toolkit-marketplace-projection.md) governs one-way projection and public marketplace ownership. [Accepted ADR 021 v0.1](021-test-protection-and-gating-strategy.md) governs mechanical validation.

## Context and problem

The Toolkit needs a hosted test channel that UKHO users can choose to use. It must remain inaccessible to people without repository read access. The catalog is `ukho-plugin-marketplace-test` and the sole plugin is `ukho-copilot-toolkit`. The Toolkit source is already public; the private repository restricts distribution of the test catalog, not the public source.

The original proposal assumed a new, empty private repository and a first push after the public seed had been converted. Instead, `UKHO/ukho-plugin-marketplace-test` already existed and the engineer pushed commits containing starter files and workflows. A later local snapshot, `882bf27cfbfd30b8bd005a07e85059c92dbe8046`, contains the Toolkit plugin and names the catalog `ukho-plugin-marketplace`. It does not have the recorded public source commit as its HEAD; the public seed object was not available locally for an ancestry check. Neither the full contents nor the hosted state of this newer snapshot were verified. The private destination's initial visibility was verified, but a fresh authenticated check is needed before relying on it.

## Decision and conditions

### D1 — Retain private history and verify the seed by content

- **Proposed choice:** Adopt the existing standalone `UKHO/ukho-plugin-marketplace-test`, provided authenticated evidence confirms it is private and not a fork. Keep its existing history on `main`. Use `UKHO/ukho-plugin-marketplace@b26af65d871109ae9e019d52eb3690de35a7ba84` as the read-only content reference, not as a required ancestor. Compare the committed destination against that pinned snapshot. Use append-only conversion to reconcile relevant differences, retain the public provenance, and account for deliberate deviations. Do not select another seed merely because public `main` moved. Do not overwrite engineer changes without resolving their disposition.
- **Automation:** Earlier pushes cannot be undone. Inspect existing workflows and observed runs, then remove public-only pin automation and paid eval workflows before the next push. Retain the applicable model-free validation. Do not publish an intermediate commit restoring public automation, or change Actions settings under this decision.
- **Test-only exceptions to ADR 027:** For D1, reuse the existing private `main` worktree, verifying it against the current hosted tip and the previous verified checkpoint rather than creating a release branch or worktree. This avoids changing local topology for a test channel while retaining the base check. For D3, propose letting Implement author catalog, plugin version and changelog changes through the pinned `release-plugins` process, separately from projection. Both exceptions need this exact record's sign-off and recording before dependent effects. The projection script cannot change release metadata. Public release topology and metadata ownership stay unchanged.
- **Conditions and affected work:** Work Items 1, 2, 4 and 5. Verify the destination before writes and again before each push. The engineer runs pushes only if existing rules allow the exact fast-forward update and workflow changes; no bypass or ruleset change. Keep clone and remote changes engineer-owned; Runner commits only validated local changes. No fork, repository creation, force push, history rewrite, public repository write, or visibility change. If identity, visibility, provenance, or relevant automation cannot be established, hold the dependent effect. Read-only evidence collection may precede sign-off recording.

### D2 — Restrict readership and require opt-in

- **Proposed choice:** Prefer a named UKHO group covering the intended audience. Give it only read access, keep maintainers' write access separate, and verify both an authorised reader and an identity without access. Do not enable the test plugin by default or widen repository visibility or organisation defaults.
- **Agreement and open condition:** UKHO opt-in eligibility is selected; the effective team, coverage, maintainer permissions and ability to grant read access are not established. The engineer names the team and an authorised actor makes or verifies the grant. Limited publication for existing readers still requires authenticated evidence that current readership is restricted to the intended audience. The broader team and the positive and negative tester results gate the UKHO-wide acceptance claim and relevant access work, not whole-record sign-off on the design. Unexpected readership or inability to verify the minimum holds publication.
- **Affected work:** Work Item 3.

### D3 — Deliberate candidate updates, separate public promotion

- **Proposed choice:** Release test candidates from exact recorded Toolkit commits using the existing one-way projection, with separate direction and path-by-path drift decisions before apply. Record the source, candidate version, projection evidence and affected hosts for each candidate. Require both VS Code and GitHub Copilot app evidence for full acceptance. The candidates remain test-only.
- **Agreement and conditions:** Test-before-public promotion is selected. Neither this decision nor the Plan approves a public release. A separate public release would use the exact reviewed Toolkit source and compare payload parity instead of copying test catalog settings or, by default, projecting a different revision. Unsupported host access holds that host's rollout, not the other host's baseline checks.
- **Affected work:** Work Items 4 and 5.

## Alternatives and reasoning

| Option | Disposition and trade-off |
| --- | --- |
| Adopt the existing repository and reconcile retained content against the pinned source | Recommended. Preserves prior history and the selected repository identity while allowing the remaining work to proceed. Requires fresh hosted evidence, an explicit path comparison, and an audit of already-pushed workflows. |
| Replace the history with a fresh clone or recreate the repository | Would reproduce the earlier seed-history model, but would discard or displace existing work and does not undo past workflow runs. Force push, deletion and a new destination are out of scope. |
| Trust the copied catalog name or use the starter | Less verification, but neither establishes that retained files came from the selected UKHO seed. The engineer did not select the starter. |
| Use a public fork, broader visibility, or individual grants as the default | A public fork or broader visibility would not meet the selected audience boundary. Individual grants may allow existing readers to test but do not establish UKHO-wide opt-in. |
| Use a local preview only or promote whichever payload is current | A local preview cannot establish hosted access or updates. A different payload cannot be described as the tested candidate without fresh evidence. |

## Consequences

The test repository keeps its existing history. The delivery evidence must distinguish content provenance from Git ancestry and past workflow runs from future workflow safeguards. Recovery is through another reviewed append-only commit, not a rewrite. Current privacy, effective audience, retained workflow behaviour and host support are verified separately. No enterprise approval or current hosted behaviour is inferred from this proposal.

## References and implementation binding

- [Research brief v0.1](../copilot/056-toolkit-test-marketplace/001-research-brief.md), “Evidence and reasoning” and “Recommendation and validation.”
- [Original Plan v0.6](../copilot/056-toolkit-test-marketplace/002-implementation-plan.md) and its [Interim implementation report](../copilot/056-toolkit-test-marketplace/001-implementation-report.md), including the current local recheck.
- [Amended Plan v0.10](../copilot/056-toolkit-test-marketplace/003-implementation-plan.md), the sole authority for the proposed delivery hierarchy: D1 to Work Items 1, 2, 4 and 5; D2 to Work Item 3 and the minimum access evidence for every push; D3 to Work Items 4 and 5. This record rebinds the test-channel choices for the amendment only. It does not change ADR 038 or count the previous Implement invocation as agreement.
- This record follows the existing numbered Markdown ADR convention. Only a deliberate Implement request with the exact amended Plan can sign off this complete Proposed v0.2 under effective policy. Implement must verify applicable decision conditions and separately record and read back Accepted metadata for the whole record, not for individual decisions. That status does not establish operational readiness or satisfaction of the Work Item gates. This draft grants no execution or publication authority.
