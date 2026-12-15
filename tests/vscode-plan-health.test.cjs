'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const entry = process.env.UAOS_TEST_VSCODE || path.join(__dirname, '../extensions/vscode/out/extension.js');
const code = fs.readFileSync(entry, 'utf8');
const requiredFiles = [
  'AGENTS.md', 'AGENT_OS_RULES.md', 'AGENT_OS_PLAN_TEMPLATE.md', 'AGENT_MEMORY_AND_LESSONS.md',
  'AGENT_ARCHITECTURE_AND_PATTERNS.md', 'AGENT_ENVIRONMENT_AND_API.md', 'AGENT_USER_PREFERENCES.md',
  '.agent/workflows/session-bootstrap.md'
];

function fixture(t, { locale = 'en', isTrusted = true, initialize = true } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-planhealth-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const root = path.join(tmp, 'workspace');
  fs.mkdirSync(root);
  const put = (rel, content = 'fixture') => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content, 'utf8');
    return file;
  };
  if (initialize) {
    for (const f of requiredFiles) put(f);
    put(`.agent/workflows/${locale === 'tr' ? 'devam' : 'continue'}.md`);
    fs.mkdirSync(path.join(root, 'plans/completed'), { recursive: true });
  }
  const commands = new Map();
  const documents = [];
  const messages = [];
  const bar = { show() {} };
  const noop = () => {};
  const vscode = {
    workspace: {
      workspaceFolders: [{ uri: { fsPath: root } }],
      isTrusted,
      createFileSystemWatcher: () => ({ onDidCreate: noop, onDidDelete: noop }),
      onDidSaveTextDocument: noop,
      openTextDocument: async opts => { documents.push(opts); return opts; }
    },
    window: {
      createStatusBarItem: () => bar,
      showErrorMessage: msg => messages.push(['error', msg]),
      showInformationMessage: async msg => { messages.push(['info', msg]); },
      showWarningMessage: async msg => { messages.push(['warn', msg]); },
      showTextDocument: async () => {}
    },
    commands: { registerCommand: (name, fn) => { commands.set(name, fn); return {}; }, executeCommand: noop },
    languages: { createDiagnosticCollection: () => ({}) },
    StatusBarAlignment: { Right: 1 },
    ProgressLocation: { Notification: 1 },
    Uri: { file: p => p }
  };
  const sandbox = { exports: {}, console: { log: noop }, require: id => (id === 'vscode' ? vscode : require(id)) };
  vm.runInNewContext(code + '\nexports.health = { inspectPlanHealth, buildPlanHealthReport, buildStatusReport };', sandbox, { filename: entry });
  sandbox.exports.activate({ subscriptions: [] });
  return { root, put, commands, documents, messages, api: sandbox.exports.health };
}

test('uninitialized workspace yields SAFE_NOW init action without writing files', async t => {
  const f = fixture(t, { initialize: false });
  await f.commands.get('agent-os.planHealth')();
  assert.equal(f.documents.length, 1);
  const report = f.documents[0].content;
  assert.match(report, /`NOT_INITIALIZED`/);
  assert.match(report, /\[SAFE_NOW\]/);
  assert.match(report, /command:agent-os\.initWorkspace/);
  assert.match(report, /never inferred as 0/);
  assert.equal(fs.readdirSync(f.root).length, 0);
});

test('v1 JSON plan surfaces gates vs N/A, evidence origin vs verdict, and source links', async t => {
  const f = fixture(t, { locale: 'en' });
  const v1 = {
    schemaVersion: '1.0.0',
    identity: { id: 'p1', title: 'Sample Plan', locale: 'en', updatedAt: '2026-12-15T10:00:00Z' },
    profile: { projectType: 'CLI', features: { auth: { value: 'NO', decisionId: 'D1' }, payments: { value: 'YES', decisionId: 'D2' } } },
    gates: [
      { id: 'G-BILLING', applicability: 'REQUIRED', status: 'NOT_RUN', decisionIds: ['D2'], evidenceIds: [] },
      { id: 'G-AUTH', applicability: 'N/A', status: 'N/A', decisionIds: ['D1'], evidenceIds: [] }
    ],
    tasks: [
      { id: 'T-01', status: 'PASS', evidenceIds: ['E1'] },
      { id: 'T-02', status: 'PENDING', evidenceIds: [] }
    ],
    evidence: [
      { id: 'E1', origin: 'FIXTURE', verdict: 'VERIFIED' }
    ],
    waivers: []
  };
  f.put('plans/adaptive-sample.json', JSON.stringify(v1, null, 2));
  await f.commands.get('agent-os.planHealth')();
  const report = f.documents[0].content;
  assert.match(report, /`v1-json` — `REVIEW_REQUIRED`/);
  assert.match(report, /\[plans\/adaptive-sample\.json\]\(file:\/\/\//);
  assert.match(report, /`G-BILLING`: applicability=`REQUIRED`, status=`NOT_RUN`/);
  assert.match(report, /`G-AUTH`: applicability=`N\/A`, status=`N\/A`/);
  assert.match(report, /`NON_LIVE_VERIFIED_EVIDENCE`/);
  assert.match(report, /`SOURCE_IDENTITY_UNVERIFIED`/);
  assert.match(report, /`MACHINE_ENFORCED`/);
  assert.match(report, /`ADVISORY_ONLY`/);
  assert.match(report, /Advisory warnings NEVER deny user-authorized edits/);
  assert.match(report, /\[ADVISORY_REVIEW\]/);
});

test('strict JSON rejects duplicate keys in plan health report', async t => {
  const f = fixture(t);
  f.put('plans/dup.json', '{"schemaVersion":"1.0.0","schemaVersion":"2.0.0"}');
  const h = f.api.inspectPlanHealth(f.root);
  assert.equal(h.status, 'REVIEW_REQUIRED');
  assert.ok(h.planFiles.some(pf => pf.relativePath === 'plans/dup.json' && pf.issues.some(i => i.code === 'DUPLICATE_JSON_KEY')));
});

test('Turkish legacy Markdown plan renders TR report, exact line links, and brownfield quarantine', async t => {
  const f = fixture(t, { locale: 'tr' });
  f.put('TECH_DEBT_AND_SECURITY.md', '# Legacy Quarantine');
  f.put('plans/legacy.md', [
    '# Eski Plan',
    '',
    '| Görev ID | Başlık | Durum |',
    '|---|---|---|',
    '| G-01 | İlk iş | TAMAMLANDI |',
    '| G-02 | İkinci iş | DEVAM |'
  ].join('\n'));
  await f.commands.get('agent-os.planHealth')();
  const report = f.documents[0].content;
  assert.match(report, /Agent OS Plan Sağlığı ve Güvenli Sonraki Adım/);
  assert.match(report, /Legacy \/ Brownfield/);
  assert.match(report, /\[line 5\]\(file:\/\/\/.*plans\/legacy\.md#L5\)/);
  assert.match(report, /`UNVERIFIED_LEGACY_CLOSURE`/);
  assert.match(report, /asla 0 olarak varsayılmaz/);
  assert.match(report, /\[SAFE_NOW\]/);
});

test('untrusted workspace marks Phase-0 start as BLOCKED without blocking advisory inspection', async t => {
  const f = fixture(t, { isTrusted: false });
  await f.commands.get('agent-os.planHealth')();
  const report = f.documents[0].content;
  assert.match(report, /Restricted \(untrusted\)/);
  assert.match(report, /\*\*\[BLOCKED\] Complete the Phase-0 Interview\*\*/);
});

test('buildStatusReport embeds non-zero/non-inferred Plan Health Summary', t => {
  const f = fixture(t);
  const status = f.api.buildStatusReport(f.root);
  assert.match(status, /## Plan Health Summary/);
  assert.match(status, /never inferred as 0/);
  assert.match(status, /agent-os\.planHealth/);
});
