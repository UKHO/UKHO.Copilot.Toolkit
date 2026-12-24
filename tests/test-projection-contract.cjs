'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  projectArtifactPath,
  projectionContract,
  root,
  transformProjectionContent
} = require('../scripts/discover-copilot-artifacts.cjs');

function normalizeLf(text) {
  return text.replace(/\r\n/g, '\n');
}

function read(relative) {
  return fs.readFileSync(path.join(root, relative), 'utf8');
}

function resolveFixtureLink(fromFile, target) {
  if (typeof target !== 'string' || !target || target.startsWith('/') ||
      target.startsWith('//') || target.includes('\\') || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(target)) {
    throw new Error(`Not a contained relative fixture link: ${target}`);
  }
  const pluginRoot = '/fixture/plugin';
  const resolved = path.posix.resolve(pluginRoot, path.posix.dirname(fromFile), target);
  const relative = path.posix.relative(pluginRoot, resolved);
  if (!relative || relative === '..' || relative.startsWith('../') || path.posix.isAbsolute(relative)) {
    throw new Error(`Fixture link escapes plugin root: ${target}`);
  }
  return relative;
}

let cases = 0;
function equal(actual, expected, message) {
  assert.deepEqual(actual, expected, message);
  cases += 1;
}
function throws(operation, message) {
  assert.throws(operation, Error, message);
  cases += 1;
}

const legacySkill = '.github/skills/agent-instruction-refactoring/SKILL.md';
const toolkitOnlySkill = '.github/skills/toolkit-marketplace-projection/SKILL.md';
const documentationWritingSkill = '.github/skills/rpir-documentation-writing/SKILL.md';
const maintenanceAgent = '.github/agents/copilot-artifact-maintainer.agent.md';
const maintenanceAgentNearMatch = '.github/agents/copilot-artifact-maintainer-example.agent.md';
equal(projectionContract.skills.excludedSkillManifests, [legacySkill, toolkitOnlySkill],
  'the projection has only the two exact Toolkit-only Skill exclusions');
equal(projectionContract.agents.excludedPaths, [maintenanceAgent],
  'the repository-only maintenance agent has one exact projection exclusion');

const fixtureSources = [
  '.github/agents/plan.agent.md',
  '.github/agents/worker.agent.md',
  maintenanceAgent,
  maintenanceAgentNearMatch,
  '.github/agents/not-an-agent.md',
  '.github/agents/nested/ignored.agent.md',
  '.github/skills/rpir-lifecycle-core/SKILL.md',
  '.github/skills/rpir-lifecycle-core/references/lifecycle-records.md',
  '.github/skills/rpir-lifecycle-core/templates/example.md',
  documentationWritingSkill,
  legacySkill,
  '.github/skills/agent-instruction-refactoring/private/example.md',
  toolkitOnlySkill,
  '.github/skills/toolkit-marketplace-projection/README.md',
  '.github/instructions/lifecycle-records.instructions.md',
  '.github/prompts/example.prompt.md'
];
const projectedInventory = fixtureSources.map(projectArtifactPath).filter(Boolean).sort();
equal(projectedInventory, [
  'com.github.copilot/agents/plan.agent.md',
  'com.github.copilot/agents/worker.agent.md',
  'com.github.copilot/agents/copilot-artifact-maintainer-example.agent.md',
  'skills/rpir-lifecycle-core/SKILL.md',
  'skills/rpir-lifecycle-core/references/lifecycle-records.md',
  'skills/rpir-lifecycle-core/templates/example.md',
  'skills/rpir-documentation-writing/SKILL.md'
].sort(), 'only the declared agent and complete Skill fixture paths are projected');
equal(projectArtifactPath(maintenanceAgent), null,
  'the exact repository-only maintenance agent has no projected path');
equal(projectArtifactPath(maintenanceAgentNearMatch),
  'com.github.copilot/agents/copilot-artifact-maintainer-example.agent.md',
  'the exclusion does not broaden to similarly named agent paths');
for (const marketplaceOwned of projectionContract.marketplaceOwned.paths) {
  equal(projectArtifactPath(marketplaceOwned), null, `${marketplaceOwned} is marketplace-owned`);
}

equal(projectArtifactPath(projectionContract.lifecycleInstruction.sourcePath), null,
  'the scoped lifecycle instruction is not copied');
equal(projectArtifactPath(projectionContract.lifecycleInstruction.representedBySkillReference),
  'skills/rpir-lifecycle-core/references/lifecycle-records.md',
  'the existing lifecycle Skill reference is projected as part of its Skill payload');

const agentSource = [
  '[lifecycle](../skills/rpir-lifecycle-core/references/lifecycle-records.md)',
  '[unchanged](../skills/rpir-safe-implementation/SKILL.md)',
  '[not-the-exact-rule] (../skills/not-rewritten.md)'
].join('\r\n');
const transformedAgent = transformProjectionContent('.github/agents/plan.agent.md', agentSource);
equal(normalizeLf(transformedAgent), [
  '[lifecycle](../../skills/rpir-lifecycle-core/references/lifecycle-records.md)',
  '[unchanged](../../skills/rpir-safe-implementation/SKILL.md)',
  '[not-the-exact-rule] (../skills/not-rewritten.md)'
].join('\n'), 'agent content receives only the declared exact link rewrite');
equal(normalizeLf(transformedAgent), normalizeLf(transformProjectionContent(
  '.github/agents/plan.agent.md', agentSource.replace(/\r\n/g, '\n')
)), 'agent parity comparison is line-ending normalized');

const skillPayload = '# Fixture Skill\r\n\r\n[resource](references/example.md)\r\n';
equal(normalizeLf(transformProjectionContent(
  '.github/skills/rpir-lifecycle-core/SKILL.md', skillPayload
)), normalizeLf(skillPayload), 'Skill payload is unchanged apart from comparison normalization');
const skillResource = 'A linked resource with [relative content](nested/example.md).\r\n';
equal(normalizeLf(transformProjectionContent(
  '.github/skills/rpir-lifecycle-core/references/lifecycle-records.md', skillResource
)), normalizeLf(skillResource), 'Skill reference resources remain unchanged');
const documentationWritingText = '---\r\nname: rpir-documentation-writing\r\n---\r\n# Documentation writing\r\n';
equal(normalizeLf(transformProjectionContent(documentationWritingSkill, documentationWritingText)),
  normalizeLf(documentationWritingText), 'the exact documentation-writing Skill payload is unchanged');
equal(transformProjectionContent(legacySkill, skillPayload), null,
  'excluded Skill manifests have no projected content');
equal(transformProjectionContent('.github/skills/agent-instruction-refactoring/private/example.md', skillPayload),
  null, 'resources beneath an excluded Skill root are also excluded');

const transformedLinks = [...transformedAgent.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
equal(transformedLinks.map((target) => resolveFixtureLink(
  'com.github.copilot/agents/plan.agent.md', target
)), [
  'skills/rpir-lifecycle-core/references/lifecycle-records.md',
  'skills/rpir-safe-implementation/SKILL.md'
], 'rewritten agent links resolve within the fixture plugin root');
for (const target of [
  '../../../outside/SKILL.md',
  '/outside/SKILL.md',
  '\\outside\\SKILL.md',
  'https://example.invalid/SKILL.md'
]) {
  throws(() => resolveFixtureLink('com.github.copilot/agents/plan.agent.md', target),
    `unsafe fixture link is rejected: ${target}`);
}

const lifecyclePath = '.github/instructions/lifecycle-records.instructions.md';
const lifecycleReference = '.github/skills/rpir-lifecycle-core/references/lifecycle-records.md';
const instructionText = read(lifecyclePath);
const referenceText = read(lifecycleReference);
const frontmatter = instructionText.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
assert.ok(frontmatter, 'lifecycle instruction has delimited frontmatter');
const applyTo = frontmatter[1].match(/^applyTo:\s*'([^']*)'\s*$/m);
assert.ok(applyTo, 'lifecycle instruction has structured applyTo data');
const instructionPatterns = applyTo[1].split(',').map((pattern) => pattern.trim());
const patternHeader = referenceText.match(/^## Candidate record patterns[ \t]*\r?\n/m);
assert.ok(patternHeader, 'lifecycle reference has a candidate-pattern section');
const patternStart = patternHeader.index + patternHeader[0].length;
const remainingReference = referenceText.slice(patternStart);
const nextHeading = remainingReference.search(/^## /m);
const patternSection = nextHeading < 0 ? remainingReference : remainingReference.slice(0, nextHeading);
const referencePatterns = [...patternSection.matchAll(/^- `([^`]+)`\s*$/gm)]
  .map((match) => match[1]);
equal(instructionPatterns.length, 12, 'the instruction retains exactly twelve candidate patterns');
equal(new Set(instructionPatterns).size, 12, 'candidate patterns are unique');
equal([...instructionPatterns].sort(), [...referencePatterns].sort(),
  'instruction applyTo data exactly matches the Skill reference candidate-pattern list');

console.log(`Projection fixture contract: PASS (${cases} focused cases)`);
