---
name: rpir-documentation-writing
description: Improve documentation clarity for a specified audience and purpose while preserving technical meaning and document-specific requirements; use when drafting or revising documentation.
user-invocable: false
---

# Documentation writing

Use this Skill as shared editorial guidance when drafting or revising documentation. It provides writing guidance only; it does not select or authorize a document, its sources, or its publication.

## Context

Before editing, use the supplied context to understand:

- the document's audience and purpose;
- the readers' existing knowledge;
- the document type and its expected structure; and
- relevant scope, source, authority, terminology, and other constraints.

Do not assume every reader is technical. Use technical terms when they are accurate and appropriate to the audience; explain unfamiliar terms when useful. Use an analogy when it clarifies the subject.

## Method

1. Identify what readers need to understand or do, and organize the information so they can find it. Name important documents, outputs, or other things readers need to recognize; define unfamiliar or easily confused terms when they first matter.
2. Prefer direct, precise wording and useful headings. Use the formatting guidance below to make the structure easy to scan.
3. Explain instructions in terms readers can act on: who does what, when, and under which conditions or approvals. Preserve the source's technical meaning, important distinctions, uncertainty, and necessary detail. Keep applicable prerequisites, warnings, limitations, and success criteria visible and actionable.
4. Make prose clearer without treating clarity as indiscriminate shortening. Retain detail readers need to understand, decide, or act safely.
5. Match the review to the request: check the whole document when asked to review or update it; keep a targeted edit within its requested scope while checking related context.
6. Re-read the result from the reader's point of view. Confirm the document answers what it is, what to do next, and where to find the needed information. After reorganizing content, check affected links, headings, and in-document references. Do not invent facts or imply unsupported certainty.

## Formatting for readability

- **Result first:** Lead with the answer, outcome, or requested action so readers know why the details matter.
- **Sequences:** Use numbered lists when order matters so readers can follow the steps.
- **Parallel items:** Turn three or more substantial parallel items into bullets when order does not matter. Introduce the list with a heading or lead-in so readers know what the items have in common.
- **Paragraphs:** Keep each paragraph focused on one idea and separate paragraphs with blank lines so changes of topic are easy to spot.
- **Labels:** Use brief bold labels only when every item in the set has a useful label. Consistent labels help readers find and compare items.
- **Nesting:** Keep lists shallow so readers can see which details belong together. Use a heading rather than adding another level when a branch needs its own explanation.
- **Tables:** Use a table only when items share several attributes worth comparing. Keep cells short so readers can scan across rows and down columns.
- **Connected reasoning:** Keep a short explanation in prose when its sentences build on each other. Splitting it into bullets can hide the reasoning.

These are guidelines, not hard limits. Keep the detail readers need to understand, decide, or act safely.

### Example: Five parallel outcomes

This illustrative pair presents the same outcomes for a plan about architecture decision records (ADRs). Only the layout changes.

**Before**

The next plan should deliver five outcomes: (1) Treat the engineer's qualifying Implement invocation as authorization to sign off only the exact bound ADRs. Record and verify the sign-off, and continue unless a real condition is unmet. (2) Record Accepted status for ADRs 001–035 using the engineer's current confirmation, without inventing original decision dates. (3) Clarify the identified stale Proposed wording and cross-references without rewriting history. (4) Fix the identified broken internal links and repair ADR 034's malformed tables. (5) Record later changed decisions in new linked ADRs. Keep the original accepted decisions as historical records, and do not let changed applicability block unrelated work.

**After**

The next plan should deliver five outcomes:

- Treat the engineer's qualifying Implement invocation as authorization to sign off only the exact bound ADRs. Record and verify the sign-off, and continue unless a real condition is unmet.
- Record Accepted status for ADRs 001–035 using the engineer's current confirmation, without inventing original decision dates.
- Clarify the identified stale Proposed wording and cross-references without rewriting history.
- Fix the identified broken internal links and repair ADR 034's malformed tables.
- Record later changed decisions in new linked ADRs. Keep the original accepted decisions as historical records, and do not let changed applicability block unrelated work.

## Document-specific requirements

The applicable template owns the required sections and content; this Skill guides layout within them. A placeholder's list of elements is a coverage checklist, not a requirement to fit them into one sentence. Follow the document-specific structure, validation method, and source or authority requirements; shared layout guidance does not override them. If a requirement or source is unclear or conflicts with the supplied scope, ask for clarification rather than guessing.

This Skill does not claim automatic application, runtime selection, or activation.
