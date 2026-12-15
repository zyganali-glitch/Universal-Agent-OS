'use strict';
const fs = require('node:fs');
const path = require('node:path');
const MAX_ENTRIES = 1024;
const MAX_BYTES = 128 * 1024 * 1024;

// A collision backup is not a complete workspace snapshot. Never restore in place.
function recoverSet(root, args, { safeRelative, checked, readBackup, digest }) {
  const [action, run, expected, destination] = args;
  if (!((action === 'inventory' && args.length === 2) || (action === 'export' && args.length === 4))) throw Error('INVALID_RECOVERY_ARGUMENTS');
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(run)) throw Error('UNSAFE_PATH');
  if (action === 'export' && (!safeRelative(destination) || !/^[a-f0-9]{64}$/.test(expected))) throw Error('INVALID_DESTINATION_OR_HASH');
  const base = path.join(root, '.agentos-backups', run);
  for (const dir of [path.dirname(base), base]) {
    const stat = fs.lstatSync(dir);
    if (stat.isSymbolicLink() || !stat.isDirectory()) throw Error('UNSAFE_ENTRY');
  }
  const entries = [], payloads = new Map(), seen = new Set();
  let total = 0;
  function walk(relative, depth) {
    if (depth > 32) throw Error('RECOVERY_DEPTH_LIMIT');
    const dir = path.join(base, relative);
    const ds = fs.lstatSync(dir);
    if (ds.isSymbolicLink() || !ds.isDirectory()) throw Error('UNSAFE_ENTRY');
    const handle = fs.opendirSync(dir);
    try {
      let entry;
      while ((entry = handle.readSync()) !== null) {
        const name = relative ? `${relative}/${entry.name}` : entry.name;
        if (!safeRelative(name)) throw Error('UNSAFE_PATH');
        const key = name.normalize('NFC').toLowerCase();
        if (seen.has(key)) throw Error('RECOVERY_NAME_COLLISION');
        seen.add(key);
        if (seen.size > MAX_ENTRIES) throw Error('RECOVERY_ENTRY_LIMIT');
        const stat = fs.lstatSync(path.join(base, name));
        if (stat.isSymbolicLink()) throw Error('UNSAFE_ENTRY');
        if (stat.isDirectory()) {
          entries.push({ path: name, kind: 'directory' });
          walk(name, depth + 1);
        } else {
          if (!stat.isFile() || stat.nlink !== 1 || total + stat.size > MAX_BYTES) throw Error('UNSAFE_BACKUP_OR_LIMIT');
          const bytes = readBackup(root, run, name);
          total += bytes.length;
          if (total > MAX_BYTES) throw Error('RECOVERY_BYTE_LIMIT');
          entries.push({ path: name, kind: 'file', bytes: bytes.length, sha256: digest(bytes) });
          if (action === 'export') payloads.set(name, bytes);
        }
      }
    } finally { handle.closeSync(); }
  }
  walk('', 0);
  entries.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  if (!entries.some(entry => entry.kind === 'file')) throw Error('EMPTY_RECOVERY_SET');
  const manifest = { format: 1, run, entries };
  const sha256 = digest(Buffer.from(JSON.stringify(manifest), 'utf8'));
  if (action === 'inventory') return { status: 'RECOVERY_INVENTORY', ...manifest, sha256, bytes: total, writes: [], fullRollback: false };
  if (sha256 !== expected) throw Error('BACKUP_HASH_MISMATCH');
  const target = checked(root, destination, true);
  fs.mkdirSync(target, { mode: 0o700 }); // exclusive; no existing destination is reused
  try {
    for (const entry of entries) {
      const output = path.join(target, entry.path);
      if (entry.kind === 'directory') fs.mkdirSync(output, { mode: 0o700 });
      else {
        const fd = fs.openSync(output, 'wx', 0o600);
        try { fs.writeFileSync(fd, payloads.get(entry.path)); fs.fsyncSync(fd); }
        finally { fs.closeSync(fd); }
      }
    }
  } catch (err) {
    // Preserve incomplete output for inspection, never delete or overwrite user files.
    throw Error(`RECOVERY_EXPORT_INCOMPLETE (${err.code || err.message}); inspect new destination; backup retained`);
  }
  return { status: 'RECOVERY_SET_EXPORTED', ...manifest, destination, sha256, bytes: total, fullRollback: false };
}
module.exports = { recoverSet };
