'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  classes, discover, inspectPath, normalize, projectArtifactPath, projectionContract, root, skillPayloadRoots
} = require('./discover-copilot-artifacts.cjs');

const coordinatorTools = {
  'RPIR Research': ['read', 'search', 'web', 'edit', 'edit/createDirectory', 'agent', 'execute'],
  'RPIR Plan': ['read', 'search', 'edit', 'agent', 'execute'],
  'RPIR Implement': ['read', 'search', 'edit', 'agent', 'runInTerminal'],
  'RPIR Review': ['read', 'search', 'edit', 'agent', 'execute']
};
const promptRoutes = { plan: 'RPIR Plan', implement: 'RPIR Implement', review: 'RPIR Review', 'remediate-review': 'RPIR Implement' };
function includeExcludedSkills(inventory) {
  return {
    ...inventory,
    chatSkills: [...new Set([
      ...inventory.chatSkills,
      ...projectionContract.skills.excludedSkillManifests
    ])].sort()
  };
}

const workerTools = {
  'RPIR Architecture Analyst': ['read', 'search'], 'RPIR Codebase Investigator': ['read', 'search'],
  'RPIR Correctness Reviewer': ['read', 'search'], 'RPIR Domain Investigator': ['read', 'search', 'web'],
  'RPIR Feasibility Investigator': ['read', 'search', 'web'], 'RPIR Implementation Worker': ['read', 'search', 'edit', 'runInTerminal'],
  'RPIR Maintainability Reviewer': ['read', 'search'], 'RPIR Requirements Analyst': ['read', 'search'],
  'RPIR Security Reviewer': ['read', 'search'], 'RPIR Stage Assurance': ['read', 'search'],
  'RPIR Test Strategist': ['read', 'search'], 'RPIR Test Worker': ['read', 'search'],
  'RPIR Validation Worker': ['read', 'search']
};
const repositoryMaintenanceAgentName = 'Copilot Artifact Maintainer';
const repositoryMaintenanceAgentPath = '.github/agents/copilot-artifact-maintainer.agent.md';
// These projections describe authored boundaries, not runtime isolation.
const nativeTools = {
  ...coordinatorTools, ...workerTools,
  'RPIR Implement': ['read', 'search', 'edit', 'agent', 'execute'],
  'RPIR Implementation Worker': ['read', 'search', 'edit', 'execute'],
  'RPIR Script Runner': ['read', 'search', 'execute'],
  [repositoryMaintenanceAgentName]: ['read', 'search', 'edit', 'execute', 'skill']
};
const nativeSkills = {
  'RPIR Research': ['rpir-agent-model-selection', 'rpir-codebase-research', 'rpir-lifecycle-core', 'rpir-agent-question-resolution', 'rpir-architecture-decision-records', 'rpir-local-git-checkpoints', 'rpir-documentation-writing'],
  'RPIR Plan': ['rpir-agent-model-selection', 'rpir-architecture-planning', 'rpir-lifecycle-core', 'rpir-agent-question-resolution', 'rpir-architecture-decision-records', 'rpir-local-git-checkpoints', 'rpir-documentation-writing'],
  'RPIR Implement': ['rpir-agent-model-selection', 'rpir-safe-implementation', 'rpir-lifecycle-core', 'rpir-agent-question-resolution', 'rpir-architecture-decision-records', 'rpir-local-git-checkpoints', 'rpir-documentation-writing'],
  'RPIR Review': ['rpir-agent-model-selection', 'rpir-code-review', 'rpir-lifecycle-core', 'rpir-agent-question-resolution', 'rpir-architecture-decision-records', 'rpir-local-git-checkpoints', 'rpir-stage-assurance', 'rpir-documentation-writing'],
  'RPIR Architecture Analyst': ['rpir-agent-model-selection', 'rpir-architecture-planning'],
  'RPIR Codebase Investigator': ['rpir-agent-model-selection', 'rpir-codebase-research'],
  'RPIR Correctness Reviewer': ['rpir-agent-model-selection', 'rpir-code-review'],
  'RPIR Domain Investigator': ['rpir-agent-model-selection', 'rpir-codebase-research'],
  'RPIR Feasibility Investigator': ['rpir-agent-model-selection', 'rpir-codebase-research'],
  'RPIR Implementation Worker': ['rpir-agent-model-selection', 'rpir-safe-implementation'],
  'RPIR Maintainability Reviewer': ['rpir-agent-model-selection', 'rpir-code-review'],
  'RPIR Requirements Analyst': ['rpir-agent-model-selection', 'rpir-architecture-planning'],
  'RPIR Security Reviewer': ['rpir-agent-model-selection', 'rpir-code-review'],
  'RPIR Stage Assurance': ['rpir-agent-model-selection', 'rpir-stage-assurance'],
  'RPIR Test Strategist': ['rpir-agent-model-selection', 'rpir-test-design'],
  'RPIR Test Worker': ['rpir-agent-model-selection', 'rpir-test-design'],
  'RPIR Validation Worker': ['rpir-agent-model-selection', 'rpir-safe-implementation'],
  'RPIR Script Runner': ['rpir-agent-model-selection', 'rpir-local-git-checkpoints'],
  [repositoryMaintenanceAgentName]: []
};
const manualHandoffCoordinators = new Set(['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review']);
const manualEntryNames = ['rpir-research', 'rpir-plan', 'rpir-implement', 'rpir-review', 'rpir-remediate-review'];
const coordinatorProfileFiles = new Set(['research.agent.md', 'plan.agent.md', 'implement.agent.md', 'review.agent.md']);
const specialistProfileFiles = new Set([
  'architecture-analyst.agent.md', 'codebase-investigator.agent.md', 'correctness-reviewer.agent.md',
  'domain-investigator.agent.md', 'feasibility-investigator.agent.md', 'implementation-worker.agent.md',
  'maintainability-reviewer.agent.md', 'requirements-analyst.agent.md', 'script-runner.agent.md',
  'security-reviewer.agent.md', 'stage-assurance.agent.md', 'test-strategist.agent.md',
  'test-worker.agent.md', 'validation-worker.agent.md'
]);
const fusionManagedProfileFiles = new Set([
  ...specialistProfileFiles, path.posix.basename(repositoryMaintenanceAgentPath)
]);
const templateLinkPlaceholders = new Map([
  ['.github/skills/rpir-create-copilot-skill/templates/skill.md', 'relative-path'],
  ['.github/skills/rpir-create-runbook/templates/runbook.md', 'repository-relative-link'],
  ['.github/skills/rpir-wiki-maintenance/templates/wiki-page.md', 'repository-relative-link']
]);
const limitation = 'Static structure only: this check does not establish conversation compliance, installed loading, platform permissions, or runtime safety. It checks supported inline Markdown links and a bounded frontmatter subset; it is not a complete YAML/Markdown parser.';

function fail(message, contractId = 'STRUCT-001') {
  const error = new Error(message);
  error.contractId = contractId;
  throw error;
}

function equal(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

function sourcePath(relative) {
  try { return inspectPath(relative).full; }
  catch (error) { fail(`Cannot inspect source ${relative}: ${error.message}`); }
}

function readText(relative) {
  try {
    const { full, stat } = inspectPath(relative);
    if (!stat.isFile()) fail(`${relative} is not a regular file`);
    return fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  } catch (error) {
    if (error.contractId) throw error;
    fail(`Cannot read ${relative}: ${error.message}`);
  }
}

// Support quoted identity/route/required text, not a general YAML parser.
// Double quotes use JSON-compatible escapes; other YAML forms fail explicitly.
function parseTextScalar(value, relative, field) {
  if (value.startsWith("'")) {
    if (!/^'(?:[^']|'')*'$/.test(value)) fail(`${relative} has unsupported quoted ${field} metadata`);
    return value.slice(1, -1).replace(/''/g, "'");
  }
  if (value.startsWith('"')) {
    try { return JSON.parse(value); }
    catch { fail(`${relative} has unsupported quoted ${field} metadata; expected JSON-compatible escapes`); }
  }
  // Plain text only: collection/block/tag/anchor/alias forms, comments and
  // implicit non-text scalars are outside this subset. Quote literal tokens.
  if (/^[\[\]{},&*!|>%@`#]/.test(value) || /^[?:-](?:\s|$)/.test(value) || /:\s|\s#/.test(value) ||
      /^(?:null|~|true|false|[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?|0[xob][0-9a-f]+|[-+]?\.inf|\.nan)$/i.test(value)) {
    fail(`${relative} has unsupported non-text ${field} metadata; quote literal text`);
  }
  return value;
}

function parseFrontmatterText(text, relative) {
  const lines = text.split('\n');
  if (lines[0] !== '---') fail(`${relative} must begin with an opening YAML delimiter`);
  const end = lines.indexOf('---', 1);
  if (end < 1) fail(`${relative} must contain a closing YAML delimiter`);
  const values = Object.create(null);
  const blocks = Object.create(null);
  let currentKey;
  for (const line of lines.slice(1, end)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    if (/^\s*\t/.test(line)) fail(`${relative} uses unsupported tab indentation in frontmatter`);
    if (/^\s/.test(line)) {
      if (!currentKey) fail(`${relative} has an unsupported indented frontmatter line`);
      // Only handoffs support a block; all other metadata is single-line.
      if (currentKey !== 'handoffs') fail(`${relative} has unsupported continuation metadata for ${currentKey}`);
      blocks[currentKey].push(line);
      continue;
    }
    const match = line.match(/^([A-Za-z][A-Za-z0-9-]*):(?:[ \t]*(.*))?$/);
    if (!match) fail(`${relative} has unsupported frontmatter syntax: ${line}`);
    const [, key, value = ''] = match;
    if (Object.hasOwn(values, key)) fail(`${relative} has duplicate frontmatter field: ${key}`);
    values[key] = ['name', 'applyTo', 'agent'].includes(key) ? parseTextScalar(value.trim(), relative, key) : value;
    blocks[key] = [];
    currentKey = key;
  }
  if (typeof values.name !== 'string' || !values.name.trim()) fail(`${relative} must declare a non-empty name`);
  if (Object.hasOwn(values, 'handoffs') && values.handoffs.trim()) {
    fail(`${relative} has unsupported handoffs metadata; expected a block sequence`);
  }
  return { values, blocks, text };
}

function parseStringList(value, relative, field) {
  if (typeof value !== 'string' || !/^\[(?:'[^'\n]*'(?:, '[^'\n]*')*)?\]$/.test(value)) {
    fail(`${relative} has unsupported ${field} frontmatter; expected a single-quoted inline list`);
  }
  const entries = value === '[]' ? [] : value.slice(1, -1).split(', ').map((entry) => entry.slice(1, -1));
  if (entries.some((entry) => !entry.trim()) || new Set(entries).size !== entries.length) {
    fail(`${relative} has an empty or duplicate ${field} declaration`);
  }
  return entries;
}

function checkNativeAgentContract(relative, parsed, agentNames, skillNames, profile) {
  const { values } = parsed;
  const name = values.name;
  const reject = (message) => fail(`${relative}: ${message}`, 'NATIVE-AGENT-001');
  if (!Object.hasOwn(nativeTools, name) || !Object.hasOwn(nativeSkills, name)) reject('unrecognized role');
  if (parseTextScalar((values.target || '').trim(), relative, 'target') !== 'github-copilot') reject('target must be github-copilot');
  if (Object.hasOwn(values, 'agents') || Object.hasOwn(values, 'handoffs')) reject('Local delegation metadata is unsupported');
  const tools = parseStringList(values.tools, relative, 'tools');
  if (!tools.length || !equal(tools, nativeTools[name])) reject('tools differ from the nonempty role boundary');
  if (name === repositoryMaintenanceAgentName && relative !== repositoryMaintenanceAgentPath) {
    reject('repository-only maintenance role must use its exact definition path');
  }
  if (name === repositoryMaintenanceAgentName && Object.hasOwn(values, 'skills')) {
    reject('on-demand Skills must not be preloaded in agent metadata');
  }
  const skills = Object.hasOwn(values, 'skills') ? parseStringList(values.skills, relative, 'skills') : [];
  if (!equal(skills, nativeSkills[name]) || skills.some((skill) => !skillNames.has(skill))) reject('required named skills must resolve');
  if (name === repositoryMaintenanceAgentName) {
    if (values['user-invocable'] !== 'true') reject('directly selectable role must be user-invocable');
  } else if (!manualHandoffCoordinators.has(name) && values['user-invocable'] !== 'false') {
    reject('worker must not be user-invocable');
  }
  if (name === repositoryMaintenanceAgentName) checkRepositoryMaintenanceAgentBody(relative, parsed, reject);

  const rows = section(profile, '# Authoritative role profiles').split('\n').filter((line) => line.startsWith('| `'));
  const names = rows.map((row) => row.match(/^\| `([a-z0-9-]+\.agent\.md)` \|/)?.[1]);
  if (names.filter((entry) => entry === path.posix.basename(relative)).length !== 1) reject('profile must contain one role row');
  try {
    const profiles = checkModelProfileCoverage(profile, names.map((entry) => `.github/agents/${entry}`));
    checkModelProjection(relative, values, profiles);
  } catch { reject('model, reasoning and selection policy must match the role profile'); }
  return true;
}

function checkRepositoryMaintenanceAgentBody(relative, parsed, reject) {
  const frontmatter = parsed.text.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
  const body = frontmatter ? parsed.text.slice(frontmatter[0].length) : '';
  const requiredSkills = [
    'rpir-maintain-copilot-artifacts',
    'rpir-create-copilot-agent',
    'rpir-create-copilot-instruction',
    'rpir-create-copilot-prompt',
    'rpir-create-copilot-skill',
    'rpir-agent-model-selection'
  ];
  const requiredBoundaries = [
    /repository-only maintenance role, not an RPIR role/i,
    /Do not perform lifecycle transitions, approval or acceptance/i,
    /delegate or invoke agents/i,
    /create or revise lifecycle records/i,
    /use Git\/index\/commit effects/i,
    /project, publish, or otherwise operate on marketplace assets/i
  ];
  const requiredBodyRules = [
    /folders, match only direct files \(Skills: `SKILL\.md` in immediate child directories\)\./i,
    /agent\s*→\s*`rpir-create-copilot-agent`/i,
    /instruction\s*→\s*`rpir-create-copilot-instruction`/i,
    /prompt\s*→\s*`rpir-create-copilot-prompt`/i,
    /Skill\s*→\s*`rpir-create-copilot-skill`/i,
    /mixed folders, request every mapped Skill whose type is present/i,
    /preserve each artifact's identity and behavior/i,
    /agent role, tools, model policy, Skill loading, authority and handoffs/i,
    /instruction `applyTo` and effective scope/i,
    /prompt inputs, selected agent, outputs and stop conditions/i,
    /Skill trigger, consumers, resources, links and capability boundaries/i,
    /If preservation is uncertain, a known behavior change is involved/i,
    /aggregate word or character total would increase/i,
    /classify each as unchanged, refactored, or blocked/i,
    /report files changed and protected contracts considered/i,
    /before-and-after aggregate word and character totals and the counting method/i,
    /checks performed, failed, unavailable, or not run/i
  ];
  if (!/native Skill tool/i.test(body) || !/on demand/i.test(body) ||
      requiredSkills.some((skill) => !body.includes(skill)) ||
      requiredBoundaries.some((boundary) => !boundary.test(body)) ||
      requiredBodyRules.some((rule) => !rule.test(body))) {
    reject('body must retain the mapped on-demand Skills, immediate-folder scope, preservation, count, result and repository-only contracts');
  }
}

function checkLocalLinks(relative, text, projectedSkillRoots = []) {
  const sourceSkillRoot = projectedSkillRoots.find((skillRoot) =>
    relative === `${skillRoot}/SKILL.md` || relative.startsWith(`${skillRoot}/`));
  const pattern = /!?\[[^\]]*\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+[^)]*)?\)/g;
  for (const match of text.matchAll(pattern)) {
    const angleDestination = match[1].startsWith('<') && match[1].endsWith('>');
    let destination = angleDestination ? match[1].slice(1, -1) : match[1];
    if (angleDestination && templateLinkPlaceholders.get(relative) === destination) continue;
    if (/^[a-z]:/i.test(destination)) fail(`${relative} has an unsafe local link: ${destination}`);
    if (/^file:/i.test(destination)) fail(`${relative} has an unsupported filesystem link: ${destination}`);
    if (!destination || destination.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(destination)) continue;
    if (destination.startsWith('/') || destination.startsWith('\\') || destination.includes('\\')) {
      fail(`${relative} has an unsafe local link: ${destination}`);
    }
    const pathPart = destination.split(/[?#]/, 1)[0];
    if (!pathPart) continue;
    try { destination = decodeURIComponent(pathPart); }
    catch { fail(`${relative} has an invalid encoded local link: ${pathPart}`); }
    if (/^[a-z]:/i.test(destination) || destination.startsWith('/') || destination.includes('\\')) fail(`${relative} has an unsafe local link: ${destination}`);

    const resolved = path.resolve(path.dirname(sourcePath(relative)), ...destination.split('/'));
    if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) fail(`${relative} local link escapes the repository: ${destination}`);
    let stat;
    try { ({ stat } = inspectPath(path.relative(root, resolved))); }
    catch (error) { fail(`${relative} local link does not resolve to a supported file: ${destination} (${error.message})`); }
    if (!stat.isFile()) fail(`${relative} local link does not resolve to a regular file: ${destination}`);
    if (sourceSkillRoot) {
      const targetRelative = path.relative(root, resolved).split(path.sep).join('/');
      const sourceIsManifest = relative === `${sourceSkillRoot}/SKILL.md`;
      if (sourceIsManifest) {
        if (targetRelative !== sourceSkillRoot && !targetRelative.startsWith(`${sourceSkillRoot}/`)) {
          fail(`${relative} projected manifest link leaves its Skill: ${destination}`, 'PROJECTION-LINK-001');
        }
      } else if (!projectedSkillRoots.some((skillRoot) =>
        targetRelative === skillRoot || targetRelative.startsWith(`${skillRoot}/`))) {
        fail(`${relative} projected resource link leaves projected Skills or targets an excluded payload: ${destination}`,
          'PROJECTION-LINK-001');
      }
    }
  }
}

function parseHandoffs(relative, blockLines, expectedTargets, agentNames) {
  fail(`${relative} must not use Local handoff metadata`, 'NATIVE-AGENT-001');
}

function checkPromptMetadata(relative, values, agentNames) {
  const name = path.basename(relative, '.prompt.md');
  if (Object.hasOwn(promptRoutes, name)) fail(`${relative} must not restore a legacy RPIR entry prompt`, 'STRUCT-PROMPT-001');
  if (values.name !== name || (Object.hasOwn(values, 'agent') && !agentNames.has(values.agent))) {
    fail(`${relative} must declare its valid name and, when specified, a known agent`, 'STRUCT-PROMPT-001');
  }
  if (Object.hasOwn(values, 'tools')) {
    const allowed = nativeTools[values.agent];
    if (!allowed || parseStringList(values.tools, relative, 'tools').some((tool) => !allowed.includes(tool))) {
      fail(`${relative} tools must not expand ${values.agent} capabilities`);
    }
  }
}

function checkAgentMetadata(relative, values, blocks, agentNames) {
  const name = values.name;
  if (!Object.hasOwn(nativeTools, name)) {
    fail(`${relative} has an unrecognized agent role: ${name}; declare its tool and invocation boundary in the checker`);
  }
  if (Object.hasOwn(values, 'agents') || Object.hasOwn(values, 'handoffs')) fail(`${relative} must not use Local delegation metadata`);
  if (!equal(parseStringList(values.tools, relative, 'tools'), nativeTools[name])) fail(`${relative} tools differ from its declared role boundary`);
  if (name === repositoryMaintenanceAgentName) {
    if (values['user-invocable'] !== 'true') fail(`${relative} directly selectable role must be user-invocable`);
  } else if (!manualHandoffCoordinators.has(name) && values['user-invocable'] !== 'false') {
    fail(`${relative} worker must not be user-invocable`);
  }
}

// Metadata/discovery only: this does not recognize English consent policy,
// select a receiver, or establish human invocation or runtime compliance.
function checkManualEntryContracts(inventory, parsedByPath) {
  const allowed = new Set(['name', 'description', 'user-invocable', 'disable-model-invocation', 'argument-hint']);
  for (const name of manualEntryNames) {
    const relative = `.github/skills/${name}/SKILL.md`;
    const reject = (message) => fail(`${relative}: ${message}`, 'ENTRY-CONTRACT-001');
    if (!inventory.chatSkills.includes(relative)) reject('required manual entry must be discovered');
    const { values } = parsedByPath.get(relative);
    if (values.name !== name) reject('entry name must match its directory');
    if (values['user-invocable'] !== 'true' || values['disable-model-invocation'] !== 'true') {
      reject('entry must explicitly declare user-invocable: true and disable-model-invocation: true');
    }
    for (const field of Object.keys(values)) {
      if (!allowed.has(field)) reject(`unsupported manual entry metadata: ${field}; Skills do not select an agent`);
    }
  }
}

const stageMenuPaths = new Map([
  ['.github/skills/rpir-research/SKILL.md', 'rpir-research'],
  ['.github/skills/rpir-plan/SKILL.md', 'rpir-plan'],
  ['.github/skills/rpir-implement/SKILL.md', 'rpir-implement'],
  ['.github/skills/rpir-review/SKILL.md', 'rpir-review'],
  ['.github/skills/rpir-remediate-review/SKILL.md', 'rpir-remediate-review']
]);
const failureReportPath = '.github/skills/rpir-failure-report/SKILL.md';

// Shared per-path menu invariant over full physical discovery, including
// Toolkit-only Skills.
function checkMenuPolicy(inventory, parsedByPath) {
  const discovered = new Set(inventory.chatSkills);
  for (const [relative, name] of stageMenuPaths) {
    const reject = (message) => fail(`${relative}: ${message}`, 'MENU-POLICY-001');
    if (!discovered.has(relative)) reject('required visible stage entry is missing');
    const parsed = parsedByPath.get(relative);
    if (!parsed) reject('required visible stage entry cannot be parsed');
    if (parsed.values.name !== name) reject('visible stage entry name must match its exact path');
    if (parsed.values['user-invocable'] !== 'true') reject('visible stage entry must explicitly declare user-invocable: true');
    if (parsed.values['disable-model-invocation'] !== 'true') reject('visible stage entry must explicitly declare disable-model-invocation: true');
  }
  const failureReject = (message) => fail(`${failureReportPath}: ${message}`, 'MENU-POLICY-001');
  if (!discovered.has(failureReportPath)) failureReject('required visible non-phase Skill is missing');
  const failureEntry = parsedByPath.get(failureReportPath);
  if (!failureEntry) failureReject('visible non-phase Skill cannot be parsed');
  if (failureEntry.values.name !== 'rpir-failure-report') {
    failureReject('visible non-phase Skill name must match its exact path');
  }
  if (failureEntry.values['user-invocable'] !== 'true') {
    failureReject('visible non-phase Skill must explicitly declare user-invocable: true');
  }
  if (failureEntry.values['disable-model-invocation'] !== 'true') {
    failureReject('visible non-phase Skill must explicitly declare disable-model-invocation: true');
  }
  const failureMetadata = new Set(['name', 'description', 'user-invocable', 'disable-model-invocation']);
  for (const field of Object.keys(failureEntry.values)) {
    if (!failureMetadata.has(field)) {
      failureReject(`unsupported visible non-phase Skill metadata: ${field}`);
    }
  }
  for (const relative of inventory.chatSkills) {
    if (stageMenuPaths.has(relative) || relative === failureReportPath) continue;
    const reject = (message) => fail(`${relative}: ${message}`, 'MENU-POLICY-001');
    const parsed = parsedByPath.get(relative);
    if (!parsed) reject('non-stage definition cannot be parsed');
    if (parsed.values['user-invocable'] !== 'false') reject('non-stage definition must explicitly declare user-invocable: false');
    if (Object.hasOwn(parsed.values, 'disable-model-invocation') &&
        parsed.values['disable-model-invocation'] !== 'false') {
      reject('non-stage definition must omit disable-model-invocation or declare literal false');
    }
  }
  for (const relative of inventory.chatSkills) {
    const name = parsedByPath.get(relative)?.values.name;
    if (stageMenuPaths.has(relative) || !name) continue;
    for (const [stagePath, stageName] of stageMenuPaths) {
      if (relative !== stagePath && name === stageName) {
        fail(`${relative}: visible stage identity is misplaced; expected ${stagePath}`, 'MENU-POLICY-001');
      }
    }
  }
  return true;
}

function checkSkillIdentities(inventory, parsedByPath) {
  const names = new Set();
  for (const relative of inventory.chatSkills) {
    const name = parsedByPath.get(relative).values.name;
    if (names.has(name)) fail(`Duplicate Skill identity: ${name}`, 'SKILL-IDENTITY-001');
    names.add(name);
    if (name !== path.posix.basename(path.posix.dirname(relative))) {
      fail(`${relative} Skill name must match its directory`, 'SKILL-IDENTITY-001');
    }
  }
}

function skillMarkdownResources(inventory) {
  const resources = new Set();
  for (const skill of skillPayloadRoots(inventory.chatSkills)) {
    const base = sourcePath(skill);
    function visit(full, relative) {
      let stat;
      try { ({ stat } = inspectPath(relative)); }
      catch (error) { fail(`Cannot inspect Skill resource ${relative}: ${error.message}`); }
      if (stat.isSymbolicLink()) fail(`Symbolic links are not allowed in Skill resources: ${relative}`);
      if (stat.isFile()) {
        if (relative.toLowerCase().endsWith('.md')) resources.add(normalize(relative));
        return;
      }
      if (!stat.isDirectory()) fail(`Unsupported Skill resource path: ${relative}`);
      let names;
      try { names = fs.readdirSync(full).sort(); }
      catch (error) { fail(`Cannot read Skill resource directory ${relative}: ${error.message}`); }
      for (const name of names) visit(path.join(full, name), `${relative}/${name}`);
    }
    visit(base, skill);
  }
  return [...resources].sort();
}

// Inspect the whole physical Skills tree, not just discovered payload roots.
// Keep this callable independently of unrelated model/policy diagnostics.
function checkSkillInventory(inventory) {
  const skillsDirectory = '.github/skills';
  const skillRoots = skillPayloadRoots(includeExcludedSkills(inventory).chatSkills);
  let directoryCount = 0;
  let fileCount = 0;
  const reject = (message) => fail(message, 'SKILL-INVENTORY-001');
  function visit(relative) {
    let full;
    let stat;
    try { ({ full, stat } = inspectPath(relative)); }
    catch (error) { reject(`Cannot inspect Skill inventory ${relative}: ${error.message}`); }
    if (stat.isFile()) {
      if (!skillRoots.some((skillRoot) => relative.startsWith(`${skillRoot}/`))) {
        reject(`Orphan Skill resource: ${relative}`);
      }
      fileCount += 1;
      return;
    }
    if (!stat.isDirectory()) reject(`Unsupported Skill inventory path: ${relative}`);
    let names;
    try { names = fs.readdirSync(full).sort(); }
    catch (error) { reject(`Cannot read Skill inventory directory ${relative}: ${error.message}`); }
    if (relative !== skillsDirectory) {
      directoryCount += 1;
      if (!names.length) reject(`Empty Skill directory: ${relative}`);
    }
    for (const name of names) visit(`${relative}/${name}`);
  }
  visit(skillsDirectory);
  return { skillCount: skillRoots.length, directoryCount, fileCount };
}

// The role-profile table and its heading scope are a mechanically consumed interface.
function section(text, heading) {
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
  if (start < 0) return '';
  const depth = heading.match(/^#+/)[0].length;
  const end = lines.findIndex((line, index) => index > start &&
    new RegExp(`^#{1,${depth}} `).test(line));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n');
}

function checkArchitectureDecisionRecordContract(sources = {}) {
  const relative = '.github/skills/rpir-architecture-decision-records/SKILL.md';
  const skill = sources.skill ?? readText(relative);
  const metadata = parseFrontmatterText(skill, relative).values;
  if (metadata.name !== 'rpir-architecture-decision-records' || metadata['user-invocable'] !== 'false') {
    fail('ADR Skill must use its directory name and remain non-invocable', 'ADR-CONTRACT-001');
  }
  for (const resource of ['references/research-input-coverage.md', 'templates/adr.md']) {
    if (!skill.includes(`](${resource})`)) fail(`ADR Skill must directly link ${resource}`, 'ADR-CONTRACT-001');
  }
  return true;
}

function checkLifecycleCandidatePatterns(instruction) {
  const values = parseFrontmatterText(instruction, 'lifecycle-records.instructions.md').values;
  const suffixes = ['research-brief', 'implementation-plan', 'implementation-report', 'review-report'];
  const record = '[0-9][0-9][0-9]-';
  const expected = suffixes.flatMap((suffix) => [
    `docs/planning/**/${record}${suffix}.md`,
    `docs/delivery/**/${record}${suffix}.md`,
    `**/copilot/${record}[a-z0-9]*/${record}${suffix}.md`
  ]);
  const actual = typeof values.applyTo === 'string' ? values.applyTo.split(',').map((item) => item.trim()) : [];
  if (actual.length !== expected.length || new Set(actual).size !== expected.length ||
      actual.some((pattern) => !expected.includes(pattern))) {
    fail('Lifecycle instruction must declare exactly the twelve authored candidate patterns', 'RPIR-RECORD-001');
  }
  return true;
}

function checkModelAuthoringContract(sources = {}) {
  const relative = '.github/skills/rpir-create-copilot-agent/templates/agent.md';
  const template = sources.agentTemplate ?? readText(relative);
  const templateFrontmatter = template.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] || '';
  if (!templateFrontmatter || /^\s*(?:model|model-policy|reasoning-effort):/m.test(templateFrontmatter)) {
    fail(`${relative} must keep model and effort frontmatter inert`, 'MODEL-AUTHORING-001');
  }
  return true;
}

function checkModelProfileCoverage(profile, agentPaths) {
  const rows = section(profile, '# Authoritative role profiles').split('\n')
    .filter((line) => /^\s*\|/.test(line))
    .filter((line) => line !== '| Agent definition | Recommended model | Reasoning policy | Selection policy |' &&
      line !== '| --- | --- | --- | --- |');
  const profiles = new Map();
  for (const row of rows) {
    const match = row.match(/^\| `([a-z0-9-]+\.agent\.md)` \| `(fusion|gpt-6\.1-sol|gpt-6\.1-terra|gpt-6-luna|hydrafusion)` \| ([^|]+) \| (Preferred|Required|No authored override) \|$/);
    if (!match) fail(`Unsupported model profile row: ${row}`, 'MODEL-PROFILE-001');
    const [, name, model, reasoningPolicy, selectionPolicy] = match;
    if (profiles.has(name)) fail(`Duplicate model profile: ${name}`, 'MODEL-PROFILE-001');
    const entry = { model, reasoningPolicy: reasoningPolicy.trim(), selectionPolicy };
    const fixed = coordinatorProfileFiles.has(name)
      ? { model: 'fusion', reasoningPolicy: 'Standard; authored override', selectionPolicy: 'Preferred' }
      : fusionManagedProfileFiles.has(name)
        ? { model: 'fusion', reasoningPolicy: 'Fusion-managed; no authored override', selectionPolicy: 'No authored override' }
        : null;
    if (fixed && !equal(entry, fixed)) fail(`Model profile drift: ${name}`, 'MODEL-PROFILE-001');
    profiles.set(name, entry);
  }
  const expected = agentPaths.map((relative) => path.posix.basename(relative));
  if (new Set(expected).size !== expected.length) fail('Duplicate agent profile identity', 'MODEL-PROFILE-001');
  for (const name of expected) if (!profiles.has(name)) fail(`Missing model profile: ${name}`, 'MODEL-PROFILE-001');
  for (const name of profiles.keys()) if (!expected.includes(name)) fail(`Orphan model profile: ${name}`, 'MODEL-PROFILE-001');
  return profiles;
}

function checkModelProjection(relative, values, profiles) {
  const expected = profiles.get(path.posix.basename(relative));
  if (!expected || typeof values.model !== 'string' || !values.model.trim()) {
    fail(`${relative} must declare its single profile model`, 'MODEL-PROJECTION-001');
  }
  let actual;
  try { actual = parseTextScalar(values.model.trim(), relative, 'model'); }
  catch { fail(`${relative} has unsupported model metadata`, 'MODEL-PROJECTION-001'); }
  if (actual !== expected.model) {
    fail(`${relative} model must match its profile: ${expected.model}`, 'MODEL-PROJECTION-001');
  }
  const coordinator = coordinatorProfileFiles.has(path.posix.basename(relative));
  const fixed = coordinator
    ? { model: 'fusion', reasoningPolicy: 'Standard; authored override', selectionPolicy: 'Preferred' }
    : fusionManagedProfileFiles.has(path.posix.basename(relative))
      ? { model: 'fusion', reasoningPolicy: 'Fusion-managed; no authored override', selectionPolicy: 'No authored override' }
      : null;
  if (fixed && !equal(expected, fixed)) fail(`${relative} profile differs from its fixed allocation`, 'MODEL-PROJECTION-001');
  if (coordinator) {
    for (const [field, expectedValue] of [['reasoning-effort', 'standard'], ['model-policy', 'preferred']]) {
      let actualValue;
      try { actualValue = parseTextScalar((values[field] || '').trim(), relative, field); }
      catch { fail(`${relative} has unsupported ${field} metadata`, 'MODEL-PROJECTION-001'); }
      if (actualValue !== expectedValue) fail(`${relative} must declare ${field}: ${expectedValue}`, 'MODEL-PROJECTION-001');
    }
  } else {
    if (Object.hasOwn(values, 'reasoning-effort')) fail(`${relative} must omit authored reasoning-effort`, 'MODEL-PROJECTION-001');
    if (Object.hasOwn(values, 'model-policy')) fail(`${relative} must omit authored model-policy`, 'MODEL-PROJECTION-001');
    if (expected.selectionPolicy !== 'No authored override') fail(`${relative} has unsupported selection policy`, 'MODEL-PROJECTION-001');
  }
}

function checkCustomizationContracts(inventory) {
  inventory = includeExcludedSkills(inventory);
  const projectedSkillRoots = skillPayloadRoots(inventory.chatSkills
    .filter((relative) => projectArtifactPath(relative) !== null));
  const artifacts = classes.flatMap((definition) => inventory[definition.name]);
  const parsedByPath = new Map();
  const names = new Map();
  const skillEntries = new Set(inventory.chatSkills);
  for (const relative of artifacts) {
    const parsed = parseFrontmatterText(readText(relative), relative);
    if (skillEntries.has(relative)) {
      const description = parseTextScalar((parsed.values.description || '').trim(), relative, 'description');
      if (!description.trim()) fail(`${relative} must declare a non-empty text description`);
    }
    if (names.has(parsed.values.name)) fail(`Duplicate customization name ${parsed.values.name}: ${names.get(parsed.values.name)} and ${relative}`);
    names.set(parsed.values.name, relative);
    parsedByPath.set(relative, parsed);
  }

  checkMenuPolicy(inventory, parsedByPath);
  checkManualEntryContracts(inventory, parsedByPath);
  checkSkillIdentities(inventory, parsedByPath);
  const agentPaths = inventory.chatAgents;
  const nativeProfile = readText('.github/skills/rpir-agent-model-selection/references/role-profiles.md');
  const skillNames = new Set(inventory.chatSkills.map((relative) => parsedByPath.get(relative).values.name));
  const nativeAgentNames = new Set(agentPaths.map((relative) => parsedByPath.get(relative).values.name));
  for (const relative of agentPaths) {
    checkNativeAgentContract(relative, parsedByPath.get(relative), nativeAgentNames, skillNames, nativeProfile);
  }
  const profiles = checkModelProfileCoverage(nativeProfile, agentPaths);
  const agentNames = new Set(agentPaths.map((relative) => parsedByPath.get(relative).values.name));
  const promptPaths = inventory.chatPromptFiles;
  for (const relative of promptPaths) {
    checkPromptMetadata(relative, parsedByPath.get(relative).values, agentNames);
  }

  for (const relative of agentPaths) {
    const { values, blocks } = parsedByPath.get(relative);
    checkAgentMetadata(relative, values, blocks, agentNames);
    checkModelProjection(relative, values, profiles);
  }

  for (const relative of artifacts) {
    const parsed = parsedByPath.get(relative);
    if (relative.startsWith('.github/instructions/') && !parsed.values.applyTo?.trim()) {
      fail(`${relative} must declare a non-empty applyTo field`);
    }
    checkLocalLinks(relative, parsed.text, projectedSkillRoots);
  }

  const resources = skillMarkdownResources(inventory);
  for (const relative of resources) {
    if (!parsedByPath.has(relative)) checkLocalLinks(relative, readText(relative), projectedSkillRoots);
  }
  checkArchitectureDecisionRecordContract();
  checkLifecycleCandidatePatterns(readText('.github/instructions/lifecycle-records.instructions.md'));
  checkModelAuthoringContract();
  checkSkillInventory(inventory);
  return { artifactCount: artifacts.length, resourceCount: resources.length };
}

const nativeCoordinatorNames = ['RPIR Research', 'RPIR Plan', 'RPIR Implement', 'RPIR Review'];

function checkCoordinatorNativeContracts(inventory) {
  inventory = includeExcludedSkills(inventory);
  const results = nativeCoordinatorNames.map((name) => ({ name, error: null }));
  let profile;
  let parsedByPath;
  let agentNames;
  let skillNames;
  try {
    const agentPaths = inventory.chatAgents;
    parsedByPath = new Map(agentPaths.map((relative) => [
      relative, parseFrontmatterText(readText(relative), relative)
    ]));
    agentNames = new Set([...parsedByPath.values()].map(({ values }) => values.name));
    skillNames = new Set(inventory.chatSkills.map((relative) =>
      parseFrontmatterText(readText(relative), relative).values.name));
    profile = readText('.github/skills/rpir-agent-model-selection/references/role-profiles.md');
  } catch (error) {
    for (const result of results) result.error = error.contractId ? error : Object.assign(
      new Error(error.message), { contractId: 'NATIVE-AGENT-001' });
    return results;
  }

  for (const result of results) {
    try {
      const relative = inventory.chatAgents.find((entry) =>
        parsedByPath.get(entry)?.values.name === result.name);
      if (!relative) fail(`Missing actual coordinator definition: ${result.name}`, 'NATIVE-AGENT-001');
      checkNativeAgentContract(relative, parsedByPath.get(relative), agentNames, skillNames, profile);
    } catch (error) {
      result.error = error;
    }
  }
  return results;
}

function report(label, error, category) {
  if (!error) {
    console.log(`${label}: PASS`);
    return false;
  }
  console.error(`DIAGNOSTIC FAIL ${error.contractId || category}: ${error.message}`);
  console.error(`${label}: FAIL`);
  return true;
}

function main() {
  let failed = false;
  let inventory;
  try {
    inventory = discover();
    failed = report('Discovery', null, 'DISCOVERY-001') || failed;
  }
  catch (error) { failed = report('Discovery', error, 'DISCOVERY-001'); }

  if (inventory) {
    for (const result of checkCoordinatorNativeContracts(inventory)) {
      failed = report(`${result.name} coordinator-native`, result.error, 'NATIVE-AGENT-001') || failed;
    }
    try {
      const contractInventory = includeExcludedSkills(inventory);
      const parsedByPath = new Map(contractInventory.chatSkills.map((relative) => [
        relative, parseFrontmatterText(readText(relative), relative)
      ]));
      failed = report('Menu policy', !checkMenuPolicy(contractInventory, parsedByPath) ? new Error('Menu policy failed') : null, 'MENU-POLICY-001') || failed;
    } catch (error) {
      failed = report('Menu policy', error, 'MENU-POLICY-001') || failed;
    }
    try {
      const { artifactCount, resourceCount } = checkCustomizationContracts(inventory);
      failed = report(`Customization structure (${artifactCount} artifacts; ${resourceCount} Skill Markdown files)`, null, 'STRUCT-001') || failed;
    } catch (error) { failed = report('Customization structure', error, 'STRUCT-001') || failed; }
  } else {
    for (const name of nativeCoordinatorNames) {
      console.error(`${name} coordinator-native: NOT RUN (discovery unavailable)`);
    }
    console.error('Customization structure: NOT RUN (discovery unavailable)');
    failed = true;
  }

  console.log(limitation);
  if (failed) process.exitCode = 1;
}

if (require.main === module) {
  try { main(); }
  catch (error) {
    console.error(`Copilot structural verification failed: ${error.message}`);
    process.exitCode = 1;
    console.log(limitation);
  }
}

module.exports = {
  checkAgentMetadata, checkLocalLinks, checkPromptMetadata,
  checkManualEntryContracts, checkMenuPolicy, checkSkillIdentities, skillMarkdownResources, checkSkillInventory,
  checkNativeAgentContract,
  checkLifecycleCandidatePatterns,
  checkCustomizationContracts, checkArchitectureDecisionRecordContract, checkModelAuthoringContract, checkModelProfileCoverage, checkModelProjection,
  checkCoordinatorNativeContracts,
  parseFrontmatterText, parseHandoffs, parseStringList
};
