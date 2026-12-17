'use strict';
// Cross-version upgrade (v1.2.0 and main 1.2.2 -> candidate) and backup/snapshot recovery integration.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const repo = path.join(__dirname, '..');
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const platformInstaller = process.platform === 'win32' ? 'powershell' : 'bash';
const native = spawnSync(platformInstaller, process.platform === 'win32' ? ['-NoProfile', '-Command', 'exit 0'] : ['--version']).status === 0;
const hasGit = spawnSync('git', ['--version'], { cwd: repo }).status === 0 && fs.existsSync(path.join(repo, '.git'));

function run(executable, args, cwd) {
  const r = spawnSync(executable, args, {
    cwd,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 8 * 1024 * 1024
  });
  assert.equal(r.status, 0, executable + ' ' + args.join(' ') + '\n' + (r.error || '') + '\n' + r.stdout + '\n' + r.stderr);
  return r.stdout;
}

const cli = (entry, root, ...args) => run(process.execPath, [entry, ...args], root);

test('upgrade from historical v1.2.0 and main 1.2.2 releases preserves user artifacts and enables backup/snapshot recovery', { skip: !native || !hasGit }, t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-upgrade-chain-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const root = path.join(dir, 'workspace');
  fs.mkdirSync(root);
  const candidateEntry = path.join(repo, 'cli', 'index.js');

  const extractRef = (ref, name) => {
    const outDir = path.join(dir, name);
    fs.mkdirSync(outDir, { recursive: true });
    const tarPath = path.join(dir, `${name}.tar`);
    run('git', ['archive', '--format=tar', `--output=${tarPath}`, ref], repo);
    // Relative operands avoid GNU tar treating Windows drive letters as remote hosts.
    run('tar', ['-xf', `${name}.tar`, '-C', name], dir);
    return outDir;
  };
  const v120 = extractRef('v1.2.0', 'src-v120');
  const main122 = extractRef('main', 'src-main122');

  fs.writeFileSync(path.join(root, 'README.md'), 'owner app readme\n');
  fs.mkdirSync(path.join(root, 'plans'));
  fs.writeFileSync(path.join(root, 'plans', 'user-roadmap.md'), '# User Roadmap\n');
  fs.mkdirSync(path.join(root, 'run_artifacts'));
  fs.writeFileSync(path.join(root, 'run_artifacts', 'phase0_contract.json'), '{"status":"PHASE0_COMPLETE"}\n');

  cli(path.join(v120, 'cli', 'index.js'), root, 'init', '--en', '--legacy');
  const v120Agents = fs.readFileSync(path.join(root, 'AGENTS.md'));

  cli(path.join(main122, 'cli', 'index.js'), root, 'init', '--en', '--legacy');
  const main122Agents = fs.readFileSync(path.join(root, 'AGENTS.md'));

  const snapOut = cli(candidateEntry, root, 'init', '--en', '--legacy', '--snapshot', 'before-candidate-upgrade');
  assert.match(snapOut, /SNAPSHOT_CREATED/);
  assert.match(snapOut, /Initialization complete!/);

  cli(candidateEntry, root, 'verify', '--target');
  assert.deepEqual(fs.readFileSync(path.join(root, 'AGENTS.md')), fs.readFileSync(path.join(repo, 'en', 'AGENTS.md')));
  assert.equal(fs.existsSync(path.join(root, 'plans', 'PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md')), false);
  assert.equal(fs.readFileSync(path.join(root, 'README.md'), 'utf8'), 'owner app readme\n');
  assert.equal(fs.readFileSync(path.join(root, 'plans', 'user-roadmap.md'), 'utf8'), '# User Roadmap\n');
  assert.equal(fs.readFileSync(path.join(root, 'run_artifacts', 'phase0_contract.json'), 'utf8'), '{"status":"PHASE0_COMPLETE"}\n');

  const backupRuns = fs.readdirSync(path.join(root, '.agentos-backups')).sort();
  assert.ok(backupRuns.length >= 2);
  const latestRun = backupRuns.at(-1);
  const inv = JSON.parse(cli(candidateEntry, root, 'recover', 'inventory', latestRun));
  assert.equal(inv.status, 'RECOVERY_INVENTORY');
  assert.equal(inv.fullRollback, false);
  const exp = JSON.parse(cli(candidateEntry, root, 'recover', 'export', latestRun, inv.sha256, 'recovered-122'));
  assert.equal(exp.status, 'RECOVERY_SET_EXPORTED');
  assert.equal(exp.fullRollback, false);
  assert.deepEqual(fs.readFileSync(path.join(root, 'recovered-122', 'AGENTS.md')), main122Agents);
  assert.ok(backupRuns.some(r => fs.existsSync(path.join(root, '.agentos-backups', r, 'AGENTS.md')) &&
    fs.readFileSync(path.join(root, '.agentos-backups', r, 'AGENTS.md')).equals(v120Agents)));

  const snapSha = digest(fs.readFileSync(path.join(dir, 'before-candidate-upgrade', 'manifest.json')));
  const restored = cli(candidateEntry, root, 'snapshot', 'restore', 'before-candidate-upgrade', snapSha, 'restored-pre-candidate');
  assert.match(restored, /SNAPSHOT_RESTORED_TO_NEW_DIRECTORY/);
  assert.deepEqual(fs.readFileSync(path.join(dir, 'restored-pre-candidate', 'AGENTS.md')), main122Agents);
});
