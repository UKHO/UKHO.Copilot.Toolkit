# RPIR lifecycle records

This reference is the manual plugin entry point for the guidance the UKHO Copilot Toolkit provides through its scoped [`lifecycle-records.instructions.md`](../../../instructions/lifecycle-records.instructions.md) instruction. Plugins cannot ship scoped instructions, so this reference is not attached automatically. Consult it whenever creating, editing, reading back or validating a numbered lifecycle record. Here, `applyTo` means the same twelve candidate record patterns listed below.

## Candidate record patterns

- `docs/planning/**/[0-9][0-9][0-9]-research-brief.md`
- `docs/delivery/**/[0-9][0-9][0-9]-research-brief.md`
- `docs/planning/**/[0-9][0-9][0-9]-implementation-plan.md`
- `docs/delivery/**/[0-9][0-9][0-9]-implementation-plan.md`
- `docs/planning/**/[0-9][0-9][0-9]-implementation-report.md`
- `docs/delivery/**/[0-9][0-9][0-9]-implementation-report.md`
- `docs/planning/**/[0-9][0-9][0-9]-review-report.md`
- `docs/delivery/**/[0-9][0-9][0-9]-review-report.md`
- `**/copilot/[0-9][0-9][0-9]-[a-z0-9]*/[0-9][0-9][0-9]-research-brief.md`
- `**/copilot/[0-9][0-9][0-9]-[a-z0-9]*/[0-9][0-9][0-9]-implementation-plan.md`
- `**/copilot/[0-9][0-9][0-9]-[a-z0-9]*/[0-9][0-9][0-9]-implementation-report.md`
- `**/copilot/[0-9][0-9][0-9]-[a-z0-9]*/[0-9][0-9][0-9]-review-report.md`

## Applicability and safeguards

These patterns cover numbered local Research briefs, implementation plans, implementation reports and review reports in established `docs/planning/` or `docs/delivery/` topics, and in a documentation root's direct `copilot/` numbered topic. The eight legacy patterns remain for established folders. The broad `copilot/` patterns include paths such as `docs/copilot/001-subject/001-research-brief.md` and an evidenced nested root such as `team/handbook/copilot/001-subject/001-implementation-plan.md`.

Patterns identify candidates only: a match, attachment or link does not establish lifecycle identity, actual containment, direct lineage or write authority. A path such as `archive/copilot/001-subject/001-review-report.md` can match; do not take RPIR-specific action unless independent inspection establishes a real, contained lifecycle folder, its physical records and direct same-folder lineage. The wildcard topic suffix does not enforce the core's exact slug grammar. Wrong suffixes, unnumbered topics or records, non-`copilot/` prospective paths and unrelated files are not intended matches. Standalone ADRs are supplementary architecture documents, not canonical RPIR records covered by these patterns.

## Shared guidance and stage owners

Use the [RPIR lifecycle core](../SKILL.md) as the canonical shared contract for manual phase entry, physical identity and lineage, transitions, allocation and effect safeguards; it owns the detailed procedures, so this reference does not repeat them. Follow the owning stage template:

- [Research brief template](../../rpir-codebase-research/research-brief-template.md)
- [Implementation plan template](../../rpir-architecture-planning/implementation-plan-template.md)
- [Implementation report template](../../rpir-safe-implementation/implementation-report-template.md)
- [Review report template](../../rpir-code-review/review-report-template.md)

Static pattern examples do not prove instruction attachment or runtime behavior. Report only validation actually established.
