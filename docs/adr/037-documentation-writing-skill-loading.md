# ADR 037: Shared documentation-writing guidance for Implement and Review

## Record metadata

- **Status:** Accepted.
- **Substantive version or snapshot:** v0.1; this complete physical record is the proposed decision preimage.
- **Authored:** 2026-12-22.
- **Decision date:** 2026-12-22.
- **Author:** GitHub Copilot, acting as the RPIR Plan coordinator.
- **Decision participants and roles:** The engineer selected the coordinator Skill-list change recorded in the associated Research brief. No additional approval body is evidenced.
- **Agreement evidence:** The engineer's deliberate `/rpir-implement` request with the inspected physical `docs/copilot/055-documentation-writing-readability/002-implementation-plan.md`, substantive v0.1, visibly bound this complete Proposed v0.1 preimage, including D1. Under the exact-ADR policy effective before invocation, the request signs off only this snapshot. The Research brief revision 1.3 records the selected direction and its conditions. This records decision agreement, not delivery acceptance.
- **Affected systems:** Implement and Review coordinator Skill metadata, exact Skill-list validation and tests, and the shared Documentation Writing Skill.
- **Related decisions:** [ADR 019](019-specialist-led-rpir-coordination.md), Accepted v0.1, D1 and D3, establishes coordinator and authored-contract boundaries but does not record this specific Skill-loading selection. [ADR 010](010-concise-rpir-output-contract.md), Accepted v0.1, D1, preserves shared reader-facing guidance with phase-owned detail. [ADR 021](021-test-protection-and-gating-strategy.md), Accepted v0.1, D1, excludes automated authored-English recognition.
- **Source revisions:** Research brief revision 1.3 and associated implementation Plan v0.1 in `docs/copilot/055-documentation-writing-readability/`.

## Context and problem

The Documentation Writing Skill contains shared formatting guidance intended to improve the readability of Toolkit-authored documents. The Research brief records that the Skill is currently listed by the Research and Plan coordinators, but not by Implement and Review, even though those phases produce implementation and review reports. Links from a template or another Skill do not establish that a coordinator lists this Skill in its own exact Skill configuration.

The engineer selected adding the Skill to the Implement and Review coordinator lists, with corresponding changes to their agent definitions, the verifier and contract tests, and coverage alongside ADR 019. This choice concerns which phase coordinators receive shared authoring guidance. It does not change phase ownership, delegation, tools, transitions, or the templates’ authority over required content.

## Decision and conditions

### D1 — Include the shared writing Skill in Implement and Review

- **Choice and rationale:** Add `rpir-documentation-writing` to the exact Skill lists for the existing Implement and Review coordinator agents. Update the verifier’s corresponding exact allowlists and contract tests in the same Work Item. This gives both coordinators the shared authoring guidance used by Research and Plan while retaining the existing coordinator and template contracts.
- **Realistic alternatives and reasoning:** Keep the Skill limited to Research and Plan and rely on template links; this does not meet the engineer’s selected coordinator wiring. Add it to all agents or introduce another authoring role; neither was selected and would broaden the requested change. Add it only to Implement and Review, preserving the existing Research and Plan lists; this is the selected direction.
- **Actual selection or pending state:** The engineer selected the Implement and Review additions in the inspected Research brief. This exact ADR snapshot is Proposed; no exact-snapshot Implement sign-off or ADR metadata persistence is claimed.
- **Conditions and affected Work Items:** Associated Plan Work Item 4. Keep each coordinator’s other Skill entries and role boundaries unchanged; preserve exact-list validation. The Skill remains shared editorial guidance and does not replace phase-specific requirements, grant authority, change delegation, or establish runtime loading. Do not add prose-quality tests. Preserve ADR 019’s accepted history.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
| --- | --- | --- | --- |
| Keep the Skill only on Research and Plan | Requires no coordinator metadata change | Leaves Implement and Review without the selected shared Skill entry; links alone do not satisfy the exact-list contract | Not selected; contrary to the recorded engineer selection |
| Add it to Implement and Review, with matching exact-list checks | Aligns the selected coordinator lists and mechanically protects their authored configuration | Static configuration does not prove effective runtime loading | Selected in Research; this exact ADR preimage still awaits qualifying sign-off |
| Add it to all coordinators or create a new authoring role | Could broaden shared guidance reach | Exceeds the selected scope and may alter coordinator contracts | Not selected |

## Consequences

- **Benefits:** Implement and Review’s authored Skill lists include the shared writing guidance used by the other two coordinators.
- **Risks and technical debt:** A static Skill list does not prove that a particular session loaded or followed the Skill. Exact lists require the agent definitions, verifier mapping, and tests to remain aligned.
- **Operational impact:** The selected work changes two coordinator Skill lists and their authored contract checks. It does not change tools, delegation routes, packaging, marketplace projection, activation, or runtime configuration.
- **Reversibility and recovery constraints:** A future change to coordinator Skill loading should preserve accepted history and receive its own decision coverage when material. Correct an attributable implementation error within the approved Plan.
- **Dependencies:** The Documentation Writing Skill must exist at the referenced repository path; the existing verifier and test scripts must remain the validation route.

## Standards and practice alignment

Use the existing numbered Markdown ADR convention in `docs/adr/` and the repository ADR template. No external standard, runtime guarantee, or new governance process is asserted.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
| --- | --- | --- | --- | --- |
| Exact-snapshot sign-off and separately verified recording | Work Item 4 effects dependent on D1 | Engineer and Implement coordinator under policy effective at invocation | Deliberate Implement request with the inspected Plan visibly binding this complete Proposed v0.1 snapshot; separately verify any permitted metadata recording and full readback | Pending; selection is recorded, exact preimage sign-off and persistence are not |
| Effective Skill loading in an individual session | Runtime claims only | Engineer, if a separately authorized observation is desired | Version-bound observation through an authorized runtime route; static contract checks do not establish it | Not observed; outside this delivery |

## References and implementation binding

- [Research brief revision 1.3](../copilot/055-documentation-writing-readability/001-research-brief.md), “Intent and discovery,” “Architectural choice 1 — which coordinators load the Skill,” and “Recommendation and validation.”
- **Associated Plan:** [002-implementation-plan.md](../copilot/055-documentation-writing-readability/002-implementation-plan.md), substantive v0.1; sole delivery hierarchy and acceptance authority.
- **Coverage binding:** D1, this complete Proposed substantive v0.1 snapshot dated 2026-12-22, affects Work Item 4. The Plan binds this path/ID, D1, version, status, actual Research selection, conditions, and affected Work Item.
- **Renderer or consumer convention:** Existing numbered Markdown ADRs in `docs/adr/`; no new renderer or external publication is required.

Only a qualifying deliberate Implement request with the inspected Plan can sign off this exact Proposed preimage under policy effective before invocation. Implement coordinator-only metadata recording is a separate guarded effect and requires its own verified save and full readback. This record grants no source edits, tools, Git effects, runtime authorization, or delivery acceptance.
