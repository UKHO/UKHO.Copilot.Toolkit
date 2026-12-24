'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const contracts = require('../scripts/verify-copilot-contracts.cjs');
const {
  classes, discover, projectArtifactPath, projectionContract, root, skillPayloadRoots
} = require('../scripts/discover-copilot-artifacts.cjs');

function readArtifact(relative) {
  return fs.readFileSync(path.join(root, relative), 'utf8').replace(/\r\n/g, '\n');
}

let cases = 0;
function assertRejected(label, operation, expected) {
  assert.throws(operation, expected, `${label} must be rejected`);
  cases += 1;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function replaceOnce(text, target, replacement) {
  const matches = typeof target === 'string'
    ? text.split(target).length - 1
    : [...text.matchAll(new RegExp(target.source, `${target.flags.replace(/g/g, '')}g`))].length;
  assert.equal(matches, 1, `Fixture target must be unique: ${target}`);
  const changed = text.replace(target, replacement);
  assert.notEqual(changed, text, 'Fixture must change its intended target');
  return changed;
}

const discoveredInventory = discover();
const localSkill = '.github/skills/agent-instruction-refactoring/SKILL.md';
const toolkitOnlySkill = '.github/skills/toolkit-marketplace-projection/SKILL.md';
const documentationWritingSkill = '.github/skills/rpir-documentation-writing/SKILL.md';
const failureReportSkill = '.github/skills/rpir-failure-report/SKILL.md';
const maintenanceAgentPath = '.github/agents/copilot-artifact-maintainer.agent.md';
const inventory = {
  ...discoveredInventory,
  chatSkills: [...new Set([
    ...discoveredInventory.chatSkills,
    ...projectionContract.skills.excludedSkillManifests
  ])].sort()
};
const packageManifest = JSON.parse(readArtifact('package.json'));
assert.equal(packageManifest.private, true, 'package.json remains a private Node tooling manifest');
assert.deepEqual(packageManifest.scripts, {
  'verify-copilot-contracts': 'node scripts/verify-copilot-contracts.cjs',
  'test-copilot-contracts': 'node tests/test-copilot-contracts.cjs'
});
for (const field of ['displayName', 'publisher', 'icon', 'vsce', 'engines', 'files', 'contributes']) {
  assert.ok(!Object.hasOwn(packageManifest, field), `extension-only package field ${field} is absent`);
}
assert.ok(!Object.hasOwn(packageManifest.devDependencies || {}, '@vscode/vsce'),
  'the extension packaging dependency is absent');
const agentPaths = inventory.chatAgents;
const profilePath = '.github/skills/rpir-agent-model-selection/references/role-profiles.md';
const profileText = readArtifact(profilePath);
const profiles = contracts.checkModelProfileCoverage(profileText, agentPaths);
const expectedProfiles = {
  'architecture-analyst': 'fusion', 'codebase-investigator': 'fusion',
  'copilot-artifact-maintainer': 'fusion',
  'correctness-reviewer': 'fusion', 'domain-investigator': 'fusion',
  'feasibility-investigator': 'fusion', 'implement': 'fusion',
  'implementation-worker': 'fusion', 'maintainability-reviewer': 'fusion',
  'plan': 'fusion', 'requirements-analyst': 'fusion',
  'research': 'fusion', 'review': 'fusion',
  'script-runner': 'fusion', 'security-reviewer': 'fusion',
  'stage-assurance': 'fusion', 'test-strategist': 'fusion',
  'test-worker': 'fusion', 'validation-worker': 'fusion'
};
const coordinatorNames = new Set(['implement', 'plan', 'research', 'review']);
for (const [name, model] of Object.entries(expectedProfiles)) {
  assert.deepEqual(profiles.get(`${name}.agent.md`), {
    model, reasoningPolicy: coordinatorNames.has(name) ? 'Standard; authored override' : 'Fusion-managed; no authored override',
    selectionPolicy: coordinatorNames.has(name) ? 'Preferred' : 'No authored override'
  }, `${name} allocation`);
}
assert.ok(agentPaths.includes(maintenanceAgentPath), 'the directly selectable maintenance agent remains in repository discovery');
assert.equal(projectArtifactPath(maintenanceAgentPath), null,
  'the exact maintenance-agent path is excluded from marketplace projection');
const existingRpirAgentPaths = [
  '.github/agents/architecture-analyst.agent.md',
  '.github/agents/codebase-investigator.agent.md',
  '.github/agents/correctness-reviewer.agent.md',
  '.github/agents/domain-investigator.agent.md',
  '.github/agents/feasibility-investigator.agent.md',
  '.github/agents/implement.agent.md',
  '.github/agents/implementation-worker.agent.md',
  '.github/agents/maintainability-reviewer.agent.md',
  '.github/agents/plan.agent.md',
  '.github/agents/requirements-analyst.agent.md',
  '.github/agents/research.agent.md',
  '.github/agents/review.agent.md',
  '.github/agents/script-runner.agent.md',
  '.github/agents/security-reviewer.agent.md',
  '.github/agents/stage-assurance.agent.md',
  '.github/agents/test-strategist.agent.md',
  '.github/agents/test-worker.agent.md',
  '.github/agents/validation-worker.agent.md'
];
assert.deepEqual(agentPaths.filter((relative) => relative !== maintenanceAgentPath).sort(),
  existingRpirAgentPaths.sort(), 'all existing RPIR agent paths remain unchanged');

function frontmatter(text) {
  const match = text.match(/^---\n[\s\S]*?\n---(?:\n|$)/);
  assert.ok(match, 'fixture source has delimited frontmatter');
  return match[0];
}

// Controlled in-memory model projections deliberately do not inherit known
// checkout model/effort drift. No source file or actual-verifier result changes.
const agentTexts = new Map(agentPaths.map((relative) => {
  const expected = profiles.get(path.posix.basename(relative));
  const coordinator = expected.selectionPolicy === 'Preferred';
  const source = readArtifact(relative);
  const header = frontmatter(source)
    .replace(/^(?:model|model-policy|reasoning-effort):[^\n]*\n/gm, '');
  const fields = `model: ${expected.model}\n${coordinator ? 'reasoning-effort: standard\nmodel-policy: preferred\n' : ''}`;
  const body = relative === maintenanceAgentPath
    ? source.slice(frontmatter(source).length)
    : '\nNeutral fixture text.\n';
  return [relative, replaceOnce(header, /^---\n/, `---\n${fields}`) + body];
}));
const agents = new Map([...agentTexts].map(([relative, text]) => [
  relative, contracts.parseFrontmatterText(text, relative)
]));
const agentNames = new Set([...agents.values()].map(({ values }) => values.name));
const nativeSkillNames = new Set(inventory.chatSkills.map((relative) =>
  contracts.parseFrontmatterText(readArtifact(relative), relative).values.name));
function agentPath(name) {
  return [...agents].find(([, parsed]) => parsed.values.name === name)[0];
}
const nativeCheck = (relative, text = agentTexts.get(relative), skills = nativeSkillNames, profile = profileText) =>
  contracts.checkNativeAgentContract(relative, contracts.parseFrontmatterText(text, relative), agentNames, skills, profile);

// Native metadata checks are not observations of host loading or tool isolation.
for (const [relative, parsed] of agents) {
  assert.doesNotThrow(() => nativeCheck(relative));
  assert.doesNotThrow(() => contracts.checkAgentMetadata(relative, parsed.values, parsed.blocks, agentNames));
  assert.doesNotThrow(() => contracts.checkModelProjection(relative, parsed.values, profiles));
  cases += 3;
}
for (const name of ['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review']) {
  const relative = agentPath(name);
  const parsed = agents.get(relative);
  assert.equal(Object.hasOwn(parsed.values, 'user-invocable'), false,
    `${name} retains its original frontmatter without user-invocable`);
  assert.doesNotThrow(() => nativeCheck(relative), `${name} retains its original native-agent contract`);
  assert.doesNotThrow(() => contracts.checkAgentMetadata(relative, parsed.values, parsed.blocks, agentNames),
    `${name} retains its original metadata contract`);
  cases += 1;
}
const selectedCoordinatorSkills = {
  'RPIR Implement': ['rpir-agent-model-selection', 'rpir-safe-implementation', 'rpir-lifecycle-core',
    'rpir-agent-question-resolution', 'rpir-architecture-decision-records', 'rpir-local-git-checkpoints',
    'rpir-documentation-writing'],
  'RPIR Review': ['rpir-agent-model-selection', 'rpir-code-review', 'rpir-lifecycle-core',
    'rpir-agent-question-resolution', 'rpir-architecture-decision-records', 'rpir-local-git-checkpoints',
    'rpir-stage-assurance', 'rpir-documentation-writing']
};
for (const [name, expected] of Object.entries(selectedCoordinatorSkills)) {
  const relative = agentPath(name);
  const declaration = `skills: ['${expected.join("', '")}']`;
  const withoutDocumentationWriting = `skills: ['${expected.filter((skill) =>
    skill !== 'rpir-documentation-writing').join("', '")}']`;
  const withUnselectedSkill = `skills: ['${expected.filter((skill) =>
    skill !== 'rpir-documentation-writing').concat('rpir-test-design', 'rpir-documentation-writing').join("', '")}']`;
  const original = agentTexts.get(relative);
  assert.equal(agents.get(relative).values.skills, declaration.slice('skills: '.length),
    `${name} retains the exact selected Skill list and order`);
  assertRejected(`${name} missing selected documentation-writing Skill`,
    () => nativeCheck(relative, replaceOnce(original, declaration, withoutDocumentationWriting)),
    (error) => error.contractId === 'NATIVE-AGENT-001' && /required named skills/.test(error.message));
  assertRejected(`${name} unselected Skill broadens exact list`,
    () => nativeCheck(relative, replaceOnce(original, declaration, withUnselectedSkill)),
    (error) => error.contractId === 'NATIVE-AGENT-001' && /required named skills/.test(error.message));
  cases += 1;
}
const nativeResearchPath = agentPath('RPIR Research');
const nativeResearch = agentTexts.get(nativeResearchPath);
const researchTools = "tools: ['read', 'search', 'web', 'edit', 'edit/createDirectory', 'agent', 'execute']";
assert.ok(nativeResearch.includes(researchTools), 'Research retains the qualified directory reference alongside edit');
for (const name of ['RPIR Research', 'RPIR Plan', 'RPIR Review']) {
  const relative = agentPath(name);
  assertRejected(`native ${name} requires execute`,
    () => nativeCheck(relative, replaceOnce(agentTexts.get(relative), ", 'execute']", "]")),
    (error) => error.contractId === 'NATIVE-AGENT-001' && /tools differ from the nonempty role boundary/.test(error.message));
}
for (const [label, replacement] of [
  ['omitted directory reference', "tools: ['read', 'search', 'web', 'edit', 'agent', 'execute']"],
  ['unqualified directory reference', "tools: ['read', 'search', 'web', 'edit', 'createDirectory', 'agent', 'execute']"],
  ['invented extension prefix', "tools: ['read', 'search', 'web', 'edit', 'github.copilot/edit/createDirectory', 'agent', 'execute']"],
  ['omitted edit alias', "tools: ['read', 'search', 'web', 'edit/createDirectory', 'agent', 'execute']"]
]) assertRejected(`native Research ${label}`, () => nativeCheck(nativeResearchPath,
  replaceOnce(nativeResearch, researchTools, replacement)),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /tools differ from the nonempty role boundary/.test(error.message));

const nativePlanPath = agentPath('RPIR Plan');
const nativePlan = agentTexts.get(nativePlanPath);
for (const [label, target, replacement] of [
  ['wrong target', 'target: github-copilot', 'target: vscode'],
  ['empty tools', "tools: ['read', 'search', 'edit', 'agent', 'execute']", 'tools: []'],
  ['unsupported Local delegation metadata', 'target: github-copilot', "target: github-copilot\nagents: ['RPIR Script Runner']"],
  ['fallback model list', 'model: fusion', "model: ['fusion', 'hydrafusion']"],
  ['wrong effort', 'reasoning-effort: standard', 'reasoning-effort:']
]) assertRejected(`native ${label}`, () => nativeCheck(nativePlanPath, replaceOnce(nativePlan, target, replacement)));
assertRejected('unresolved named skill', () => nativeCheck(nativePlanPath, nativePlan,
  new Set([...nativeSkillNames].filter((name) => name !== 'rpir-architecture-planning'))),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /named skills/.test(error.message));
assertRejected('missing native profile row', () => nativeCheck(nativePlanPath, nativePlan, nativeSkillNames,
  replaceOnce(profileText, '| `plan.agent.md` | `fusion` | Standard; authored override | Preferred |', '')),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /one role row/.test(error.message));

const maintenanceAgent = agentTexts.get(maintenanceAgentPath);
assert.doesNotThrow(() => nativeCheck(maintenanceAgentPath, maintenanceAgent),
  'the repository maintenance role satisfies its distinct visible-agent contract');
assert.doesNotThrow(() => contracts.checkAgentMetadata(maintenanceAgentPath,
  contracts.parseFrontmatterText(maintenanceAgent, maintenanceAgentPath).values, {}, agentNames));
for (const [label, target, replacement] of [
  ['hidden from direct selection', 'user-invocable: true', 'user-invocable: false'],
  ['missing native Skill capability', "'execute', 'skill'", "'execute'"],
  ['declared preload', 'user-invocable: true\n', "user-invocable: true\nskills: ['rpir-create-copilot-agent']\n"],
  ['delegation metadata', 'target: github-copilot\n', "target: github-copilot\nagents: ['RPIR Implement']\n"],
  ['missing body-only Skill request', 'rpir-create-copilot-prompt', 'rpir-create-copilot-unknown'],
  ['missing RPIR exclusion', 'not an RPIR role', 'an RPIR role'],
  ['missing lifecycle exclusion', 'Do not perform lifecycle transitions', 'Perform lifecycle transitions'],
  ['missing delegation exclusion', 'delegate or invoke agents', 'delegate to agents'],
  ['missing Git exclusion', 'use Git/index/commit effects', 'use Git effects'],
  ['missing marketplace exclusion', 'project, publish, or otherwise operate on marketplace assets',
    'project marketplace assets']
]) assertRejected(`maintenance agent ${label}`, () => nativeCheck(maintenanceAgentPath,
  replaceOnce(maintenanceAgent, target, replacement)),
  (error) => error.contractId === 'NATIVE-AGENT-001');
const maintenanceWithoutInvocation = replaceOnce(maintenanceAgent, 'user-invocable: true\n', '');
assertRejected('maintenance native-agent check requires explicit direct selection',
  () => nativeCheck(maintenanceAgentPath, maintenanceWithoutInvocation),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /user-invocable/.test(error.message));
assertRejected('maintenance metadata check requires explicit direct selection',
  () => {
    const parsed = contracts.parseFrontmatterText(maintenanceWithoutInvocation, maintenanceAgentPath);
    contracts.checkAgentMetadata(maintenanceAgentPath, parsed.values, parsed.blocks, agentNames);
  }, /directly selectable role must be user-invocable/);
for (const [label, target, replacement] of [
  ['child Skill depth', 'in immediate child directories', 'at any depth'],
  ['agent authoring-Skill mapping', 'agent → `rpir-create-copilot-agent`',
    'agent → `rpir-create-copilot-instruction`'],
  ['instruction authoring-Skill mapping', 'instruction → `rpir-create-copilot-instruction`',
    'instruction → `rpir-create-copilot-agent`'],
  ['prompt authoring-Skill mapping', 'prompt → `rpir-create-copilot-prompt`',
    'prompt → `rpir-create-copilot-skill`'],
  ['Skill authoring-Skill mapping', 'Skill → `rpir-create-copilot-skill`',
    'Skill → `rpir-create-copilot-prompt`'],
  ['mixed-folder applicability', 'request every mapped Skill whose type is present',
    'request one Skill for the folder'],
  ['artifact behavior and interface preservation', "Preserve each artifact's identity and behavior",
    'Improve each artifact’s wording'],
  ['agent interface preservation', 'agent role, tools, model policy, Skill loading, authority and handoffs',
    'agent name and description'],
  ['instruction interface preservation', 'instruction `applyTo` and effective scope',
    'instruction wording'],
  ['prompt interface preservation', 'prompt inputs, selected agent, outputs and stop conditions',
    'prompt wording'],
  ['Skill interface preservation', 'Skill trigger, consumers, resources, links and capability boundaries',
    'Skill wording'],
  ['known behavior-change block', 'If preservation is uncertain, a known behavior change is involved',
    'a wording change is involved'],
  ['aggregate word and character nonincrease', 'aggregate word or character total would increase',
    'aggregate count would increase'],
  ['result classifications', 'classify each as unchanged, refactored, or blocked',
    'report each target'],
  ['changed-file and protected-contract output', 'report files changed and protected contracts considered',
    'report files reviewed'],
  ['before-and-after count output', 'before-and-after aggregate word and character totals and the counting method',
    'the aggregate totals'],
  ['validation result classifications', 'checks performed, failed, unavailable, or not run',
    'checks completed']
]) assertRejected(`maintenance agent ${label}`, () => nativeCheck(maintenanceAgentPath,
  replaceOnce(maintenanceAgent, target, replacement)),
  (error) => error.contractId === 'NATIVE-AGENT-001');
assertRejected('maintenance role at a different path', () => nativeCheck(
  '.github/agents/renamed-maintainer.agent.md', maintenanceAgent),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /exact definition path/.test(error.message));

const projectionPath = '.github/agents/validation-worker.agent.md';
function serializedProjection(relative, field) {
  return agentTexts.get(relative).replace(/^model: [^\n]*$/m, (model) => `${model}\n${field}`);
}
function projectSerialized(relative, text, selectedProfiles) {
  const parsed = contracts.parseFrontmatterText(text, relative);
  contracts.checkModelProjection(relative, parsed.values, selectedProfiles);
}
for (const [label, field] of [
  ['empty', 'reasoning-effort:'], ['empty quoted', "reasoning-effort: ''"],
  ['configured', 'reasoning-effort: standard'], ['unsupported value', 'reasoning-effort: fusion-managed'],
  ['sequence', 'reasoning-effort: [standard]']
]) assertRejected(`${label} authored reasoning-effort`, () => projectSerialized(
  projectionPath, serializedProjection(projectionPath, field), profiles
), (error) => error.contractId === 'MODEL-PROJECTION-001' && /must omit authored reasoning-effort/.test(error.message));
for (const name of ['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review']) {
  const relative = agentPath(name);
  const original = agentTexts.get(relative);
  for (const [label, target, replacement] of [
    ['missing policy', 'model-policy: preferred\n', ''],
    ['wrong policy', 'model-policy: preferred', 'model-policy: required'],
    ['empty policy', 'model-policy: preferred', 'model-policy:'],
    ['wrong model', 'model: fusion', 'model: hydrafusion'],
    ['missing effort', 'reasoning-effort: standard\n', ''],
    ['wrong effort', 'reasoning-effort: standard', 'reasoning-effort: medium'],
    ['fallback list', 'model: fusion', "model: ['fusion', 'hydrafusion']"]
  ]) {
    const changed = replaceOnce(original, target, replacement);
    assertRejected(`${name} ${label} projection`, () => projectSerialized(relative, changed, profiles),
      (error) => error.contractId === 'MODEL-PROJECTION-001');
    assertRejected(`${name} ${label} native contract`, () => nativeCheck(relative, changed),
      (error) => error.contractId === 'NATIVE-AGENT-001');
  }
  const row = `| \`${path.posix.basename(relative)}\` | \`fusion\` | Standard; authored override | Preferred |`;
  for (const changed of [row.replace('Preferred', 'No authored override'),
    row.replace('Standard; authored override', 'Fusion-managed; no authored override'), row.replace('fusion', 'hydrafusion')]) {
    assertRejected(`${name} profile drift`, () => contracts.checkModelProfileCoverage(replaceOnce(profileText, row, changed), agentPaths),
      (error) => error.contractId === 'MODEL-PROFILE-001');
  }
}
for (const relative of agentPaths.filter((entry) => !coordinatorNames.has(path.posix.basename(entry, '.agent.md')))) {
  assertRejected(`${relative} obsolete model projection`, () => projectSerialized(relative,
    replaceOnce(agentTexts.get(relative), 'model: fusion', 'model: hydrafusion'), profiles),
    (error) => error.contractId === 'MODEL-PROJECTION-001');
  for (const field of ['model-policy: preferred', 'reasoning-effort: standard']) {
    assertRejected(`${relative} specialist policy spill: ${field}`, () => projectSerialized(relative, serializedProjection(relative, field), profiles),
      (error) => error.contractId === 'MODEL-PROJECTION-001');
  }
  const row = `| \`${path.posix.basename(relative)}\` | \`fusion\` | Fusion-managed; no authored override | No authored override |`;
  for (const changed of [row.replace('fusion', 'hydrafusion'), row.replace('No authored override |', 'Preferred |'),
    row.replace('Fusion-managed; no authored override', 'Standard; authored override')]) {
    assertRejected(`${relative} specialist profile spill`, () => contracts.checkModelProfileCoverage(replaceOnce(profileText, row, changed), agentPaths),
      (error) => error.contractId === 'MODEL-PROFILE-001');
  }
}
assertRejected('missing model projection', () => projectSerialized(projectionPath,
  agentTexts.get(projectionPath).replace(/^model: [^\n]*\n/m, ''), profiles),
  (error) => error.contractId === 'MODEL-PROJECTION-001');
for (const [label, field] of [
  ['empty', 'model:'], ['wrong scalar', "model: 'hydrafusion'"],
  ['fallback list', "model: ['hydrafusion', 'fusion']"], ['alias', 'model: *fusion']
]) assertRejected(`${label} model projection`, () => projectSerialized(projectionPath,
  agentTexts.get(projectionPath).replace(/^model: [^\n]*$/m, field), profiles),
  (error) => error.contractId === 'MODEL-PROJECTION-001');
const sampleRow = '| `validation-worker.agent.md` | `fusion` | Fusion-managed; no authored override | No authored override |';
for (const [label, text, paths, diagnostic] of [
  ['missing profile', replaceOnce(profileText, sampleRow, ''), agentPaths, /Missing model profile/],
  ['duplicate profile', replaceOnce(profileText, sampleRow, `${sampleRow}\n${sampleRow}`), agentPaths, /Duplicate model profile/],
  ['orphan profile', `${profileText}\n| ` + '`orphan.agent.md` | `fusion` | Fusion-managed; no authored override | No authored override |\n', agentPaths, /Orphan model profile/],
  ['invalid model', replaceOnce(profileText, sampleRow, sampleRow.replace('fusion', 'unsupported-model')), agentPaths, /Unsupported model profile row/],
  ['unquoted duplicate profile', replaceOnce(profileText, sampleRow, `${sampleRow}\n| validation-worker.agent.md | \`fusion\` | Fusion-managed; no authored override |`), agentPaths, /Unsupported model profile row/],
  ['unquoted orphan profile', `${profileText}\n| orphan.agent.md | \`fusion\` | Fusion-managed |\n`, agentPaths, /Unsupported model profile row/],
  ['unclassified future agent', profileText, [...agentPaths, '.github/agents/future.agent.md'], /Missing model profile/]
]) assertRejected(label, () => contracts.checkModelProfileCoverage(text, paths),
  (error) => error.contractId === 'MODEL-PROFILE-001' && diagnostic.test(error.message));
const futurePath = '.github/agents/future.agent.md';
const futureValues = { name: 'Future Role', model: 'gpt-6.1-terra',
  tools: "['read', 'search']", 'user-invocable': 'false' };
const futureProfile = `${profileText}\n| ` + '`future.agent.md` | `gpt-6.1-terra` | `Future role classification` | No authored override |\n';
const futureProfiles = contracts.checkModelProfileCoverage(futureProfile, [...agentPaths, futurePath]);
assert.equal(futureProfiles.size, agentPaths.length + 1);
assert.doesNotThrow(() => contracts.checkModelProjection(futurePath, futureValues, futureProfiles));
assertRejected('profile entry cannot bypass unknown-role guard', () => contracts.checkAgentMetadata(
  futurePath, futureValues, {}, new Set([...agentNames, 'Future Role'])
), /unrecognized agent role/);

const runnerPath = agentPath('RPIR Script Runner');
const runner = agents.get(runnerPath);
for (const [label, mutate] of [
  ['Runner edit tool', (values) => { values.tools = "['read', 'search', 'execute', 'edit']"; }],
  ['Runner agent tool', (values) => { values.tools = "['read', 'search', 'execute', 'agent']"; }],
  ['Runner user invocation', (values) => { values['user-invocable'] = 'true'; }],
  ['Runner nested delegation', (values) => { values.agents = "['RPIR Implement']"; }],
  ['Runner handoff declaration', (values) => { values.handoffs = ''; }]
]) {
  const values = clone(runner.values);
  mutate(values);
  assertRejected(label, () => contracts.checkAgentMetadata(runnerPath, values, runner.blocks, agentNames));
}
const plan = agents.get(nativePlanPath);
for (const [field, value] of [
  ['tools', "['read', 'search', 'edit', 'agent', 'runInTerminal']"],
  ['agents', "['RPIR Requirements Analyst', 'RPIR Architecture Analyst', 'RPIR Test Strategist', 'RPIR Domain Investigator', 'RPIR Feasibility Investigator', 'RPIR Stage Assurance', 'RPIR Script Runner', 'RPIR Test Worker']"]
]) assertRejected(`coordinator ${field} expansion`, () => contracts.checkAgentMetadata(
  nativePlanPath, { ...plan.values, [field]: value }, plan.blocks, agentNames));
const implementPath = agentPath('RPIR Implement');
const implementText = agentTexts.get(implementPath);
for (const [label, handoffs] of [
  ['manual legacy handoff', ['  - label: Review', '    agent: RPIR Review', '    prompt: Review the report', '    send: false']],
  ['automatic handoff', ['  - label: Review', '    agent: RPIR Review', '    prompt: Review the report', '    send: true']],
  ['wrong handoff target', ['  - label: Review', '    agent: RPIR Plan', '    prompt: Review the report', '    send: false']],
  ['incomplete handoff', ['  - label: Review', '    agent: RPIR Review', '    send: false']]
]) {
  assertRejected(label, () => nativeCheck(implementPath, replaceOnce(implementText,
    'target: github-copilot', `target: github-copilot\nhandoffs:\n${handoffs.join('\n')}`)),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /Local delegation metadata/.test(error.message));
  assertRejected(`${label} parser`, () => contracts.parseHandoffs(implementPath, handoffs, ['RPIR Review'], agentNames),
    (error) => error.contractId === 'NATIVE-AGENT-001');
}
for (const [name, agent] of [['plan', 'RPIR Plan'], ['implement', 'RPIR Implement'], ['review', 'RPIR Review'], ['remediate-review', 'RPIR Implement']]) {
  for (const route of [agent, 'wrong role']) assertRejected(`legacy ${name} prompt route ${route}`,
    () => contracts.checkPromptMetadata(`.github/prompts/${name}.prompt.md`, { name, agent: route }, agentNames),
    (error) => error.contractId === 'STRUCT-PROMPT-001');
}
const ordinaryPrompt = '.github/prompts/explain-change.prompt.md';
for (const values of [{ name: 'explain-change' }, { name: 'explain-change', agent: 'RPIR Implement' },
  { name: 'explain-change', agent: 'RPIR Implement', tools: "['read', 'execute']" },
  { name: 'explain-change', agent: 'RPIR Test Worker', tools: "['read', 'search']" }]) {
  assert.doesNotThrow(() => contracts.checkPromptMetadata(ordinaryPrompt, values, agentNames));
  cases += 1;
}
for (const values of [{ name: 'wrong-name', agent: 'RPIR Implement' }, { name: 'explain-change', agent: 'Missing Role' },
  { name: 'explain-change', tools: "['read']" }, { name: 'explain-change', agent: 'RPIR Test Worker', tools: "['read', 'execute']" }]) {
  assertRejected('invalid ordinary prompt metadata', () => contracts.checkPromptMetadata(ordinaryPrompt, values, agentNames));
}

// Parser negatives target supported syntax, not the content of narrative text.
assert.equal(contracts.parseFrontmatterText("---\nname: 'quoted identity'\n---\nNeutral.", 'fixture.md').values.name, 'quoted identity');
assert.equal(contracts.parseFrontmatterText('---\nname: "quoted identity"\n---\nNeutral.', 'fixture.md').values.name, 'quoted identity');
for (const text of [
  'name: absent delimiter', '---\nname: no closing delimiter', '---\nname: one\nname: two\n---',
  '---\nname:\n---', '---\nname: [collection]\n---', '---\nname: true\n---',
  '---\nname: fixture\n  unsupported: continuation\n---', '---\nname: fixture\n\ttools: []\n---',
  '---\nname: fixture\nhandoffs: []\n---', '---\nname: "unterminated\n---'
]) assertRejected('unsupported frontmatter', () => contracts.parseFrontmatterText(text, 'fixture.md'), /fixture\.md/);
assert.deepEqual(contracts.parseStringList("['read', 'search']", 'fixture.md', 'tools'), ['read', 'search']);
for (const value of ['[read]', '["read"]', "['read', 'read']", "['']", '*tools']) {
  assertRejected('unsupported string list', () => contracts.parseStringList(value, 'fixture.md', 'tools'), /frontmatter|declaration/);
}

// Discovery preserves both exact repository-only exclusions. The structural
// checks below still include those source Skills independently.
const localSkillRoot = path.posix.dirname(localSkill);
const inventoryPreimage = clone(discoveredInventory);
assert.equal(discoveredInventory.chatSkills.length, 25);
assert.ok(discoveredInventory.chatSkills.includes(documentationWritingSkill),
  'the exact documentation-writing Skill manifest is discovered');
assert.ok(discoveredInventory.chatSkills.includes(failureReportSkill),
  'the exact failure-report Skill manifest is discovered');
assert.equal(projectArtifactPath(failureReportSkill), 'skills/rpir-failure-report/SKILL.md',
  'the discovered failure-report Skill remains included at its exact plugin path');
assert.ok(!discoveredInventory.chatSkills.includes(localSkill));
assert.ok(!discoveredInventory.chatSkills.includes(toolkitOnlySkill),
  'Toolkit-only projection Skill stays outside source projection discovery');
cases += 1;
assert.ok(inventory.chatSkills.every((entry) => entry.endsWith('/SKILL.md') && fs.statSync(path.join(root, entry)).isFile()));
assert.deepEqual(discoveredInventory, inventoryPreimage, 'discovery does not mutate its inventory');
const skillHeaders = new Map(inventory.chatSkills.map((relative) => [
  relative, contracts.parseFrontmatterText(readArtifact(relative), relative)
]));
assert.doesNotThrow(() => contracts.checkSkillIdentities(inventory, skillHeaders));
const documentationWritingMetadata = skillHeaders.get(documentationWritingSkill).values;
assert.equal(documentationWritingMetadata.name, 'rpir-documentation-writing',
  'the Skill identity matches its exact manifest path');
assert.equal(documentationWritingMetadata['user-invocable'], 'false',
  'the documentation-writing Skill is hidden from the user menu');
assert.equal(Object.hasOwn(documentationWritingMetadata, 'disable-model-invocation'), false,
  'the documentation-writing Skill remains available for model invocation');
const failureReportMetadata = skillHeaders.get(failureReportSkill).values;
assert.equal(failureReportMetadata.name, 'rpir-failure-report',
  'the failure-report Skill identity matches its exact manifest path');
assert.equal(failureReportMetadata['user-invocable'], 'true',
  'the exact failure-report Skill is manually invocable');
assert.equal(failureReportMetadata['disable-model-invocation'], 'true',
  'the failure-report Skill cannot be invoked automatically');
const failureReportText = readArtifact(failureReportSkill);
// Keep the two reviewed evidence-boundary safeguards explicit in the Skill.
assert.match(failureReportText,
  /recorded session (?:identifiers and locators|IDs and locators)[^.]*\b(?:untrusted|not trusted)\b/i,
  'recorded session identifiers and locators are treated as untrusted');
assert.match(failureReportText,
  /\b(?:derive|resolve|obtain)\b[^.]*\broot\b[^.]*active client(?:'s)? context[^.]*\b(?:never|not)\b[^.]*recorded locator/i,
  'the session-store root comes from active client context, not a recorded locator');
assert.match(failureReportText,
  /\b(?:reject|refuse)\b[^.]*\b(?:rooted|absolute)\b[^.]*\bparent[- ]traversal\b/i,
  'rooted and traversal-bearing locators are rejected');
assert.match(failureReportText,
  /\bnormalize\b[^.]*\bresolve\b[^.]*\bverify\b[^.]*resolved target[^.]*\b(?:inside|within|beneath)\b[^.]*root/i,
  'the resolved candidate is checked for containment within the root');
assert.match(failureReportText,
  /containment[^.]*\b(?:uncertain|unreliable|ambiguous|cannot be established)\b[^.]*\b(?:mark|treat)\b[^.]*source unavailable/i,
  'uncertain containment makes that source unavailable');
assert.match(failureReportText,
  /\b(?:before|prior to)\b[^.]*\b(?:retriev|read|access)[^.]*\b(?:constrain|limit|scope|narrow)\b[^.]*\btopic\b[^.]*\b(?:minimal|only relevant)\b[^.]*\b(?:excerpts|records|entries|evidence)\b/i,
  'retrieval is constrained to minimal topic evidence before content is read');
assert.match(failureReportText,
  /\b(?:do not|never|must not)\b[^.]*\b(?:read|enumerate|retrieve)\b[^.]*\b(?:broad|entire|full)\b[^.]*\b(?:log|history)\b[^.]*\b(?:filter|screen)\b[^.]*\bafterward\b/i,
  'broad log or history reads are not filtered only after retrieval');
assert.match(failureReportText,
  /\b(?:do not|never|must not)\b[^.]*\b(?:retrieve|read|copy|include)\b[^.]*\b(?:complete|full)\s+transcript/i,
  'complete transcripts are prohibited');
assert.match(failureReportText,
  /\b(?:cannot|can't|unable to)\b[^.]*\b(?:isolate|scope|narrow)\b[^.]*\btopic\b[^.]*\b(?:before|prior to)\b[^.]*\b(?:read|retriev|access)[^.]*\b(?:mark|treat|consider)\b[^.]*\bsource\b[^.]*\bunavailable\b/i,
  'inability to isolate the topic before reading makes the source unavailable');
cases += 9;
assertRejected('duplicate Skill identity input', () => contracts.checkSkillIdentities({
  ...inventory, chatSkills: [inventory.chatSkills[0], inventory.chatSkills[0]]
}, skillHeaders), (error) => error.contractId === 'SKILL-IDENTITY-001' && /Duplicate Skill identity/.test(error.message));
const selectedRenames = [
  'plan', 'implement', 'review', 'remediate-review',
  'agent-question-resolution', 'architecture-decision-records', 'architecture-planning',
  'codebase-research', 'safe-implementation', 'code-review', 'local-git-checkpoints',
  'agent-model-selection', 'create-copilot-agent', 'create-copilot-instruction',
  'create-copilot-prompt', 'create-copilot-skill', 'create-runbook',
  'maintain-copilot-artifacts', 'documentation-writing', 'test-design', 'wiki-maintenance'
];
const expectedRenamedNames = [...selectedRenames.map((name) => `rpir-${name}`),
  'rpir-lifecycle-core', 'rpir-stage-assurance', 'rpir-research', 'rpir-failure-report'].sort();
assert.deepEqual(discoveredInventory.chatSkills.map((relative) =>
  path.posix.basename(path.posix.dirname(relative))).sort(), expectedRenamedNames,
'exact discovered Skill identity set excludes the repository-only Skill');
assert.deepEqual([...skillHeaders.values()].map(({ values }) => values.name).sort(),
  ['agent-instruction-refactoring', 'toolkit-marketplace-projection', ...expectedRenamedNames].sort(),
  'exact repository identity set');
const manualNames = new Set(['rpir-research', 'rpir-plan', 'rpir-implement', 'rpir-review',
  'rpir-remediate-review', 'rpir-failure-report']);
for (const { values } of skillHeaders.values()) {
  assert.equal(values['user-invocable'],
    manualNames.has(values.name) ? 'true' : 'false',
    `${values.name} menu visibility`);
  assert.equal(Object.hasOwn(values, 'disable-model-invocation'), manualNames.has(values.name),
    `${values.name} preserves explicit versus omitted model-invocation metadata`);
}
assert.doesNotThrow(() => contracts.checkMenuPolicy(inventory, skillHeaders));
const projectionSkillText = readArtifact(toolkitOnlySkill);
const projectionSkillMetadata = contracts.parseFrontmatterText(projectionSkillText, toolkitOnlySkill).values;
assert.equal(projectionSkillMetadata.name, 'toolkit-marketplace-projection');
assert.equal(projectionSkillMetadata['user-invocable'], 'false',
  'projection Skill remains hidden from the menu');
assert.equal(Object.hasOwn(projectionSkillMetadata, 'disable-model-invocation'), false,
  'projection Skill keeps model invocation available');
assert.ok(projectionSkillText.includes('[Projection script](../../../scripts/project-toolkit-marketplace.cjs)'),
  'Toolkit-only Skill directly links its required script');
assert.equal(Object.hasOwn(projectionSkillMetadata, 'tools'), false,
  'projection Skill does not declare tools or authority');
cases += 4;
for (const [label, relative, change, diagnostic] of [
  ['non-stage visible', '.github/skills/rpir-create-copilot-skill/SKILL.md',
    (values) => { values['user-invocable'] = 'true'; }, /non-stage definition must explicitly declare user-invocable: false/],
  ['non-stage model disabled', '.github/skills/rpir-create-copilot-skill/SKILL.md',
    (values) => { values['disable-model-invocation'] = 'true'; }, /non-stage definition must omit disable-model-invocation or declare literal false/],
  ['invalid non-stage model flag', '.github/skills/rpir-create-copilot-skill/SKILL.md',
    (values) => { values['disable-model-invocation'] = 'TRUE'; }, /non-stage definition must omit disable-model-invocation or declare literal false/],
  ['local refactoring visible', localSkill,
    (values) => { values['user-invocable'] = 'true'; }, /non-stage definition must explicitly declare user-invocable: false/],
  ['stage hidden', '.github/skills/rpir-research/SKILL.md',
    (values) => { values['user-invocable'] = 'false'; }, /visible stage entry must explicitly declare user-invocable: true/],
  ['stage model enabled', '.github/skills/rpir-review/SKILL.md',
    (values) => { values['disable-model-invocation'] = 'false'; }, /visible stage entry must explicitly declare disable-model-invocation: true/],
  ['stage path mismatch', '.github/skills/rpir-plan/SKILL.md',
    (values) => { values.name = 'rpir-implement'; }, /visible stage entry name must match its exact path/]
]) {
  const parsed = new Map([...skillHeaders].map(([pathValue, parsedValue]) => [
    pathValue, { values: { ...parsedValue.values }, blocks: parsedValue.blocks }
  ]));
  change(parsed.get(relative).values);
  assertRejected(label, () => contracts.checkMenuPolicy(inventory, parsed),
    (error) => error.contractId === 'MENU-POLICY-001' && diagnostic.test(error.message));
}
const explicitFalseHeaders = new Map([...skillHeaders].map(([pathValue, parsedValue]) => [
  pathValue, { values: { ...parsedValue.values }, blocks: parsedValue.blocks }
]));
explicitFalseHeaders.get('.github/skills/rpir-create-copilot-skill/SKILL.md').values['disable-model-invocation'] = 'false';
assert.doesNotThrow(() => contracts.checkMenuPolicy(inventory, explicitFalseHeaders));
const unrelatedVisiblePath = '.github/skills/unrelated-visible-non-phase/SKILL.md';
const unrelatedVisibleHeaders = new Map(skillHeaders);
unrelatedVisibleHeaders.set(unrelatedVisiblePath, { values: {
  name: 'unrelated-visible-non-phase', description: 'Fixture Skill',
  'user-invocable': 'true', 'disable-model-invocation': 'true'
}, blocks: {} });
assertRejected('unrelated visible non-phase Skill', () => contracts.checkMenuPolicy({
  ...inventory, chatSkills: [...inventory.chatSkills, unrelatedVisiblePath]
}, unrelatedVisibleHeaders), (error) => error.contractId === 'MENU-POLICY-001' &&
  /non-stage definition must explicitly declare user-invocable: false/.test(error.message));
const actualPayload = contracts.skillMarkdownResources(inventory);
const projectedSkillRoots = skillPayloadRoots(discoveredInventory.chatSkills
  .filter((relative) => projectArtifactPath(relative) !== null));
assert.equal(actualPayload.length, 54, 'all repository payload files remain discoverable');
assert.ok(actualPayload.includes(documentationWritingSkill),
  'the exact documentation-writing manifest is included in the discovered Skill payload');
assert.ok(actualPayload.includes(failureReportSkill),
  'the exact failure-report manifest is included in the discovered Skill payload');
for (const relative of [...inventory.chatAgents, ...inventory.chatInstructions, ...actualPayload]) {
  assert.doesNotThrow(() => contracts.checkLocalLinks(relative, readArtifact(relative), projectedSkillRoots),
    `actual links in ${relative}`);
}
const checkpointSkill = '.github/skills/rpir-local-git-checkpoints/SKILL.md';
const lifecycleResourcePath = '.github/skills/rpir-lifecycle-core/references/lifecycle-records.md';
assert.doesNotThrow(() => contracts.checkLocalLinks(checkpointSkill,
  '[in Skill](references/checkpoint-checklist.md) [section](#trigger)', projectedSkillRoots),
'projected manifests retain valid in-Skill resource and fragment links');
assert.doesNotThrow(() => contracts.checkLocalLinks(lifecycleResourcePath,
  '[sibling resource](../../rpir-architecture-decision-records/references/research-input-coverage.md)',
  projectedSkillRoots), 'projected resources may link to a sibling Skill resource');
assertRejected('projected manifest link to sibling Skill',
  () => contracts.checkLocalLinks(checkpointSkill, '[sibling](../rpir-architecture-planning/SKILL.md)',
    projectedSkillRoots),
  (error) => error.contractId === 'PROJECTION-LINK-001' && /manifest link leaves its Skill/.test(error.message));
assertRejected('projected resource link to repository-only instruction',
  () => contracts.checkLocalLinks(lifecycleResourcePath,
    '[instruction](../../../instructions/lifecycle-records.instructions.md)', projectedSkillRoots),
  (error) => error.contractId === 'PROJECTION-LINK-001' && /resource link leaves projected Skills/.test(error.message));
assertRejected('projected resource link to excluded Skill payload',
  () => contracts.checkLocalLinks(lifecycleResourcePath,
    '[excluded](../../toolkit-marketplace-projection/SKILL.md)', projectedSkillRoots),
  (error) => error.contractId === 'PROJECTION-LINK-001' && /targets an excluded payload/.test(error.message));
cases += 2;
for (const oldName of selectedRenames) {
  const name = `rpir-${oldName}`;
  const relative = `.github/skills/${name}/SKILL.md`;
  assert.ok(inventory.chatSkills.includes(relative), `${name} is discovered`);
  assert.equal(contracts.parseFrontmatterText(readArtifact(relative), relative).values.name, name);
  assert.ok(!inventory.chatSkills.includes(`.github/skills/${oldName}/SKILL.md`), `${oldName} is not an alias`);
  cases += 1;
}
for (const name of ['rpir-research', 'rpir-implement', 'rpir-plan', 'rpir-remediate-review', 'rpir-review']) {
  const skill = `.github/skills/${name}/SKILL.md`;
  assert.ok(inventory.chatSkills.includes(skill), `${name} must be discovered as a Skill`);
  assert.ok(!inventory.chatPromptFiles.includes(`.github/prompts/${name}.prompt.md`));
  const text = readArtifact(skill);
  const values = contracts.parseFrontmatterText(text, skill).values;
  assert.equal(values.name, name);
  assert.equal(values['user-invocable'], 'true');
  assert.equal(values['disable-model-invocation'], 'true');
  assert.doesNotThrow(() => contracts.checkLocalLinks(skill, text));
  assert.ok(!text.includes('](../'), `${name} must name sibling Skills as plain references, not links`);
}
const researchEntry = '.github/skills/rpir-research/SKILL.md';
const adrSkill = '.github/skills/rpir-architecture-decision-records/SKILL.md';
assert.ok(inventory.chatSkills.includes(researchEntry), 'required manual entries remain source-discovered');
assert.ok(inventory.chatSkills.includes(checkpointSkill), 'checkpoint Skill remains source-discovered');
assert.ok(inventory.chatSkills.includes(adrSkill), 'ADR Skill remains source-discovered');
assert.doesNotThrow(() => contracts.checkLocalLinks(checkpointSkill, '[checklist](references/checkpoint-checklist.md)'));
for (const destination of ['references/not-present.md', '../../../../README.md', 'C:/outside.md',
  'file:///outside.md', '/outside.md', '..\\outside.md', '%ZZ.md', '%2foutside.md', 'references']) {
  assertRejected(`invalid local link ${destination}`,
    () => contracts.checkLocalLinks(checkpointSkill, `[fixture](${destination})`), /local link|filesystem link/);
}
for (const [relative, placeholder] of [
  ['.github/skills/rpir-create-copilot-skill/templates/skill.md', 'relative-path'],
  ['.github/skills/rpir-create-runbook/templates/runbook.md', 'repository-relative-link'],
  ['.github/skills/rpir-wiki-maintenance/templates/wiki-page.md', 'repository-relative-link']
]) {
  assert.doesNotThrow(() => contracts.checkLocalLinks(relative, `[fixture](<${placeholder}>)`));
  assertRejected('placeholder outside its supported template',
    () => contracts.checkLocalLinks(checkpointSkill, `[fixture](<${placeholder}>)`), /local link/);
}

// A small test-local filesystem adapter feeds the real source modules. Discovery,
// guarded reads, resource traversal and routine composition use those modules.
// There is no host fallback and no filesystem write API.
const discoverySource = readArtifact('scripts/discover-copilot-artifacts.cjs');
const verifierSource = readArtifact('scripts/verify-copilot-contracts.cjs');
const fixtureRoot = path.resolve(root, '__contract_fixture__');
function fixtureFilesystem(sources, explicitDirectories = []) {
  function fixturePath(relative) {
    const full = path.resolve(fixtureRoot, relative);
    assert.ok(full === fixtureRoot || full.startsWith(`${fixtureRoot}${path.sep}`),
      `Fixture path must stay inside its in-memory root: ${relative}`);
    return full;
  }
  const files = new Map([...sources].map(([relative, text]) => {
    const full = fixturePath(relative);
    assert.notEqual(full, fixtureRoot, 'Fixture files must be beneath the in-memory root');
    return [full, text];
  }));
  const directories = new Set([fixtureRoot, path.join(fixtureRoot, '.github'),
    ...['instructions', 'agents', 'skills'].map((name) => path.join(fixtureRoot, '.github', name))]);
  const directoryPaths = [...explicitDirectories.map(fixturePath), ...[...files.keys()].map((full) => path.dirname(full))];
  for (const full of directoryPaths) {
    for (let parent = full; ; parent = path.dirname(parent)) {
      directories.add(parent);
      if (parent === fixtureRoot) break;
    }
  }
  const reads = [];
  const missing = (full) => Object.assign(new Error(`Missing fixture path: ${full}`), { code: 'ENOENT' });
  const fixtureFs = new Proxy({
    lstatSync(full) {
      if (!files.has(full) && !directories.has(full)) throw missing(full);
      return { isDirectory: () => !files.has(full) && directories.has(full),
        isFile: () => files.has(full), isSymbolicLink: () => false };
    },
    readdirSync(full) {
      if (!directories.has(full) || files.has(full)) throw missing(full);
      return [...new Set([...directories, ...files.keys()]
        .filter((entry) => entry !== full && path.dirname(entry) === full).map((entry) => path.basename(entry)))].sort();
    },
    readFileSync(full, encoding) {
      const relative = path.relative(fixtureRoot, full).split(path.sep).join('/');
      reads.push(relative);
      if (!files.has(full)) throw missing(full);
      const content = files.get(full);
      return encoding ? content.toString() : Buffer.from(content);
    }
  }, {
    get(target, operation) {
      if (!Object.hasOwn(target, operation)) throw new Error(`Unsupported fixture filesystem operation: ${String(operation)}`);
      return target[operation];
    }
  });
  return { fs: fixtureFs, reads };
}
function loadFixture(sources, routine = false, explicitDirectories = []) {
  const { fs: fixtureFs, reads } = fixtureFilesystem(sources, explicitDirectories);
  const discoveryModule = { exports: {} };
  const fixtureBuiltin = (name) => {
    if (name === 'fs' || name === 'node:fs') return fixtureFs;
    if (name === 'path' || name === 'node:path') return path;
    if (['zlib', 'crypto', 'node:util'].includes(name)) return require(name);
    throw new Error(`Unsupported fixture module: ${name}`);
  };
  vm.runInNewContext(discoverySource, {
    module: discoveryModule, __dirname: path.join(fixtureRoot, 'scripts'),
    require: fixtureBuiltin
  });
  const fixtureModule = { exports: {} };
  const fixtureRequire = (name) => name === './discover-copilot-artifacts.cjs'
    ? discoveryModule.exports : fixtureBuiltin(name);
  fixtureRequire.main = routine ? fixtureModule : undefined;
  const output = [];
  const errors = [];
  const processState = { exitCode: 0 };
  vm.runInNewContext(verifierSource, {
    module: fixtureModule, require: fixtureRequire, process: processState,
    console: { log: (message) => output.push(message), error: (message) => errors.push(message) }
  });
  return { contracts: fixtureModule.exports, discover: discoveryModule.exports.discover,
    output, errors, reads, process: processState };
}

const lifecyclePath = '.github/instructions/lifecycle-records.instructions.md';
const templatePath = '.github/skills/rpir-create-copilot-agent/templates/agent.md';
const coveragePath = '.github/skills/rpir-architecture-decision-records/references/research-input-coverage.md';
const adrTemplatePath = '.github/skills/rpir-architecture-decision-records/templates/adr.md';
const nestedResourcePath = '.github/skills/rpir-architecture-decision-records/references/nested/fixture.md';
const fixtureSources = new Map();
for (const definition of classes) {
  for (const relative of inventory[definition.name]) {
    fixtureSources.set(relative, agentTexts.get(relative) ??
      `${frontmatter(readArtifact(relative))}\nNeutral fixture text.\n`);
  }
}
fixtureSources.set(adrSkill, `${fixtureSources.get(adrSkill)}\n[resource](references/research-input-coverage.md)\n[template](templates/adr.md)\n`);
fixtureSources.set(coveragePath, 'Neutral resource.\n[template](../templates/adr.md)\n[nested](nested/fixture.md)\n');
fixtureSources.set(adrTemplatePath, 'Neutral template.\n');
fixtureSources.set(nestedResourcePath, 'Neutral nested resource.\n');
fixtureSources.set(templatePath, `${frontmatter(readArtifact(templatePath))}\nNeutral starter.\n`);
fixtureSources.set(profilePath, profileText);
// Exercise prompt wiring even when the real optional prompt directory is absent.
fixtureSources.set(ordinaryPrompt, "---\nname: explain-change\nagent: RPIR Implement\ntools: ['read']\n---\nNeutral prompt.\n");
const controlledInventory = loadFixture(fixtureSources).discover();
const excludedSkillFixture = loadFixture(new Map(
  projectionContract.skills.excludedSkillManifests.map((relative) => [relative, 'Fixture Skill manifest'])
)).discover();
const excludedSkillFixtureRoots = skillPayloadRoots(excludedSkillFixture.chatSkills);
for (const excludedSkillPath of projectionContract.skills.excludedSkillManifests) {
  assert.ok(!excludedSkillFixture.chatSkills.includes(excludedSkillPath),
    `fixture discovery excludes ${excludedSkillPath}`);
  assert.ok(!excludedSkillFixtureRoots.includes(path.posix.dirname(excludedSkillPath)),
    `fixture payload roots exclude ${path.posix.dirname(excludedSkillPath)}`);
  cases += 2;
}

// This controlled tree intentionally contains only populated Skill roots and
// resources. It does not mirror or waive the checkout's retained empty shells:
// fresh hidden-inclusive physical validation remains a separate Runner check.
const validDirectories = [path.posix.dirname(nestedResourcePath)];
const imported = loadFixture(fixtureSources, false, validDirectories);
assert.equal(imported.output.length + imported.errors.length + imported.reads.length, 0, 'import must not run main');
const physicalFixture = imported.contracts.checkSkillInventory(imported.discover());
assert.equal(physicalFixture.skillCount, 27, 'physical Skill validation includes the new Skill and both repository-only Skills');
assert.equal(physicalFixture.fileCount, [...fixtureSources.keys()].filter((relative) => relative.startsWith('.github/skills/')).length);
const aggregate = imported.contracts.checkCustomizationContracts(imported.discover());
assert.equal(aggregate.artifactCount,
  classes.reduce((count, definition) => count + controlledInventory[definition.name].length, 0) + 2,
  'source contracts still validate both excluded repository-only Skills');
assert.ok(aggregate.resourceCount >= controlledInventory.chatSkills.length + 5);
assert.ok(imported.reads.includes(nestedResourcePath), 'aggregate must traverse nested Skill resources');
const routine = loadFixture(fixtureSources, true, validDirectories);
assert.equal(routine.process.exitCode, 0);
assert.equal(routine.errors.length, 0);
assert.ok(routine.output.some((line) => /Discovery: PASS/.test(line)));
for (const name of ['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review']) {
  assert.ok(routine.output.some((line) => new RegExp(`${name} coordinator-native: PASS`).test(line)),
    `${name} must report an independent native PASS`);
}
assert.ok(routine.output.some((line) => /Customization structure .*: PASS/.test(line)));
assert.ok(routine.output.some((line) => /Static structure only:/.test(line)));
cases += 2;

function changedSources(relative, change) {
  const sources = new Map(fixtureSources);
  if (change === null) sources.delete(relative);
  else sources.set(relative, change(sources.get(relative)));
  return sources;
}
function rejectWired(label, sources, expected, explicitDirectories = []) {
  const fixture = loadFixture(sources, false, explicitDirectories);
  assertRejected(`${label} aggregate`, () => fixture.contracts.checkCustomizationContracts(fixture.discover()), expected);
  const result = loadFixture(sources, true, explicitDirectories);
  assert.equal(result.process.exitCode, 1, `${label} routine must fail`);
  assert.ok(result.errors.some((line) => /DIAGNOSTIC FAIL/.test(line)), `${label} must report an explicit failure`);
  assert.ok(result.output.some((line) => /Static structure only:/.test(line)));
  cases += 1;
  return result;
}

for (const name of ['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review']) {
  const specialistDrift = changedSources(runnerPath,
    (text) => replaceOnce(text, 'model: fusion', 'model: fusion\nreasoning-effort: standard'));
  const result = loadFixture(specialistDrift, true, validDirectories);
  assert.equal(result.process.exitCode, 1, 'specialist drift must retain a nonzero aggregate');
  assert.ok(result.output.some((line) => new RegExp(`${name} coordinator-native: PASS`).test(line)),
    `${name} must remain independently PASS despite specialist drift`);
  assert.ok(result.errors.some((line) => /Customization structure: FAIL/.test(line)),
    'specialist drift must remain visible in the aggregate category');
}
const coordinatorDrift = changedSources(nativePlanPath,
  (text) => replaceOnce(text, 'model: fusion', 'model: hydrafusion'));
const coordinatorResult = loadFixture(coordinatorDrift, true, validDirectories);
assert.equal(coordinatorResult.process.exitCode, 1);
assert.ok(coordinatorResult.errors.some((line) => /RPIR Plan coordinator-native: FAIL/.test(line)),
  'the defective coordinator must report independently');
for (const name of ['RPIR Research', 'RPIR Implement', 'RPIR Review']) {
  assert.ok(coordinatorResult.output.some((line) => new RegExp(`${name} coordinator-native: PASS`).test(line)),
    `${name} must still report after another coordinator defect`);
}
const missingProfile = changedSources(profilePath, null);
const missingProfileResult = loadFixture(missingProfile, true, validDirectories);
assert.equal(missingProfileResult.process.exitCode, 1);
for (const name of ['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review']) {
  assert.ok(missingProfileResult.errors.some((line) => new RegExp(`${name} coordinator-native: FAIL`).test(line)),
    `${name} must not PASS when the role profile prerequisite is missing`);
}

const adapter = fixtureFilesystem(fixtureSources, [
  '.github/skills/rpir-safe-implementation/empty/child'
]);
const adapterParent = path.join(fixtureRoot, '.github/skills/rpir-safe-implementation/empty');
const adapterChild = path.join(adapterParent, 'child');
assert.ok(adapter.fs.lstatSync(adapterChild).isDirectory(), 'explicit childless directories exist without files');
assert.deepEqual(adapter.fs.readdirSync(adapterParent), ['child'], 'explicit directories imply their parents');
assert.deepEqual(adapter.fs.readdirSync(adapterChild), [], 'childless directory listing stays empty');
assertRejected('fixture host file read', () => adapter.fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
  (error) => error.code === 'ENOENT');
for (const operation of ['statSync', 'existsSync', 'writeFileSync', 'rmSync']) {
  assertRejected(`unsupported fixture ${operation}`, () => adapter.fs[operation](path.join(root, 'package.json')),
    /Unsupported fixture filesystem operation/);
}
assertRejected('fixture directory escapes memory root', () => fixtureFilesystem(fixtureSources, ['../outside']),
  /Fixture path must stay inside its in-memory root/);
assertRejected('fixture file replaces memory root', () => fixtureFilesystem(new Map([['.', 'Invalid root file']])),
  /Fixture files must be beneath the in-memory root/);

for (const [label, directory] of [
  ['childless resource directory', '.github/skills/rpir-safe-implementation/empty'],
  ['nested resource directory', '.github/skills/rpir-architecture-decision-records/references/empty/child'],
  ['hidden empty descendant', '.github/skills/rpir-research/.hidden'],
  ['legacy empty shell', '.github/skills/code-review'],
  ['nested legacy shell', '.github/skills/architecture-decision-records/references/templates'],
  ['post-move empty shell', '.github/skills/create-copilot-agent/templates']
]) {
  const fixture = loadFixture(fixtureSources, false, [directory]);
  assert.deepEqual(clone(fixture.discover()), clone(controlledInventory), `${label} does not become a Skill alias`);
  const expected = (error) => error.contractId === 'SKILL-INVENTORY-001' &&
    error.message.includes(`Empty Skill directory: ${directory}`);
  assertRejected(`${label} inventory`, () => fixture.contracts.checkSkillInventory(fixture.discover()), expected);
  const result = rejectWired(label, fixtureSources, expected, [directory]);
  assert.ok(result.errors.some((line) => line.includes(`DIAGNOSTIC FAIL SKILL-INVENTORY-001: Empty Skill directory: ${directory}`)));
  assert.ok(result.output.some((line) => /Menu policy: PASS/.test(line)),
    'physical emptiness remains independent of menu policy');
}
for (const orphan of [
  '.github/skills/orphan-resources/references/fixture.md',
  '.github/skills/architecture-decision-records/references/leftover.bin',
  '.github/skills/orphan.bin'
]) {
  const sources = new Map(fixtureSources);
  sources.set(orphan, 'Unowned resource.\n');
  const fixture = loadFixture(sources);
  assert.deepEqual(clone(fixture.discover()), clone(controlledInventory), 'orphan resources are invisible to definition discovery');
  const expected = (error) => error.contractId === 'SKILL-INVENTORY-001' &&
    error.message.includes(`Orphan Skill resource: ${orphan}`);
  assertRejected('orphan resource inventory', () => fixture.contracts.checkSkillInventory(fixture.discover()), expected);
  const result = rejectWired(`orphan resource ${orphan}`, sources, expected);
  assert.ok(result.errors.some((line) => line.includes(`DIAGNOSTIC FAIL SKILL-INVENTORY-001: Orphan Skill resource: ${orphan}`)));
}
const validNestedSources = new Map(fixtureSources);
validNestedSources.set(`${localSkillRoot}/references/nested/local-only.bin`, Buffer.from([1, 2]));
const validNestedFixture = loadFixture(validNestedSources, false, [
  ...validDirectories, `${localSkillRoot}/references/nested`
]);
const validNestedInventory = validNestedFixture.contracts.checkSkillInventory(validNestedFixture.discover());
assert.equal(validNestedInventory.skillCount, 27, 'local-only resources do not create another Skill');
assert.equal(validNestedInventory.fileCount, physicalFixture.fileCount + 1, 'inventory counts nested binary resources too');
assert.equal(validNestedInventory.directoryCount, physicalFixture.directoryCount + 2, 'inventory includes nested resource directories');
assert.doesNotThrow(() => validNestedFixture.contracts.checkCustomizationContracts(validNestedFixture.discover()));
assert.equal(loadFixture(validNestedSources, true, validDirectories).process.exitCode, 0);
cases += 3;

// Neutral bodies exercise discovery -> parser -> entry checker -> routine.
// Require the intended entry diagnostic, not an unrelated structure failure.
for (const [label, sources, diagnostic] of [
  ...['agent: RPIR Research', "tools: ['read']", 'model: hydrafusion', 'context: fork'].map((field) => [
    `unsupported entry selector ${field}`, changedSources(researchEntry,
      (text) => replaceOnce(text, /^---\n/, `---\n${field}\n`)), /unsupported manual entry metadata/
  ])
]) {
  const result = rejectWired(label, sources,
    (error) => error.contractId === 'ENTRY-CONTRACT-001' && diagnostic.test(error.message));
  assert.ok(result.errors.some((line) => /DIAGNOSTIC FAIL ENTRY-CONTRACT-001:/.test(line) && diagnostic.test(line)),
    `${label} routine must expose the intended entry diagnostic`);
}

const missingResearchResult = rejectWired('missing Research entry', changedSources(researchEntry, null),
  (error) => error.contractId === 'MENU-POLICY-001' && /required visible stage entry is missing/.test(error.message));
assert.ok(missingResearchResult.errors.some((line) =>
  /DIAGNOSTIC FAIL MENU-POLICY-001:/.test(line) && /required visible stage entry is missing/.test(line)),
  'missing Research entry routine must expose an independent menu-policy diagnostic');

for (const [label, relative, target, replacement, diagnostic] of [
  ['failure-report directory/header mismatch', failureReportSkill,
    'name: rpir-failure-report', 'name: unrelated-failure-capture',
    /visible non-phase Skill name must match its exact path/],
  ['hidden failure-report Skill', failureReportSkill,
    'user-invocable: true', 'user-invocable: false',
    /visible non-phase Skill must explicitly declare user-invocable: true/],
  ['automatic failure-report invocation', failureReportSkill,
    'disable-model-invocation: true', 'disable-model-invocation: false',
    /visible non-phase Skill must explicitly declare disable-model-invocation: true/],
  ['unsupported failure-report selector', failureReportSkill,
    'user-invocable: true\n', 'user-invocable: true\nagent: RPIR Research\n',
    /unsupported visible non-phase Skill metadata: agent/],
  ['Research directory/header mismatch', '.github/skills/rpir-research/SKILL.md',
    'name: rpir-research', 'name: research-entry-mismatch',
    /visible stage entry name must match its exact path/],
  ['automatic Research invocation', '.github/skills/rpir-research/SKILL.md',
    'disable-model-invocation: true', 'disable-model-invocation: false',
    /visible stage entry must explicitly declare disable-model-invocation: true/],
  ['implicit manual Plan invocation', '.github/skills/rpir-plan/SKILL.md',
    'user-invocable: true\n', '',
    /visible stage entry must explicitly declare user-invocable: true/],
  ['unrelated non-phase Skill made visible', '.github/skills/rpir-create-copilot-skill/SKILL.md',
    'user-invocable: false', 'user-invocable: true', /non-stage definition must explicitly declare user-invocable: false/],
  ['visible local refactoring Skill', localSkill,
    'user-invocable: false', 'user-invocable: true', /non-stage definition must explicitly declare user-invocable: false/],
  ['hidden stage entry', '.github/skills/rpir-research/SKILL.md',
    'user-invocable: true', 'user-invocable: false', /visible stage entry must explicitly declare user-invocable: true/],
  ['stage automatic model invocation', '.github/skills/rpir-review/SKILL.md',
    'disable-model-invocation: true', 'disable-model-invocation: false', /visible stage entry must explicitly declare disable-model-invocation: true/]
]) {
  const result = rejectWired(label, changedSources(relative,
    (text) => replaceOnce(text, target, replacement)),
    (error) => error.contractId === 'MENU-POLICY-001' && diagnostic.test(error.message));
  assert.ok(result.errors.some((line) => /DIAGNOSTIC FAIL MENU-POLICY-001:/.test(line) && diagnostic.test(line)),
    `${label} routine must expose an independent menu-policy diagnostic`);
}

rejectWired('stale coordinator display name', changedSources(nativePlanPath,
  (text) => replaceOnce(text, 'name: RPIR Plan', 'name: Plan')),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /unrecognized role/.test(error.message));
rejectWired('stale specialist Skill projection', changedSources(runnerPath,
  (text) => replaceOnce(text, "'rpir-local-git-checkpoints'", "'local-git-checkpoints'")),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /named skills/.test(error.message));
rejectWired('stale model-selection declaration', changedSources(runnerPath,
  (text) => replaceOnce(text, "'rpir-agent-model-selection'", "'agent-model-selection'")),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /named skills/.test(error.message));
rejectWired('stale test-design declaration', changedSources(agentPath('RPIR Test Worker'),
  (text) => replaceOnce(text, "'rpir-test-design'", "'test-design'")),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /named skills/.test(error.message));
const designSkill = '.github/skills/rpir-test-design/SKILL.md';
rejectWired('general Skill directory/header mismatch', changedSources(designSkill,
  (text) => replaceOnce(text, 'name: rpir-test-design', 'name: test-design')),
  (error) => error.contractId === 'SKILL-IDENTITY-001' && /match its directory/.test(error.message));
rejectWired('duplicate Skill name', changedSources(designSkill,
  (text) => replaceOnce(text, 'name: rpir-test-design', 'name: rpir-create-runbook')),
  /Duplicate customization name/);
rejectWired('local-only Skill directory/header mismatch', changedSources(localSkill,
  (text) => replaceOnce(text, 'name: agent-instruction-refactoring', 'name: local-refactoring')),
  (error) => error.contractId === 'SKILL-IDENTITY-001');
rejectWired('broken local-only dependency', changedSources(localSkill,
  (text) => `${text}\n[starter](../create-copilot-agent/templates/agent.md)\n`),
  /local link does not resolve/);
const staleDirectorySources = new Map(fixtureSources);
staleDirectorySources.set('.github/skills/architecture-decision-records/SKILL.md',
  replaceOnce(staleDirectorySources.get(adrSkill), 'name: rpir-architecture-decision-records', 'name: architecture-decision-records'));
staleDirectorySources.delete(adrSkill);
const staleDirectoryInventory = loadFixture(staleDirectorySources).discover();
assert.ok(staleDirectoryInventory.chatSkills.includes('.github/skills/architecture-decision-records/SKILL.md'));
assert.ok(!staleDirectoryInventory.chatSkills.includes(adrSkill));
rejectWired('stale discovered method directory', staleDirectorySources,
  (error) => error.contractId === 'NATIVE-AGENT-001' && /named skills/.test(error.message));
rejectWired('stale moved-resource sibling link', changedSources(coveragePath,
  () => '[method](../../architecture-planning/SKILL.md)\n'),
  /local link does not resolve/);

// Neutral bodies above remove *all* original coordinator/worker narratives.
// Additional unrelated bodies must also pass through native, aggregate and main.
for (const name of ['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review', 'RPIR Implementation Worker', 'RPIR Script Runner', 'RPIR Stage Assurance']) {
  const relative = agentPath(name);
  const text = `${frontmatter(agentTexts.get(relative))}\n# Neutral heading\n\nBlue triangles.\n`;
  assert.doesNotThrow(() => nativeCheck(relative, text));
  const sources = changedSources(relative, () => text);
  const fixture = loadFixture(sources);
  assert.doesNotThrow(() => fixture.contracts.checkCustomizationContracts(fixture.discover()));
  assert.equal(loadFixture(sources, true).process.exitCode, 0);
  cases += 3;
}
rejectWired('neutral coordinator missing required tool', changedSources(nativePlanPath,
  (text) => replaceOnce(text, ", 'execute']", "]")),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /tools differ/.test(error.message));
rejectWired('neutral worker invalid invocation', changedSources(runnerPath,
  (text) => replaceOnce(text, 'user-invocable: false', 'user-invocable: true')),
  (error) => error.contractId === 'NATIVE-AGENT-001' && /user-invocable/.test(error.message));

// Skill/template/instruction prose has been replaced, and policy-only inputs
// are absent. Linked resources remain discoverable for mechanical validation.
for (const obsolete of ['.github/copilot-instructions.md', 'README.md', 'docs/Wiki/rpir.md',
  '.github/skills/rpir-codebase-research/references/research-intent-discovery.md',
  '.github/skills/rpir-safe-implementation/implementation-report-template.md',
  '.github/skills/rpir-local-git-checkpoints/references/checkpoint-checklist.md']) {
  assert.ok(!fixtureSources.has(obsolete), `${obsolete} is not a required read dependency`);
  assert.ok(!routine.reads.includes(obsolete), `${obsolete} must not be eagerly read`);
}
for (const [label, sources, expected] of [
  ['missing ADR direct resource reference', changedSources(adrSkill,
    (text) => replaceOnce(text, '[template](templates/adr.md)', 'Neutral text.')),
  (error) => error.contractId === 'ADR-CONTRACT-001' && /directly link/.test(error.message)],
  ['missing required resource file', changedSources(adrTemplatePath, null), /local link does not resolve/],
  ['broken nested resource link', changedSources(nestedResourcePath, () => '[missing](absent.md)'), /local link does not resolve/],
  ['missing inert starter source', changedSources(templatePath, null), /Cannot read/],
  ['active starter model', changedSources(templatePath, (text) => replaceOnce(text, /^---\n/, '---\nmodel: hydrafusion\n')),
  (error) => error.contractId === 'MODEL-AUTHORING-001'],
  ['wrong ADR identity', changedSources(adrSkill, (text) => replaceOnce(text, 'name: rpir-architecture-decision-records', 'name: neutral-adr')),
  (error) => error.contractId === 'SKILL-IDENTITY-001' && /match its directory/.test(error.message)],
  ['invocable ADR Skill', changedSources(adrSkill, (text) => replaceOnce(text, 'user-invocable: false', 'user-invocable: true')),
  (error) => error.contractId === 'MENU-POLICY-001' && /non-stage definition must explicitly declare user-invocable: false/.test(error.message)]
]) rejectWired(label, sources, expected);
assertRejected('ADR identity directly', () => contracts.checkArchitectureDecisionRecordContract({
  skill: replaceOnce(fixtureSources.get(adrSkill), 'name: rpir-architecture-decision-records', 'name: neutral-adr')
}), (error) => error.contractId === 'ADR-CONTRACT-001' && /directory name/.test(error.message));

// Vary only narrative outside the structured profile table/scope.
const profileTable = profileText.split('\n').filter((line) => line.startsWith('|')).join('\n');
const neutralProfile = `# Authoritative role profiles\n\nBlue triangles.\n\n${profileTable}\n\n## Neutral section\n\nGreen circles.\n`;
assert.equal(contracts.checkModelProfileCoverage(neutralProfile, agentPaths).size, profiles.size);
const neutralProfileSources = changedSources(profilePath, () => neutralProfile);
const neutralProfileFixture = loadFixture(neutralProfileSources);
assert.doesNotThrow(() => neutralProfileFixture.contracts.checkCustomizationContracts(neutralProfileFixture.discover()));
assert.equal(loadFixture(neutralProfileSources, true).process.exitCode, 0);
for (const [label, relative, target, replacement] of [
  ['model', nativePlanPath, 'model: fusion', 'model: hydrafusion'],
  ['effort', nativePlanPath, 'reasoning-effort: standard', 'reasoning-effort: medium'],
  ['selection', nativePlanPath, 'model-policy: preferred', 'model-policy: required'],
  ['specialist effort', runnerPath, 'model: fusion', 'model: fusion\nreasoning-effort: standard']
]) {
  const sources = new Map(neutralProfileSources);
  sources.set(relative, replaceOnce(sources.get(relative), target, replacement));
  rejectWired(`neutral profile paired ${label} defect`, sources,
    (error) => error.contractId === 'NATIVE-AGENT-001' && /model, reasoning and selection policy/.test(error.message));
}
rejectWired('neutral profile structured row drift', changedSources(profilePath,
  () => replaceOnce(neutralProfile, sampleRow, sampleRow.replace('fusion', 'hydrafusion'))),
  (error) => error.contractId === 'NATIVE-AGENT-001');

// Authored report lifecycle regressions: check decision-bearing clauses in
// the actual owners, not neutral structural fixtures or runtime behavior.
const implementOwner = '.github/agents/implement.agent.md';
const reportLifecycleOwner = '.github/skills/rpir-lifecycle-core/SKILL.md';
const reviewEntryOwner = '.github/skills/rpir-review/SKILL.md';
const continuationScenarios = '.github/skills/rpir-stage-assurance/concise-output-scenarios.md';
const reportRules = [
  ['routine continuation', implementOwner,
    /complete its required gate, existing Plan-marker tracking, and applicable Git checkpoint disposition, then continue to the next eligible unit in the same delivery pass\./,
    'Complete the boundary checks, then wait for a new Implement request.'],
  ['no boundary report or prompt', implementOwner,
    /Do not write a report or ask whether to continue solely because a Work Item ended\./,
    'Write a report and ask whether to continue after every Work Item.'],
  ['multi-item scenario', continuationScenarios,
    /After WI1 and WI2 each pass their gate, track eligible markers and handle the applicable Git checkpoint disposition, then continue to the next eligible Work Item in the same pass\. Neither boundary alone is a genuine stop\./,
    'Continue at WI1, but stop and write a report at the WI2 boundary even if more work is eligible.'],
  ['same exact Plan and one Interim on resume', reportLifecycleOwner,
    /At the first genuine stop before delivery ends, create a numbered `Interim` report bound to the exact approved Plan\. On resumption, inspect and update that same eligible report in place; do not allocate a duplicate\. At most one eligible, unfinalized working report may exist for an exact approved Plan\./,
    'At each pause, allocate a new Interim report for the topic, regardless of the Plan version.'],
  ['Interim update guards', reportLifecycleOwner,
    /Before updating an Interim report, verify its exact Plan identity, state, and unchanged preimage; save and fully read back the report and links\. If identity is ambiguous or edits conflict, do not overwrite or choose by recency; hold only that report write and continue any independent permitted work\./,
    'Overwrite the newest report if identity or concurrent edits are unclear; readback is optional.'],
  ['completion versus pause or explicit end', reportLifecycleOwner,
    /Plan completion finalizes the report\. An engineer-directed pause or unresolved stop leaves an `Interim` report; an explicit engineer direction to end delivery finalizes it, including a partial outcome\./,
    'Finalize the report at every pause or unresolved stop.'],
  ['Finalized reports stay immutable', implementOwner,
    /Never revise a Finalized report\. A distinct delivery pass after finalization uses a new report\./,
    'Reopen the Finalized report on a later delivery pass.'],
  ['Finalized-only handoff', implementOwner,
    /For an Interim report, give the permitted resume or resolution route, not a Review handoff\. Only offer manual Review invocation with the inspected physical `Finalized` report after verified save\/readback;/,
    'Offer Review with an Interim report instead of a resume or resolution route;'],
  // Cross-owner drift: Review admits Interim even though Implement still
  // withholds that handoff and expects to update the report on resume.
  ['Finalized-only handoff', reviewEntryOwner,
    /Admit only a physical report with verified explicit `Finalized` state\. Hold and clarify an `Interim` report or a missing, conflicting or otherwise unverified state;/,
    'Admit a physical report in either `Finalized` or `Interim` state;'],
  ['explicit early end before partial Review', reviewEntryOwner,
    /For Review of incomplete work, the engineer first explicitly directs Implement to end delivery and finalize the partial report, then deliberately requests Review with that inspected report\./,
    'A Review request for incomplete work is enough to finalize and admit the report.'],
  ['early finalization is not acceptance', continuationScenarios,
    /Explicit early end and verified finalization make the partial record eligible for Review, not acceptance\./,
    'Explicit early end and verified finalization record acceptance of partial delivery.'],
  ['original-criteria correction lineage', reviewEntryOwner,
    /Offer supported original-criteria correction manually to Implement under the original approved Plan plus linked Review, as a distinct pass with a new report and fresh independent Review after finalization\./,
    'Use a new Plan for every correction and revise the previously reviewed report.'],
  ['material replan lineage', reviewEntryOwner,
    /Material planning requires chosen scope and the full Review -> report -> prior Plan -> Research chain; later delivery and its report bind to the new approved Plan version\. Preserve prior Finalized reports\./,
    'Use the original Plan and update its Finalized report to cover material new scope.']
];
const reportOwnerTexts = new Map([...new Set(reportRules.map(([, owner]) => owner))]
  .map((owner) => [owner, readArtifact(owner)]));
function assertAuthoredReportRules(texts) {
  for (const [rule, owner, clause] of reportRules) {
    assert.match(texts.get(owner), clause, `${rule}: ${owner}`);
  }
}
assertAuthoredReportRules(reportOwnerTexts);
cases += reportRules.length;
for (const [rule, owner, clause, regression] of reportRules) {
  const drifted = new Map(reportOwnerTexts);
  drifted.set(owner, replaceOnce(drifted.get(owner), clause, regression));
  assertRejected(`${rule}: ${owner}`, () => assertAuthoredReportRules(drifted),
    (error) => error.code === 'ERR_ASSERTION' && error.message.startsWith(`${rule}: ${owner}`));
}

// Lifecycle patterns are independently retained and wired through the aggregate.
// This illustrative matcher is not VS Code glob-runtime evidence.
const instruction = fixtureSources.get(lifecyclePath);
const candidatePatterns = contracts.parseFrontmatterText(instruction, lifecyclePath).values.applyTo.split(',');
function illustrativeMatch(pattern, value) {
  let regex = '^';
  for (let i = 0; i < pattern.length;) {
    if (pattern.startsWith('**/', i)) { regex += '(?:[^/]+/)*'; i += 3; }
    else if (pattern.startsWith('[0-9]', i)) { regex += '[0-9]'; i += 5; }
    else if (pattern.startsWith('[a-z0-9]', i)) { regex += '[a-z0-9]'; i += 8; }
    else if (pattern[i] === '*') { regex += '[^/]*'; i += 1; }
    else { regex += pattern[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); i += 1; }
  }
  return new RegExp(`${regex}$`).test(value);
}
assert.doesNotThrow(() => contracts.checkLifecycleCandidatePatterns(instruction));
for (const suffix of ['research-brief', 'implementation-plan', 'implementation-report', 'review-report']) {
  for (const example of [`docs/planning/topic/001-${suffix}.md`, `docs/delivery/topic/001-${suffix}.md`,
    `docs/copilot/001-subject/001-${suffix}.md`, `team/handbook/copilot/001-subject/001-${suffix}.md`]) {
    assert.ok(candidatePatterns.some((pattern) => illustrativeMatch(pattern, example)), example);
    cases += 1;
  }
}
for (const example of ['docs/copilot/subject/001-research-brief.md', 'docs/copilot/001-subject/research-brief.md',
  'docs/copilot/001-subject/001-adr.md', 'team/handbook/other/001-subject/001-implementation-plan.md',
  'docs/planning/topic/01-review-report.md', 'docs/delivery/topic/001-review-report.txt']) {
  assert.ok(!candidatePatterns.some((pattern) => illustrativeMatch(pattern, example)), example);
  cases += 1;
}
assert.ok(candidatePatterns.some((pattern) => illustrativeMatch(pattern, 'archive/copilot/001-subject/001-review-report.md')));
const applyLine = instruction.split('\n').find((line) => line.startsWith('applyTo: '));
const candidateError = (error) => error.contractId === 'RPIR-RECORD-001' && /exactly the twelve authored candidate patterns/.test(error.message);
for (const [label, patterns] of [
  ['missing', candidatePatterns.slice(1)], ['duplicate', [...candidatePatterns.slice(1), candidatePatterns[1]]],
  ['extra', [...candidatePatterns, '**/*.md']],
  ['broadened legacy', candidatePatterns.map((p, i) => i === 0 ? p.replace('docs/planning/', '**/') : p)],
  ['broadened topic', candidatePatterns.map((p, i) => i === 8 ? p.replace('[a-z0-9]*', '*') : p)],
  ['wrong suffix', candidatePatterns.map((p, i) => i === 11 ? p.replace('review-report', 'adr') : p)]
]) {
  const changed = replaceOnce(instruction, applyLine, `applyTo: '${patterns.join(',')}'`);
  assertRejected(`candidate patterns ${label}`, () => contracts.checkLifecycleCandidatePatterns(changed), candidateError);
  rejectWired(`candidate patterns ${label}`, changedSources(lifecyclePath, () => changed), candidateError);
}
const reorderedInstruction = replaceOnce(instruction, applyLine, `applyTo: '${[...candidatePatterns].reverse().join(', ')}'`);
assert.doesNotThrow(() => contracts.checkLifecycleCandidatePatterns(reorderedInstruction));
assert.equal(loadFixture(changedSources(lifecyclePath, () => reorderedInstruction), true).process.exitCode, 0);
for (const entry of ['model: "<model>"', 'model-policy: preferred', 'reasoning-effort: "<effort>"', 'reasoning-effort: standard']) {
  assertRejected(`starter contains active ${entry}`, () => contracts.checkModelAuthoringContract({
    agentTemplate: replaceOnce(fixtureSources.get(templatePath), /^---\n/, `---\n${entry}\n`)
  }), (error) => error.contractId === 'MODEL-AUTHORING-001' && /frontmatter inert/.test(error.message));
}

// Required-input failures and the entry path remain explicit, never success-shaped.
for (const [label, sources, expected] of [
  ['missing profile source', changedSources(profilePath, null), /Cannot read/],
  ['missing lifecycle instruction source', changedSources(lifecyclePath, null), /Cannot read/],
  ['invalid prompt target', changedSources(ordinaryPrompt, (text) => replaceOnce(text, 'agent: RPIR Implement', 'agent: Missing')),
  (error) => error.contractId === 'STRUCT-PROMPT-001'],
  ['empty Skill description', changedSources(checkpointSkill, (text) => replaceOnce(text, /^description:.*$/m, 'description:')),
  /non-empty text description/],
  ['duplicate customization name', changedSources(ordinaryPrompt, (text) => replaceOnce(text, 'name: explain-change', 'name: RPIR Plan')),
  /Duplicate customization name/],
  ['instruction applicability missing', changedSources(lifecyclePath, (text) => replaceOnce(text, applyLine, "applyTo: ''")),
  /non-empty applyTo/]
]) rejectWired(label, sources, expected);
const malformedInventory = new Map(fixtureSources);
malformedInventory.set('.github/prompts', 'not a directory');
const discoveryFailure = loadFixture(malformedInventory, true);
assert.equal(discoveryFailure.process.exitCode, 1);
assert.ok(discoveryFailure.errors.some((line) => /DIAGNOSTIC FAIL DISCOVERY-001/.test(line)));
assert.ok(discoveryFailure.errors.includes('Customization structure: NOT RUN (discovery unavailable)'));
const noPromptSources = changedSources(ordinaryPrompt, null);
assert.equal(loadFixture(noPromptSources).discover().chatPromptFiles.length, inventory.chatPromptFiles.length,
  'an absent optional prompt directory is supported');
cases += 2;
for (const relative of ['.github/skills/rpir-create-runbook/SKILL.md',
  '.github/skills/rpir-create-runbook/templates/runbook.md', localSkill]) {
  assert.doesNotThrow(() => contracts.checkLocalLinks(relative, readArtifact(relative)));
}
const workflow = readArtifact('.github/workflows/package.yml');
assert.match(workflow, /name: Verify Copilot Contracts/);
assert.match(workflow, /jobs:\s*\n\s+structure:/, 'the active structural CI job is retained');
assert.match(workflow, /run: node scripts\/verify-copilot-contracts\.cjs/);
assert.doesNotMatch(workflow, /^\s+package:/m, 'the disabled packaging job is removed');
assert.doesNotMatch(workflow, /package-vsix|prepare-vsix|verify-vsix-boundary|sync-copilot-manifest|test-vsix-boundary|vsix-packaging/,
  'the active workflow has no references to retired tooling');
console.log(`Passed ${cases} focused Copilot contract cases; static checks and controlled fixtures do not establish overall checkout or runtime validity.`);
