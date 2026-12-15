'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { snapshot } = require('../cli/snapshot');
const posix = { skip: process.platform === 'win32' };
const timestamp = new Date('2024-01-02T03:04:05.123Z');
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-meta-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const root = path.join(dir, 'workspace'), sub = path.join(root, 'empty'), file = path.join(root, 'run.sh');
  fs.mkdirSync(root); fs.mkdirSync(sub); fs.writeFileSync(file, Buffer.from([0,255,10]));
  for (const [name, mode] of [[file, 0o750], [sub, 0o750], [root, 0o750]]) {
    fs.chmodSync(name, mode); fs.utimesSync(name, timestamp, timestamp);
  }
  return { dir, root, file, sub };
}
function readback(file, mode) {
  const st = fs.statSync(file);
  assert.equal(st.mode & 0o7777, mode);
  assert.ok(Math.abs(st.mtimeMs - timestamp.getTime()) <= 1);
}
test('opt-in format 2 keeps backup private, restores ordinary POSIX modes and mtime only by explicit request', posix, t => {
  const { dir, root, file } = fixture(t);
  const r = snapshot(root, ['create','backup','--posix-metadata']);
  assert.equal(r.posixModeAndMtimeCaptured, true);
  assert.equal(fs.statSync(path.join(dir,'backup','payload','run.sh')).mode & 0o777, 0o600);
  fs.writeFileSync(file, 'current');
  const privateResult = snapshot(root, ['restore','backup',r.sha256,'private']);
  assert.equal(privateResult.metadataRestored, false);
  assert.equal(fs.statSync(path.join(dir,'private','run.sh')).mode & 0o777, 0o600);
  const result = snapshot(root, ['restore','backup',r.sha256,'restored','--posix-metadata']);
  assert.equal(result.posixModeAndMtimeRestored, true);
  assert.equal(result.metadataRestored, false);
  readback(path.join(dir,'restored','run.sh'), 0o750);
  readback(path.join(dir,'restored','empty'), 0o750);
  readback(path.join(dir,'restored'), 0o750);
  assert.deepEqual(fs.readFileSync(path.join(dir,'restored','run.sh')), Buffer.from([0,255,10]));
  assert.equal(fs.readFileSync(file,'utf8'), 'current');
  assert.throws(() => snapshot(root,['restore','backup',r.sha256,'restored','--posix-metadata']));
});
test('legacy format 1 remains readable but cannot claim metadata restoration', posix, t => {
  const { dir, root } = fixture(t);
  const r = snapshot(root,['create','legacy']);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'legacy','manifest.json'))).format,1);
  assert.throws(() => snapshot(root,['restore','legacy',r.sha256,'bad','--posix-metadata']), /METADATA_NOT_CAPTURED/);
  assert.equal(fs.existsSync(path.join(dir,'bad')),false);
  assert.equal(snapshot(root,['restore','legacy',r.sha256,'ok']).metadataRestored,false);
});
test('special bits rejected on capture and even in a correctly hashed tampered manifest', posix, t => {
  const { dir, root, file } = fixture(t);
  fs.chmodSync(file,0o4750);
  assert.throws(() => snapshot(root,['create','bad','--posix-metadata']), /UNSUPPORTED_METADATA/);
  assert.equal(fs.existsSync(path.join(dir,'bad')),false);
  fs.chmodSync(file,0o750);
  const r = snapshot(root,['create','backup','--posix-metadata']);
  const manifest = path.join(dir,'backup','manifest.json'), data = JSON.parse(fs.readFileSync(manifest));
  data.metadata.find(x=>x.path==='run.sh').mode=0o4750;
  const bytes=JSON.stringify(data); fs.writeFileSync(manifest,bytes);
  const hash=crypto.createHash('sha256').update(bytes).digest('hex');
  assert.throws(() => snapshot(root,['restore','backup',r.sha256,'stale','--posix-metadata']), /HASH_MISMATCH/);
  assert.throws(() => snapshot(root,['restore','backup',hash,'bad','--posix-metadata']), /INVALID_METADATA/);
  assert.equal(fs.existsSync(path.join(dir,'bad')),false);
});
test('tampered metadata path rejected before any output', posix, t => {
  const { dir, root } = fixture(t);
  snapshot(root,['create','backup','--posix-metadata']);
  const marker=path.join(dir,'backup','manifest.json'), data=JSON.parse(fs.readFileSync(marker));
  data.metadata[1].path='../escape';
  const bytes=JSON.stringify(data); fs.writeFileSync(marker,bytes);
  const hash=crypto.createHash('sha256').update(bytes).digest('hex');
  assert.throws(() => snapshot(root,['restore','backup',hash,'bad','--posix-metadata']), /INVALID_METADATA/);
  assert.equal(fs.existsSync(path.join(dir,'bad')),false);
});
test('different recorded identity refuses metadata application without widening private output modes', posix, t => {
  const { dir, root } = fixture(t);
  snapshot(root,['create','backup','--posix-metadata']);
  const marker=path.join(dir,'backup','manifest.json'), data=JSON.parse(fs.readFileSync(marker));
  data.metadata[1].gid = (data.metadata[1].gid + 1) % 4294967295;
  const bytes=JSON.stringify(data); fs.writeFileSync(marker,bytes);
  const hash=crypto.createHash('sha256').update(bytes).digest('hex');
  assert.throws(() => snapshot(root,['restore','backup',hash,'private','--posix-metadata']), /METADATA_IDENTITY_MISMATCH/);
  assert.equal(fs.statSync(path.join(dir,'private')).mode & 0o777,0o700);
  assert.equal(fs.statSync(path.join(dir,'private','run.sh')).mode & 0o777,0o600);
});
test('native CLI subprocess exposes opt-in metadata and rejects invalid init arguments before mutation', posix, t => {
  const { dir, root } = fixture(t);
  const { spawnSync } = require('node:child_process');
  const cli = path.join(__dirname,'..','cli','index.js');
  const run = (...args) => spawnSync(process.execPath,[cli,...args],{ cwd:root,encoding:'utf8' });
  const help=run('--help'); assert.equal(help.status,0,help.stderr); assert.match(help.stdout,/--snapshot-posix-metadata/);
  for (const args of [['--snapshot-posix-metadata'],['--snapshot','bad','--snapshot-posix-metadata','--snapshot-posix-metadata'],['--snapshot','bad','--snapshot-posix-metadata','--preview']]) {
    const r=run('init',...args); assert.notEqual(r.status,0); assert.match(r.stderr,/requires --snapshot|Duplicate snapshot metadata|cannot be combined/);
  }
  assert.equal(fs.existsSync(path.join(dir,'bad')),false);
  const r=run('snapshot','create','backup','--posix-metadata'); assert.equal(r.status,0,r.stderr);
  const receipt=JSON.parse(r.stdout);
  const restored=run('snapshot','restore','backup',receipt.sha256,'restored','--posix-metadata');
  assert.equal(restored.status,0,restored.stderr); assert.equal(JSON.parse(restored.stdout).posixModeAndMtimeRestored,true);
  readback(path.join(dir,'restored','run.sh'),0o750);
});
