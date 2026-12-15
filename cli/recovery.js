'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const LIMIT = 64 * 1024 * 1024;
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');

function safeRelative(value) {
  return typeof value === 'string' && value.length <= 512 && value.split('/').every(part =>
    part && !/^[.]{1,2}$|[\x00-\x1f\x7f\\:*?"<>|]|[. ]$/.test(part) &&
    !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part) &&
    !['.git', 'node_modules', '.agentos-backups'].includes(part.toLowerCase()));
}

// Resolve only ordinary paths below the caller-selected physical root.
// This is not protection against concurrent hostile ancestor replacement.
function checked(root, relative, missingFinal = false) {
  const parts = relative.split('/');
  let current = root;
  for (let i = 0; i < parts.length; i++) {
    current = path.join(current, parts[i]);
    const last = i === parts.length - 1;
    let stat;
    try { stat = fs.lstatSync(current); }
    catch (err) {
      if (last && missingFinal && err.code === 'ENOENT') return current;
      throw err;
    }
    if (stat.isSymbolicLink() || !(last ? stat.isFile() && stat.nlink === 1 : stat.isDirectory())) throw Error('UNSAFE_ENTRY');
    if (last && missingFinal) throw Error('DESTINATION_EXISTS');
  }
  return current;
}

function readBackup(root, run, relative) {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(run) || !safeRelative(relative)) throw Error('UNSAFE_PATH');
  const source = checked(root, `.agentos-backups/${run}/${relative}`);
  const before = fs.lstatSync(source);
  const fd = fs.openSync(source, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0) | (fs.constants.O_NONBLOCK || 0));
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.nlink !== 1 || stat.dev !== before.dev || stat.ino !== before.ino || stat.size > LIMIT) throw Error('UNSAFE_BACKUP_OR_LIMIT');
    const bytes = Buffer.alloc(stat.size);
    let offset = 0;
    while (offset < bytes.length) {
      const n = fs.readSync(fd, bytes, offset, bytes.length - offset, null);
      if (!n) throw Error('BACKUP_CHANGED');
      offset += n;
    }
    const after = fs.fstatSync(fd);
    if (after.size !== stat.size || after.mtimeMs !== stat.mtimeMs || after.ctimeMs !== stat.ctimeMs) throw Error('BACKUP_CHANGED');
    return bytes;
  } finally { fs.closeSync(fd); }
}

function recover(root, args) {
  const [action, run, relative, expected, destination] = args;
  root = fs.realpathSync(root);
  if (!fs.statSync(root).isDirectory() || root === path.parse(root).root) throw Error('INVALID_WORKSPACE');
  if (action === 'inventory' || action === 'export') return require('./recovery-set').recoverSet(root, args, { safeRelative, checked, readBackup, digest });
  if (!((action === 'preview' && args.length === 3) || (action === 'copy' && args.length === 5))) throw Error('INVALID_RECOVERY_ARGUMENTS');
  if (action === 'copy' && (!safeRelative(destination) || !/^[a-f0-9]{64}$/.test(expected))) throw Error('INVALID_DESTINATION_OR_HASH');
  const bytes = readBackup(root, run, relative);
  const sha256 = digest(bytes);
  if (action === 'preview') return { status: 'RECOVERY_PREVIEW', run, file: relative, sha256, bytes: bytes.length, writes: [], fullRollback: false };
  if (sha256 !== expected) throw Error('BACKUP_HASH_MISMATCH');
  const target = checked(root, destination, true);
  const stage = fs.mkdtempSync(path.join(path.dirname(target), '.agentos-recover-'));
  const staged = path.join(stage, 'payload');
  let cleanup = 'COMPLETE';
  try {
    const fd = fs.openSync(staged, 'wx', 0o600);
    try { fs.writeFileSync(fd, bytes); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    if (checked(root, destination, true) !== target) throw Error('DESTINATION_CHANGED');
    fs.linkSync(staged, target); // exclusive publication, never replace an existing file
  } finally {
    try { if (fs.existsSync(staged)) fs.unlinkSync(staged); fs.rmdirSync(stage); }
    catch { cleanup = 'STAGING_CLEANUP_REQUIRED'; }
  }
  return { status: 'RECOVERY_COPY_CREATED', run, file: relative, destination, sha256, bytes: bytes.length, cleanup, fullRollback: false };
}

function command(args) {
  try { console.log(JSON.stringify(recover(process.cwd(), args), null, 2)); }
  catch (err) { console.error('Recovery rejected / Kurtarma reddedildi: ' + (err.code || err.message)); process.exitCode = 1; }
}
module.exports = { recover, command };
