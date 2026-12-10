# UKHO Copilot Toolkit

Use the Toolkit to find and try UKHO GitHub Copilot customizations, or to author and test them. Choose how to get started, then use the Wiki to pick an artifact and try its first-use example.

## Get the Toolkit

Choose either route. They are separate ways to access Toolkit customizations; this page does not claim they provide identical artifacts.

### Copy artifacts manually

From a Toolkit source clone, select the consumer artifacts you need and copy them into your project. The [artifact chooser](docs/Wiki/choose-an-artifact.md) and [artifact catalogue](docs/Wiki/artifact-catalogue.md) help you understand what the artifacts do. Do not copy all of `.github` or overwrite your project's existing policy. This overview is not an exact copy list or supported source revision.

The [shared role profiles](.github/skills/rpir-agent-model-selection/references/role-profiles.md) own each agent's allocation. The four RPIR coordinators project `fusion` with standard reasoning and preferred model selection; the 14 specialists project `hydrafusion` and omit `reasoning-effort` and `model-policy` so Fusion manages reasoning. These authored preferences are not observed dispatch. Omission does not clear inherited or external configuration or establish effective effort. Explicit overrides require an evidenced supported route and do not grant authority.
### Install the marketplace plugin

The marketplace is [`UKHO/ukho-plugin-marketplace`](https://github.com/UKHO/ukho-plugin-marketplace). Its [Toolkit plugin source](https://github.com/UKHO/ukho-plugin-marketplace/tree/main/plugins/ukho-copilot-toolkit) identifies the plugin; it is not a direct install link and does not guarantee that the plugin is listed or available to install.

In VS Code, open **Agent Customizations** and, where available, choose **Configure Marketplaces → Add Marketplace**. Enter the marketplace, browse it, review the Toolkit plugin, and select **Install** if offered. Follow VS Code's trust prompts and your organization's policy. See the official [marketplace setup and settings guidance](https://code.visualstudio.com/docs/agent-customization/agent-plugins#_configure-marketplaces-in-settings) for settings and alternate UI, and [plugin installation guidance](https://code.visualstudio.com/docs/agent-customization/agent-plugins#_install-a-plugin-from-a-marketplace).

After either route, try the [RPIR first-use example](docs/Wiki/rpir.md#first-use), or use the [artifact chooser](docs/Wiki/choose-an-artifact.md) to decide what fits.

## Requirements

- VS Code `>=1.146.0 <2.0.0` (`^1.146.0`), the authored Copilot harness target; this does not establish installed runtime compatibility.

## Toolkit-to-marketplace workflow

The Toolkit is the source for customization authoring, testing, and Wiki maintenance. Marketplace release metadata and release work are separately marketplace-owned. The [projection Skill](.github/skills/toolkit-marketplace-projection/SKILL.md), [artifact catalogue](docs/Wiki/artifact-catalogue.md), and [discovery script](scripts/discover-copilot-artifacts.cjs) describe the source inventory and projection boundaries; they do not establish plugin availability or authorize marketplace activity.

## Agent model recommendations


The profile is the canonical source for model recommendations and observation limits. Authored preferences are not effective dispatch; report an unobservable effective model as "not observable" and an observed fallback with unavailable reason as "cause not exposed". Missing telemetry alone does not establish fallback, and model choice grants no authority. See the [role profiles](.github/skills/rpir-agent-model-selection/references/role-profiles.md).

## Follow the RPIR workflow

Select the receiving RPIR coordinator and deliberately invoke its entry Skill or send a natural-language request with the relevant inspected physical predecessor. Handoffs are manual: picker selection, reports and suggestions do not invoke a phase or accept work. The [RPIR guide](docs/Wiki/rpir.md) explains the workflow; the [lifecycle core](.github/skills/rpir-lifecycle-core/SKILL.md#transitions-and-outcome-authority) owns physical inputs, transitions and authority. Authored guidance does not prove installed discovery or runtime behavior.

### Commands and tests

Assign commands and tests to [RPIR Script Runner](.github/agents/script-runner.agent.md), within the approved scope and actual permission. Runner execution does not authorize source-content changes, lifecycle-record authorship or other effects; source edits remain separately owned and bounded. See the Runner's [bounded filesystem procedure](.github/agents/script-runner.agent.md#bounded-filesystem-operations).

### Local Git checkpoints

Checkpoints are conditional, covered by the approved Plan, executed by RPIR Script Runner, and source-read-only. They are separate from validation and acceptance; see the [checkpoint capability](.github/skills/rpir-local-git-checkpoints/SKILL.md) for the canonical safeguards.

### Architecture decision records

The [ADR capability](.github/skills/rpir-architecture-decision-records/SKILL.md) owns architectural coverage, ADR preparation and exact-record safeguards. Architectural agreement, bounded implementation approval and independent Review acceptance are distinct; unexpected uncovered architecture requires direction before dependent changes.

## Support and further information

- General support: [UKHO Copilot Toolkit repository](https://github.com/UKHO/UKHO.Copilot.Toolkit)
- Security reports: [Security Policy](SECURITY.md) ([UKHO-ITSO@gov.uk](mailto:UKHO-ITSO@gov.uk)). Do not include credentials or sensitive information in public issues.
- Consumers: [RPIR guide](docs/Wiki/rpir.md)
- Maintainers: [Maintain the Toolkit](docs/Wiki/maintain-the-toolkit.md)
- Release notes: [`CHANGELOG.md`](CHANGELOG.md)
- License: [`LICENSE`](LICENSE)
