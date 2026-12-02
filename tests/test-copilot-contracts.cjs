'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const contracts = require('../scripts/verify-copilot-contracts.cjs');
const { classes, discover, distributionInventory, root } = require('../scripts/discover-copilot-artifacts.cjs');
const { desiredManifest, differences } = require('../scripts/sync-copilot-manifest.cjs');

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

const inventory = discover();
const sourceManifest = JSON.parse(readArtifact('package.json'));
// Distribution parity below checks the actual manifest. Controlled model
// projections remain fixture-only and do not conceal checkout model drift.
const manifest = desiredManifest(sourceManifest, inventory);
const agentPaths = inventory.chatAgents;
const profilePath = '.github/skills/rpir-agent-model-selection/references/role-profiles.md';
const profileText = readArtifact(profilePath);
const profiles = contracts.checkModelProfileCoverage(profileText, agentPaths);
const expectedProfiles = {
  'architecture-analyst': 'hydrafusion', 'codebase-investigator': 'hydrafusion',
  'correctness-reviewer': 'hydrafusion', 'domain-investigator': 'hydrafusion',
  'feasibility-investigator': 'hydrafusion', 'implement': 'fusion',
  'implementation-worker': 'hydrafusion', 'maintainability-reviewer': 'hydrafusion',
  'plan': 'fusion', 'requirements-analyst': 'hydrafusion',
  'research': 'fusion', 'review': 'fusion',
  'script-runner': 'hydrafusion', 'security-reviewer': 'hydrafusion',
  'stage-assurance': 'hydrafusion', 'test-strategist': 'hydrafusion',
  'test-worker': 'hydrafusion', 'validation-worker': 'hydrafusion'
};
for (const [name, model] of Object.entries(expectedProfiles)) {
  assert.deepEqual(profiles.get(`${name}.agent.md`), {
    model, reasoningPolicy: model === 'fusion' ? 'Standard; authored override' : 'Fusion-managed; no authored override',
    selectionPolicy: model === 'fusion' ? 'Preferred' : 'No authored override'
  }, `${name} allocation`);
}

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
  const header = frontmatter(readArtifact(relative))
    .replace(/^(?:model|model-policy|reasoning-effort):[^\n]*\n/gm, '');
  const fields = `model: ${expected.model}\n${coordinator ? 'reasoning-effort: standard\nmodel-policy: preferred\n' : ''}`;
  return [relative, replaceOnce(header, /^---\n/, `---\n${fields}`) + '\nNeutral fixture text.\n'];
}));
const agents = new Map([...agentTexts].map(([relative, text]) => [
  relative, contracts.parseFrontmatterText(text, relative)
]));
const agentNames = new Set([...agents.values()].map(({ values }) => values.name));
const nativeSkillNames = new Set(inventory.chatSkills.map((relative) =>
  contracts.parseFrontmatterText(readArtifact(relative), relative).values.name));
const nativeLock = JSON.parse(readArtifact('package-lock.json'));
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
assert.doesNotThrow(() => contracts.checkNativeSupportMetadata(sourceManifest, nativeLock));
for (const [label, manifestInput, lockInput] of [
  ['old manifest baseline', { ...sourceManifest, engines: { vscode: '^1.130.0' } }, nativeLock],
  ['missing lock baseline', sourceManifest, { packages: { '': {} } }]
]) assertRejected(label, () => contracts.checkNativeSupportMetadata(manifestInput, lockInput),
  (error) => error.contractId === 'NATIVE-SUPPORT-001');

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
for (const relative of agentPaths.filter((entry) => expectedProfiles[path.posix.basename(entry, '.agent.md')] === 'hydrafusion')) {
  for (const field of ['model-policy: preferred', 'reasoning-effort: standard']) {
    assertRejected(`${relative} specialist policy spill: ${field}`, () => projectSerialized(relative, serializedProjection(relative, field), profiles),
      (error) => error.contractId === 'MODEL-PROJECTION-001');
  }
  const row = `| \`${path.posix.basename(relative)}\` | \`hydrafusion\` | Fusion-managed; no authored override | No authored override |`;
  for (const changed of [row.replace('hydrafusion', 'fusion'), row.replace('No authored override |', 'Preferred |'),
    row.replace('Fusion-managed; no authored override', 'Standard; authored override')]) {
    assertRejected(`${relative} specialist profile spill`, () => contracts.checkModelProfileCoverage(replaceOnce(profileText, row, changed), agentPaths),
      (error) => error.contractId === 'MODEL-PROFILE-001');
  }
}
assertRejected('missing model projection', () => projectSerialized(projectionPath,
  agentTexts.get(projectionPath).replace(/^model: [^\n]*\n/m, ''), profiles),
  (error) => error.contractId === 'MODEL-PROJECTION-001');
for (const [label, field] of [
  ['empty', 'model:'], ['wrong scalar', "model: 'fusion'"],
  ['fallback list', "model: ['hydrafusion', 'fusion']"], ['alias', 'model: *fusion']
]) assertRejected(`${label} model projection`, () => projectSerialized(projectionPath,
  agentTexts.get(projectionPath).replace(/^model: [^\n]*$/m, field), profiles),
  (error) => error.contractId === 'MODEL-PROJECTION-001');
const sampleRow = '| `validation-worker.agent.md` | `hydrafusion` | Fusion-managed; no authored override | No authored override |';
for (const [label, text, paths, diagnostic] of [
  ['missing profile', replaceOnce(profileText, sampleRow, ''), agentPaths, /Missing model profile/],
  ['duplicate profile', replaceOnce(profileText, sampleRow, `${sampleRow}\n${sampleRow}`), agentPaths, /Duplicate model profile/],
  ['orphan profile', `${profileText}\n| ` + '`orphan.agent.md` | `hydrafusion` | Fusion-managed; no authored override | No authored override |\n', agentPaths, /Orphan model profile/],
  ['invalid model', replaceOnce(profileText, sampleRow, sampleRow.replace('hydrafusion', 'unsupported-model')), agentPaths, /Unsupported model profile row/],
  ['unquoted duplicate profile', replaceOnce(profileText, sampleRow, `${sampleRow}\n| validation-worker.agent.md | \`hydrafusion\` | Fusion-managed; no authored override |`), agentPaths, /Unsupported model profile row/],
  ['unquoted orphan profile', `${profileText}\n| orphan.agent.md | \`hydrafusion\` | Fusion-managed |\n`, agentPaths, /Unsupported model profile row/],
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

// Full repository discovery includes the sole local-only Skill. All exported
// distribution consumers must exclude only that exact identity and payload.
const localSkill = '.github/skills/agent-instruction-refactoring/SKILL.md';
const localSkillRoot = path.posix.dirname(localSkill);
const inventoryPreimage = clone(inventory);
const distributed = distributionInventory(inventory);
assert.equal(inventory.chatSkills.length, 24);
assert.equal(distributed.chatSkills.length, 23);
assert.ok(inventory.chatSkills.includes(localSkill));
assert.ok(!distributed.chatSkills.includes(localSkill));
assert.deepEqual(inventory, inventoryPreimage, 'distribution projection must not mutate discovery');
assert.deepEqual(distributionInventory(distributed), distributed, 'distribution projection is idempotent');
assert.deepEqual(distributionInventory({
  ...inventory, chatSkills: [localSkill, '.github/skills/another-unprefixed-skill/SKILL.md',
    '.github/skills/agent-instruction-refactoring-extra/SKILL.md']
}).chatSkills, ['.github/skills/another-unprefixed-skill/SKILL.md',
  '.github/skills/agent-instruction-refactoring-extra/SKILL.md'], 'exclusion is exact, not prefix-based');
assert.ok(inventory.chatSkills.every((entry) => entry.endsWith('/SKILL.md') && fs.statSync(path.join(root, entry)).isFile()));
assert.deepEqual(manifest.contributes.chatSkills.map((entry) => entry.path), distributed.chatSkills);
assert.deepEqual(manifest.files.filter((entry) => entry.startsWith('.github/skills/')),
  distributed.chatSkills.map((entry) => path.posix.dirname(entry)));
assert.deepEqual(differences(manifest, inventory), [], 'the generated manifest projection must be idempotent');
assert.doesNotThrow(() => contracts.checkManifestParity(manifest, inventory));
assert.deepEqual(differences(sourceManifest, inventory), [], 'actual manifest must be synchronized');
assert.doesNotThrow(() => contracts.checkManifestParity(sourceManifest, inventory), 'actual manifest parity');
assert.deepEqual(desiredManifest(manifest, inventory), manifest, 'synchronization is idempotent');
const skillHeaders = new Map(inventory.chatSkills.map((relative) => [
  relative, contracts.parseFrontmatterText(readArtifact(relative), relative)
]));
assert.doesNotThrow(() => contracts.checkSkillIdentities(inventory, skillHeaders));
assertRejected('duplicate Skill identity input', () => contracts.checkSkillIdentities({
  ...inventory, chatSkills: [inventory.chatSkills[0], inventory.chatSkills[0]]
}, skillHeaders), (error) => error.contractId === 'SKILL-IDENTITY-001' && /Duplicate Skill identity/.test(error.message));
const selectedRenames = [
  'plan', 'implement', 'review', 'remediate-review',
  'agent-question-resolution', 'architecture-decision-records', 'architecture-planning',
  'codebase-research', 'safe-implementation', 'code-review', 'local-git-checkpoints',
  'agent-model-selection', 'create-copilot-agent', 'create-copilot-instruction',
  'create-copilot-prompt', 'create-copilot-skill', 'create-runbook',
  'maintain-copilot-artifacts', 'test-design', 'wiki-maintenance'
];
const expectedDistributedNames = [...selectedRenames.map((name) => `rpir-${name}`),
  'rpir-lifecycle-core', 'rpir-stage-assurance', 'rpir-research'].sort();
assert.deepEqual(distributed.chatSkills.map((relative) => skillHeaders.get(relative).values.name),
  expectedDistributedNames, 'exact selected distributed identities');
assert.deepEqual([...skillHeaders.values()].map(({ values }) => values.name).sort(),
  ['agent-instruction-refactoring', ...expectedDistributedNames].sort(), 'exact repository identity set');
const manualNames = new Set(['rpir-research', 'rpir-plan', 'rpir-implement', 'rpir-review', 'rpir-remediate-review']);
for (const { values } of skillHeaders.values()) {
  assert.equal(values['user-invocable'],
    manualNames.has(values.name) ? 'true' : 'false',
    `${values.name} menu visibility`);
  assert.equal(Object.hasOwn(values, 'disable-model-invocation'), manualNames.has(values.name),
    `${values.name} preserves explicit versus omitted model-invocation metadata`);
}
assert.doesNotThrow(() => contracts.checkMenuPolicy(inventory, skillHeaders));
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
const actualPayload = contracts.skillMarkdownResources(inventory);
assert.equal(actualPayload.length, 49, 'all repository payload files remain discoverable');
for (const relative of [...inventory.chatAgents, ...inventory.chatInstructions, ...actualPayload]) {
  assert.doesNotThrow(() => contracts.checkLocalLinks(relative, readArtifact(relative)), `actual links in ${relative}`);
}
for (const oldName of selectedRenames) {
  const name = `rpir-${oldName}`;
  const relative = `.github/skills/${name}/SKILL.md`;
  assert.ok(inventory.chatSkills.includes(relative), `${name} is discovered`);
  assert.equal(contracts.parseFrontmatterText(readArtifact(relative), relative).values.name, name);
  assert.ok(!inventory.chatSkills.includes(`.github/skills/${oldName}/SKILL.md`), `${oldName} is not an alias`);
  assert.ok(manifest.files.includes(path.posix.dirname(relative)), `${name} has its payload root`);
  cases += 1;
}
for (const surface of ['files', 'contributes.chatSkills']) {
  for (const defect of ['local-only inclusion', 'distributed omission']) {
    const fixture = clone(sourceManifest);
    if (surface === 'files') {
      if (defect === 'local-only inclusion') fixture.files.push(localSkillRoot);
      else fixture.files = fixture.files.filter((entry) => entry !== '.github/skills/rpir-test-design');
    } else {
      if (defect === 'local-only inclusion') fixture.contributes.chatSkills.push({ path: localSkill });
      else fixture.contributes.chatSkills = fixture.contributes.chatSkills
        .filter((entry) => entry.path !== '.github/skills/rpir-test-design/SKILL.md');
    }
    assertRejected(`${defect} in ${surface}`, () => contracts.checkManifestParity(fixture, inventory),
      (error) => error.contractId === 'PARITY-001');
    assert.ok(differences(fixture, inventory).length, `${surface} drift is detected by synchronizer`);
    const preimage = clone(fixture);
    assert.deepEqual(desiredManifest(fixture, inventory), manifest, 'synchronizer restores selected distribution');
    assert.deepEqual(fixture, preimage, 'synchronizer does not mutate its manifest input');
  }
}
const payloadOnlyFixture = clone(sourceManifest);
payloadOnlyFixture.files.push(`${localSkillRoot}/references/local-only.md`);
assertRejected('refactoring payload alone in files', () => contracts.checkManifestParity(payloadOnlyFixture, inventory),
  (error) => error.contractId === 'PARITY-001');
assert.ok(differences(payloadOnlyFixture, inventory).length);
assert.deepEqual(desiredManifest(payloadOnlyFixture, inventory), manifest);
for (const surface of ['files', 'contributes.chatSkills']) {
  const fixture = clone(manifest);
  if (surface === 'files') {
    const index = fixture.files.indexOf('.github/skills/rpir-plan');
    assert.ok(index >= 0);
    fixture.files[index] = '.github/skills/plan';
  } else {
    const entry = fixture.contributes.chatSkills.find((item) => item.path === '.github/skills/rpir-plan/SKILL.md');
    assert.ok(entry);
    entry.path = '.github/skills/plan/SKILL.md';
  }
  assertRejected(`stale phase path in ${surface}`, () => contracts.checkManifestParity(fixture, inventory),
    (error) => error.contractId === 'PARITY-001');
}
const unrelatedInput = {
  ...clone(sourceManifest), customMetadata: { retained: true },
  contributes: { ...clone(sourceManifest.contributes), customContribution: { retained: true } },
  files: [...sourceManifest.files, 'vendor/custom-payload', localSkillRoot]
};
const unrelatedPreimage = clone(unrelatedInput);
const unrelatedFieldFixture = desiredManifest(unrelatedInput, inventory);
assert.deepEqual(unrelatedFieldFixture.customMetadata, { retained: true });
assert.deepEqual(unrelatedFieldFixture.contributes.customContribution, { retained: true });
assert.ok(unrelatedFieldFixture.files.includes('vendor/custom-payload'));
assert.ok(!unrelatedFieldFixture.files.includes(localSkillRoot));
assert.deepEqual(unrelatedInput, unrelatedPreimage);
assert.deepEqual(inventory, inventoryPreimage);
assert.deepEqual(desiredManifest(unrelatedFieldFixture, inventory), unrelatedFieldFixture);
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
  const broken = text.replace('](../', '](../skills/');
  assert.notEqual(broken, text, `${name} must include a sibling Skill link`);
  assertRejected(`${name} retains a pre-migration relative link`,
    () => contracts.checkLocalLinks(skill, broken), /local link does not resolve/);
}
const researchEntry = '.github/skills/rpir-research/SKILL.md';
assert.ok(sourceManifest.files.includes(path.posix.dirname(researchEntry)), 'actual Research payload root is listed');
assert.ok(sourceManifest.contributes.chatSkills.some((entry) => entry.path === researchEntry),
  'actual Research contribution is listed');
for (const surface of ['files', 'contributes.chatSkills']) {
  const fixture = clone(manifest);
  if (surface === 'files') fixture.files = fixture.files.filter((entry) => entry !== path.posix.dirname(researchEntry));
  else fixture.contributes.chatSkills = fixture.contributes.chatSkills.filter((entry) => entry.path !== researchEntry);
  assertRejected(`missing Research entry in ${surface}`, () => contracts.checkManifestParity(fixture, inventory),
    (error) => error.contractId === 'PARITY-001');
}
const checkpointSkill = '.github/skills/rpir-local-git-checkpoints/SKILL.md';
const adrSkill = '.github/skills/rpir-architecture-decision-records/SKILL.md';
for (const skill of [checkpointSkill, adrSkill]) {
  for (const surface of ['files', 'contributes.chatSkills']) {
    for (const defect of ['missing', 'duplicate', 'misordered']) {
      const fixture = clone(manifest);
      const entries = surface === 'files' ? fixture.files : fixture.contributes.chatSkills;
      const expectedPath = surface === 'files' ? path.posix.dirname(skill) : skill;
      const index = entries.findIndex((entry) => (typeof entry === 'string' ? entry : entry.path) === expectedPath);
      assert.ok(index >= 0 && index + 1 < entries.length);
      if (defect === 'missing') entries.splice(index, 1);
      if (defect === 'duplicate') entries.push(clone(entries[index]));
      if (defect === 'misordered') [entries[index], entries[index + 1]] = [entries[index + 1], entries[index]];
      if (surface === 'files') assert.deepEqual(fixture.contributes, manifest.contributes);
      else assert.deepEqual(fixture.files, manifest.files);
      assertRejected(`${defect} skill in ${surface}`, () => contracts.checkManifestParity(fixture, inventory),
        surface === 'files' ? /controlled files do not match shared discovery inventory/ : /contributes\.chatSkills does not match shared discovery inventory/);
    }
  }
}
for (const contribution of ['.github/skills/rpir-local-git-checkpoints', '.github/skills/rpir-local-git-checkpoints/SKILL.md/SKILL.md']) {
  const fixture = clone(manifest);
  fixture.contributes.chatSkills.find((item) => item.path === checkpointSkill).path = contribution;
  assertRejected('invalid Skill contribution', () => contracts.checkManifestParity(fixture, inventory),
    /contributes\.chatSkills does not match shared discovery inventory/);
}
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
const boundarySource = readArtifact('scripts/verify-vsix-boundary.cjs');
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
  const boundaryModule = { exports: {} };
  const boundaryRequire = (name) => name === './discover-copilot-artifacts.cjs'
    ? discoveryModule.exports : fixtureBuiltin(name);
  vm.runInNewContext(boundarySource, {
    module: boundaryModule, require: boundaryRequire,
    __dirname: path.join(fixtureRoot, 'scripts'), Buffer
  });
  return { contracts: fixtureModule.exports, discover: discoveryModule.exports.discover,
    boundary: boundaryModule.exports,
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
fixtureSources.set('package.json', JSON.stringify(manifest));
fixtureSources.set('package-lock.json', JSON.stringify(nativeLock));
// Exercise prompt wiring even when the real optional prompt directory is absent.
fixtureSources.set(ordinaryPrompt, "---\nname: explain-change\nagent: RPIR Implement\ntools: ['read']\n---\nNeutral prompt.\n");
const controlledInventory = loadFixture(fixtureSources).discover();
fixtureSources.set('package.json', JSON.stringify(desiredManifest(sourceManifest, controlledInventory)));

// This controlled tree intentionally contains only populated Skill roots and
// resources. It does not mirror or waive the checkout's retained empty shells:
// fresh hidden-inclusive physical validation remains a separate Runner check.
const validDirectories = [path.posix.dirname(nestedResourcePath)];
const imported = loadFixture(fixtureSources, false, validDirectories);
assert.equal(imported.output.length + imported.errors.length + imported.reads.length, 0, 'import must not run main');
const physicalFixture = imported.contracts.checkSkillInventory(imported.discover());
assert.equal(physicalFixture.skillCount, 24, 'full inventory includes the repository-only Skill');
assert.equal(physicalFixture.fileCount, [...fixtureSources.keys()].filter((relative) => relative.startsWith('.github/skills/')).length);
const aggregate = imported.contracts.checkCustomizationContracts(imported.discover());
assert.equal(aggregate.artifactCount, classes.reduce((count, definition) => count + controlledInventory[definition.name].length, 0));
assert.ok(aggregate.resourceCount >= controlledInventory.chatSkills.length + 5);
assert.ok(imported.reads.includes(nestedResourcePath), 'aggregate must traverse nested Skill resources');
const routine = loadFixture(fixtureSources, true, validDirectories);
assert.equal(routine.process.exitCode, 0);
assert.equal(routine.errors.length, 0);
assert.ok(routine.output.some((line) => /Manifest\/discovery parity: PASS/.test(line)));
for (const name of ['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review']) {
  assert.ok(routine.output.some((line) => new RegExp(`${name} coordinator-native: PASS`).test(line)),
    `${name} must report an independent native PASS`);
}
assert.ok(routine.output.some((line) => /Customization structure .*: PASS/.test(line)));
assert.ok(routine.output.some((line) => /Static structure only:/.test(line)));
cases += 2;

// Source-only boundary selection uses the same full discovery/projection.
// In-memory payloads exercise readManifest without archives or filesystem writes.
const boundarySources = new Map(fixtureSources);
for (const [relative, content] of [
  ['README.md', '# Fixture\n'], ['CHANGELOG.md', '# Changelog\n'],
  ['LICENSE', 'Fixture license\n'], ['resources/ukho-icon.png', Buffer.from([0, 1, 2])]
]) boundarySources.set(relative, content);
const localPayload = `${localSkillRoot}/references/nested/local-only.bin`;
boundarySources.set(localPayload, Buffer.from([3, 4, 5]));
const sourceOnlyFixture = loadFixture(boundarySources);
assert.equal(sourceOnlyFixture.reads.length, 0, 'boundary import is guarded and reads no source');
const fixtureBoundary = sourceOnlyFixture.boundary.readManifest();
assert.deepEqual(Array.from(fixtureBoundary.contributions.filter(({ name }) => name === 'chatSkills'),
  ({ relative }) => relative), distributed.chatSkills);
assert.ok(fixtureBoundary.boundary.has(nestedResourcePath));
assert.ok(![...fixtureBoundary.boundary].some((relative) => relative.startsWith(`${localSkillRoot}/`)));
assert.ok(!fixtureBoundary.sourceFiles.has(localPayload));
cases += 1;

function changedBoundaryManifest(change) {
  const sources = new Map(boundarySources);
  const input = JSON.parse(sources.get('package.json'));
  change(input);
  sources.set('package.json', JSON.stringify(input));
  return loadFixture(sources).boundary;
}
for (const [label, change, expected] of [
  ['local-only contribution', (input) => input.contributes.chatSkills.push({ path: localSkill }),
    /chatSkills does not match shared discovery inventory/],
  ['local-only complete payload', (input) => input.files.push(localSkillRoot),
    /Repository-only Skill payload is prohibited/],
  ['local-only nested payload alone', (input) => input.files.push(localPayload),
    /Repository-only Skill payload is prohibited/],
  ['broad Skill payload selection', (input) => { input.files = input.files
    .filter((relative) => !relative.startsWith('.github/skills/')); input.files.push('.github/skills'); },
    /Repository-only Skill payload is prohibited/],
  ['distributed contribution omission', (input) => { input.contributes.chatSkills = input.contributes.chatSkills
    .filter(({ path: relative }) => relative !== '.github/skills/rpir-test-design/SKILL.md'); },
    /chatSkills does not match shared discovery inventory/],
  ['distributed payload omission', (input) => { input.files = input.files
    .filter((relative) => relative !== '.github/skills/rpir-test-design'); },
    /contribution is outside the package files boundary/],
  ['distributed resource omission', (input) => { input.files = input.files
    .map((relative) => relative === '.github/skills/rpir-create-copilot-agent' ? `${relative}/SKILL.md` : relative); },
    /Skill file is outside the package files boundary/],
  ['duplicate contribution', (input) => input.contributes.chatSkills.push(clone(input.contributes.chatSkills[0])),
    /chatSkills does not match shared discovery inventory/],
  ['duplicate payload', (input) => input.files.push('.github/skills/rpir-test-design'),
    /Duplicate package files member/]
]) assertRejected(`source-only boundary ${label}`, () => changedBoundaryManifest(change).readManifest(), expected);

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
    (text) => replaceOnce(text, 'model: hydrafusion', 'model: hydrafusion\nreasoning-effort: standard'));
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
  assert.ok(result.output.some((line) => /Manifest\/discovery parity: PASS/.test(line)),
    'physical emptiness must fail independently of passing manifest parity');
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
assert.equal(validNestedInventory.skillCount, 24, 'local-only resources do not create another Skill');
assert.equal(validNestedInventory.fileCount, physicalFixture.fileCount + 1, 'inventory counts nested binary resources too');
assert.equal(validNestedInventory.directoryCount, physicalFixture.directoryCount + 2, 'inventory includes nested resource directories');
assert.doesNotThrow(() => validNestedFixture.contracts.checkCustomizationContracts(validNestedFixture.discover()));
assert.equal(loadFixture(validNestedSources, true, validDirectories).process.exitCode, 0);
cases += 3;

// Neutral bodies exercise discovery -> parser -> entry checker -> routine.
// Require the intended entry diagnostic, not unrelated model/parity failure.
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
  ['Research directory/header mismatch', '.github/skills/rpir-research/SKILL.md',
    'name: rpir-research', 'name: research-entry-mismatch',
    /visible stage entry name must match its exact path/],
  ['automatic Research invocation', '.github/skills/rpir-research/SKILL.md',
    'disable-model-invocation: true', 'disable-model-invocation: false',
    /visible stage entry must explicitly declare disable-model-invocation: true/],
  ['implicit manual Plan invocation', '.github/skills/rpir-plan/SKILL.md',
    'user-invocable: true\n', '',
    /visible stage entry must explicitly declare user-invocable: true/],
  ['visible authoring Skill', '.github/skills/rpir-create-copilot-skill/SKILL.md',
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
  /Duplicate contributed customization name/);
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
  '.github/skills/rpir-agent-question-resolution/references/research-intent-discovery.md',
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
  ['specialist effort', runnerPath, 'model: hydrafusion', 'model: hydrafusion\nreasoning-effort: standard']
]) {
  const sources = new Map(neutralProfileSources);
  sources.set(relative, replaceOnce(sources.get(relative), target, replacement));
  rejectWired(`neutral profile paired ${label} defect`, sources,
    (error) => error.contractId === 'NATIVE-AGENT-001' && /model, reasoning and selection policy/.test(error.message));
}
rejectWired('neutral profile structured row drift', changedSources(profilePath,
  () => replaceOnce(neutralProfile, sampleRow, sampleRow.replace('hydrafusion', 'fusion'))),
  (error) => error.contractId === 'NATIVE-AGENT-001');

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
  ['missing lock source', changedSources('package-lock.json', null), /Cannot read/],
  ['missing lifecycle instruction source', changedSources(lifecyclePath, null), /Cannot read/],
  ['invalid prompt target', changedSources(ordinaryPrompt, (text) => replaceOnce(text, 'agent: RPIR Implement', 'agent: Missing')),
  (error) => error.contractId === 'STRUCT-PROMPT-001'],
  ['engine drift', changedSources('package-lock.json', () => JSON.stringify({ packages: { '': { engines: { vscode: '^1.130.0' } } } })),
  (error) => error.contractId === 'NATIVE-SUPPORT-001'],
  ['empty Skill description', changedSources(checkpointSkill, (text) => replaceOnce(text, /^description:.*$/m, 'description:')),
  /non-empty text description/],
  ['duplicate contributed name', changedSources(ordinaryPrompt, (text) => replaceOnce(text, 'name: explain-change', 'name: RPIR Plan')),
  /Duplicate contributed customization name/],
  ['instruction applicability missing', changedSources(lifecyclePath, (text) => replaceOnce(text, applyLine, "applyTo: ''")),
  /non-empty applyTo/]
]) rejectWired(label, sources, expected);
const missingManifest = loadFixture(changedSources('package.json', null), true);
assert.equal(missingManifest.process.exitCode, 1);
assert.ok(missingManifest.errors.some((line) => /DIAGNOSTIC FAIL PARITY-INPUT-001/.test(line)));
assert.ok(missingManifest.errors.includes('Manifest/discovery parity: NOT RUN (required input unavailable)'));
const malformedManifest = loadFixture(changedSources('package.json', () => '{'), true);
assert.equal(malformedManifest.process.exitCode, 1);
assert.ok(malformedManifest.errors.some((line) => /DIAGNOSTIC FAIL PARITY-INPUT-001/.test(line)));
const malformedInventory = new Map(fixtureSources);
malformedInventory.set('.github/prompts', 'not a directory');
const discoveryFailure = loadFixture(malformedInventory, true);
assert.equal(discoveryFailure.process.exitCode, 1);
assert.ok(discoveryFailure.errors.some((line) => /DIAGNOSTIC FAIL DISCOVERY-001/.test(line)));
assert.ok(discoveryFailure.errors.includes('Customization structure: NOT RUN (discovery unavailable)'));
const paritySources = changedSources('package.json', (text) => {
  const fixture = JSON.parse(text);
  fixture.files = fixture.files.filter((entry) => entry !== path.posix.dirname(checkpointSkill));
  return JSON.stringify(fixture);
});
const parityFailure = loadFixture(paritySources, true);
assert.equal(parityFailure.process.exitCode, 1);
assert.ok(parityFailure.errors.some((line) => /DIAGNOSTIC FAIL PARITY-001/.test(line)));
assert.ok(parityFailure.output.some((line) => /Customization structure .*: PASS/.test(line)),
  'routine must still run customization checks after a parity failure');
const noPromptSources = changedSources(ordinaryPrompt, null);
assert.equal(loadFixture(noPromptSources).discover().chatPromptFiles.length, inventory.chatPromptFiles.length,
  'an absent optional prompt directory is supported');
cases += 5;

// Retain mechanical Run Book links and actual package/CLI interfaces, not
// assertions about whether its English states authority or operating rules.
const packagingScripts = sourceManifest.scripts;
const prepareVsix = require('../scripts/prepare-vsix.cjs');
assert.equal(packagingScripts['prepare-vsix'], 'node scripts/prepare-vsix.cjs prepare');
assert.equal(packagingScripts['inspect-vsix-candidate'], 'node scripts/prepare-vsix.cjs inspect');
assert.equal(packagingScripts['confirm-release-inputs'], 'node scripts/prepare-vsix.cjs release-inputs');
assert.equal(packagingScripts['verify-copilot-contracts'], 'node scripts/verify-copilot-contracts.cjs');
assert.equal(packagingScripts['test-copilot-contracts'], 'node tests/test-copilot-contracts.cjs');
assert.equal(packagingScripts['test-vsix-boundary'], 'node tests/test-vsix-boundary.cjs');
assert.deepEqual(prepareVsix.validateArguments(['prepare']), { command: 'prepare' });
assert.deepEqual(prepareVsix.validateArguments(['inspect', '--candidate', 'candidate']), {
  command: 'inspect', candidateDirectory: 'candidate'
});
assert.deepEqual(prepareVsix.validateArguments([
  'release-inputs', '--version', '2.4.8', '--change-summary', 'Evidence summary',
  '--expected-pending-notes', 'old notes', '--proposed-notes', 'new notes'
]), {
  command: 'release-inputs', version: '2.4.8', changeSummary: 'Evidence summary',
  expectedPendingNotes: 'old notes', proposedNotes: 'new notes'
});
assert.equal(typeof prepareVsix.applyConfirmedReleaseInputs, 'function');
const actualBoundary = require('../scripts/verify-vsix-boundary.cjs').readManifest();
assert.deepEqual(actualBoundary.contributions.filter(({ name }) => name === 'chatSkills')
  .map(({ relative }) => relative), distributed.chatSkills, 'actual source-only boundary contribution parity');
assert.equal([...actualBoundary.boundary].filter((relative) => relative.startsWith('.github/skills/')).length, 48,
  'all distributed payload files are selected');
assert.ok(![...actualBoundary.boundary].some((relative) => relative.startsWith(`${localSkillRoot}/`)),
  'actual source-only boundary excludes all refactoring payload');
assert.ok(actualBoundary.sourceFiles.has('.github/skills/rpir-agent-model-selection/references/role-profiles.md'));
assert.ok(actualBoundary.sourceFiles.has('.github/skills/rpir-wiki-maintenance/references/wiki-validation-checklist.md'));
cases += 1;
for (const relative of ['docs/run-books/vsix-packaging.md', '.github/skills/rpir-create-runbook/SKILL.md',
  '.github/skills/rpir-create-runbook/templates/runbook.md', localSkill]) {
  assert.doesNotThrow(() => contracts.checkLocalLinks(relative, readArtifact(relative)));
}
assert.match(readArtifact('.github/workflows/package.yml'), /package:\s*\n\s+if: false/,
  'the hosted package job remains disabled');
console.log(`Passed ${cases} focused Copilot mechanical cases; controlled fixtures do not establish checkout or runtime validity.`);
