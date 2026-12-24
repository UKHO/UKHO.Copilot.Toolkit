---
title: Keeping the Wiki current
description: Maintain Wiki pages using approved scope, canonical sources and navigation checks
---

## Purpose and audience

**Purpose:** Help maintainers update the repository Wiki accurately and within the agreed scope.

**Audience:** Toolkit maintainers and reviewers. Readers should know how to edit Markdown and follow repository links.

## Prerequisites

- Know what the agreed change should achieve and which readers it serves. Check related pages and links that may also need updates.
- Read the [Wiki maintenance Skill](../../.github/skills/rpir-wiki-maintenance/SKILL.md), [page template](../../.github/skills/rpir-wiki-maintenance/templates/wiki-page.md) and [validation checklist](../../.github/skills/rpir-wiki-maintenance/references/wiki-validation-checklist.md).
- Use repository policy, artifact-specific Skills and lifecycle records as the source of truth. This Wiki links to them; it does not replace them.

## Content

### Keep the change within scope

The Wiki is in `docs/Wiki/`, and `README.md` links to its guides.

- **Update related pages when needed.** If the agreed change makes a link or index entry out of date, fix it too. Leave unrelated pages alone and report every file you changed.
- **Ask before changing the agreed work.** Get the engineer's direction before adding requirements, changing who the page is for or what readers should do, or affecting external systems. If you cannot verify a fact, flag it instead of guessing.
- **Get approval to create a Wiki.** The engineer must choose a folder inside the repository, outside areas used for RPIR records, and approve the pages and navigation. Create it only at `<selected-folder>/Wiki/`.

This guide does not authorize publishing to a hosted Wiki or marketplace. Run commands only when they are part of the agreed work.

### Verify sources before editing

1. Find the statement, artifact entry or link that needs an update.
2. Check it against the source that owns the information: repository policy and Skills for operating rules; [`discover-copilot-artifacts.cjs`](../../scripts/discover-copilot-artifacts.cjs) for the artifact list and marketplace projection; lifecycle records for their evidence and status.
3. Link to the source with a repository-relative link. Summarize only what readers need; do not copy the full source or present this Wiki as the authority.
4. If information is missing, unclear or conflicting, flag it and ask the engineer rather than guessing. Continue with unrelated parts of the agreed change if you can.

When updating the artifact catalogue, check listed paths and activation details against the discovery script and artifact metadata. Keep Toolkit source files distinct from projected files and from marketplace-owned metadata. When documenting releases, keep the separate private test procedure distinct from the public `release-plugins` handoff; neither is part of the projector's write scope. `package.json` describes private tooling, not the artifact list.

Run Books belong in `docs/run-books/`. They are human-readable guides, not instructions for choosing RPIR Script Runner tasks.

### Check structure and navigation

- Use the [page template](../../.github/skills/rpir-wiki-maintenance/templates/wiki-page.md). Include its title, purpose and audience, prerequisites, content, canonical references, related links and next steps.
- Use clear link text and repository-relative links. Check that the index links to the page and that the page links to its sources and useful next steps.
- Keep consumer and maintainer guidance easy to distinguish. Link to policy and lifecycle rules instead of repeating them here.

### Validate and report

Use the [validation checklist](../../.github/skills/rpir-wiki-maintenance/references/wiki-validation-checklist.md) to check scope, facts, page structure and links. Run relevant checks and read the changed pages yourself. Say which checks passed, failed, were unavailable or were not run. Reading the files does not prove how the installed plugin or a hosted Wiki behaves.

See the [RPIR guide](rpir.md) for phase handoffs, [lifecycle evidence and authority](lifecycle-evidence-and-authority.md) for interpreting plans and reports, and [repository guidance](../../.github/copilot-instructions.md) for policy and scope.

## Canonical references

- [Wiki maintenance Skill](../../.github/skills/rpir-wiki-maintenance/SKILL.md) — Detailed maintenance steps and boundaries.
- [Wiki page template](../../.github/skills/rpir-wiki-maintenance/templates/wiki-page.md) — Page structure.
- [Wiki validation checklist](../../.github/skills/rpir-wiki-maintenance/references/wiki-validation-checklist.md) — Checks for scope, facts and links.
- [Repository guidance](../../.github/copilot-instructions.md) — Repository policy and RPIR rules.
- [Artifact discovery script](../../scripts/discover-copilot-artifacts.cjs) — Artifact list and marketplace projection.

## Related links

- [Wiki home](index.md) — Start here to find RPIR, artifact and maintenance guidance.
- [Artifact catalogue](artifact-catalogue.md) — Find artifacts and their source paths.
- [RPIR](rpir.md) — Understand the phases and handoffs.
- [Toolkit marketplace projection and test-release Skill](../../.github/skills/toolkit-marketplace-projection/SKILL.md) — Projection safeguards and the separate private test release procedure. It does not authorize marketplace work.
