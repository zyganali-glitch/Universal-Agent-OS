'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { TextDecoder } = require('node:util');
const { safeRelative } = require('./generate');
const { strictJson, auditPlan, parseDiagnosticArgs, parsePlanCommandArgs } = require('./audit');
const { generatePlan, previewAdoption } = require('./generate');
const { createReceipt, reconcileReceipt } = require('./receipt');
const { assessMemory, buildHandoff, planHealth, installationPreview } = require('./session');
const { sourceEntries, installedEntries, payloadProblems } = require('../payload');
const { inspectSurface } = require('../surfaces');
const MAX = 1048576;

// Caller selects a local root; no path traversal or symlinks below it.
// lstat/open/fstat checks are not a portable guarantee against concurrent ancestor replacement.
function readBounded(root, relative) {
  if (!safeRelative(relative) || relative.endsWith('/')) throw Error('UNSAFE_PATH');
  const base = fs.realpathSync(root);
  if (!fs.statSync(base).isDirectory()) throw Error('INVALID_ROOT');
  let current = base;
  const parts = relative.split('/');
  for (let i = 0; i < parts.length; i++) {
    current = path.join(current, parts[i]);
    const st = fs.lstatSync(current);
    if (st.isSymbolicLink() || !(i === parts.length - 1 ? st.isFile() : st.isDirectory())) throw Error('INVALID_INPUT_TYPE');
    if (i === parts.length - 1 && st.size > MAX) throw Error('INPUT_LIMIT');
  }
  const before = fs.lstatSync(current);
  const fd = fs.openSync(current, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0) | (fs.constants.O_NONBLOCK || 0));
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.dev !== before.dev || stat.ino !== before.ino || stat.size > MAX) throw Error('INPUT_CHANGED_OR_LIMIT');
    const bytes = Buffer.alloc(MAX + 1);
    let length = 0;
    while (length < bytes.length) {
      const count = fs.readSync(fd, bytes, length, bytes.length - length, null);
      if (!count) break;
      length += count;
    }
    const after = fs.fstatSync(fd);
    if (length > MAX || after.size !== stat.size || after.mtimeMs !== stat.mtimeMs || after.ctimeMs !== stat.ctimeMs || length !== stat.size) throw Error('INPUT_CHANGED_OR_LIMIT');
    const data = bytes.subarray(0, length);
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(data), sha256: crypto.createHash('sha256').update(data).digest('hex') };
  } finally { fs.closeSync(fd); }
}

function diagnostic(args) {
  const opts = parseDiagnosticArgs(args);
  if (!opts) { console.error('Invalid plan verification arguments. Use agent-os verify --help.'); process.exitCode = 1; return; }
  try {
    const input = readBounded(opts.target, opts.plan);
    const result = { ...auditPlan(input.text, { asOf: new Date().toISOString() }), input: opts.plan, inputSha256: input.sha256 };
    if (opts.report) console.log(JSON.stringify(result, null, 2));
    else {
      console.log(result.status + ' — ' + opts.plan + ' — SHA-256 ' + input.sha256);
      for (const issue of result.issues) console.log(issue.code + ' ' + (issue.path || ('line ' + issue.line)));
      console.log('Read-only diagnostics; independent QA, actual runner/source and release evidence are not verified. / Salt-okunur teşhis; bağımsız QA, gerçek runner/kaynak ve yayın kanıtı doğrulanmadı.');
    }
    if (result.status !== 'NO_MECHANICAL_FINDINGS') process.exitCode = 1;
  } catch (err) { console.error('Plan input rejected / Plan girdisi reddedildi: ' + (err.code || err.message)); process.exitCode = 1; }
}
function generateCommand(args) {
  const opts = parsePlanCommandArgs(args);
  if (!opts) { console.error('Invalid plan arguments. Use agent-os plan --help.'); process.exitCode = 1; return; }
  try {
    const input = readBounded('.', opts.input);
    const data = strictJson(input.text);
    let result;
    if (opts.mode === 'generate') result = generatePlan(data);
    else if (opts.mode === 'preview') result = previewAdoption(data.inventory, data.draft);
    else if (opts.mode === 'receipt') {
      const plan = readBounded('.', data.planPath);
      result = createReceipt(plan.text, data.context);
      if (result.receipt && result.receipt.planSha256 !== plan.sha256) throw Error('PLAN_BYTE_HASH_MISMATCH');
    } else if (opts.mode === 'health') {
      const plan = readBounded('.', data.planPath);
      result = { ...planHealth(auditPlan(plan.text, { asOf: new Date().toISOString() }), data.locale), planSha256: plan.sha256 };
    } else if (opts.mode === 'handoff') result = buildHandoff(data);
    else if (opts.mode === 'memory') result = assessMemory(data.entries, data.current, data.topics);
    else if (opts.mode === 'install-preview') {
      if (!['en','tr'].includes(data.locale)) throw Error('INVALID_LOCALE');
      const source = path.resolve(__dirname,'../..');
      const target = process.cwd();
      const script = process.platform === 'win32' ? 'init-agent-os.ps1' : 'init-agent-os.sh';
      const sourceProblems = payloadProblems(source,[...sourceEntries(data.locale),[script,'file']]);
      const sourceKind = !inspectSurface(source,'extensions/vscode/package.json') ? 'SOURCE_CHECKOUT' : 'PACKAGE_OR_REDUCED';
      const entries = installedEntries(data.locale).map(([p,kind]) => {
        const problem = inspectSurface(target,p,kind);
        return {path:p,kind,state:!problem?'PRESENT':problem==='MISSING'?'MISSING':problem.startsWith('INVALID')?'INVALID':'UNAVAILABLE'};
      });
      result = installationPreview(sourceKind,data.locale,sourceProblems,entries);
    } else {
      const receipt = strictJson(readBounded('.', data.receiptPath).text);
      const plan = readBounded('.', data.planPath);
      result = reconcileReceipt(receipt, { ...data.context, planSha256: plan.sha256 });
    }
    console.log(JSON.stringify({ ...result, inputSha256: input.sha256 }, null, 2));
    if (!['CANDIDATE', 'PREVIEW', 'RECEIPT_PROJECTED', 'MATCHING_DECLARATIONS_ONLY', 'DIAGNOSTIC_ONLY', 'HANDOFF_PROJECTED', 'RECALL_PROJECTED', 'STRUCTURAL_PREVIEW'].includes(result.status)) process.exitCode = 1;
  } catch (err) { console.error('Plan input rejected / Plan girdisi reddedildi: ' + (err.code || err.message)); process.exitCode = 1; }
}
module.exports = { readBounded, diagnostic, generateCommand };
