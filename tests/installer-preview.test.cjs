'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const bash = spawnSync('bash', ['--version']).status === 0;
function setup(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-preview-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = path.join(root, 'source'), target = path.join(root, 'target');
  fs.mkdirSync(target);
  for (const locale of ['en', 'tr']) {
    fs.mkdirSync(path.join(source, locale), { recursive: true });
    fs.writeFileSync(path.join(source, locale, 'AGENTS.md'), locale);
    fs.writeFileSync(path.join(source, locale, 'README.md'), locale);
  }
  const script = path.join(source, 'init-agent-os.sh');
  fs.copyFileSync(path.join(__dirname, '..', 'init-agent-os.sh'), script);
  return { target, run: (...args) => spawnSync('bash', [script, target, ...args], { encoding: 'utf8' }) };
}
test('Bash preview uses actual preflight and leaves greenfield untouched', { skip: !bash }, t => {
  const { target, run } = setup(t);
  const r = run('en', '--preview');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /PREVIEW CREATE AGENTS.md/);
  assert.match(r.stdout, /PREVIEW COMPLETE/);
  assert.deepEqual(fs.readdirSync(target), []);
});
test('Bash brownfield preview identifies collision and README redirection', { skip: !bash }, t => {
  const { target, run } = setup(t);
  fs.writeFileSync(path.join(target, 'AGENTS.md'), 'original');
  fs.writeFileSync(path.join(target, 'README.md'), 'user');
  const r = run('tr', '--legacy', '--preview');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /PREVIEW REPLACE_WITH_COLLISION_BACKUP AGENTS.md/);
  assert.match(r.stdout, /PREVIEW CREATE AGENT_OS_README.md/);
  assert.deepEqual(fs.readdirSync(target).sort(), ['AGENTS.md', 'README.md']);
  assert.equal(fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8'), 'original');
});
test('Bash preview failure cannot claim completion or mutate target', { skip: !bash }, t => {
  const { target, run } = setup(t);
  fs.mkdirSync(path.join(target, 'AGENTS.md'));
  const r = run('en', '--preview');
  assert.notEqual(r.status, 0);
  assert.doesNotMatch(r.stdout, /PREVIEW COMPLETE/);
  assert.deepEqual(fs.readdirSync(target), ['AGENTS.md']);
  assert.notEqual(run('en', '--legacy', '--unknown').status, 0);
});
