'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { snapshot } = require('../cli/snapshot');

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-snapshot-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const root = path.join(dir, 'workspace');
  fs.mkdirSync(root);
  fs.mkdirSync(path.join(root, 'empty'));
  fs.writeFileSync(path.join(root, 'AGENTS.md'), Buffer.from([0, 255, 10]));
  return { dir, root };
}
test('restore pre-install bytes and empty dirs without changing current workspace', t => {
  const { dir, root } = fixture(t);
  const receipt = snapshot(root, ['create', 'backup']);
  fs.writeFileSync(path.join(root, 'AGENTS.md'), 'updated');
  fs.writeFileSync(path.join(root, 'new.md'), 'new');
  const result = snapshot(root, ['restore', 'backup', receipt.sha256, 'restored']);
  assert.equal(result.status, 'SNAPSHOT_RESTORED_TO_NEW_DIRECTORY');
  assert.deepEqual(fs.readFileSync(path.join(dir, 'restored', 'AGENTS.md')), Buffer.from([0,255,10]));
  assert.deepEqual(fs.readdirSync(path.join(dir, 'restored')).sort(), ['AGENTS.md','empty']);
  assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), 'updated');
  assert.equal(fs.readFileSync(path.join(root, 'new.md'), 'utf8'), 'new');
});
test('reject traversal, existing destination, wrong hash and altered snapshot', t => {
  const { dir, root } = fixture(t);
  assert.throws(() => snapshot(root, ['create','../escape']));
  const r = snapshot(root, ['create','backup']);
  assert.throws(() => snapshot(root, ['create','backup']));
  assert.throws(() => snapshot(root, ['restore','backup','0'.repeat(64),'restored']), /HASH_MISMATCH/);
  assert.throws(() => snapshot(root, ['restore','backup',r.sha256,'workspace']));
  fs.writeFileSync(path.join(dir,'backup','payload','AGENTS.md'), 'tampered');
  assert.throws(() => snapshot(root, ['restore','backup',r.sha256,'restored']), /PAYLOAD_MISMATCH/);
  assert.equal(fs.existsSync(path.join(dir,'restored')), false);
});
test('refuse links before publishing a backup', { skip: process.platform === 'win32' }, t => {
  const { dir, root } = fixture(t);
  fs.symlinkSync(path.join(root,'AGENTS.md'), path.join(root,'link'));
  assert.throws(() => snapshot(root,['create','backup']), /UNSUPPORTED_LINK/);
  assert.equal(fs.existsSync(path.join(dir,'backup')), false);
});
test('interrupted write leaves no completion marker and original intact', t => {
  const { dir, root } = fixture(t);
  const original = fs.writeFileSync;
  fs.writeFileSync = () => { throw Error('injected failure'); };
  try { assert.throws(() => snapshot(root,['create','backup']), /SNAPSHOT_INCOMPLETE/); }
  finally { fs.writeFileSync = original; }
  assert.equal(fs.existsSync(path.join(dir,'backup','manifest.json')), false);
  assert.deepEqual(fs.readFileSync(path.join(root,'AGENTS.md')), Buffer.from([0,255,10]));
  assert.throws(() => snapshot(root,['restore','backup','0'.repeat(64),'restored']));
});
