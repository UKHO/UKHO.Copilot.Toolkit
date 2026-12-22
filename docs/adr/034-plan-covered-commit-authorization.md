# ADR 034: Plan-covered commit authorization

## Record metadata

- **Status:** Accepted
- **Substantive version or snapshot:** v0.1
- **Authored:** 2026-12-17
- **Decision date:** 2026-12-17
- **Author(s):** RPIR Plan coordinator
- **Decision participants and roles:** Engineer (selected direction in the Research brief; name not recorded)
- **Agreement evidence:** The engineer's deliberate `/rpir-implement` invocation on 2026-12-17 with the inspected physical Plan v1.0 visibly bound this complete ADR 034 D1, substantive v0.1 Proposed preimage. The Plan identifies the engineer-selected direction in Research, D1's conditions, and affected Work Items WI-1 and WI-4. Under the exact-snapshot rule effective before invocation, this request supplies agreement to that preimage; no additional required approval or unsatisfied decision-critical condition was evidenced. This records the decision, not Copilot App host behavior or delivery acceptance.
- **Affected systems:** Toolkit checkpoint guidance and RPIR Implement workflow; Copilot App host behavior remains unverified.
- **Related decisions:** [ADR 001](001-upfront-adrs-and-work-item-commits.md), D2 (Accepted); [ADR 033](033-rpir-express-record-interoperability.md), D2 (Accepted, adjacent handoff guidance).
- **Source revisions:** Research brief revision 3; associated Plan v1.0.

## Context and problem

Toolkit policy already authorizes covered local checkpoints after the qualifying Implement transition. However, the shared checkpoint guidance does not plainly identify the deliberate Implement request with the inspected Plan as the commit request. Prior implementation reports describe session-level holds for a direct commit request, but do not establish how the Copilot App host will interpret the selected wording.

The Toolkit needs one clear approval route without claiming that authored guidance can override or predict host behavior.

## Decision and conditions

### D1: Treat the Plan-covered Implement request as the commit request

- **Choice and rationale:** State that the deliberate Implement request with the inspected Plan is the engineer's explicit approval and commit request for the checkpoints covered by that Plan. This makes the existing Plan-covered authorization route explicit and preserves the engineer-selected single approval step.
- **Realistic alternatives and reasoning:** See the alternatives table below.
- **Actual selection or pending state:** The engineer selected option (a) on 2026-12-17, as recorded in the Research brief. This ADR records the Toolkit direction as Proposed; it does not establish host behavior.
- **Conditions and affected Work Items:** Applies only to unchanged, explicitly covered local checkpoint effects under the inspected Plan and existing runtime safeguards. Work Items WI-1 and WI-4 are affected. A prohibition, revoked or changed scope, missing Plan authorization, or phase-record checkpoint still requires its applicable separate resolution or explicit grant.

## Alternatives and reasoning

| Option | Evidence and benefits | Costs, risks, limitations | Disposition and reason |
|---|---|---|---|
| (a) Treat the deliberate Implement request with the inspected Plan as the commit request. | Matches the existing Toolkit Plan-covered checkpoint authorization and the engineer's preference for one approval step. | The host may not recognize the request as an explicit commit request; runtime behavior remains unknown. | Selected by the engineer; preserve the unknown and verify in a bounded Copilot App pilot. |
| (b) Add a repository-level Git-workflow statement as well. | Could restate the intended Toolkit rule for consumers. | Requires consumer adoption and does not establish how the host interprets the Implement request. | Not selected in the Research brief. |
| (c) Require the Implement request to include separate direct commit wording. | Could make the host request more explicit. | Adds a second approval phrase contrary to the engineer-selected single-step direction. | Not selected in the Research brief. |

## Consequences

- **Benefits:** Plans and Implement guidance can explain the Plan-covered route without asking for a second Git-only approval.
- **Risks and technical debt:** The host may continue to withhold commits; Toolkit wording alone does not demonstrate client behavior.
- **Operational impact:** The Copilot App pilot must use an isolated, engineer-supplied disposable local repository and must not push or bypass a denial.
- **Reversibility and recovery constraints:** If the host rejects the request, hold the checkpoint and return the evidence for an engineer decision; do not silently substitute another approval route.
- **Dependencies:** The associated Plan defines the bounded wording changes and runtime observation.

## Standards and practice alignment

This decision clarifies the Toolkit's Plan-covered local checkpoint route; it does not alter the separate phase-record grant route or relax Script Runner's runtime checks.

## Open items and decision conditions

| Item | Consequence / affected work | Owner or owner-to-identify | Resolution evidence / route | State |
|---|---|---|---|---|
| Whether the Copilot App host treats the deliberate Implement request with the inspected Plan as an explicit commit request | Determines whether the selected wording resolves the reported host-level hold; affects WI-4. | RPIR Implement for the bounded observation; a suitable disposable repository must be supplied by the engineer. | Record the actual Copilot App result under the associated Plan. If unavailable or denied, keep the host behavior unresolved and do not claim the Toolkit wording resolves it. | Open |

## References and implementation binding

- **References:** [Research brief](../copilot/052-plan-checkpoint-authorization-and-readability/001-research-brief.md); [ADR 001](001-upfront-adrs-and-work-item-commits.md), D2; [ADR 033](033-rpir-express-record-interoperability.md), D2.
- **Associated Plan:** [Plan v1.0](../copilot/052-plan-checkpoint-authorization-and-readability/001-implementation-plan.md).
- **Coverage binding:** D1, substantive version v0.1, proposed at sign-off and now Accepted; actual selection is evidenced by the Research brief. Conditions and affected Work Items are stated under D1 above.
- **Renderer or consumer convention:** The repository uses numbered Markdown ADRs under `docs/adr/`; Proposed status is used for decisions awaiting the applicable downstream sign-off. See ADRs 001 and 033.

## Status clarification — 2026-12-22

The record metadata states **Accepted** for substantive version v0.1. References above to this ADR or its exact preimage as `Proposed`, to pending sign-off, or to an unsigned direction describe its pre-sign-off state and remain historical. The related-decision references to ADRs 001 and 033 as Proposed record their pre-sign-off status; both records now show Accepted, and their links and relationships are unchanged. Acceptance records a decision at a point in time: later changes belong in separate linked ADRs, do not imply a universal `Superseded` status, and do not block unrelated work solely because applicability changed. This clarification changes no decision, condition, substantive version, or historical date. The date here is the clarification edit date.
