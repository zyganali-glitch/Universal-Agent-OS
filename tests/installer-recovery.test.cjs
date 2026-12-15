'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { recover } = require('../cli/recovery');
function setup(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-recovery-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const backup = path.join(root, '.agentos-backups', 'run-1');
  fs.mkdirSync(backup, { recursive: true });
  fs.writeFileSync(path.join(backup, 'AGENTS.md'), Buffer.from([0, 255, 13, 10]));
  return { root, backup, preview: () => recover(root, ['preview', 'run-1', 'AGENTS.md']) };
}
test('preview has no writes; restore preserves binary bytes and backup', t => {
  const { root, backup, preview } = setup(t);
  const before = fs.readdirSync(root);
  const p = preview();
  assert.deepEqual(fs.readdirSync(root), before);
  assert.deepEqual(p.writes, []);
  const out = recover(root, ['copy', 'run-1', 'AGENTS.md', p.sha256, 'AGENTS.md']);
  assert.equal(out.status, 'RECOVERY_COPY_CREATED');
  assert.equal(out.cleanup, 'COMPLETE');
  assert.deepEqual(fs.readFileSync(path.join(root, 'AGENTS.md')), fs.readFileSync(path.join(backup, 'AGENTS.md')));
  assert.equal(out.fullRollback, false);
});
test('existing file and stale hash are never overwritten', t => {
  const { root, preview } = setup(t);
  fs.writeFileSync(path.join(root, 'AGENTS.md'), 'current');
  assert.throws(() => recover(root, ['copy', 'run-1', 'AGENTS.md', preview().sha256, 'AGENTS.md']), /DESTINATION_EXISTS/);
  assert.throws(() => recover(root, ['copy', 'run-1', 'AGENTS.md', '0'.repeat(64), 'alternate.md']), /BACKUP_HASH_MISMATCH/);
  assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), 'current');
  assert.equal(fs.existsSync(path.join(root, 'alternate.md')), false);
});
test('reject traversal, reserved paths and missing parents', t => {
  const { root, preview } = setup(t);
  for (const p of ['../escape', '/absolute', 'x\\y', '.git/config', '.agentos-backups/new', 'CON.txt', 'missing/file']) {
    assert.throws(() => recover(root, ['copy', 'run-1', 'AGENTS.md', preview().sha256, p]));
  }
  assert.throws(() => recover(root, ['preview', '../run-1', 'AGENTS.md']));
  assert.throws(() => recover(root, ['preview', 'run-1', '../AGENTS.md']));
});
test('reject linked backup and destination', { skip: process.platform === 'win32' }, t => {
  const { root, backup, preview } = setup(t);
  const sha = preview().sha256;
  fs.symlinkSync(backup, path.join(root, 'linked'));
  assert.throws(() => recover(root, ['copy', 'run-1', 'AGENTS.md', sha, 'linked/new']), /UNSAFE_ENTRY/);
  fs.linkSync(path.join(backup, 'AGENTS.md'), path.join(root, 'hard'));
  assert.throws(preview, /UNSAFE_ENTRY/);
});
