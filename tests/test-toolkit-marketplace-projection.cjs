'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const repositoryRoot = path.resolve(__dirname, '..');
const scriptSource = path.join(repositoryRoot, 'scripts', 'project-toolkit-marketplace.cjs');
const discoverySource = path.join(repositoryRoot, 'scripts', 'discover-copilot-artifacts.cjs');
const node = process.execPath;
const classifications = new Set([
  'unchanged', 'stale-expected', 'added', 'removed-source', 'drift', 'history-unavailable'
]);
let assertions = 0;
let skipped = 0;

function equal(actual, expected, message) {
  assert.deepEqual(actual, expected, message);
  assertions += 1;
}

function truthy(value, message) {
  assert.ok(value, message);
  assertions += 1;
}

function run(command, args, cwd, expected = 0) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    windowsHide: true,
    shell: false
  });
  if (result.error) throw result.error;
  if (result.status !== expected) {
    throw new Error(`${command} ${args.join(' ')} exited ${result.status}, expected ${expected}\n${result.stderr}`);
  }
  return result;
}

function git(directory, args) {
  return run('git', ['-C', directory, ...args], directory);
}

function gitText(directory, args) {
  return git(directory, args).stdout.trim();
}

function write(directory, relative, content) {
  const full = path.join(directory, ...relative.split('/'));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function commit(directory, message) {
  git(directory, ['add', '--all']);
  git(directory, ['-c', 'user.name=Projection fixture', '-c', 'user.email=projection-fixture@example.invalid',
    'commit', '-m', message, '--quiet']);
}

function createGit(directory) {
  fs.mkdirSync(directory, { recursive: true });
  git(directory, ['init', '--quiet']);
}

function safeCleanup(directory) {
  const stat = fs.lstatSync(directory);
  const isReparsePoint = (stat.win32Attributes & 0x400) !== 0;
  assert.ok(stat.isDirectory() && !stat.isSymbolicLink() && !isReparsePoint,
    'cleanup root remains a directory and is not a symlink or reparse point');

  const temporaryRoot = fs.realpathSync.native(os.tmpdir());
  const fixture = fs.realpathSync.native(directory);
  const canonicalParent = path.dirname(fixture);
  const normalizeIdentity = (value) => {
    const normalized = path.normalize(value);
    return process.platform === 'win32' ? normalized.toLowerCase() : normalized;
  };
  assert.equal(normalizeIdentity(canonicalParent), normalizeIdentity(temporaryRoot),
    'cleanup root remains an exact child of the canonical temporary directory');
  assert.ok(path.basename(fixture).startsWith('toolkit-projection-fixture-'),
    'cleanup is limited to the exact generated temporary fixture');
  fs.rmSync(fixture, { recursive: true, force: false });
}

function comparableWindowsIdentity(value) {
  let normalized = path.resolve(value);
  if (normalized.startsWith('\\\\?\\UNC\\')) {
    normalized = `\\\\${normalized.slice('\\\\?\\UNC\\'.length)}`;
  } else if (normalized.startsWith('\\\\?\\')) {
    normalized = normalized.slice('\\\\?\\'.length);
  }
  return normalized.toLowerCase();
}

function assertNoReparseComponents(value) {
  const absolute = path.resolve(value);
  const parsed = path.parse(absolute);
  let current = parsed.root;
  const components = [current, ...absolute.slice(parsed.root.length).split(path.sep).filter(Boolean)
    .map((component) => {
      current = path.join(current, component);
      return current;
    })];
  for (const componentPath of components) {
    const stat = fs.lstatSync(componentPath);
    truthy(!stat.isSymbolicLink() &&
      !(typeof stat.win32Attributes === 'number' && (stat.win32Attributes & 0x400) !== 0),
    `short-name fixture component has no reparse point: ${componentPath}`);
  }
}

function createLink(target, link, type) {
  try {
    fs.symlinkSync(target, link, type);
    return true;
  } catch (error) {
    if (['EPERM', 'EACCES', 'ENOTSUP', 'EOPNOTSUPP'].includes(error.code)) {
      skipped += 1;
      return false;
    }
    throw error;
  }
}

function copyProjectionScript(toolkit) {
  const scripts = path.join(toolkit, 'scripts');
  fs.mkdirSync(scripts, { recursive: true });
  fs.copyFileSync(scriptSource, path.join(scripts, 'project-toolkit-marketplace.cjs'));
  fs.copyFileSync(discoverySource, path.join(scripts, 'discover-copilot-artifacts.cjs'));
}

function makeCheck(toolkit, worktree, branch, base, reportPath) {
  return run(node, [
    path.join(toolkit, 'scripts', 'project-toolkit-marketplace.cjs'),
    'check', '--worktree', worktree, '--branch', branch, '--base', base, '--report', reportPath
  ], toolkit);
}

function apply(toolkit, worktree, branch, base, reportPath, resolutionPath, expected = 0) {
  return run(node, [
    path.join(toolkit, 'scripts', 'project-toolkit-marketplace.cjs'),
    'apply', '--worktree', worktree, '--branch', branch, '--base', base,
    '--report', reportPath, '--resolution', resolutionPath
  ], toolkit, expected);
}

function classificationMap(report) {
  for (const entry of report.entries) truthy(classifications.has(entry.classification),
    `known classification for ${entry.path}`);
  return new Map(report.entries.map((entry) => [entry.path, entry.classification]));
}

function resolutionFor(report, actionFor) {
  return {
    schema: 'toolkit-marketplace-projection-resolution/v1',
    reportId: report.reportId,
    decisions: report.entries
      .filter((entry) => ['drift', 'history-unavailable', 'removed-source'].includes(entry.classification))
      .map((entry) => ({ path: entry.path, action: actionFor(entry) }))
  };
}

function main() {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'toolkit-projection-fixture-'));
  let bodyFailed = false;
  let bodyError;
  try {
    const toolkit = path.join(temporary, 'toolkit');
    const worktree = path.join(temporary, 'marketplace');
    const plugin = path.join(worktree, 'plugins', 'ukho-copilot-toolkit');
    createGit(toolkit);
    copyProjectionScript(toolkit);
    for (const directory of ['.github/agents', '.github/skills', '.github/instructions']) {
      fs.mkdirSync(path.join(toolkit, ...directory.split('/')), { recursive: true });
    }

    const unchanged = '.github/agents/unchanged.agent.md';
    const stale = '.github/agents/stale.agent.md';
    const conflict = '.github/agents/conflict.agent.md';
    const removed = '.github/skills/removed/SKILL.md';
    const renamedBefore = '.github/skills/rename-before/SKILL.md';
    const renamedAfter = '.github/skills/rename-after/SKILL.md';
    const added = '.github/skills/added/SKILL.md';
    const unavailable = '.github/skills/uncommitted/SKILL.md';
    const unprojectedBefore = '.github/prompts/from-prompt.prompt.md';
    const unprojectedAfter = '.github/skills/from-prompt/SKILL.md';
    const initial = new Map([
      [unchanged, '# unchanged\n'],
      [stale, '# stale version one\n'],
      [conflict, '# conflict version one\n'],
      [removed, '# removed from Toolkit\n'],
      [renamedBefore, '# renamed history\n'],
      [unprojectedBefore, '# prompt-era history\n']
    ]);
    for (const [relative, content] of initial) write(toolkit, relative, content);
    commit(toolkit, 'initial Toolkit projection');

    write(toolkit, stale, '# stale version two\n');
    write(toolkit, conflict, '# conflict version two\n');
    fs.rmSync(path.join(toolkit, ...removed.split('/')));
    fs.mkdirSync(path.dirname(path.join(toolkit, ...renamedAfter.split('/'))), { recursive: true });
    git(toolkit, ['mv', renamedBefore, renamedAfter]);
    fs.mkdirSync(path.dirname(path.join(toolkit, ...unprojectedAfter.split('/'))), { recursive: true });
    git(toolkit, ['mv', unprojectedBefore, unprojectedAfter]);
    commit(toolkit, 'rename Toolkit Skill path');
    write(toolkit, renamedAfter, '# renamed version two\n');
    write(toolkit, unprojectedAfter, '# skill version two\n');
    write(toolkit, added, '# newly added\n');
    commit(toolkit, 'update renamed Toolkit Skill');
    write(toolkit, unavailable, '# uncommitted current source\n');

    createGit(worktree);
    fs.mkdirSync(plugin, { recursive: true });
    write(plugin, 'plugin.json', '{"marketplace":"owned"}\n');
    write(plugin, 'README.md', '# Marketplace-owned README\n');
    write(plugin, 'CHANGELOG.md', '# Marketplace-owned changelog\n');
    write(plugin, 'LICENSE', 'Marketplace-owned license\n');
    write(plugin, 'catalog/data.json', '{"catalog":"owned"}\n');
    write(plugin, 'com.github.copilot/agents/unchanged.agent.md', '# unchanged\n');
    write(plugin, 'com.github.copilot/agents/stale.agent.md', '# stale version one\n');
    write(plugin, 'com.github.copilot/agents/conflict.agent.md', '# destination-only edit\n');
    write(plugin, 'skills/removed/SKILL.md', '# removed from Toolkit\n');
    write(plugin, 'skills/rename-before/SKILL.md', '# renamed history\n');
    write(plugin, 'skills/rename-after/SKILL.md', '# renamed history\n');
    write(plugin, 'skills/from-prompt/SKILL.md', '# prompt-era history\n');
    write(plugin, 'skills/uncommitted/SKILL.md', '# destination differs\n');
    write(plugin, 'skills/unmapped/README.md', '# destination-only file\n');
    commit(worktree, 'marketplace fixture baseline');
    const marketplaceBranch = gitText(worktree, ['symbolic-ref', '--quiet', '--short', 'HEAD']);
    const marketplaceBase = gitText(worktree, ['rev-parse', '--verify', 'HEAD^{commit}']);
    if (process.platform === 'win32' &&
        comparableWindowsIdentity(worktree) !==
          comparableWindowsIdentity(fs.realpathSync.native(worktree))) {
      assertNoReparseComponents(worktree);
      const shortNameReport = path.join(temporary, 'short-name-check.json');
      makeCheck(toolkit, worktree, marketplaceBranch, marketplaceBase, shortNameReport);
      truthy(fs.existsSync(shortNameReport),
        'Windows short-name canonicalization is accepted when every path component is non-reparse');
    }
    const wrongBranchReport = path.join(temporary, 'wrong-branch.json');
    const wrongBranch = run(node, [
      path.join(toolkit, 'scripts', 'project-toolkit-marketplace.cjs'),
      'check', '--worktree', worktree, '--branch', 'not-the-current-branch',
      '--base', marketplaceBase, '--report', wrongBranchReport
    ], toolkit, 1);
    const wrongBranchOutput = wrongBranch.stderr.length > 0 ? wrongBranch.stderr : wrongBranch.stdout;
    const sanitizedWrongBranchOutput = wrongBranchOutput
      .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
      .trim();
    truthy(/Marketplace branch mismatch/.test(wrongBranch.stderr),
      `script refuses an engineer-supplied branch that does not match the worktree; child output: ${sanitizedWrongBranchOutput || '(empty)'}`);
    truthy(!fs.existsSync(wrongBranchReport), 'branch mismatch creates no check report');
    const ambiguousWorktreeReport = path.join(temporary, 'ambiguous-worktree.json');
    const ambiguousWorktree = `${worktree}${path.sep}..${path.sep}marketplace`;
    const ambiguousWorktreeResult = run(node, [
      path.join(toolkit, 'scripts', 'project-toolkit-marketplace.cjs'),
      'check', '--worktree', ambiguousWorktree, '--branch', marketplaceBranch,
      '--base', marketplaceBase, '--report', ambiguousWorktreeReport
    ], toolkit, 1);
    truthy(/must not contain dot-segments/.test(ambiguousWorktreeResult.stderr),
      'ambiguous worktree path identity is refused');
    truthy(!fs.existsSync(ambiguousWorktreeReport), 'ambiguous worktree creates no report');
    const wrongBaseReport = path.join(temporary, 'wrong-base.json');
    const wrongBase = gitText(toolkit, ['rev-parse', '--verify', 'HEAD^{commit}']);
    const baseMismatch = run(node, [
      path.join(toolkit, 'scripts', 'project-toolkit-marketplace.cjs'),
      'check', '--worktree', worktree, '--branch', marketplaceBranch,
      '--base', wrongBase, '--report', wrongBaseReport
    ], toolkit, 1);
    truthy(/Local Git rev-parse failed/.test(baseMismatch.stderr),
      'script refuses a base commit not present in the supplied local worktree');
    truthy(!fs.existsSync(wrongBaseReport), 'unavailable base creates no check report');

    const reportPath = path.join(temporary, 'check-first.json');
    const first = makeCheck(toolkit, worktree, marketplaceBranch, marketplaceBase, reportPath);
    const report = JSON.parse(first.stdout);
    equal(JSON.parse(fs.readFileSync(reportPath, 'utf8')), report, 'check saves the same deterministic JSON it emits');
    const classes = classificationMap(report);
    equal(classes.get('com.github.copilot/agents/unchanged.agent.md'), 'unchanged', 'matching file is unchanged');
    equal(classes.get('com.github.copilot/agents/stale.agent.md'), 'stale-expected', 'prior committed projection is stale but expected');
    equal(classes.get('com.github.copilot/agents/conflict.agent.md'), 'drift', 'same-path source/destination conflict is drift');
    equal(classes.get('skills/removed/SKILL.md'), 'removed-source', 'historical source without current source is removed-source');
    equal(classes.get('skills/added/SKILL.md'), 'added', 'current source absent at destination is added');
    equal(classes.get('skills/uncommitted/SKILL.md'), 'history-unavailable', 'uncommitted source history is unavailable, not guessed');
    equal(classes.get('skills/unmapped/README.md'), 'history-unavailable', 'destination-only path without Toolkit history is unavailable');
    equal(classes.get('skills/rename-after/SKILL.md'), 'stale-expected',
      'rename-following history recognizes an earlier source version at the new mapped path');
    equal(classes.get('skills/rename-before/SKILL.md'), 'removed-source',
      'rename history retains the old projected source path');
    equal(classes.get('skills/from-prompt/SKILL.md'), 'stale-expected',
      'rename from a non-projected source path still recognizes the earlier projected version');
    equal(report.entries.find((entry) => entry.path === 'skills/from-prompt/SKILL.md').historySourcePaths,
      [unprojectedAfter, unprojectedBefore].sort(),
      'history provenance retains the non-projected pre-rename source path');
    truthy(report.entries.find((entry) => entry.path === 'com.github.copilot/agents/conflict.agent.md').diff
      .includes('# destination-only edit'), 'drift report includes a useful deterministic diff');

    const secondReportPath = path.join(temporary, 'check-second.json');
    const second = makeCheck(toolkit, worktree, marketplaceBranch, marketplaceBase, secondReportPath);
    equal(second.stdout, first.stdout, 'identical inputs produce byte-identical JSON');
    equal(fs.readFileSync(path.join(plugin, 'com.github.copilot/agents/stale.agent.md'), 'utf8'),
      '# stale version one\n', 'check is read-only for projected destination files');
    equal(fs.readFileSync(path.join(plugin, 'README.md'), 'utf8'), '# Marketplace-owned README\n',
      'check leaves marketplace-owned README unchanged');

    const unresolvedPath = path.join(temporary, 'resolution-unresolved.json');
    fs.writeFileSync(unresolvedPath, JSON.stringify({
      schema: 'toolkit-marketplace-projection-resolution/v1',
      reportId: report.reportId,
      decisions: []
    }), 'utf8');
    const beforeUnresolved = fs.readFileSync(path.join(plugin, 'com.github.copilot/agents/stale.agent.md'), 'utf8');
    const unresolvedResult = apply(toolkit, worktree, marketplaceBranch, marketplaceBase,
      reportPath, unresolvedPath, 1);
    const sanitizedUnresolvedOutput = unresolvedResult.stderr
      .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
      .trim();
    truthy(/Missing explicit resolution/.test(unresolvedResult.stderr),
      `unresolved drift refuses apply with an explicit diagnostic; child stderr: ${sanitizedUnresolvedOutput || '(empty)'}`);
    equal(fs.readFileSync(path.join(plugin, 'com.github.copilot/agents/stale.agent.md'), 'utf8'),
      beforeUnresolved, 'unresolved drift applies no expected updates');

    const decisions = resolutionFor(report, () => 'use-toolkit');
    const resolutionPath = path.join(temporary, 'resolution-stale.json');
    fs.writeFileSync(resolutionPath, JSON.stringify(decisions), 'utf8');
    write(plugin, 'com.github.copilot/agents/unchanged.agent.md', '# changed after check\n');
    const staleResult = apply(toolkit, worktree, marketplaceBranch, marketplaceBase,
      reportPath, resolutionPath, 1);
    truthy(/snapshot changed after check/.test(staleResult.stderr),
      'apply rejects a stale report after destination drift');
    equal(fs.readFileSync(path.join(plugin, 'com.github.copilot/agents/stale.agent.md'), 'utf8'),
      beforeUnresolved, 'stale report writes no other projected path');
    write(plugin, 'com.github.copilot/agents/unchanged.agent.md', '# unchanged\n');

    const malformedReportPath = path.join(temporary, 'malformed-report.json');
    fs.writeFileSync(malformedReportPath, '{invalid', 'utf8');
    const malformedReportResult = apply(toolkit, worktree, marketplaceBranch, marketplaceBase,
      malformedReportPath, resolutionPath, 1);
    truthy(/Check report is not valid JSON/.test(malformedReportResult.stderr),
      'malformed report is rejected');
    const malformedResolutionPath = path.join(temporary, 'malformed-resolution.json');
    fs.writeFileSync(malformedResolutionPath, JSON.stringify({ schema: 'wrong', decisions: [] }), 'utf8');
    const malformedResolutionResult = apply(toolkit, worktree, marketplaceBranch, marketplaceBase,
      reportPath, malformedResolutionPath, 1);
    truthy(/resolution file is malformed/.test(malformedResolutionResult.stderr),
      'malformed resolution is rejected');

    const unsafeResolutionPath = path.join(temporary, 'resolution-unsafe.json');
    const unsafeResolution = {
      ...decisions,
      decisions: [...decisions.decisions, { path: '../plugin.json', action: 'use-toolkit' }]
    };
    fs.writeFileSync(unsafeResolutionPath, JSON.stringify(unsafeResolution), 'utf8');
    const unsafeResolutionResult = apply(toolkit, worktree, marketplaceBranch, marketplaceBase,
      reportPath, unsafeResolutionPath, 1);
    truthy(/Resolution path is unsafe/.test(unsafeResolutionResult.stderr),
      'escaping resolution path is rejected');

    const reportSymlink = path.join(temporary, 'report-link.json');
    if (createLink(reportPath, reportSymlink, 'file')) {
      const symlinkResult = apply(toolkit, worktree, marketplaceBranch, marketplaceBase,
        reportSymlink, resolutionPath, 1);
      truthy(/symlinks, junctions, or reparse points/.test(symlinkResult.stderr),
        'symlinked report input is rejected');
    }
    const worktreeLink = path.join(temporary, 'marketplace-link');
    if (createLink(worktree, worktreeLink, process.platform === 'win32' ? 'junction' : 'dir')) {
      const linkResult = run(node, [
        path.join(toolkit, 'scripts', 'project-toolkit-marketplace.cjs'),
        'check', '--worktree', worktreeLink, '--branch', marketplaceBranch, '--base', marketplaceBase,
        '--report', path.join(temporary, 'link-check.json')
      ], toolkit, 1);
      truthy(/symlinks, junctions, or reparse points/.test(linkResult.stderr),
        'symlinked worktree identity is rejected');
    }

    const stopReportPath = path.join(temporary, 'stop-check.json');
    const stopReport = JSON.parse(makeCheck(toolkit, worktree, marketplaceBranch, marketplaceBase, stopReportPath).stdout);
    const stopResolutionPath = path.join(temporary, 'resolution-stop.json');
    fs.writeFileSync(stopResolutionPath, JSON.stringify(resolutionFor(stopReport, () => 'stop')), 'utf8');
    const beforeStop = fs.readFileSync(path.join(plugin, 'com.github.copilot/agents/stale.agent.md'), 'utf8');
    const stopResult = apply(toolkit, worktree, marketplaceBranch, marketplaceBase,
      stopReportPath, stopResolutionPath);
    equal(JSON.parse(stopResult.stdout).status, 'stopped', 'stop resolution applies nothing');
    equal(fs.readFileSync(path.join(plugin, 'com.github.copilot/agents/stale.agent.md'), 'utf8'),
      beforeStop, 'stop leaves projected files unchanged');

    const finalReportPath = path.join(temporary, 'check-final.json');
    const finalReport = JSON.parse(makeCheck(toolkit, worktree, marketplaceBranch, marketplaceBase, finalReportPath).stdout);
    const finalResolutionPath = path.join(temporary, 'resolution-final.json');
    fs.writeFileSync(finalResolutionPath, JSON.stringify(resolutionFor(finalReport, (entry) =>
      entry.classification === 'history-unavailable' ? 'keep-destination' : 'use-toolkit')), 'utf8');
    const applied = apply(toolkit, worktree, marketplaceBranch, marketplaceBase,
      finalReportPath, finalResolutionPath);
    const applyResult = JSON.parse(applied.stdout);
    equal(applyResult.status, 'applied', 'fully resolved apply succeeds');
    equal(applyResult.changedPaths, [...applyResult.changedPaths].sort(),
      'changed paths are reported deterministically');
    equal(fs.readFileSync(path.join(plugin, 'com.github.copilot/agents/stale.agent.md'), 'utf8'),
      '# stale version two\n', 'expected stale file is updated');
    equal(fs.readFileSync(path.join(plugin, 'com.github.copilot/agents/conflict.agent.md'), 'utf8'),
      '# conflict version two\n', 'explicit Toolkit resolution applies source content');
    equal(fs.existsSync(path.join(plugin, 'skills/removed/SKILL.md')), false,
      'source-absent use-toolkit removes the exact projected file');
    equal(fs.readFileSync(path.join(plugin, 'skills/uncommitted/SKILL.md'), 'utf8'),
      '# destination differs\n', 'keep-destination preserves history-unavailable content');
    equal(fs.readFileSync(path.join(plugin, 'skills/rename-after/SKILL.md'), 'utf8'),
      '# renamed version two\n', 'renamed current source is applied');
    equal(fs.readFileSync(path.join(plugin, 'skills/from-prompt/SKILL.md'), 'utf8'),
      '# skill version two\n', 'check then apply succeeds for a Skill renamed from a non-projected path');
    equal(fs.existsSync(path.join(plugin, 'skills/rename-before/SKILL.md')), false,
      'old renamed source path is removed only after explicit resolution');
    equal(fs.readFileSync(path.join(plugin, 'plugin.json'), 'utf8'), '{"marketplace":"owned"}\n',
      'plugin.json remains marketplace-owned');
    equal(fs.readFileSync(path.join(plugin, 'README.md'), 'utf8'), '# Marketplace-owned README\n',
      'README remains marketplace-owned');
    equal(fs.readFileSync(path.join(plugin, 'CHANGELOG.md'), 'utf8'), '# Marketplace-owned changelog\n',
      'CHANGELOG remains marketplace-owned');
    equal(fs.readFileSync(path.join(plugin, 'LICENSE'), 'utf8'), 'Marketplace-owned license\n',
      'LICENSE remains marketplace-owned');
    equal(fs.readFileSync(path.join(plugin, 'catalog/data.json'), 'utf8'), '{"catalog":"owned"}\n',
      'catalog data remains marketplace-owned');

    if (process.platform === 'linux') {
      write(plugin, 'skills/Added/SKILL.md', '# case-ambiguous destination\n');
      const caseReportPath = path.join(temporary, 'case-check.json');
      const caseResult = run(node, [
        path.join(toolkit, 'scripts', 'project-toolkit-marketplace.cjs'),
        'check', '--worktree', worktree, '--branch', marketplaceBranch, '--base', marketplaceBase,
        '--report', caseReportPath
      ], toolkit, 1);
      truthy(/Case-ambiguous/.test(caseResult.stderr),
        'case-only source/destination path identity is refused');
      fs.rmSync(path.join(plugin, 'skills', 'Added', 'SKILL.md'));
      fs.rmdirSync(path.join(plugin, 'skills', 'Added'));
    } else {
      skipped += 1;
    }

    const outside = path.join(temporary, 'outside');
    fs.mkdirSync(outside);
    const linkedSkillRoot = path.join(plugin, 'skills', 'linked-outside');
    if (createLink(outside, linkedSkillRoot, process.platform === 'win32' ? 'junction' : 'dir')) {
      const unsafePath = path.join(temporary, 'unsafe-check.json');
      const unsafeResult = run(node, [
        path.join(toolkit, 'scripts', 'project-toolkit-marketplace.cjs'),
        'check', '--worktree', worktree, '--branch', marketplaceBranch, '--base', marketplaceBase,
        '--report', unsafePath
      ], toolkit, 1);
      truthy(/symlinks or reparse points/.test(unsafeResult.stderr),
        'symlink/reparse traversal under projected roots is refused');
    }
    truthy(!fs.existsSync(path.join(temporary, 'unsafe-check.json')),
      'unsafe destination refusal leaves no check report artifact');

  } catch (error) {
    bodyFailed = true;
    bodyError = error;
  }

  let cleanupFailed = false;
  let cleanupError;
  try {
    safeCleanup(temporary);
  } catch (error) {
    cleanupFailed = true;
    cleanupError = error;
  }

  if (cleanupFailed) {
    if (bodyFailed) {
      console.error('Fixture cleanup also failed:', cleanupError);
    } else {
      throw cleanupError;
    }
  }
  if (bodyFailed) throw bodyError;

  console.log(`Toolkit marketplace projection fixtures: PASS (${assertions} assertions; ${skipped} symlink capability skips)`);
}

main();
