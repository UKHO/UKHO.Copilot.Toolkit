# Changelog

All notable releases of the UKHO Copilot Toolkit are documented here. Versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

### VSIX retirement

- Retired VSIX packaging and its tooling. The earlier VSIX was used only for maintainer testing and was never distributed.

### 1.0.0 review candidate

- This is a private, undistributed review candidate named `ukho-copilot-toolkit-1.0.0.vsix`; manual testing and publication remain separate human activities. Candidate attempts are retained independently under `Releases/YYYY-MM-DD/HHmmssZ-<unique-id>/`, so a new attempt does not replace or inherit verification from an older one. The 1.0.0 major version includes the breaking changes below, consistent with the README's versioning convention.
- Skill contributions now identify each regular `.github/skills/<skill>/SKILL.md` entry file, while `package.json.files` continues to include each complete Skill directory and its supporting resources.
- Candidate preparation builds with the pinned `@vscode/vsce` 3.9.2 tool to an owned temporary path, retains the exact output in its unique archive directory, and verifies it against captured build inputs. Inspection requires an explicit candidate directory; the legacy root-only `package` and `verify-package` interfaces do not fall back to archived candidates.

### Breaking changes

- The goal-directed Script Runner migration replaces catalogue IDs, fixed command rows, and Run Book operation selection. Research, Plan, Implement, and Review coordinators delegate bounded goals; Runner inspects relevant local evidence and selects task-relevant command(s) and a working directory under the phase scope and effective VS Code tool permissions and managed policy. Workspace Trust and actual permissions apply; denial or unavailable required trust, permission, or effect inspection stops the affected work.
- Run Books provide human guidance; they are not Runner command-selection input or execution authority. Packaging metadata in the VSIX Run Book documents human packaging interfaces and does not determine Runner eligibility.
- Review existing terminal permissions and workflows that rely on catalogue IDs or fixed command rows before adopting an approved VSIX. Removing or withdrawing an extension cannot undo commands already run or files they changed. Native Windows is not sandbox containment.
- The canonical version-derived package name is `${name}-${version}.vsix`; for this candidate it is `ukho-copilot-toolkit-1.0.0.vsix`.

## [0.1.0] — 2026-08-21

### Added

- Initial private VSIX release for VS Code `>=1.130.0 <2.0.0`.
- The approved customization set included agents, prompts, instructions, and complete skills with supporting files.
- Root release documentation covering private installation, support, security reporting, governance limits, and rollback.

### Distribution

- Distribution is private only. Marketplace publication is out of scope for this release and requires separate approval.
- Installation does not create lifecycle records or authorize lifecycle handoffs.
- The release owner, Martyn Fewtrell, may withdraw the VSIX. Recipients should uninstall a withdrawn version or reinstall the previous approved version.

### Policy

- Future releases use Semantic Versioning: major for breaking changes, minor for compatible features, and patch for backward-compatible fixes.
