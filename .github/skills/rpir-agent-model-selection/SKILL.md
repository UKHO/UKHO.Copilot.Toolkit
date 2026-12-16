---
name: rpir-agent-model-selection
description: Select and maintain role-based Copilot model and effort preferences for Toolkit agents, with capability classification, supported overrides, and observation limits.
user-invocable: false
---

# Agent model selection

## Purpose and inputs

Use this internal Skill to select, create or maintain a Toolkit agent's role profile. Inspect responsibilities, consequence of failure, authority, invocation paths, applicable approved scope and [authoritative role profiles](references/role-profiles.md).

Delivery target: Copilot harness on VS Code 1.146.0+ within 1.x. This is not evidence of the active client or runtime.

## Procedure

1. For the current 18 roles, use the profile's `fusion`/standard/preferred coordinator entries and `fusion`/Fusion-managed specialist entries. For a new or changed role, apply the profile's capability/consequence rubric and justify one recommendation; do not silently default an unknown role or assume a fixed inventory ceiling.
2. Each agent projects one profile runtime ID as a scalar native preference. Distinguish assigned model, configured preference, authored reasoning policy, and separately observed effective model and effort. Configuration does not establish entitlement, availability or effective dispatch.
3. Before configuring a model, inspect evidence for the exact reference, supported Copilot path, compatibility and permission. New suite roles need a profile entry and supported native preference. Markdown links neither configure nor enforce selection. Prefer native defaults without routine task-call model or effort overrides or parent inheritance.
4. The four coordinators author `reasoning-effort: standard` and `model-policy: preferred`; the 14 specialists omit `reasoning-effort` and `model-policy` so Fusion manages reasoning. Omission does not clear inherited or external configuration or establish effective effort; report only actual observations separately when an authorized check exposes them. Do not add a per-agent effort value without a separately supported and approved policy.
5. Follow the profile's escalation and unavailable-model rules. Apply only evidenced, supported engineer overrides. Report assigned versus observed effective model and actual override or fallback evidence.
   - Say “effective model not observable” if the effective model is unknown.
   - Say “fallback cause not exposed” if fallback is observed without its cause.
   - Do not infer fallback from missing telemetry. A known wrong default is not a pass; unknown telemetry alone does not stop independent safe work.

## Output and boundary

Report role, classification rationale, assigned model and reasoning policy. Describe evidenced model configuration separately from observed settings. Include any supported override path and unresolved limitations. Do not claim effective routing, effort enforcement, installed loading, or compatibility from this Skill or static checks alone. Runtime observations and activation require separate authorization.

Model choice or escalation never grants tools, edits, commands, delegation, lifecycle ownership, approval, acceptance, or permission to bypass a denial. Preserve the role's existing boundaries and manual transitions. Do not add a router, fallback array, account setting, per-agent context cap, token limit, temperature, or other unsupported effort control.