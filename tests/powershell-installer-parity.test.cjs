'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const repo = path.resolve(__dirname, '..');
const psScript = path.join(repo, 'init-agent-os.ps1');
const hasPowerShell = process.platform === 'win32' &&
  spawnSync('powershell', ['-NoProfile', '-Command', 'exit 0'], { encoding: 'utf8' }).status === 0;

function runPs(scriptPath, args, cwd) {
  return spawnSync(
    'powershell',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, ...args],
    { cwd, encoding: 'utf8', timeout: 120000 }
  );
}

function makeFixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-ps-parity-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const ws = path.join(dir, 'workspace');
  fs.mkdirSync(ws);
  return { dir, ws };
}

test('PowerShell -Preview inspects greenfield and brownfield without mutating workspace', { skip: !hasPowerShell }, t => {
  const { dir, ws } = makeFixture(t);
  const pre = runPs(psScript, ['-TargetDir', ws, '-Locale', 'en', '-Preview'], dir);
  assert.equal(pre.status, 0, pre.stdout + pre.stderr);
  assert.match(pre.stdout, /PREVIEW MODE legacy=False/);
  assert.match(pre.stdout, /PREVIEW CREATE_IF_MISSING NEXT_STEPS\.md/);
  assert.match(pre.stdout, /PREVIEW COMPLETE \/ ONIZLEME TAMAM/);
  assert.deepEqual(fs.readdirSync(ws), []);

  fs.writeFileSync(path.join(ws, 'README.md'), 'owner readme\n');
  fs.writeFileSync(path.join(ws, 'AGENTS.md'), 'owner rules\n');
  const preBrown = runPs(psScript, ['-TargetDir', ws, '-Locale', 'tr', '-Preview'], dir);
  assert.equal(preBrown.status, 0, preBrown.stdout + preBrown.stderr);
  assert.match(preBrown.stdout, /PREVIEW MODE legacy=True/);
  assert.match(preBrown.stdout, /PREVIEW REPLACE_WITH_COLLISION_BACKUP "AGENTS\.md"/);
  assert.match(preBrown.stdout, /PREVIEW CREATE "AGENT_OS_README\.md"/);
  assert.equal(fs.readFileSync(path.join(ws, 'README.md'), 'utf8'), 'owner readme\n');
  assert.equal(fs.readFileSync(path.join(ws, 'AGENTS.md'), 'utf8'), 'owner rules\n');
  assert.equal(fs.existsSync(path.join(ws, '.agentos-backups')), false);
});

test('PowerShell full-source TR brownfield install verifies contract, localizes NEXT_STEPS, and preserves owner files', { skip: !hasPowerShell }, t => {
  const { dir, ws } = makeFixture(t);
  fs.writeFileSync(path.join(ws, 'README.md'), 'kullanici benioku\n');
  fs.writeFileSync(path.join(ws, 'AGENTS.md'), 'eski ajan kurallari\n');
  fs.writeFileSync(path.join(ws,'LICENSE'),Buffer.from([0,255,11]));
  fs.writeFileSync(path.join(ws,'LICENSING.md'),'owner terms');
  fs.mkdirSync(path.join(ws, 'plans'));
  fs.writeFileSync(path.join(ws, 'plans', 'custom.md'), '# custom plan\n');

  const res = runPs(psScript, ['-TargetDir', ws, '-Locale', 'tr'], dir);
  assert.equal(res.status, 0, res.stdout + res.stderr);
  assert.match(res.stdout, /SUCCESS: Universal Agent OS installed \(required structure verified\)/);
  assert.equal(fs.readFileSync(path.join(ws, 'README.md'), 'utf8'), 'kullanici benioku\n');
  assert.equal(fs.readFileSync(path.join(ws, 'plans', 'custom.md'), 'utf8'), '# custom plan\n');
  assert.deepEqual(fs.readFileSync(path.join(ws, 'AGENT_OS_README.md')), fs.readFileSync(path.join(repo, 'tr', 'README.md')));
  assert.deepEqual(fs.readFileSync(path.join(ws, 'AGENTS.md')), fs.readFileSync(path.join(repo, 'tr', 'AGENTS.md')));
  assert.ok(fs.existsSync(path.join(ws, '.agent', 'workflows', 'devam.md')));
  assert.ok(fs.existsSync(path.join(ws, 'init-agent-os.ps1')));
  assert.ok(fs.existsSync(path.join(ws, 'init-agent-os.sh')));
  assert.equal(fs.existsSync(path.join(ws, 'plans', 'PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md')), false);
  assert.deepEqual(fs.readFileSync(path.join(ws,'LICENSE')),Buffer.from([0,255,11]));
  assert.equal(fs.readFileSync(path.join(ws,'LICENSING.md'),'utf8'),'owner terms');
  for (const name of ['LICENSE','LICENSING.md']) assert.deepEqual(fs.readFileSync(path.join(ws,'AGENT_OS_'+name)),fs.readFileSync(path.join(repo,name)));
  const nextSteps = fs.readFileSync(path.join(ws, 'NEXT_STEPS.md'), 'utf8');
  assert.match(nextSteps, /Universal Agent OS zorunlu kurulum yapisi bu klasorde dogrulandi/);
  assert.match(nextSteps, /Legacy\/Brownfield mod aktif/);
  const backups = fs.readdirSync(path.join(ws, '.agentos-backups'));
  assert.equal(backups.length, 1);
  assert.equal(fs.readFileSync(path.join(ws, '.agentos-backups', backups[0], 'AGENTS.md'), 'utf8'), 'eski ajan kurallari\n');
});

test('PowerShell rejects reserved locale destination, source overlap, and incomplete marked source before writes', { skip: !hasPowerShell }, t => {
  const { dir, ws } = makeFixture(t);
  // Source overlap rejected
  const overlap = runPs(psScript, ['-TargetDir', path.join(repo, 'docs'), '-Locale', 'en'], dir);
  assert.notEqual(overlap.status, 0);
  assert.match(overlap.stdout + overlap.stderr, /Target overlaps installer source/);

  // Reserved locale destination rejected in copied reduced source
  const badSrc = path.join(dir, 'bad-src');
  fs.mkdirSync(path.join(badSrc, 'tr', 'Plans'), { recursive: true });
  fs.writeFileSync(path.join(badSrc, 'tr', 'AGENTS.md'), 'tr rules');
  fs.writeFileSync(path.join(badSrc, 'tr', 'Plans', 'leak.md'), 'reserved');
  fs.copyFileSync(psScript, path.join(badSrc, 'init-agent-os.ps1'));
  const badRes = runPs(path.join(badSrc, 'init-agent-os.ps1'), ['-TargetDir', ws, '-Locale', 'tr'], dir);
  assert.notEqual(badRes.status, 0);
  assert.match(badRes.stdout + badRes.stderr, /Reserved locale payload entry/);
  assert.deepEqual(fs.readdirSync(ws), []);

  // Marked full source missing required surface fails closed before writes
  const incompleteSrc = path.join(dir, 'incomplete-src');
  fs.mkdirSync(path.join(incompleteSrc, 'en'), { recursive: true });
  fs.writeFileSync(path.join(incompleteSrc, 'en', 'AGENTS.md'), 'en rules');
  fs.writeFileSync(path.join(incompleteSrc, 'package.json'), '{}');
  fs.copyFileSync(psScript, path.join(incompleteSrc, 'init-agent-os.ps1'));
  const incRes = runPs(path.join(incompleteSrc, 'init-agent-os.ps1'), ['-TargetDir', ws, '-Locale', 'en'], dir);
  assert.notEqual(incRes.status, 0);
  assert.match(incRes.stdout + incRes.stderr, /Incomplete or invalid source payload/);
  assert.deepEqual(fs.readdirSync(ws), []);
});
