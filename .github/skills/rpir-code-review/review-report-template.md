---
description: "Template for an evidence-backed RPIR Review report"
---

# Review report: <short title>

## Authoring guidance

Use this template prospectively. Follow the [Review method](./SKILL.md), the [shared reader-facing rule](../rpir-lifecycle-core/SKILL.md#reader-facing-outputs), and the [Documentation Writing Skill](../rpir-documentation-writing/SKILL.md). The template owns Review report content; shared writing guidance controls layout only.

**Output skeleton**

## Disposition and comparison

- **Review admission:** `<verified role, deliberate invocation, frozen physical report/version and qualifications, and inspected Plan/Research lineage>` ([core entry contract](../rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority)).
- **Disposition:** `<No remediation required / Remediation required / Needs clarification>`.
- **Approved criteria and actual output:**
  - `<linked Plan and report versions>`.
  - `<original criteria and material boundaries compared with full relevant changes, principal artifacts and remaining work>`.
- **Implementation range and checkpoint evidence:**
  - `<baseline and range, with basis or gaps>`.
  - `<Plan strategy and approval reference when applicable; expected Work Item and earlier Task opportunities; timing evidence>`.
  - `<verified commit IDs/content/parents, if any; remaining uncommitted or local-only changes>`.
- **Planned-versus-actual boundary assessment:**
  - `<per-boundary planned strategy, content and purpose compared with evidenced disposition and timing>`.
  - `<exception or departure reason, affected IDs, consequences, later boundary if any, and why the normal boundary was unsuitable>`.
  - `<reconciliation limits>`.
- **Evidence and risks:**
  - `<validation and unresolved gaps>`.
  - `<preservation/security/compatibility concerns and basis for disposition>`.
  - `<observed or claimed handoff evidence, decisions, residuals, reopening evidence, authorized corrections and rechecks>`.
- **Architectural choice coverage and ADR comparison:**
  - `<each choice's rationale, alternatives, state, conditions and affected Work Items>`.
  - `<linked inspected ADR identity/section/version/state and preimage/postimage comparison with invocation and persistence evidence, or explicit gaps>`.
  - `<evidenced routine-only result if applicable>`.

## Findings

`<severity; actionable or unclear; original-criteria correction or material change; file/section; cited evidence; impact; smallest supported next action and relevant recheck or affected dependent effects>`.

## Validation

`<Independent Review checks reported as Performed, Failed, Unavailable or Not run, with outcomes, reasons, consequences and next actions; link separately to inspected implementation checks, once each>`.

## Identity, lineage and next action

- **This Review:** `<subject, pass and inspected version; actual contained numbered record when physically saved>`.
- **Direct predecessors:** `<inspected implementation report/version, approved Plan/version and Research ancestry, with direct same-folder links for real numbered records only; retain actual channel/locator for other sources>`.
- **Chat/session provenance (optional):** Client: `<exposed value or "not exposed">`; session identifier: `<exact exposed value or "not exposed">`; session-store-relative folder locator: `<exposed relative locator without absolute or user-specific paths, or "not exposed">`.
- **Record outcome:** `<observed containment, permission, non-overwriting selection or collision resolution, saved content and complete physical readback; unfinished if save or readback failed>`.
- **Next action:** `<none for verified clean Review; manual Implement with the original physical Plan and linked Review; manual Plan with the physical Review; or further investigation>`.
