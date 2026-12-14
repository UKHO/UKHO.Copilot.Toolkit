# UKHO Copilot Toolkit

The Toolkit provides GitHub Copilot customizations for the Research, Plan, Implement and Review (RPIR) workflow. Use RPIR to investigate a change, agree its scope, deliver it and independently review the result.

## Get started

The recommended way to use the Toolkit is through its plugin in the [`UKHO/ukho-plugin-marketplace`](https://github.com/UKHO/ukho-plugin-marketplace). In VS Code, open **Agent Customizations**, choose **Configure Marketplaces → Add Marketplace** where available, and enter the marketplace. Browse to the Toolkit plugin, review it and choose **Install** if it is offered. Follow VS Code's trust prompts and your organization's policy. The marketplace source does not guarantee that the plugin is currently listed or available to install. See the official [marketplace setup](https://code.visualstudio.com/docs/agent-customization/agent-plugins#_configure-marketplaces-in-settings) and [plugin installation](https://code.visualstudio.com/docs/agent-customization/agent-plugins#_install-a-plugin-from-a-marketplace) guidance for details and alternate UI.

The authored Copilot harness target is VS Code `>=1.146.0 <2.0.0` (`^1.146.0`); this does not establish compatibility with every installed runtime.

## Follow the RPIR workflow

In a fresh Copilot chat in the project where you will work, select the appropriate RPIR coordinator and deliberately invoke its entry Skill or send a natural-language request. Handoffs are manual: selecting a coordinator, reading a report or receiving a suggestion does not start the next phase or approve its work.

| Phase | Purpose and handoff |
| --- | --- |
| **Research** | Clarify the objective and establish evidence, feasibility and realistic options. Start with the problem to investigate; Research has no predecessor. Its brief is the input to Plan. |
| **Plan** | Turn supported Research findings into an outcome, acceptance criteria and bounded work. A deliberate Plan request with the inspected Research brief approves it for planning only. |
| **Implement** | Deliver the approved Plan, validate the work and report what was actually completed. A deliberate Implement request with the inspected approved Plan authorizes only its bounded outcome. Assign commands and tests to [RPIR Script Runner](.github/agents/script-runner.agent.md); command execution does not authorize source changes or other effects. |
| **Review** | Independently assess the implementation against the approved Plan and its evidence. Deliberately request Review with the inspected, verified `Finalized` implementation report. Only a verified clean review records acceptance. Findings do not authorize edits. For supported corrections within the original criteria, return to Implement with the original Plan and linked Review context. |

The Implement guidance calls for continuing to the next eligible Work Item after the required boundary checks and tracking, without a report or a “continue?” prompt solely because an item ended. At a genuine stop before delivery ends, Implement saves an `Interim` report and reuses it on resume for the same exact approved Plan. The report becomes `Finalized` only at Plan completion or when you explicitly direct Implement to end delivery, even if work remains. This describes the workflow, not a guarantee of runtime continuation.

Use the [RPIR first-use example](docs/Wiki/rpir.md#start-with-research) to start Research. At each handoff, provide the relevant inspected physical record and version. Attachments, links and pastes can help locate a record but do not replace it; clarify missing, stale, ambiguous or conflicting inputs rather than guessing.

Keep architectural agreement, bounded implementation approval and delivery acceptance distinct. See the [RPIR guide](docs/Wiki/rpir.md) for phase details and the [lifecycle evidence and authority guide](docs/Wiki/lifecycle-evidence-and-authority.md) for record and handoff rules. The [lifecycle core](.github/skills/rpir-lifecycle-core/SKILL.md) defines the shared transition boundaries; the [ADR capability](.github/skills/rpir-architecture-decision-records/SKILL.md) covers architectural decisions.
