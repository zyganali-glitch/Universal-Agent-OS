'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const LIMIT = 128 * 1024 * 1024;

function nameOk(name) {
  return typeof name === 'string' && name.length > 0 && name.length <= 255 &&
    !/^[.]{1,2}$|[\x00-\x1f\x7f\\/:*?"<>|]|[. ]$/.test(name) &&
    !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name);
}
function ordinaryDir(dir) {
  const st = fs.lstatSync(dir);
  if (!st.isDirectory() || st.isSymbolicLink()) throw Error('UNSAFE_SNAPSHOT_DIRECTORY');
}
function readFile(file, before, limit) {
  if (!before.isFile() || before.nlink !== 1 || before.size > limit) throw Error('SNAPSHOT_UNSUPPORTED_FILE_OR_LIMIT');
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0) | (fs.constants.O_NONBLOCK || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.nlink !== 1 || st.dev !== before.dev || st.ino !== before.ino || st.size > limit) throw Error('SNAPSHOT_FILE_CHANGED');
    const data = Buffer.alloc(st.size);
    for (let offset = 0; offset < data.length;) {
      const n = fs.readSync(fd, data, offset, data.length - offset, null);
      if (!n) throw Error('SNAPSHOT_FILE_CHANGED');
      offset += n;
    }
    const after = fs.fstatSync(fd);
    if (after.size !== st.size || after.mtimeMs !== st.mtimeMs || after.ctimeMs !== st.ctimeMs) throw Error('SNAPSHOT_FILE_CHANGED');
    return data;
  } finally { fs.closeSync(fd); }
}

// Capture every ordinary entry, or refuse. No silent exclusions. Requires a quiescent workspace.
function scan(root) {
  const entries = [], files = new Map();
  let bytes = 0;
  function visit(relative, depth) {
    if (depth > 32) throw Error('SNAPSHOT_DEPTH_LIMIT');
    const dir = path.join(root, relative);
    ordinaryDir(dir);
    const names = new Set();
    const handle = fs.opendirSync(dir);
    try {
      let entry;
      while ((entry = handle.readSync()) !== null) {
        const key = entry.name.normalize('NFC').toLowerCase();
        if (!nameOk(entry.name) || names.has(key)) throw Error('SNAPSHOT_UNSAFE_NAME');
        names.add(key);
        if (entries.length >= 4096) throw Error('SNAPSHOT_ENTRY_LIMIT');
        const rel = relative ? relative + '/' + entry.name : entry.name;
        const file = path.join(root, rel), st = fs.lstatSync(file);
        if (st.isSymbolicLink()) throw Error('SNAPSHOT_UNSUPPORTED_LINK');
        if (st.isDirectory()) {
          entries.push({ path: rel, kind: 'directory' });
          visit(rel, depth + 1);
        } else {
          const data = readFile(file, st, Math.min(64 * 1024 * 1024, LIMIT - bytes));
          bytes += data.length;
          entries.push({ path: rel, kind: 'file', bytes: data.length, sha256: hash(data) });
          files.set(rel, data);
        }
      }
    } finally { handle.closeSync(); }
  }
  visit('', 0);
  entries.sort((a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  const manifest = Buffer.from(JSON.stringify({ format: 1, entries }), 'utf8');
  if (manifest.length > 8 * 1024 * 1024) throw Error('SNAPSHOT_MANIFEST_LIMIT');
  return { entries, files, manifest, sha256: hash(manifest), bytes };
}
function write(file, bytes) {
  const fd = fs.openSync(file, 'wx', 0o600);
  try { fs.writeFileSync(fd, bytes); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
}
function materialize(target, data) {
  fs.mkdirSync(target, { mode: 0o700 });
  for (const entry of data.entries) {
    const dest = path.join(target, entry.path);
    if (entry.kind === 'directory') fs.mkdirSync(dest, { mode: 0o700 });
    else write(dest, data.files.get(entry.path));
  }
  if (scan(target).sha256 !== data.sha256) throw Error('SNAPSHOT_READBACK_MISMATCH');
}
function snapshot(root, args) {
  root = fs.realpathSync(root);
  ordinaryDir(root);
  if (root === path.parse(root).root) throw Error('INVALID_WORKSPACE');
  const [action, name, expected, output] = args;
  if (!nameOk(name) || !((action === 'create' && args.length === 2) ||
      (action === 'restore' && args.length === 4 && nameOk(output) && /^[a-f0-9]{64}$/.test(expected)))) throw Error('INVALID_SNAPSHOT_ARGUMENTS');
  const sibling = path.join(path.dirname(root), name);
  if (action === 'create') {
    const data = scan(root);
    fs.mkdirSync(sibling, { mode: 0o700 });
    try {
      materialize(path.join(sibling, 'payload'), data);
      if (scan(root).sha256 !== data.sha256) throw Error('SNAPSHOT_SOURCE_CHANGED');
      write(path.join(sibling, 'manifest.json'), data.manifest);
    } catch (err) { throw Error('SNAPSHOT_INCOMPLETE: ' + err.message + '; inspect new sibling'); }
    return { status: 'SNAPSHOT_CREATED', sibling: name, sha256: data.sha256, entries: data.entries.length, bytes: data.bytes, metadataRestored: false };
  }
  ordinaryDir(sibling);
  const marker = path.join(sibling, 'manifest.json');
  const manifest = readFile(marker, fs.lstatSync(marker), 8 * 1024 * 1024);
  if (hash(manifest) !== expected) throw Error('SNAPSHOT_HASH_MISMATCH');
  const data = scan(path.join(sibling, 'payload'));
  if (!data.manifest.equals(manifest)) throw Error('SNAPSHOT_PAYLOAD_MISMATCH');
  try { materialize(path.join(path.dirname(root), output), data); }
  catch (err) { throw Error('SNAPSHOT_RESTORE_REJECTED_OR_INCOMPLETE: ' + err.message + '; original retained'); }
  return { status: 'SNAPSHOT_RESTORED_TO_NEW_DIRECTORY', sibling: output, sha256: expected, entries: data.entries.length, bytes: data.bytes, metadataRestored: false };
}
function command(args) {
  try { console.log(JSON.stringify(snapshot(process.cwd(), args), null, 2)); }
  catch (err) { console.error('Snapshot rejected / Snapshot reddedildi: ' + err.message); process.exitCode = 1; }
}
module.exports = { snapshot, command };
