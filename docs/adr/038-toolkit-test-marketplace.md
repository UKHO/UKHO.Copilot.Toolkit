# ADR 038: UKHO Toolkit test marketplace

This ADR records a proposed design for a restricted test channel for the UKHO Copilot Toolkit. The channel is separate from the public marketplace and is intended for UKHO users who choose to test a clearly labelled candidate. The Toolkit source is already public; restricting the marketplace repository does not make that source confidential.

## Record metadata

- **Status:** Proposed
- **Substantive version or snapshot:** v0.6
- **Authored:** 2026-12-23
- **Decision date:** Not yet decided
- **Author(s):** RPIR Plan coordinator (working draft)
- **Decision participants and roles:** The engineer's selections are recorded in Research brief v0.1. The authority of any repository or organization owner for future access and release decisions has not been established here.
- **Agreement evidence:** Research brief v0.1 records the engineer's selection of a separate non-public Toolkit-only catalog, UKHO opt-in eligibility, and deliberate test-before-public promotion. In a Plan clarification on 2026-12-23, the engineer confirmed `ukho-plugin-marketplace-test` as the exact catalog identifier and said it is available. That answer settles this identity only. In a later 2026-12-23 Plan clarification, the engineer wrote: "Yes i meant for you to adde this work to the plan so the implement agent can do it. I would copy/clone/fork from ukho/plugin-marketplace rather than plugin-marketplace-starter". This record interprets the source repository as `UKHO/ukho-plugin-marketplace`; Implement confirms that interpretation at the start. The engineer then chose to run the clone, remote and push steps personally. Neither clarification signs off the access mechanism, the source-promotion procedure or this ADR as a whole. No ADR sign-off has been recorded.
- **Affected systems:** UKHO Toolkit source repository; proposed private test-marketplace repository/catalog; public marketplace as a possible later destination; VS Code and GitHub Copilot app.
- **Related decisions:** [ADR 027](027-toolkit-marketplace-projection.md), Accepted v0.2, D1-D4; [ADR 021](021-test-protection-and-gating-strategy.md), Accepted v0.1, D1.
- **Source revisions:** Research brief `docs/copilot/056-toolkit-test-marketplace/001-research-brief.md`, v0.1; ADR 027 v0.2; ADR 021 v0.1. The Research brief and ADRs are local records.

## Context and problem

The Toolkit needs a hosted test channel that UKHO users may choose to add and install, while general GitHub users cannot fetch the test catalog or package. A local preview is useful for iteration but does not provide the requested authenticated hosted install. The intended catalog contains only the Toolkit plugin, retains the plugin name `ukho-copilot-toolkit`, and uses a distinct test-marketplace identity.

The engineer selected the separate non-public Toolkit-only channel, UKHO-wide eligibility with individual opt-in, and deliberate test-before-public promotion. Research recommended a standalone private UKHO GitHub repository, and the engineer confirmed `ukho-plugin-marketplace-test` as the exact catalog name and said it is available in a Plan clarification on 2026-12-23. The engineer then asked that the repository be created during delivery by copying "ukho/plugin-marketplace", which this record interprets as the public `UKHO/ukho-plugin-marketplace` repository.

Read-only GitHub queries on 2026-12-23 found:
- The source repository is public.
- UKHO members may create private repositories.
- `UKHO/ukho-plugin-marketplace-test` did not resolve for the authenticated account.

GitHub forks of public repositories remain public, so a fork cannot provide a private test channel.

The effective access group and the behaviour of private repositories in host clients have not been verified. Neither have hosted installation results. The existing Toolkit projection mechanism works against an existing local worktree; it does not create repositories, check remote permissions or publish.

The public marketplace retains ownership of its catalog/plugin metadata, versions, changelog, and release actions under Accepted ADR 027 D1-D4. ADR 027 does not decide this new test channel or staged promotion; D1 below records a test-repository-only departure from ADR 027 D3. The earlier Plan Work Items named by ADR 027 do not bind this test-channel work.

## Decision and conditions

The following are proposed directions, not recorded agreement. The ADR remains Proposed until the exact content and conditions are accepted through the applicable decision process.

### D1 — Test-channel topology and identity

- **Choice and rationale:** Create a standalone private repository, `UKHO/ukho-plugin-marketplace-test`. The engineer clones `UKHO/ukho-plugin-marketplace`, points the clone at the new repository, and first pushes it after converting it to a single local Toolkit plugin entry.
  - Use the engineer-confirmed catalog identity, `ukho-plugin-marketplace-test`.
  - Keep `ukho-copilot-toolkit` as the plugin identity.
  - Remove public-only pin and paid-eval automation.
  - In the test repository only, make catalog, version and changelog edits through delivery, following the public marketplace's `release-plugins` conventions. This is a scoped departure from Accepted ADR 027 D3 and the repository instruction, which assign that work to the `release-plugins` process. The engineer asked to add this work "so the implement agent can do it". That shows the engineer wanted delivery to do the work, but it is not separate agreement to this exception. The exception is proposed here, and only sign-off of this ADR records agreement. Public marketplace metadata remains under ADR 027 D3.

  Copying preserves the public layout and provenance. Removing unrelated listings and automation keeps the catalog Toolkit-only, as selected. The copied history of other plugins is already public, so retaining it creates no confidentiality risk.
- **Realistic alternatives and reasoning:**
  - **Fork:** A GitHub fork of a public repository cannot be private.
  - **Starter template:** The engineer chose not to start from `plugin-marketplace-starter`.
  - **Full private duplicate:** This would retain unrelated plugins and automation.
  - **Public ref:** This would expose the candidate beyond the intended audience.
  - **Local preview:** This is useful for authoring but does not meet the hosted-install objective.
- **Actual selection or pending state:**
  - **Selected on 2026-12-23:** The engineer selected a separate non-public, Toolkit-only catalog. The engineer kept the plugin name unchanged and confirmed `ukho-plugin-marketplace-test` as available. The engineer also asked that delivery copy "ukho/plugin-marketplace" (interpreted as `UKHO/ukho-plugin-marketplace`).
  - **Proposed:** The repository name matches the catalog name. The engineer runs the clone-and-push steps. The first push waits until the conversion is complete. In the test repository only, metadata departs from ADR 027 D3.
- **Conditions and affected Work Items:**
  - **Before any candidate is pushed:** The repository must be private and must not be a fork.
  - **Public repository:** Do not write to the public repository.
  - **Creation failure:** A permission denial or name collision holds dependent work. Do not substitute another name or visibility.
  - **Associated Plan:** [`002-implementation-plan.md`](../copilot/056-toolkit-test-marketplace/002-implementation-plan.md), Work Items 1, 2, 4 and 5.

### D2 — Audience, access, and activation

- **Choice and rationale:** Limit repository read access to the intended UKHO audience, separate tester read access from maintainer write access, and require each user to opt in. Do not enable the test plugin by default. A group-managed access path is recommended over individual grants; avoid an internal repository if it would expose the catalog to a broader enterprise population.
- **Realistic alternatives and reasoning:** Individual grants do not scale to UKHO-wide eligibility. Internal visibility may include people outside the intended UKHO audience. Public access contradicts the selected non-public boundary. A group-managed private-repository permission is operationally clearer if an appropriate organization-managed group exists.
- **Actual selection or pending state:** UKHO-wide eligibility and individual opt-in are selected. The group, base permission, repository-owner agreement, effective permissions, and app-specific authentication remain unverified; group-based read access is a recommendation, not an existing agreement.
- **Conditions and affected Work Items:** A user without repository access must not be able to fetch the catalog. Record the effective reader and maintainer permissions.

  If the engineer names a team and has permission, delivery may grant that team read access only. If no team is named, or the engineer lacks permission, UKHO-wide access remains unmet and an organisation owner must make the grant. Do not use internal visibility, or a change to the organisation's base permission, as a substitute.

  A failed or unavailable check holds only the affected rollout. Associated Plan: Work Item 3.

### D3 — Test-to-public promotion and provenance

- **Choice and rationale:** Make the test candidate available before any public release decision. If public promotion is separately approved, use the same reviewed Toolkit source revision as the tested candidate and compare the projected agent and Skill payloads before claiming parity. Keep test-channel configuration out of the public catalog.
- **Realistic alternatives and reasoning:** Projecting whatever Toolkit revision is current at public-release time can publish a different payload from the one tested. Copying the private repository into public risks carrying test-only settings and metadata. Omitting public promotion is valid until a separate release decision is made, but does not provide a later promotion path.
- **Actual selection or pending state:** Deliberate test-before-public promotion and a separate public-release decision are selected. Recording and comparing the exact same source revision is the Research recommendation; its evidence format and any public release remain pending.
- **Conditions and affected Work Items:** Work Items 4 and 5 must retain each candidate's source revision and payload evidence. Public promotion, public metadata, and publication require a separate decision and the public marketplace's release process; this ADR and its associated Plan do not authorize them.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
| --- | --- | --- | --- |
| Standalone private repository copied from the public marketplace and reduced to one Toolkit plugin | Supports authenticated hosted installs, restricts catalog access, and preserves the public layout and history without unrelated plugins. | Depends on permission to create the repository, verified access and ongoing maintenance of the test metadata. | Proposed implementation of the selected non-public, Toolkit-only channel. |
| Full private copy of the public marketplace | Preserves more setup and repository history. | Adds unrelated catalog entries, pins, and workflow maintenance; does not satisfy the Toolkit-only selection. | Not selected. |
| Public ref or local preview | Public refs are easy to reach; local preview is useful for rapid authoring checks. | Public refs expose the candidate; local preview does not demonstrate authenticated hosted installation. | Not selected for the hosted test channel. |
| Individual grants or internal visibility | May be possible under some organization configurations. | Individual grants are operationally costly; internal visibility may be broader than UKHO. Effective audience is not verified. | Not the recommendation; owner confirmation is required. |
| Promote a different/current Toolkit revision to public | Allows independent public release timing. | Breaks the claim that the public payload is the tested payload unless the difference is investigated. | Not selected as the default. Any difference requires a separate review before claiming parity. |

## Consequences

- **Benefits:** A restricted, opt-in test channel can exercise a hosted install path without copying unrelated marketplace content. A recorded source revision and payload comparison support a later, separate public decision.
- **Risks and technical debt:** Effective UKHO access, private app authentication, catalog metadata, and host update behavior remain unverified until delivery creates the repository and testers check a candidate. The public Toolkit source remains public regardless of test-repository visibility.
- **Operational impact:** The engineer owns the test repository.
  - **Delivery:** Delivery maintains test catalog metadata according to the public marketplace's `release-plugins` conventions.
  - **Access:** A UKHO organisation owner may be needed to grant readership.
  - **Testers:** Testers must add the catalog and choose to install the plugin. The plugin is not enabled by default.
  - **Public marketplace:** The public marketplace keeps its own metadata ownership.
- **Reversibility and recovery constraints:** Candidates can be superseded by later commits. Deleting the repository needs separate engineer direction. Investigate access failures or payload differences before widening access or promoting publicly. Do not silently change the catalog identity or access audience.
- **Dependencies:** These dependencies apply to the corresponding checks:
  - permission to create the private repository;
  - a reader team for UKHO-wide access;
  - a local clone location; and
  - testers for both target hosts.

## Standards and practice alignment

GitHub documentation describes sharing private plugin marketplaces; VS Code documentation describes GitHub marketplace sources and sign-in; the Copilot app documentation describes adding a GitHub marketplace. These references establish documented workflows, not the effective policy, access, or runtime behavior for this organization. The Toolkit projection mechanism and Accepted ADR 027 D1-D4 preserve the existing one-way payload and metadata-ownership boundary. No enterprise approval or access standard was established in the inspected evidence.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
| --- | --- | --- | --- | --- |
| Permission to create the repository | If creation is denied or the name collides, all associated Work Items are held. | Engineer (`martyn-fewtrell`). If needed, a UKHO organisation owner. | Attempt `gh repo create`. If it fails, report the actual error and ask the engineer for direction. | Open |
| UKHO reader team, with maintainer write access kept separate | Holds UKHO-wide access acceptance (Work Item 3). | The engineer names the team. A UKHO organisation owner grants access if the engineer cannot. | Grant the team read access, then test with an authorised identity and an unauthorised identity. | Open |
| Private authentication, install, discovery, and update in VS Code and the app | Holds acceptance for each affected host. | Authorized tester and relevant product/organization owner. | Observe each host and record account/access class, candidate, source revision, and actual result. | Open |
| Future public release and payload parity | No public action is in this ADR or its Plan; affects only a later public decision. | Public marketplace owner and engineer. | Make a separate release decision; compare tested and proposed public payloads from the recorded source revision. | Open |

## References and implementation binding

- [Research brief v0.1](../copilot/056-toolkit-test-marketplace/001-research-brief.md), especially “ADR inputs and remaining gaps” and “Recommendation and validation.”
- [ADR 027](027-toolkit-marketplace-projection.md), Accepted v0.2, D1-D4; existing Toolkit-to-marketplace projection and ownership boundary.
- [ADR 021](021-test-protection-and-gating-strategy.md), Accepted v0.1, D1; mechanical test and fixture strategy.
- [Toolkit-to-marketplace projection Skill](../../.github/skills/toolkit-marketplace-projection/SKILL.md) and [`project-toolkit-marketplace.cjs`](../../scripts/project-toolkit-marketplace.cjs); local projection behavior and limits.
- **Associated Plan:** `docs/copilot/056-toolkit-test-marketplace/002-implementation-plan.md`, v0.6.
- **Coverage binding:** The associated Plan binds ADR 038 substantive v0.6, which is Proposed:
  - D1 to Work Items 1, 2, 4 and 5.
  - D2 to Work Item 3.
  - D3 to Work Items 4 and 5.

  The binding records the engineer's Research and Plan selections, and the conditions above. It does not record agreement to this ADR.
- **Renderer or consumer convention:** Repository ADR convention is the numbered `docs/adr/` Markdown format and the supplied ADR template. No marketplace catalog renderer or organization-specific access convention was established.

---

## Status and authorship safeguards

- **Fresh `Accepted`:** Requires actual applicable decision authority and agreement evidence. Research acknowledgment, Research/Plan/Review invocation, answers, reports, workers, Runner, role/picker selection, automatic Skill loading, quotes, automatic continuation and unsent prefill do not supply it.
- **Qualifying sign-off:** Only an eligible deliberate Implement request with the inspected physical approved Plan under already-effective policy signs off listed complete exact Proposed snapshots.
- **Separate recording:** The lifecycle core owns separate coordinator-only Accepted/date/agreement metadata persistence and complete per-record readback; invocation alone is not persistence.
- **Correction or resume:** Verify unchanged already-recorded Accepted postimages against original Plan binding and agreement without requiring Proposed, re-signing, or rewriting metadata.
- **Affected effects:** Changed/superseded content, uncertain agreement, or unverifiable recording holds only dependent effects; preserve independent successes.
- **Authority and history:** Prior invocation/edits are not retroactive or self-activating and grant no general or worker/Runner/Review/helper ADR authorship. Preserve accepted/superseded rationale and metadata.

## Decision-state conditions

- Unconditional Accepted requires all applicable required decision approvals and decision-critical conditions to be satisfied.
- Otherwise retain Proposed or an explicitly qualified/pending state according to the evidenced convention.
- Record actual agreement evidence and outstanding conditions separately from delivery approval and acceptance.
