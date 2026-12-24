'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const {
  discover,
  normalize,
  projectArtifactPath,
  projectionContract,
  root,
  skillPayloadRoots,
  transformProjectionContent
} = require('./discover-copilot-artifacts.cjs');

const REPORT_SCHEMA = 'toolkit-marketplace-projection-check/v1';
const RESOLUTION_SCHEMA = 'toolkit-marketplace-projection-resolution/v1';
const CLASSIFICATIONS = new Set([
  'unchanged', 'stale-expected', 'added', 'removed-source', 'drift', 'history-unavailable'
]);
const ACTIONS = new Set(['use-toolkit', 'keep-destination', 'stop']);
const REPARSE_POINT = 0x400;
const MAX_GIT_BUFFER = 128 * 1024 * 1024;
const WINDOWS = process.platform === 'win32';
let temporarySequence = 0;

function fail(message) {
  throw new Error(message);
}

function compare(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function stableJson(value) {
  return JSON.stringify(value);
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function isReparsePoint(stat) {
  return stat.isSymbolicLink() ||
    (typeof stat.win32Attributes === 'number' && (stat.win32Attributes & REPARSE_POINT) !== 0);
}

function assertPhysicalIdentity(full, real, label) {
  if (sameIdentity(full, real)) return;
  if (!WINDOWS) fail(`${label} traverses an ambiguous reparse point: ${full}`);

  const absolute = path.resolve(full);
  const parsed = path.parse(absolute);
  let current = parsed.root;
  const components = [current, ...absolute.slice(parsed.root.length).split(path.sep).filter(Boolean)
    .map((component) => {
      current = path.join(current, component);
      return current;
    })];
  for (const componentPath of components) {
    let stat;
    try {
      stat = fs.lstatSync(componentPath);
    } catch (error) {
      fail(`Cannot inspect ${label} path ${componentPath}: ${error.message}`);
    }
    if (isReparsePoint(stat)) {
      fail(`${label} traverses an ambiguous reparse point: ${componentPath}`);
    }
  }
}

function assertPhysicalPath(full, label) {
  let real;
  try {
    real = fs.realpathSync.native(full);
  } catch (error) {
    fail(`Cannot resolve ${label} ${full}: ${error.message}`);
  }
  assertPhysicalIdentity(full, real, label);
}

function explicitAbsolute(input, label) {
  if (typeof input !== 'string' || !input || !path.isAbsolute(input)) {
    fail(`${label} must be an explicit absolute path`);
  }
  const parsed = path.parse(input);
  const remainder = input.slice(parsed.root.length);
  const components = remainder.split(WINDOWS ? /[\\/]+/ : path.sep).filter(Boolean);
  if (components.some((component) => component === '.' || component === '..')) {
    fail(`${label} must not contain dot-segments: ${input}`);
  }
  return path.resolve(input);
}

function canonicalExistingPath(input, label) {
  const absolute = explicitAbsolute(input, label);
  const parsed = path.parse(absolute);
  let current = parsed.root;
  let stat;
  try {
    stat = fs.lstatSync(current);
  } catch (error) {
    fail(`Cannot inspect ${label} root ${current}: ${error.message}`);
  }
  if (isReparsePoint(stat) || !stat.isDirectory()) fail(`${label} has an unsafe filesystem root: ${current}`);
  for (const component of absolute.slice(parsed.root.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, component);
    try {
      stat = fs.lstatSync(current);
    } catch (error) {
      fail(`Cannot inspect ${label} path ${current}: ${error.message}`);
    }
    if (isReparsePoint(stat)) fail(`${label} must not traverse symlinks, junctions, or reparse points: ${current}`);
    assertPhysicalPath(current, label);
  }
  let real;
  try {
    real = fs.realpathSync.native(absolute);
  } catch (error) {
    fail(`Cannot resolve ${label} ${absolute}: ${error.message}`);
  }
  assertPhysicalIdentity(absolute, real, label);
  return real;
}

function sameIdentity(left, right) {
  const normalizeWindowsLongPath = (value) => {
    if (!WINDOWS) return value;
    if (value.startsWith('\\\\?\\UNC\\')) return `\\\\${value.slice('\\\\?\\UNC\\'.length)}`;
    if (value.startsWith('\\\\?\\')) return value.slice('\\\\?\\'.length);
    return value;
  };
  const a = path.resolve(normalizeWindowsLongPath(left));
  const b = path.resolve(normalizeWindowsLongPath(right));
  return WINDOWS ? a.toLowerCase() === b.toLowerCase() : a === b;
}

function isWithin(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}

function assertOutside(candidate, parent, label) {
  if (isWithin(parent, candidate)) fail(`${label} must be outside ${parent}`);
}

function assertDirectory(full, label) {
  let stat;
  try {
    stat = fs.lstatSync(full);
  } catch (error) {
    fail(`Cannot inspect ${label} ${full}: ${error.message}`);
  }
  if (isReparsePoint(stat) || !stat.isDirectory()) fail(`${label} must be a regular directory: ${full}`);
  assertPhysicalPath(full, label);
  return stat;
}

function assertRegularFile(full, label) {
  let stat;
  try {
    stat = fs.lstatSync(full);
  } catch (error) {
    fail(`Cannot inspect ${label} ${full}: ${error.message}`);
  }
  if (isReparsePoint(stat) || !stat.isFile()) fail(`${label} must be a regular file: ${full}`);
  assertPhysicalPath(full, label);
  return stat;
}

function assertSafeRelative(relative, label) {
  let value;
  try {
    value = normalize(relative);
  } catch (error) {
    fail(`${label} is unsafe: ${error.message}`);
  }
  if (value !== relative || value.includes('\0')) fail(`${label} is not a normalized relative path: ${relative}`);
  const segments = value.split('/');
  if (segments.some((segment) => !segment || segment === '.' || segment === '..' ||
      /[<>:"|?*\x00-\x1f\x7f]/.test(segment) || /[. ]$/.test(segment) ||
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(segment))) {
    fail(`${label} contains a non-portable or unsafe path component: ${relative}`);
  }
  return value;
}

function allowedProjectionPath(relative) {
  return relative.startsWith(`${projectionContract.agents.destinationDirectory}/`) ||
    relative.startsWith(`${projectionContract.skills.destinationDirectory}/`);
}

function inspectPluginPath(worktree, relative, allowMissing) {
  const normalized = assertSafeRelative(relative, 'Marketplace path');
  const full = path.resolve(worktree, ...normalized.split('/'));
  if (!isWithin(worktree, full) || sameIdentity(full, worktree)) {
    fail(`Marketplace path escapes the supplied worktree: ${relative}`);
  }
  const segments = path.relative(worktree, full).split(path.sep).filter(Boolean);
  let current = worktree;
  let stat;
  for (let index = 0; index < segments.length; index += 1) {
    current = path.join(current, segments[index]);
    try {
      stat = fs.lstatSync(current);
    } catch (error) {
      if (allowMissing && error.code === 'ENOENT') return { full, exists: false };
      fail(`Cannot inspect marketplace path ${relative} at ${current}: ${error.message}`);
    }
    if (isReparsePoint(stat)) fail(`Marketplace projection paths must not traverse symlinks or reparse points: ${relative}`);
    assertPhysicalPath(current, `Marketplace path ${relative}`);
    if (index < segments.length - 1 && !stat.isDirectory()) {
      fail(`Marketplace projection parent is not a directory: ${relative}`);
    }
  }
  return { full, exists: true, stat };
}

function git(worktree, args, options = {}) {
  const result = spawnSync('git', ['-C', worktree, ...args], {
    encoding: options.encoding || 'buffer',
    maxBuffer: MAX_GIT_BUFFER,
    windowsHide: true,
    shell: false
  });
  if (result.error) fail(`Unable to run local Git (${args[0]}): ${result.error.message}`);
  if (result.status !== 0) {
    const detail = Buffer.isBuffer(result.stderr) ? result.stderr.toString('utf8').trim() :
      String(result.stderr || '').trim();
    fail(`Local Git ${args[0]} failed${detail ? `: ${detail}` : ''}`);
  }
  return result.stdout;
}

function gitText(worktree, args) {
  return git(worktree, args, { encoding: 'utf8' }).trim();
}

function validateToolkitRepository() {
  const toolkitRoot = canonicalExistingPath(root, 'Toolkit source root');
  let top;
  try {
    top = gitText(toolkitRoot, ['rev-parse', '--show-toplevel']);
  } catch (_) {
    return { toolkitRoot, head: null, shallow: true, gitAvailable: false };
  }
  const canonicalTop = canonicalExistingPath(top, 'Toolkit Git root');
  if (!sameIdentity(canonicalTop, toolkitRoot)) fail('The projection script must run from the root of its Toolkit Git worktree');
  let inside = false;
  try {
    inside = gitText(toolkitRoot, ['rev-parse', '--is-inside-work-tree']) === 'true';
  } catch (_) {
    inside = false;
  }
  if (!inside) {
    fail('The Toolkit source is not inside a local Git worktree');
  }
  let head = null;
  try {
    head = gitText(toolkitRoot, ['rev-parse', '--verify', 'HEAD']);
  } catch (_) {
    // An unborn or inaccessible history is represented in the check report.
  }
  let shallow = true;
  try {
    shallow = gitText(toolkitRoot, ['rev-parse', '--is-shallow-repository']) === 'true';
  } catch (_) {
    shallow = true;
  }
  return { toolkitRoot, head, shallow, gitAvailable: true };
}

function validateMarketplaceIdentity(worktree, expectedBranch, baseReference) {
  if (typeof expectedBranch !== 'string' || !expectedBranch || expectedBranch.startsWith('-')) {
    fail('The engineer-supplied marketplace branch must be an explicit local branch name');
  }
  try { git(worktree, ['check-ref-format', '--branch', expectedBranch]); }
  catch (_) { fail(`Invalid engineer-supplied marketplace branch: ${expectedBranch}`); }
  const actualBranch = gitText(worktree, ['symbolic-ref', '--quiet', '--short', 'HEAD']);
  if (actualBranch !== expectedBranch) {
    fail(`Marketplace branch mismatch: expected ${expectedBranch}, found ${actualBranch}`);
  }
  const head = gitText(worktree, ['rev-parse', '--verify', 'HEAD^{commit}']);
  if (typeof baseReference !== 'string' || !baseReference || baseReference.startsWith('-')) {
    fail('The engineer-supplied marketplace base must be an explicit local branch or full commit ID');
  }
  let baseCommit;
  if (/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(baseReference)) {
    baseCommit = gitText(worktree, ['rev-parse', '--verify', `${baseReference}^{commit}`]);
  } else {
    const explicitLocalRef = baseReference.startsWith('refs/heads/');
    const branch = explicitLocalRef
      ? baseReference.slice('refs/heads/'.length)
      : baseReference;
    let validBranch = Boolean(branch) && (!baseReference.startsWith('refs/') || explicitLocalRef);
    if (validBranch) {
      try { git(worktree, ['check-ref-format', '--branch', branch]); }
      catch (_) { validBranch = false; }
    }
    if (!validBranch) {
      fail(`Base must be a local branch name or a full commit ID: ${baseReference}`);
    }
    const localRef = `refs/heads/${branch}`;
    const object = gitText(worktree, ['show-ref', '--verify', '--hash', localRef]);
    baseCommit = gitText(worktree, ['rev-parse', '--verify', `${object}^{commit}`]);
  }
  try {
    git(worktree, ['merge-base', '--is-ancestor', baseCommit, head]);
  } catch (_) {
    fail(`The supplied local base ${baseReference} is not an ancestor of marketplace HEAD ${head}`);
  }
  return { branch: actualBranch, head, baseReference, baseCommit };
}

function decodeUtf8(buffer) {
  const text = buffer.toString('utf8');
  if (Buffer.compare(Buffer.from(text, 'utf8'), buffer) !== 0) return null;
  if (text.includes('\0')) return null;
  return text;
}

function normalizedBytes(buffer) {
  const text = decodeUtf8(buffer);
  if (text === null) return buffer;
  return Buffer.from(text.replace(/\r\n/g, '\n').replace(/\r/g, '\n'), 'utf8');
}

function projectedBytes(sourcePath, raw) {
  if (sourcePath.startsWith(`${projectionContract.agents.sourceDirectory}/`)) {
    const text = decodeUtf8(raw);
    if (text === null) fail(`Agent artifact is not valid UTF-8 text: ${sourcePath}`);
    return Buffer.from(transformProjectionContent(sourcePath, text), 'utf8');
  }
  return raw;
}

function normalizedHash(buffer) {
  return sha256(normalizedBytes(buffer));
}

function readSourceFile(sourcePath) {
  const full = path.resolve(root, ...sourcePath.split('/'));
  if (!isWithin(root, full)) fail(`Toolkit source path escapes its root: ${sourcePath}`);
  const relative = path.relative(root, full);
  const parts = relative.split(path.sep).filter(Boolean);
  let current = root;
  for (let index = 0; index < parts.length; index += 1) {
    current = path.join(current, parts[index]);
    let stat;
    try {
      stat = fs.lstatSync(current);
    } catch (error) {
      fail(`Cannot inspect Toolkit source ${sourcePath}: ${error.message}`);
    }
    if (isReparsePoint(stat)) fail(`Toolkit source must not traverse symlinks or reparse points: ${sourcePath}`);
    assertPhysicalPath(current, `Toolkit source ${sourcePath}`);
    if (index < parts.length - 1 && !stat.isDirectory()) fail(`Toolkit source parent is not a directory: ${sourcePath}`);
    if (index === parts.length - 1 && !stat.isFile()) fail(`Toolkit source is not a regular file: ${sourcePath}`);
  }
  return fs.readFileSync(full);
}

function validateSourceTree(relativeRoot) {
  const safeRoot = assertSafeRelative(relativeRoot, 'Toolkit source root');
  const absoluteRoot = path.resolve(root, ...safeRoot.split('/'));
  if (!isWithin(root, absoluteRoot)) fail(`Toolkit source root escapes the repository: ${safeRoot}`);
  let current = root;
  for (const component of safeRoot.split('/')) {
    current = path.join(current, component);
    let stat;
    try {
      stat = fs.lstatSync(current);
    } catch (error) {
      fail(`Cannot inspect Toolkit source root ${safeRoot}: ${error.message}`);
    }
    if (isReparsePoint(stat)) fail(`Toolkit source root must not contain symlinks or reparse points: ${current}`);
    assertPhysicalPath(current, `Toolkit source root ${safeRoot}`);
    if (!stat.isDirectory()) fail(`Toolkit source root is not a directory: ${current}`);
  }
  function visit(full, relative) {
    let stat;
    try {
      stat = fs.lstatSync(full);
    } catch (error) {
      fail(`Cannot inspect Toolkit source tree ${relative}: ${error.message}`);
    }
    if (isReparsePoint(stat)) fail(`Toolkit source tree must not contain symlinks or reparse points: ${relative}`);
    assertPhysicalPath(full, `Toolkit source tree ${relative}`);
    if (stat.isDirectory()) {
      for (const name of fs.readdirSync(full).sort(compare)) {
        const child = `${relative}/${name}`;
        assertSafeRelative(child, 'Toolkit source tree path');
        visit(path.join(full, name), child);
      }
      return;
    }
    if (!stat.isFile()) fail(`Unsupported Toolkit source tree entry: ${relative}`);
  }
  visit(absoluteRoot, safeRoot);
}

function addMapping(map, sourcePath, destinationPath, bytes, label) {
  const destination = assertSafeRelative(destinationPath, 'Projected destination');
  if (!allowedProjectionPath(destination)) fail(`Projection mapping escapes its permitted roots: ${destination}`);
  const key = destination.toLowerCase();
  const previous = map.get(key);
  if (previous && previous.path !== destination) {
    fail(`Case-ambiguous projected paths: ${previous.path} and ${destination}`);
  }
  if (previous && previous.sourcePath !== sourcePath) {
    fail(`Multiple ${label} sources map to ${destination}: ${previous.sourcePath} and ${sourcePath}`);
  }
  map.set(key, { path: destination, sourcePath, bytes });
}

function sourceProjection() {
  validateSourceTree(projectionContract.agents.sourceDirectory);
  validateSourceTree(projectionContract.skills.sourceDirectory);
  const inventory = discover();
  const files = new Map();
  for (const sourcePath of inventory.chatAgents) {
    const destination = projectArtifactPath(sourcePath);
    if (destination === null) continue;
    addMapping(files, sourcePath, destination,
      projectedBytes(sourcePath, readSourceFile(sourcePath)), 'source');
  }
  for (const skillRoot of skillPayloadRoots(inventory.chatSkills)) {
    const absoluteRoot = path.resolve(root, ...skillRoot.split('/'));
    const relativeRoot = path.relative(root, absoluteRoot);
    if (!isWithin(root, absoluteRoot)) fail(`Skill payload escapes Toolkit root: ${skillRoot}`);
    const rootParts = relativeRoot.split(path.sep).filter(Boolean);
    let current = root;
    for (const part of rootParts) {
      current = path.join(current, part);
      assertDirectory(current, `Toolkit Skill root ${skillRoot}`);
    }
    function visit(full, relative) {
      const rel = path.relative(root, full).split(path.sep).join('/');
      const stat = fs.lstatSync(full);
      if (isReparsePoint(stat)) fail(`Toolkit Skill payload must not contain symlinks or reparse points: ${rel}`);
      assertPhysicalPath(full, `Toolkit Skill payload ${rel}`);
      if (stat.isDirectory()) {
        for (const name of fs.readdirSync(full).sort(compare)) {
          visit(path.join(full, name), `${relative}/${name}`);
        }
        return;
      }
      if (!stat.isFile()) fail(`Unsupported Toolkit Skill payload entry: ${rel}`);
      const destination = projectArtifactPath(rel);
      if (destination === null) fail(`Included Skill payload has no projection mapping: ${rel}`);
      addMapping(files, rel, destination, readSourceFile(rel), 'source');
    }
    visit(absoluteRoot, skillRoot);
  }
  const sorted = [...files.values()].sort((a, b) => compare(a.path, b.path));
  const snapshot = sorted.map(({ path: relative, bytes }) =>
    [relative, sha256(bytes), normalizedHash(bytes)]);
  return { files: new Map(sorted.map((entry) => [entry.path, entry])), snapshot };
}

function destinationFiles(worktree, pluginRoot) {
  const output = new Map();
  const casePaths = new Map();
  for (const destinationDirectory of [
    projectionContract.agents.destinationDirectory,
    projectionContract.skills.destinationDirectory
  ]) {
    const rootRelative = `${pluginRoot}/${destinationDirectory}`;
    const rootInfo = inspectPluginPath(worktree, rootRelative, true);
    if (!rootInfo.exists) continue;
    if (!rootInfo.stat.isDirectory()) fail(`Projected marketplace root is not a directory: ${rootRelative}`);
    function visit(full, relative) {
      const info = inspectPluginPath(worktree, relative, false);
      if (info.stat.isDirectory()) {
        for (const name of fs.readdirSync(full).sort(compare)) {
          const child = `${relative}/${name}`;
          assertSafeRelative(child, 'Marketplace destination path');
          visit(path.join(full, name), child);
        }
        return;
      }
      if (!info.stat.isFile()) fail(`Unsupported destination entry under a projected root: ${relative}`);
      const projectedPath = relative.slice(pluginRoot.length + 1);
      if (!allowedProjectionPath(projectedPath)) fail(`Destination path escaped projected roots: ${relative}`);
      const key = projectedPath.toLowerCase();
      const previous = casePaths.get(key);
      if (previous && previous !== projectedPath) {
        fail(`Case-ambiguous destination paths: ${previous} and ${projectedPath}`);
      }
      casePaths.set(key, projectedPath);
      output.set(projectedPath, fs.readFileSync(full));
    }
    visit(rootInfo.full, rootRelative);
  }
  return output;
}

function parseNameStatus(output) {
  const tokens = output.toString('utf8').split('\0');
  const commits = [];
  let current = null;
  for (let index = 0; index < tokens.length;) {
    let token = tokens[index];
    if (token === '') {
      index += 1;
      continue;
    }
    token = token.replace(/^[\r\n]+|[\r\n]+$/g, '');
    if (/^[0-9a-f]{40,64}$/i.test(token)) {
      current = { sha: token, changes: [] };
      commits.push(current);
      index += 1;
      continue;
    }
    if (!current) fail('Local Git history output had no commit identity');
    if (/^(?:R|C)\d+$/.test(token)) {
      const oldPath = tokens[index + 1];
      const newPath = tokens[index + 2];
      if (!oldPath || !newPath) fail('Local Git history returned an incomplete rename/copy record');
      current.changes.push({ status: token[0], oldPath, newPath });
      index += 3;
      continue;
    }
    if (/^[A-Z]$/.test(token)) {
      const sourcePath = tokens[index + 1];
      if (!sourcePath) fail('Local Git history returned an incomplete file record');
      current.changes.push({ status: token, path: sourcePath });
      index += 2;
      continue;
    }
    fail(`Unsupported local Git history record: ${token}`);
  }
  return commits;
}

function historyLog(toolkitRoot, sourcePath) {
  const output = git(toolkitRoot, [
    'log', '--follow', '--no-show-signature', '--format=%H', '-z', '--name-status', '--find-renames=50%',
    'HEAD', '--', sourcePath
  ]);
  return parseNameStatus(output);
}

function historicalProjection(toolkitRoot, sourcePaths, globallyAvailable) {
  const hashes = new Map();
  const sourceNames = new Map();
  const available = new Set();
  const unavailable = new Set();
  if (!globallyAvailable) {
    return {
      hashes, sourceNames, available, unavailable, snapshot: [],
      availability: [], unavailablePaths: []
    };
  }
  for (const sourcePath of [...sourcePaths].sort(compare)) {
    let commits;
    try {
      commits = historyLog(toolkitRoot, sourcePath);
    } catch (_) {
      const destination = projectArtifactPath(sourcePath);
      if (destination) unavailable.add(destination.toLowerCase());
      continue;
    }
    let trackedPath = sourcePath;
    let seedProducedHistory = false;
    let seedHistoryComplete = true;
    for (const commit of commits) {
      let blob = null;
      try {
        blob = git(toolkitRoot, ['show', `${commit.sha}:${trackedPath}`]);
      } catch (_) {
        const pathWasRemoved = commit.changes.some((change) =>
          (change.status === 'D' && change.path === trackedPath) ||
          (change.status === 'R' && change.oldPath === trackedPath));
        if (!pathWasRemoved) seedHistoryComplete = false;
      }
      if (blob !== null) {
        const projected = projectedBytes(trackedPath, blob);
        const historicalDestination = projectArtifactPath(trackedPath);
        const currentDestination = projectArtifactPath(sourcePath);
        const destinations = new Set([historicalDestination, currentDestination].filter(Boolean));
        for (const destination of destinations) {
          const key = destination.toLowerCase();
          if (!hashes.has(key)) hashes.set(key, new Set());
          hashes.get(key).add(normalizedHash(projected));
          if (!sourceNames.has(key)) sourceNames.set(key, new Set());
          sourceNames.get(key).add(trackedPath);
        }
        seedProducedHistory = true;
      }
      const rename = commit.changes.find((change) => change.status === 'R' && change.newPath === trackedPath);
      if (rename) trackedPath = rename.oldPath;
    }
    if (seedProducedHistory && seedHistoryComplete) {
      const destination = projectArtifactPath(sourcePath);
      if (destination) available.add(destination.toLowerCase());
    } else if (seedProducedHistory || commits.length) {
      const destination = projectArtifactPath(sourcePath);
      if (destination) unavailable.add(destination.toLowerCase());
    }
  }
  const snapshot = [...hashes.entries()].map(([key, values]) =>
    [key, [...values].sort(compare)]).sort((a, b) => compare(a[0], b[0]));
  return {
    hashes,
    sourceNames,
    available,
    unavailable,
    snapshot,
    availability: [...available].sort(compare),
    unavailablePaths: [...unavailable].sort(compare)
  };
}

function historicSourcePaths(toolkitRoot, globallyAvailable) {
  if (!globallyAvailable) return [];
  const output = git(toolkitRoot, [
    'log', '--no-show-signature', '--format=%H', '-z', '--name-status', '--find-renames=50%',
    'HEAD', '--', projectionContract.agents.sourceDirectory, projectionContract.skills.sourceDirectory
  ]);
  const paths = new Set();
  for (const commit of parseNameStatus(output)) {
    for (const change of commit.changes) {
      const candidates = change.status === 'R' || change.status === 'C'
        ? [change.oldPath, change.newPath]
        : [change.path];
      for (const candidate of candidates) {
        const safe = assertSafeRelative(candidate, 'Toolkit Git history path');
        if (projectArtifactPath(safe) !== null) paths.add(safe);
      }
    }
  }
  return [...paths].sort(compare);
}

function lineDiff(relative, before, after) {
  const beforeText = before === null ? '' : decodeUtf8(normalizedBytes(before));
  const afterText = after === null ? '' : decodeUtf8(normalizedBytes(after));
  if (beforeText === null || afterText === null) return '(binary content differs; line diff unavailable)';
  const oldLines = before === null ? [] : beforeText.split('\n');
  const newLines = after === null ? [] : afterText.split('\n');
  if (beforeText.endsWith('\n')) oldLines.pop();
  if (afterText.endsWith('\n')) newLines.pop();
  let prefix = 0;
  while (prefix < oldLines.length && prefix < newLines.length && oldLines[prefix] === newLines[prefix]) prefix += 1;
  let suffix = 0;
  while (suffix < oldLines.length - prefix && suffix < newLines.length - prefix &&
      oldLines[oldLines.length - 1 - suffix] === newLines[newLines.length - 1 - suffix]) suffix += 1;
  const contextBefore = oldLines.slice(Math.max(0, prefix - 3), prefix);
  const contextAfter = suffix ? oldLines.slice(oldLines.length - suffix, oldLines.length - suffix + 3) : [];
  const removed = oldLines.slice(prefix, oldLines.length - suffix);
  const added = newLines.slice(prefix, newLines.length - suffix);
  const oldStart = Math.max(1, prefix - contextBefore.length + 1);
  const newStart = Math.max(1, prefix - contextBefore.length + 1);
  const body = [
    ...contextBefore.map((line) => ` ${line}`),
    ...removed.map((line) => `-${line}`),
    ...added.map((line) => `+${line}`),
    ...contextAfter.map((line) => ` ${line}`)
  ];
  return [
    `--- a/${relative}`,
    `+++ b/${relative}`,
    `@@ -${oldStart},${contextBefore.length + removed.length + contextAfter.length} +${newStart},${contextBefore.length + added.length + contextAfter.length} @@`,
    ...body
  ].join('\n');
}

function checkDestination(worktreeInput, expectedBranch, baseReference, includeSourceFiles = false) {
  const toolkit = validateToolkitRepository();
  const worktree = canonicalExistingPath(worktreeInput, 'Marketplace worktree');
  assertDirectory(worktree, 'Marketplace worktree');
  if (gitText(worktree, ['rev-parse', '--is-inside-work-tree']) !== 'true') {
    fail('The supplied marketplace path is not inside a local Git worktree');
  }
  const gitTop = canonicalExistingPath(gitText(worktree, ['rev-parse', '--show-toplevel']), 'Marketplace Git root');
  if (!sameIdentity(gitTop, worktree)) {
    fail('The supplied marketplace path must be the exact root of its local Git worktree');
  }
  const marketplace = validateMarketplaceIdentity(worktree, expectedBranch, baseReference);
  const pluginRelative = 'plugins/ukho-copilot-toolkit';
  const pluginPath = inspectPluginPath(worktree, pluginRelative, false);
  if (!pluginPath.stat.isDirectory()) fail(`Expected plugin root is not a directory: ${pluginRelative}`);
  const current = sourceProjection();
  const destination = destinationFiles(worktree, pluginRelative);
  const toolkitHistoryComplete = toolkit.gitAvailable && Boolean(toolkit.head) && !toolkit.shallow;
  let historyComplete = toolkitHistoryComplete;
  let paths = [];
  try {
    paths = historicSourcePaths(toolkit.toolkitRoot, toolkitHistoryComplete);
  } catch (_) {
    historyComplete = false;
  }
  const currentByDestination = new Map([...current.files.values()].map((item) => [item.path, item]));
  const destinationByCase = new Map([...destination.keys()].map((relative) => [relative.toLowerCase(), relative]));
  for (const relative of currentByDestination.keys()) {
    const destinationCase = destinationByCase.get(relative.toLowerCase());
    if (destinationCase && destinationCase !== relative) {
      fail(`Case-ambiguous Toolkit/marketplace path identity: ${relative} and ${destinationCase}`);
    }
  }
  const seedPaths = new Set([
    ...paths,
    ...[...current.files.values()].map((item) => item.sourcePath)
  ]);
  const history = historicalProjection(toolkit.toolkitRoot, seedPaths, historyComplete);
  const destSnapshot = [...destination.entries()].sort((a, b) => compare(a[0], b[0]))
    .map(([relative, bytes]) => [relative, sha256(bytes), normalizedHash(bytes)]);
  const sourceSnapshot = current.snapshot;
  const historySnapshot = {
    complete: historyComplete,
    versions: history.snapshot,
    available: history.availability,
    unavailable: history.unavailablePaths
  };
  const snapshot = {
    toolkitHead: toolkit.head,
    shallowHistory: toolkit.shallow,
    marketplaceHead: marketplace.head,
    marketplaceBranch: marketplace.branch,
    baseReference: marketplace.baseReference,
    baseCommit: marketplace.baseCommit,
    source: sourceSnapshot,
    destination: destSnapshot,
    history: sha256(Buffer.from(stableJson(historySnapshot), 'utf8'))
  };
  const allPaths = new Set([...currentByDestination.keys(), ...destination.keys()]);
  const entries = [];
  for (const relative of [...allPaths].sort(compare)) {
    const source = currentByDestination.get(relative);
    const dest = destination.get(relative);
    const sourceHash = source ? normalizedHash(source.bytes) : null;
    const destinationHash = dest ? normalizedHash(dest) : null;
    const historyKey = relative.toLowerCase();
    const historyHashes = history.hashes.get(historyKey) || new Set();
    const historyKnown = historyComplete && history.available.has(historyKey) &&
      !history.unavailable.has(historyKey);
    let classification;
    if (source && !dest) classification = 'added';
    else if (source && dest && sourceHash === destinationHash) classification = 'unchanged';
    else if (!historyKnown) classification = 'history-unavailable';
    else if (source && historyHashes.has(destinationHash)) classification = 'stale-expected';
    else if (!source && historyHashes.has(destinationHash)) classification = 'removed-source';
    else classification = 'drift';
    const item = {
      path: relative,
      classification,
      sourcePath: source ? source.sourcePath : null,
      historySourcePaths: [...(history.sourceNames.get(historyKey) || [])].sort(compare),
      sourceHash,
      destinationHash,
      diff: sourceHash === destinationHash ? null : lineDiff(relative, dest || null, source ? source.bytes : null)
    };
    entries.push(item);
  }
  const body = {
    schema: REPORT_SCHEMA,
    toolkitRoot: toolkit.toolkitRoot,
    toolkitHead: toolkit.head,
    worktreeRoot: worktree,
    marketplaceBranch: marketplace.branch,
    baseReference: marketplace.baseReference,
    baseCommit: marketplace.baseCommit,
    pluginRoot: path.join(worktree, ...pluginRelative.split('/')),
    snapshot,
    entries
  };
  const report = { ...body, reportId: sha256(Buffer.from(stableJson(body), 'utf8')) };
  return includeSourceFiles ? { report, sourceFiles: current.files } : report;
}

function validateReport(report, expectedWorktree, expectedBranch, expectedBase) {
  if (!report || typeof report !== 'object' || Array.isArray(report) || report.schema !== REPORT_SCHEMA) {
    fail('The check report is malformed or was not produced by this projection checker');
  }
  const expectedReportKeys = [
    'schema', 'toolkitRoot', 'toolkitHead', 'worktreeRoot',
    'marketplaceBranch', 'baseReference', 'baseCommit', 'pluginRoot',
    'snapshot', 'entries', 'reportId'
  ];
  if (stableJson(Object.keys(report).sort(compare)) !== stableJson(expectedReportKeys.sort(compare))) {
    fail('The check report contains missing or unsupported fields');
  }
  const { reportId, ...body } = report;
  if (typeof reportId !== 'string' || !/^[0-9a-f]{64}$/.test(reportId) ||
      sha256(Buffer.from(stableJson(body), 'utf8')) !== reportId) {
    fail('The check report integrity identifier is invalid');
  }
  if (typeof report.toolkitRoot !== 'string' || typeof report.worktreeRoot !== 'string' ||
      typeof report.pluginRoot !== 'string') {
    fail('The check report belongs to a different Toolkit or marketplace worktree');
  }
  const reportToolkitRoot = canonicalExistingPath(report.toolkitRoot, 'Check report Toolkit root');
  const currentToolkitRoot = canonicalExistingPath(root, 'Toolkit source root');
  if (!sameIdentity(reportToolkitRoot, currentToolkitRoot) ||
      !sameIdentity(report.worktreeRoot, expectedWorktree) ||
      report.marketplaceBranch !== expectedBranch || report.baseReference !== expectedBase ||
      report.pluginRoot !== path.join(expectedWorktree, 'plugins', 'ukho-copilot-toolkit')) {
    fail('The check report belongs to a different Toolkit or marketplace worktree');
  }
  if (!report.snapshot || typeof report.snapshot !== 'object' || Array.isArray(report.snapshot) ||
      stableJson(Object.keys(report.snapshot).sort(compare)) !==
        stableJson([
          'toolkitHead', 'shallowHistory', 'marketplaceHead', 'marketplaceBranch',
          'baseReference', 'baseCommit', 'source', 'destination', 'history'
        ].sort(compare)) ||
      !Array.isArray(report.snapshot.source) || !Array.isArray(report.snapshot.destination) ||
      typeof report.snapshot.history !== 'string' || typeof report.snapshot.shallowHistory !== 'boolean' ||
      report.toolkitHead !== report.snapshot.toolkitHead ||
      !Array.isArray(report.entries)) {
    fail('The check report is missing its snapshot or path classifications');
  }
  for (const snapshotEntries of [report.snapshot.source, report.snapshot.destination]) {
    for (const item of snapshotEntries) {
      if (!Array.isArray(item) || item.length !== 3 || typeof item[0] !== 'string' ||
          !/^[0-9a-f]{64}$/.test(item[1]) || !/^[0-9a-f]{64}$/.test(item[2])) {
        fail('The check report contains an invalid source or destination snapshot entry');
      }
      assertSafeRelative(item[0], 'Check snapshot path');
      if (!allowedProjectionPath(item[0])) fail(`The check snapshot includes an unprojected path: ${item[0]}`);
    }
  }
  const seen = new Set();
  for (const entry of report.entries) {
    if (!entry || typeof entry !== 'object' || !CLASSIFICATIONS.has(entry.classification)) {
      fail('The check report contains an invalid classification');
    }
    if (stableJson(Object.keys(entry).sort(compare)) !== stableJson([
      'path', 'classification', 'sourcePath', 'historySourcePaths',
      'sourceHash', 'destinationHash', 'diff'
    ].sort(compare))) {
      fail('The check report contains an entry with missing or unsupported fields');
    }
    const relative = assertSafeRelative(entry.path, 'Check report path');
    if (!allowedProjectionPath(relative)) fail(`The check report includes a path outside the projection roots: ${relative}`);
    const key = relative.toLowerCase();
    if (seen.has(key)) fail(`The check report repeats a path: ${relative}`);
    seen.add(key);
    if (entry.sourcePath !== null && (typeof entry.sourcePath !== 'string' ||
        projectArtifactPath(assertSafeRelative(entry.sourcePath, 'Check report source path')) !== relative)) {
      fail(`The check report has an invalid source mapping for ${relative}`);
    }
    // History source paths are Toolkit-relative provenance from rename-following local Git history.
    // A projected source may have been renamed from a path that does not itself project (for example
    // a former .github/prompts/*.prompt.md file), so require only safe, normalized, unique, sorted
    // Toolkit-relative paths here; apply's fresh check must still reproduce these entries exactly.
    if (!Array.isArray(entry.historySourcePaths) ||
        entry.historySourcePaths.some((item, index, items) => typeof item !== 'string' ||
          assertSafeRelative(item, 'Check report history source path') !== item ||
          (index > 0 && compare(items[index - 1], item) >= 0)) ||
        (entry.sourceHash !== null && (typeof entry.sourceHash !== 'string' || !/^[0-9a-f]{64}$/.test(entry.sourceHash))) ||
        (entry.destinationHash !== null &&
          (typeof entry.destinationHash !== 'string' || !/^[0-9a-f]{64}$/.test(entry.destinationHash))) ||
        (entry.diff !== null && typeof entry.diff !== 'string')) {
      fail(`The check report has invalid history source paths for ${relative}`);
    }
  }
  return report;
}

function readJsonInput(inputPath, label, worktree) {
  const absolute = canonicalExistingPath(inputPath, label);
  assertOutside(absolute, worktree, label);
  assertOutside(absolute, path.resolve(root), label);
  assertRegularFile(absolute, label);
  let value;
  try {
    value = JSON.parse(fs.readFileSync(absolute, 'utf8'));
  } catch (error) {
    fail(`${label} is not valid JSON: ${error.message}`);
  }
  return { absolute, value };
}

function validateResolution(resolution, report) {
  if (!resolution || typeof resolution !== 'object' || Array.isArray(resolution) ||
      resolution.schema !== RESOLUTION_SCHEMA || resolution.reportId !== report.reportId ||
      !Array.isArray(resolution.decisions)) {
    fail('The resolution file is malformed or is not bound to this check report');
  }
  if (stableJson(Object.keys(resolution).sort(compare)) !==
      stableJson(['schema', 'reportId', 'decisions'].sort(compare))) {
    fail('The resolution file contains missing or unsupported fields');
  }
  const required = new Map(report.entries
    .filter((entry) => ['drift', 'history-unavailable', 'removed-source'].includes(entry.classification))
    .map((entry) => [entry.path, entry]));
  const decisions = new Map();
  for (const decision of resolution.decisions) {
    if (!decision || typeof decision !== 'object' || Array.isArray(decision) ||
        typeof decision.path !== 'string' || !ACTIONS.has(decision.action)) {
      fail('Resolution actions must be exactly use-toolkit, keep-destination, or stop');
    }
    if (stableJson(Object.keys(decision).sort(compare)) !== stableJson(['path', 'action'].sort(compare))) {
      fail('Resolution decisions may contain only path and action');
    }
    const relative = assertSafeRelative(decision.path, 'Resolution path');
    if (!required.has(relative)) fail(`Resolution is not allowed for a non-drift path: ${relative}`);
    if (decisions.has(relative)) fail(`Resolution repeats a path: ${relative}`);
    decisions.set(relative, decision.action);
  }
  for (const relative of required.keys()) {
    if (!decisions.has(relative)) fail(`Missing explicit resolution for ${relative} (${required.get(relative).classification})`);
  }
  return decisions;
}

function checkOutputPath(inputPath, worktree) {
  const absolute = explicitAbsolute(inputPath, 'Report file');
  const parent = path.dirname(absolute);
  canonicalExistingPath(parent, 'Report directory');
  assertOutside(absolute, worktree, 'Report file');
  assertOutside(absolute, path.resolve(root), 'Report file');
  try {
    fs.lstatSync(absolute);
    fail(`Report file already exists; choose a new path: ${absolute}`);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return absolute;
}

function writeReport(report, outputPath, worktree) {
  const absolute = checkOutputPath(outputPath, worktree);
  const bytes = Buffer.from(`${JSON.stringify(report, null, 2)}\n`, 'utf8');
  try {
    fs.writeFileSync(absolute, bytes, { flag: 'wx' });
  } catch (error) {
    fail(`Cannot create check report ${absolute}: ${error.message}`);
  }
}

function ensureDirectoryChain(worktree, relativeDirectory, pluginRoot, changedDirectories) {
  const relative = assertSafeRelative(relativeDirectory, 'Projected directory');
  const projectionRelative = relative.startsWith(`${pluginRoot}/`)
    ? relative.slice(pluginRoot.length + 1)
    : '';
  if (!projectionRelative || !allowedProjectionPath(`${projectionRelative}/placeholder`)) {
    fail(`Directory is outside projected roots: ${relative}`);
  }
  const segments = relative.split('/');
  let current = worktree;
  let currentRelative = '';
  for (const segment of segments) {
    current = path.join(current, segment);
    currentRelative = currentRelative ? `${currentRelative}/${segment}` : segment;
    try {
      const stat = fs.lstatSync(current);
      if (isReparsePoint(stat) || !stat.isDirectory()) {
        fail(`Unsafe projected directory during apply: ${currentRelative}`);
      }
      assertPhysicalPath(current, `Projected directory ${currentRelative}`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      try {
        fs.mkdirSync(current);
        changedDirectories.push(currentRelative);
      } catch (createError) {
        fail(`Cannot create projected directory ${currentRelative}: ${createError.message}`);
      }
    }
  }
}

function replaceFile(worktree, pluginRoot, relative, bytes, temporaryArtifacts) {
  const normalized = assertSafeRelative(relative, 'Apply target');
  if (!allowedProjectionPath(normalized)) fail(`Apply target is outside projected roots: ${normalized}`);
  const worktreeRelative = `${pluginRoot}/${normalized}`;
  const absolute = path.resolve(worktree, ...worktreeRelative.split('/'));
  if (!isWithin(worktree, absolute)) fail(`Apply target escapes the worktree: ${normalized}`);
  const directory = path.posix.dirname(normalized);
  ensureDirectoryChain(worktree, `${pluginRoot}/${directory}`, pluginRoot, temporaryArtifacts.directories);
  const current = inspectPluginPath(worktree, worktreeRelative, true);
  if (current.exists && !current.stat.isFile()) fail(`Apply target is not a regular file: ${normalized}`);
  const temporary = `${absolute}.projection-${process.pid}-${temporarySequence += 1}.tmp`;
  const temporaryRelative = `${worktreeRelative}.projection-${process.pid}-${temporarySequence}.tmp`;
  let descriptor;
  let createdTemporary = false;
  try {
    const temporaryInfo = inspectPluginPath(worktree, temporaryRelative, true);
    if (temporaryInfo.exists) fail(`Temporary projection path already exists: ${temporaryRelative}`);
    descriptor = fs.openSync(temporary, 'wx', 0o600);
    createdTemporary = true;
    temporaryArtifacts.files.push(temporaryRelative);
    fs.writeFileSync(descriptor, bytes);
    fs.fsyncSync(descriptor);
    fs.closeSync(descriptor);
    descriptor = undefined;
    inspectPluginPath(worktree, worktreeRelative, true);
    fs.renameSync(temporary, absolute);
    temporaryArtifacts.files = temporaryArtifacts.files.filter((item) => item !== temporaryRelative);
  } catch (error) {
    if (descriptor !== undefined) {
      try { fs.closeSync(descriptor); } catch (_) { /* preserve original failure */ }
    }
    if (createdTemporary) {
      try {
        fs.unlinkSync(temporary);
        temporaryArtifacts.files = temporaryArtifacts.files.filter((item) => item !== temporaryRelative);
      } catch (_) {
        // The partial-effects result reports any temporary file that remains.
      }
    }
    fail(`Cannot safely write ${normalized}: ${error.message}`);
  }
}

function deleteFile(worktree, relative) {
  const item = inspectPluginPath(worktree, relative, false);
  if (!item.stat.isFile()) fail(`Removal target is not a regular file: ${relative}`);
  fs.unlinkSync(item.full);
}

function applyReport(worktreeInput, expectedBranch, baseReference, reportPath, resolutionPath) {
  const worktree = canonicalExistingPath(worktreeInput, 'Marketplace worktree');
  const loadedReport = readJsonInput(reportPath, 'Check report', worktree);
  const report = validateReport(loadedReport.value, worktree, expectedBranch, baseReference);
  const loadedResolution = readJsonInput(resolutionPath, 'Resolution file', worktree);
  const decisions = validateResolution(loadedResolution.value, report);
  const checked = checkDestination(worktree, expectedBranch, baseReference, true);
  const fresh = checked.report;
  if (stableJson(fresh.snapshot) !== stableJson(report.snapshot) ||
      stableJson(fresh.entries) !== stableJson(report.entries)) {
    fail('The source projection, Toolkit history, or destination snapshot changed after check; rerun check and resolve again');
  }
  const hasStop = [...decisions.values()].some((action) => action === 'stop');
  if (hasStop) {
    return { status: 'stopped', reportId: report.reportId, changedPaths: [], changedDirectories: [] };
  }

  const currentSources = checked.sourceFiles;
  const planned = [];
  for (const entry of report.entries) {
    if (entry.classification === 'unchanged') continue;
    if (entry.classification === 'added' || entry.classification === 'stale-expected') {
      planned.push({ path: entry.path, action: 'write', source: currentSources.get(entry.path) });
      continue;
    }
    const resolution = decisions.get(entry.path);
    if (resolution === 'keep-destination') continue;
    if (resolution !== 'use-toolkit') fail(`No applicable resolution for ${entry.path}`);
    const source = currentSources.get(entry.path);
    planned.push({ path: entry.path, action: source ? 'write' : 'delete', source });
  }
  for (const item of planned) {
    if (item.action === 'write' && (!item.source || item.source.path !== item.path)) {
      fail(`Current Toolkit source is unavailable for apply path ${item.path}`);
    }
    if (!allowedProjectionPath(item.path)) fail(`Apply path is outside projected roots: ${item.path}`);
  }

  const changedPaths = [];
  const temporaryArtifacts = { files: [], directories: [] };
  try {
    for (const item of planned.sort((a, b) => compare(a.path, b.path))) {
      if (item.action === 'write') {
        replaceFile(worktree, 'plugins/ukho-copilot-toolkit', item.path, item.source.bytes, temporaryArtifacts);
      } else {
        deleteFile(worktree, `plugins/ukho-copilot-toolkit/${item.path}`);
      }
      changedPaths.push(item.path);
    }
  } catch (error) {
    return {
      status: 'partial-failure',
      reportId: report.reportId,
      error: error.message,
      changedPaths: changedPaths.sort(compare),
      changedDirectories: temporaryArtifacts.directories.sort(compare),
      temporaryArtifacts: temporaryArtifacts.files.sort(compare)
    };
  }
  return {
    status: 'applied',
    reportId: report.reportId,
    changedPaths: changedPaths.sort(compare),
    changedDirectories: temporaryArtifacts.directories.sort(compare)
  };
}

function parseArguments(argv) {
  const mode = argv[0];
  if (!['check', 'apply'].includes(mode)) fail('Usage: project-toolkit-marketplace.cjs <check|apply> --worktree <absolute-path> --branch <local-branch> --base <local-branch-or-full-commit> --report <absolute-path> [--resolution <absolute-path>]');
  const values = new Map();
  for (let index = 1; index < argv.length; index += 1) {
    const flag = argv[index];
    if (!['--worktree', '--branch', '--base', '--report', '--resolution'].includes(flag) || values.has(flag)) {
      fail(`Unknown or repeated argument: ${flag}`);
    }
    const value = argv[index + 1];
    if (!value || value.startsWith('--')) fail(`Missing value for ${flag}`);
    values.set(flag, value);
    index += 1;
  }
  for (const required of ['--worktree', '--branch', '--base', '--report']) {
    if (!values.has(required)) fail(`Missing required argument ${required}`);
  }
  if (mode === 'check' && values.has('--resolution')) fail('check mode does not accept --resolution');
  if (mode === 'apply' && !values.has('--resolution')) fail('apply mode requires --resolution');
  return {
    mode,
    worktree: values.get('--worktree'),
    branch: values.get('--branch'),
    base: values.get('--base'),
    report: values.get('--report'),
    resolution: values.get('--resolution')
  };
}

function main(argv) {
  const args = parseArguments(argv);
  if (args.mode === 'check') {
    const worktree = canonicalExistingPath(args.worktree, 'Marketplace worktree');
    const report = checkDestination(worktree, args.branch, args.base);
    writeReport(report, args.report, worktree);
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return 0;
  }
  const result = applyReport(args.worktree, args.branch, args.base, args.report, args.resolution);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return result.status === 'partial-failure' ? 1 : 0;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(`Toolkit marketplace projection failed: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = {
  REPORT_SCHEMA,
  RESOLUTION_SCHEMA,
  checkDestination,
  main
};
