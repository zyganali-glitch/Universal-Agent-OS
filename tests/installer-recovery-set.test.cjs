'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { recover } = require('../cli/recovery');
function setup(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-set-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const backup = path.join(root, '.agentos-backups', 'run-1');
  fs.mkdirSync(path.join(backup, 'nested', 'empty'), { recursive: true });
  fs.writeFileSync(path.join(backup, 'nested', 'binary'), Buffer.from([0, 255, 13, 10]));
  fs.writeFileSync(path.join(backup, 'AGENTS.md'), 'old');
  fs.writeFileSync(path.join(root, 'AGENTS.md'), 'current');
  const inventory = () => recover(root, ['inventory', 'run-1']);
  return { root, backup, inventory };
}
test('stable inventory, zero writes and complete byte export to fresh destination', t => {
  const { root, backup, inventory } = setup(t);
  const before = fs.readdirSync(root);
  const a = inventory();
  assert.equal(a.sha256, inventory().sha256);
  assert.deepEqual(a.writes, []);
  assert.deepEqual(fs.readdirSync(root), before);
  assert.deepEqual(a.entries.map(e => e.path), ['AGENTS.md', 'nested', 'nested/binary', 'nested/empty']);
  const out = recover(root, ['export', 'run-1', a.sha256, 'restored']);
  assert.equal(out.status, 'RECOVERY_SET_EXPORTED');
  assert.equal(out.fullRollback, false);
  assert.equal(out.bytes, 7);
  for (const name of ['AGENTS.md', 'nested/binary']) assert.deepEqual(fs.readFileSync(path.join(root, 'restored', name)), fs.readFileSync(path.join(backup, name)));
  assert.ok(fs.statSync(path.join(root, 'restored/nested/empty')).isDirectory());
  assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), 'current');
});
test('changed backup, added path and existing destination reject before writes', t => {
  const { root, backup, inventory } = setup(t);
  const a = inventory();
  fs.writeFileSync(path.join(backup, 'AGENTS.md'), 'changed');
  assert.throws(() => recover(root, ['export', 'run-1', a.sha256, 'restored']), /BACKUP_HASH_MISMATCH/);
  const b = inventory();
  fs.mkdirSync(path.join(backup, 'extra'));
  assert.throws(() => recover(root, ['export', 'run-1', b.sha256, 'restored']), /BACKUP_HASH_MISMATCH/);
  assert.ok(!fs.existsSync(path.join(root, 'restored')));
  assert.throws(() => recover(root, ['export', 'run-1', inventory().sha256, 'AGENTS.md']), /DESTINATION_EXISTS/);
  assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), 'current');
});
test('unsafe run and destination, links and portable name collisions reject', { skip: process.platform === 'win32' }, t => {
  const { root, backup, inventory } = setup(t);
  const sha = inventory().sha256;
  for (const name of ['../escape', '.git/new', '.agentos-backups/new', 'missing/new']) assert.throws(() => recover(root, ['export', 'run-1', sha, name]));
  assert.throws(() => recover(root, ['inventory', '../run-1']));
  fs.symlinkSync(backup, path.join(root, 'linked'));
  assert.throws(() => recover(root, ['export', 'run-1', sha, 'linked/new']), /UNSAFE_ENTRY/);
  fs.symlinkSync(path.join(backup, 'AGENTS.md'), path.join(backup, 'link'));
  assert.throws(inventory, /UNSAFE_ENTRY/);
  fs.unlinkSync(path.join(backup, 'link'));
  fs.linkSync(path.join(backup, 'AGENTS.md'), path.join(root, 'hard'));
  assert.throws(inventory, /UNSAFE_BACKUP_OR_LIMIT/);
  fs.unlinkSync(path.join(root, 'hard'));
  fs.writeFileSync(path.join(backup, 'agents.md'), 'case collision');
  if (fs.readdirSync(backup).includes('agents.md')) assert.throws(inventory, /RECOVERY_NAME_COLLISION/);
});
test('legacy single-file preview and copy remain available', t => {
  const { root } = setup(t);
  const p = recover(root, ['preview', 'run-1', 'AGENTS.md']);
  const out = recover(root, ['copy', 'run-1', 'AGENTS.md', p.sha256, 'old.md']);
  assert.equal(out.status, 'RECOVERY_COPY_CREATED');
  assert.equal(fs.readFileSync(path.join(root, 'old.md'), 'utf8'), 'old');
});
test('empty backup and entry limit fail without creating destination', t => {
  const { root } = setup(t);
  const empty = path.join(root, '.agentos-backups', 'empty');
  fs.mkdirSync(empty);
  assert.throws(() => recover(root, ['inventory', 'empty']), /EMPTY_RECOVERY_SET/);
  for (let i = 0; i < 1025; i++) fs.mkdirSync(path.join(empty, String(i)));
  assert.throws(() => recover(root, ['inventory', 'empty']), /RECOVERY_ENTRY_LIMIT/);
  assert.ok(!fs.existsSync(path.join(root, 'restored')));
});
