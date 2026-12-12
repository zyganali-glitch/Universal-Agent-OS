'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { inspectSurface, inspectContinue } = require('../cli/surfaces');
const entry = process.env.UAOS_TEST_VSCODE || path.join(__dirname, '../extensions/vscode/out/extension.js');
const code = fs.readFileSync(entry, 'utf8');
const files = ['AGENTS.md', 'AGENT_OS_RULES.md', 'AGENT_OS_PLAN_TEMPLATE.md', 'AGENT_MEMORY_AND_LESSONS.md',
    'AGENT_ARCHITECTURE_AND_PATTERNS.md', 'AGENT_ENVIRONMENT_AND_API.md', 'AGENT_USER_PREFERENCES.md', '.agent/workflows/session-bootstrap.md'];
const dirs = ['plans', 'plans/completed'];

function fixture(t, locale = 'en', fault = '') {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-inspect-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const root = path.join(tmp, 'workspace');
    fs.mkdirSync(root);
    const put = (name, bytes = 'fixture') => {
        const file = path.join(root, name);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, bytes);
        return file;
    };
    const populate = () => {
        for (const file of files) put(file);
        put(`.agent/workflows/${locale === 'tr' ? 'devam' : 'continue'}.md`);
        fs.mkdirSync(path.join(root, 'plans/completed'), { recursive: true });
    };
    const injected = Object.create(fs);
    const denied = () => { throw Object.assign(new Error('fixture access denied'), { code: 'EACCES' }); };
    injected.lstatSync = (file, ...args) => {
        if (fault === 'lstat' && file === path.join(root, 'AGENT_OS_RULES.md')) denied();
        return fs.lstatSync(file, ...args);
    };
    injected.readdirSync = (file, ...args) => {
        if ((fault === 'plans' && file === path.join(root, 'plans')) ||
            (fault === 'nested' && file === path.join(root, 'src')) ||
            (fault === 'root' && file === root)) denied();
        return fs.readdirSync(file, ...args);
    };
    const commands = new Map(), messages = [], documents = [], bar = { show() {} };
    let watcher, refresh, progressCalls = 0;
    const noop = () => {};
    const vscode = {
        workspace: {
            workspaceFolders: [{ uri: { fsPath: root } }],
            createFileSystemWatcher: glob => { watcher = glob; return { onDidCreate: fn => { refresh = fn; }, onDidDelete: noop }; },
            onDidSaveTextDocument: noop,
            openTextDocument: async options => { documents.push(options); return options; }
        },
        window: {
            createStatusBarItem: () => bar,
            showQuickPick: async () => ({ id: locale }),
            showErrorMessage: msg => messages.push(['error', msg]),
            showInformationMessage: async msg => { messages.push(['info', msg]); },
            showTextDocument: async () => {},
            withProgress: () => { progressCalls++; }
        },
        commands: { registerCommand: (name, fn) => { commands.set(name, fn); return {}; }, executeCommand: noop },
        languages: { createDiagnosticCollection: () => ({}) },
        StatusBarAlignment: { Right: 1 }, ProgressLocation: { Notification: 1 }, Uri: { file: p => p }
    };
    const sandbox = { exports: {}, console: { log: noop }, require: id => id === 'vscode' ? vscode : id === 'fs' ? injected : require(id) };
    vm.runInNewContext(code + '\nexports.inspection = {verifyTargetWorkspace, buildStatusReport, collectWorkspaceSnapshot, formatWorkspaceSnapshot};', sandbox, { filename: entry });
    const api = sandbox.exports.inspection;
    const activate = () => sandbox.exports.activate({ subscriptions: [] });
    const verify = () => Array.from(api.verifyTargetWorkspace(root));
    const report = () => api.buildStatusReport(root, verify()); // second arg supports baseline comparison
    const cliProblems = () => files.filter(f => inspectSurface(root, f)).length + dirs.filter(d => inspectSurface(root, d, 'directory')).length + Number(!!inspectContinue(root));
    return { root, tmp, put, populate, api, activate, verify, report, cliProblems, commands, documents, messages, bar,
        get watcher() { return watcher; }, refresh: () => refresh(), get progressCalls() { return progressCalls; } };
}

for (const locale of ['en', 'tr']) test(`${locale} valid workspace agrees with CLI and reports structural scope`, t => {
    const f = fixture(t, locale); f.populate();
    assert.equal(f.cliProblems(), 0); assert.deepEqual(f.verify(), []);
    assert.match(f.report(), /PASS.*structurally present/);
    assert.match(f.report(), /not Phase-0 agreement, IL-15 plan completeness, or independent QA/);
    f.activate(); f.commands.get('agent-os.verifyGovernance')();
    assert.match(f.messages.at(-1)[1], /not Phase-0, plan completeness or independent QA/);
});

test('wrong file and archive directory types fail in CLI and IDE', t => {
    const f = fixture(t); f.populate();
    fs.unlinkSync(path.join(f.root, 'AGENTS.md')); fs.mkdirSync(path.join(f.root, 'AGENTS.md'));
    fs.rmdirSync(path.join(f.root, 'plans/completed')); f.put('plans/completed');
    assert.equal(f.cliProblems(), 2); assert.equal(f.verify().length, 2);
    assert.match(f.report(), /FAIL - 2 required/); assert.match(f.report(), /INVALID/);
    f.activate(); assert.match(f.bar.text, /Incomplete/);
    f.commands.get('agent-os.verifyGovernance')(); assert.equal(f.messages.at(-1)[0], 'error');
});

test('leaf link, linked workflow ancestor, and dangling link are not valid surfaces', { skip: process.platform === 'win32' }, t => {
    const f = fixture(t); f.populate();
    const external = path.join(f.tmp, 'external'); fs.mkdirSync(external);
    fs.writeFileSync(path.join(external, 'session-bootstrap.md'), 'outside'); fs.writeFileSync(path.join(external, 'continue.md'), 'outside');
    fs.rmSync(path.join(f.root, '.agent/workflows'), { recursive: true }); fs.symlinkSync(external, path.join(f.root, '.agent/workflows'));
    fs.unlinkSync(path.join(f.root, 'AGENTS.md')); fs.symlinkSync(path.join(external, 'continue.md'), path.join(f.root, 'AGENTS.md'));
    fs.unlinkSync(path.join(f.root, 'AGENT_OS_RULES.md')); fs.symlinkSync(path.join(external, 'missing'), path.join(f.root, 'AGENT_OS_RULES.md'));
    assert.equal(f.cliProblems(), 4); assert.equal(f.verify().length, 4);
    assert.match(f.report(), /INVALID.*\.agent\/workflows/);
    assert.equal(fs.readFileSync(path.join(external, 'continue.md'), 'utf8'), 'outside');
});

test('one valid continuation suffices; both wrong types fail', t => {
    const f = fixture(t, 'tr'); f.populate();
    fs.mkdirSync(path.join(f.root, '.agent/workflows/continue.md'));
    assert.equal(f.cliProblems(), 0); assert.deepEqual(f.verify(), []);
    fs.unlinkSync(path.join(f.root, '.agent/workflows/devam.md')); fs.mkdirSync(path.join(f.root, '.agent/workflows/devam.md'));
    assert.equal(f.cliProblems(), 1); assert.equal(f.verify().length, 1);
    assert.match(f.report(), /continue\.md: INVALID.*devam\.md: INVALID/);
});

test('lstat failure is UNAVAILABLE, not a successful gate', t => {
    const f = fixture(t, 'en', 'lstat'); f.populate();
    assert.equal(f.verify().length, 1); assert.match(f.report(), /UNAVAILABLE \(EACCES\)/);
    f.activate(); assert.match(f.bar.text, /Incomplete/);
});

test('status plan counts exclude directories and links and qualify unknown mode', { skip: process.platform === 'win32' }, t => {
    const f = fixture(t); f.populate(); f.put('plans/one.md'); f.put('plans/completed/done.md'); f.put('plans/no.txt');
    fs.mkdirSync(path.join(f.root, 'plans/fake.md')); fs.symlinkSync(path.join(f.root, 'plans/one.md'), path.join(f.root, 'plans/linked.md'));
    fs.mkdirSync(path.join(f.root, 'TECH_DEBT_AND_SECURITY.md'));
    const report = f.report(); assert.match(report, /Active plans: 1\n/); assert.match(report, /Completed plans: 1\n/);
    assert.match(report, /Mode: Unknown \(INVALID/);
    fs.rmdirSync(path.join(f.root, 'TECH_DEBT_AND_SECURITY.md'));
    assert.match(f.report(), /original mode unknown/);
});

test('unavailable plan enumeration is UNKNOWN, not zero', t => {
    const f = fixture(t, 'en', 'plans'); f.populate();
    assert.match(f.report(), /Active plans: UNKNOWN \(EACCES\)/);
});

for (const kind of ['absent', 'file', 'directory', 'symlink', 'hardlink']) test(`status preview preserves ${kind} destination`, { skip: process.platform === 'win32' && ['symlink', 'hardlink'].includes(kind) }, async t => {
    const f = fixture(t); f.populate(); const status = path.join(f.root, 'AGENT_OS_STATUS.md');
    const external = path.join(f.tmp, 'outside.md'); const original = Buffer.from([0, 255, 2]);
    fs.writeFileSync(external, original);
    if (kind === 'file') fs.writeFileSync(status, original);
    if (kind === 'directory') fs.mkdirSync(status);
    if (kind === 'symlink') fs.symlinkSync(external, status);
    if (kind === 'hardlink') fs.linkSync(external, status);
    f.activate(); await f.commands.get('agent-os.showStatus')(); await f.commands.get('agent-os.showStatus')();
    assert.deepEqual(fs.readFileSync(external), original);
    if (kind === 'absent') assert.equal(fs.existsSync(status), false);
    else if (kind === 'directory') assert.ok(fs.lstatSync(status).isDirectory());
    else { assert.deepEqual(fs.readFileSync(status), original); if (kind === 'symlink') assert.ok(fs.lstatSync(status).isSymbolicLink()); }
    assert.equal(f.documents.length, 2); assert.match(f.documents[0].content, /Agent OS Status/); assert.equal(f.documents[0].language, 'markdown');
});

test('snapshot distinguishes file, directory and links, exact ignores and typed markers', { skip: process.platform === 'win32' }, t => {
    const f = fixture(t); f.put('src/a.js'); f.put('node_modules/ignored'); f.put('node_modules-old/keep');
    f.put('app'); fs.mkdirSync(path.join(f.root, 'package.json')); f.put('README.md');
    const external = path.join(f.tmp, 'outside'); fs.mkdirSync(external); fs.writeFileSync(path.join(external, 'never'), 'x');
    fs.symlinkSync(external, path.join(f.root, 'public')); fs.symlinkSync(path.join(external, 'missing'), path.join(f.root, 'broken'));
    const s = f.api.collectWorkspaceSnapshot(f.root);
    assert.equal(s.fileCount, 4); assert.equal(s.directoryCount, 3); assert.equal(s.otherCount, 2);
    assert.deepEqual(Array.from(s.markers).sort(), ['README.md', 'src']);
    assert.ok(s.topLevelEntries.includes('node_modules-old')); assert.ok(!s.topLevelEntries.includes('node_modules'));
    assert.match(f.api.formatWorkspaceSnapshot(s), /not a recoverable workspace backup/);
});

test('snapshot exact cap is not falsely truncated; over-cap and display limits are explicit', t => {
    const f = fixture(t); for (let i = 0; i < 2000; i++) f.put(`item-${i}`);
    let s = f.api.collectWorkspaceSnapshot(f.root); assert.equal(s.fileCount, 2000); assert.equal(s.truncated, false);
    f.put('overflow'); s = f.api.collectWorkspaceSnapshot(f.root); assert.equal(s.fileCount, 2000); assert.equal(s.truncated, true);
    const report = f.api.formatWorkspaceSnapshot(s); assert.match(report, /counts are partial/); assert.match(report, /first 30 top-level names/);
});

test('snapshot escapes a multiline Markdown-shaped filename', { skip: process.platform === 'win32' }, t => {
    const f = fixture(t); f.put('name\n# [fake](https:evil)');
    const report = f.api.formatWorkspaceSnapshot(f.api.collectWorkspaceSnapshot(f.root));
    assert.ok(!report.includes('\n# [fake]')); assert.match(report, /name\\\\n/);
});

for (const fault of ['root', 'nested']) test(`${fault} inventory error is reported before clone or writes`, async t => {
    const f = fixture(t, 'en', fault); f.put('src/a.js'); f.activate();
    await f.commands.get('agent-os.initWorkspace')();
    assert.equal(f.progressCalls, 0); assert.match(f.messages.at(-1)[1], /Workspace inventory failed; no installation changes were made/);
    assert.deepEqual(fs.readdirSync(f.root), ['src']);
});

test('existing quarantine note skips unnecessary recursive scan', async t => {
    const f = fixture(t, 'en', 'nested'); f.put('src/a.js'); f.put('TECH_DEBT_AND_SECURITY.md', 'existing'); f.activate();
    await f.commands.get('agent-os.initWorkspace')(); assert.equal(f.progressCalls, 1);
    assert.equal(fs.readFileSync(path.join(f.root, 'TECH_DEBT_AND_SECURITY.md'), 'utf8'), 'existing');
});

test('status bar watcher includes required surfaces beyond AGENTS.md', t => {
    const f = fixture(t); f.populate(); f.activate();
    assert.match(f.watcher, /AGENT_OS_RULES\.md/); assert.match(f.watcher, /completed/); assert.match(f.watcher, /devam\.md/);
    fs.unlinkSync(path.join(f.root, 'AGENT_OS_RULES.md')); f.refresh(); assert.match(f.bar.text, /Incomplete/);
});
