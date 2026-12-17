'use strict';
// Cross-platform (including Windows) brownfield snapshot format 1 and offline npm pack/install upgrade chain.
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
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const native = spawnSync(platformInstaller, process.platform === 'win32' ? ['-NoProfile', '-Command', 'exit 0'] : ['--version']).status === 0;

function run(executable, args, cwd) {
  const isWinCmd = process.platform === 'win32' && /\.cmd$/i.test(executable);
  const cmd = isWinCmd ? (process.env.ComSpec || 'cmd.exe') : executable;
  const cmdArgs = isWinCmd ? ['/d', '/c', executable, ...args] : args;
  const r = spawnSync(cmd, cmdArgs, { cwd, encoding: 'utf8', timeout: 120000, maxBuffer: 8 * 1024 * 1024 });
  assert.equal(r.status, 0, executable + ' ' + args.join(' ') + '\n' + (r.error || '') + '\n' + r.stdout + '\n' + r.stderr);
  return r.stdout;
}
function inventory(root) {
  const result = [];
  function visit(relative) {
    for (const name of fs.readdirSync(path.join(root, relative)).sort()) {
      const rel = relative ? relative + '/' + name : name, file = path.join(root, rel), st = fs.lstatSync(file);
      assert.equal(st.isSymbolicLink(), false, rel);
      if (st.isDirectory()) { result.push([rel, 'directory']); visit(rel); }
      else { assert.ok(st.isFile(), rel); result.push([rel, digest(fs.readFileSync(file))]); }
    }
  }
  visit('');
  return result;
}
const cli = (entry, root, ...args) => run(process.execPath, [entry, ...args], root);

test('cross-platform brownfield init, offline packed npm upgrade and format-1 snapshot restore (TR)', { skip: !native }, t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-npm-chain-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const root = path.join(dir, 'workspace');
  fs.mkdirSync(root);
  const entry = path.join(repo, 'cli', 'index.js');

  fs.mkdirSync(path.join(root, 'plans')); fs.mkdirSync(path.join(root, 'src')); fs.mkdirSync(path.join(root, 'empty'));
  fs.writeFileSync(path.join(root, 'AGENTS.md'), 'custom original governance\n');
  fs.writeFileSync(path.join(root, 'README.md'), 'user documentation\n');
  fs.writeFileSync(path.join(root, 'plans', 'custom.md'), '# user nonstandard plan\n');
  fs.writeFileSync(path.join(root, 'src', 'app.bin'), Buffer.from([0, 255, 10]));
  const ownerLicense = Buffer.from([0,255,19]), ownerTerms = Buffer.from('owner license terms\n');
  fs.writeFileSync(path.join(root,'LICENSE'),ownerLicense); fs.writeFileSync(path.join(root,'LICENSING.md'),ownerTerms);
  function assertNotices(source) {
    assert.deepEqual(fs.readFileSync(path.join(root,'LICENSE')),ownerLicense);
    assert.deepEqual(fs.readFileSync(path.join(root,'LICENSING.md')),ownerTerms);
    for (const name of ['LICENSE','LICENSING.md']) assert.deepEqual(fs.readFileSync(path.join(root,'AGENT_OS_'+name)),fs.readFileSync(path.join(source,name)));
  }
  fs.writeFileSync(path.join(root,'AGENT_OS_LICENSE'),'unrelated');
  const collisionBefore=inventory(root);
  const collision=spawnSync(process.execPath,[entry,'init','--tr','--legacy','--preview'],{cwd:root,encoding:'utf8'});
  assert.notEqual(collision.status,0); assert.match(collision.stdout+collision.stderr,/license|notice/i);
  assert.deepEqual(inventory(root),collisionBefore); fs.unlinkSync(path.join(root,'AGENT_OS_LICENSE'));
  const original = inventory(root);

  if (process.platform === 'win32') {
    const rejected = spawnSync(process.execPath, [entry, 'init', '--tr', '--legacy', '--snapshot', 'bad-win', '--snapshot-posix-metadata'], { cwd: root, encoding: 'utf8' });
    assert.notEqual(rejected.status, 0);
    assert.match(rejected.stderr, /SNAPSHOT_POSIX_METADATA_UNSUPPORTED/);
    assert.deepEqual(inventory(root), original);
  }

  const output = cli(entry, root, 'init', '--tr', '--legacy', '--snapshot', 'before');
  assert.match(output, /SNAPSHOT_CREATED/);
  assert.match(output, /Initialization complete!/);
  cli(entry, root, 'verify', '--target');
  assertNotices(repo);
  const noticeMtime=fs.statSync(path.join(root,'AGENT_OS_LICENSE')).mtimeMs;
  assert.deepEqual(fs.readFileSync(path.join(root, 'AGENTS.md')), fs.readFileSync(path.join(repo, 'tr', 'AGENTS.md')));

  const beforeSha = digest(fs.readFileSync(path.join(dir, 'before', 'manifest.json')));
  const r1 = cli(entry, root, 'snapshot', 'restore', 'before', beforeSha, 'restored');
  assert.match(r1, /SNAPSHOT_RESTORED_TO_NEW_DIRECTORY/);
  assert.deepEqual(inventory(path.join(dir, 'restored')), original);

  const packed = JSON.parse(run(npmCmd, ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', dir], repo))[0];
  const privatePlan = path.join(repo, 'plans', 'PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md');
  const privateHash = fs.existsSync(privatePlan) ? digest(fs.readFileSync(privatePlan)) : null;
  const prefix = path.join(dir, 'npm-local'); fs.mkdirSync(prefix);
  run(npmCmd, ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', prefix, path.join(dir, packed.filename)], dir);
  const payload = path.join(prefix, 'node_modules', 'universal-agent-os');
  const packaged = path.join(payload, 'cli', 'index.js');
  for (const { path: rel } of packed.files) {
    assert.doesNotMatch(rel, /^plans\//);
    const bytes = fs.readFileSync(path.join(payload, rel));
    assert.deepEqual(bytes, fs.readFileSync(path.join(repo, rel)), rel);
    if (privateHash) assert.notEqual(digest(bytes), privateHash, rel);
  }

  fs.writeFileSync(path.join(root, 'AGENTS.md'), 'custom governance before upgrade\n');
  const beforeUpgrade = inventory(root);
  const updated = cli(packaged, root, 'init', '--tr', '--legacy', '--snapshot', 'pre-upgrade');
  assert.match(updated, /SNAPSHOT_CREATED/);
  assert.match(updated, /Initialization complete!/);
  cli(packaged, root, 'verify', '--target');
  assertNotices(payload);
  assert.equal(fs.statSync(path.join(root,'AGENT_OS_LICENSE')).mtimeMs,noticeMtime);
  fs.writeFileSync(path.join(root,'AGENT_OS_LICENSE'),'changed');
  const invalid=spawnSync(process.execPath,[packaged,'verify','--target'],{cwd:root,encoding:'utf8'});
  assert.notEqual(invalid.status,0); assert.match(invalid.stdout+invalid.stderr,/license|notice/i);
  fs.copyFileSync(path.join(payload,'LICENSE'),path.join(root,'AGENT_OS_LICENSE'));
  assert.deepEqual(fs.readFileSync(path.join(root, 'AGENTS.md')), fs.readFileSync(path.join(payload, 'tr', 'AGENTS.md')));
  assert.equal(fs.existsSync(path.join(root, 'plans', 'PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md')), false);

  const upgSha = digest(fs.readFileSync(path.join(dir, 'pre-upgrade', 'manifest.json')));
  const r2 = cli(packaged, root, 'snapshot', 'restore', 'pre-upgrade', upgSha, 'restored-upgrade');
  assert.match(r2, /SNAPSHOT_RESTORED_TO_NEW_DIRECTORY/);
  assert.deepEqual(inventory(path.join(dir, 'restored-upgrade')), beforeUpgrade);
  assert.equal(fs.readFileSync(path.join(root, 'README.md'), 'utf8'), 'user documentation\n');
  assert.equal(fs.readFileSync(path.join(root, 'plans', 'custom.md'), 'utf8'), '# user nonstandard plan\n');
  assert.deepEqual(fs.readFileSync(path.join(root, 'src', 'app.bin')), Buffer.from([0, 255, 10]));
});
