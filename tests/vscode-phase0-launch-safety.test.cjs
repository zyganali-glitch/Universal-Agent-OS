'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync, execFile } = require('node:child_process');

// Real Node/Python and files; VS Code task execution and folder resolution are fixtures.
const entry = process.env.UAOS_TEST_VSCODE || path.join(__dirname, '../extensions/vscode/out/extension.js');
const code = fs.readFileSync(entry, 'utf8');
const relativeScript = 'examples/phase0-interview/phase0_interview.py';
const source = path.join(__dirname, '..', relativeScript);
const stateRel = 'run_artifacts/phase0_contract.json';
const python = ['python', 'python3'].find(cmd => spawnSync(cmd, ['--version'], { encoding: 'utf8' }).status === 0);

function fixture(t, options = {}) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-phase0-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const root = path.join(tmp, options.literal && process.platform !== 'win32' ? 'Türkçe space $(touch phase0-sentinel) ${literal}' : 'workspace with spaces');
    fs.mkdirSync(root);
    const script = path.join(root, relativeScript);
    const state = path.join(root, stateRel);
    if (!options.noScript) {
        fs.mkdirSync(path.dirname(script), { recursive: true });
        fs.copyFileSync(source, script);
    }
    const folder = { uri: { fsPath: root }, name: 'fixture', index: 0 };
    const commands = new Map(), messages = [], probes = [], tasks = [], sent = [], dispatched = [], results = [];
    const bar = { show() {} };
    const noop = () => {};
    const nativeRun = (args, cwd = root, executable = python) => spawnSync(executable, args, { cwd, encoding: 'utf8' });
    const vscode = {
        workspace: { workspaceFolders: options.empty ? [] : options.noFolder ? undefined : [folder], isTrusted: options.trusted !== false,
            createFileSystemWatcher: () => ({ onDidCreate: noop, onDidDelete: noop }), onDidSaveTextDocument: noop },
        window: { createStatusBarItem: () => bar, showErrorMessage: msg => messages.push(['error', msg]),
            showWarningMessage: async msg => { messages.push(['warning', msg]); return options.action; },
            showInformationMessage: async msg => { messages.push(['info', msg]); },
            createTerminal: () => ({ show: noop, sendText: command => {
                sent.push(command);
                // Reproduce the old shell interpolation in an isolated, disposable fixture only.
                if (options.literal && process.platform !== 'win32') results.push(spawnSync('bash', ['-c', command], { cwd: root, encoding: 'utf8' }));
            } }) },
        commands: { registerCommand: (name, fn) => { commands.set(name, fn); return {}; }, executeCommand: name => dispatched.push(name) },
        languages: { createDiagnosticCollection: () => ({}) }, StatusBarAlignment: { Right: 1 },
        ProcessExecution: class { constructor(command, args, opts) { Object.assign(this, { command, args, opts }); } },
        Task: class { constructor(definition, scope, name, source, execution, matchers) { Object.assign(this, { definition, scope, name, source, execution, matchers }); } },
        TaskRevealKind: { Always: 1 }, TaskPanelKind: { Dedicated: 2 },
        tasks: { executeTask: async task => {
            tasks.push(task);
            if (options.reject) throw new Error('fixture task rejected');
            if (options.run) {
                assert.equal(task.execution.opts.cwd, '${workspaceFolder}');
                assert.equal(task.scope, folder);
                results.push(nativeRun(Array.from(task.execution.args), task.scope.uri.fsPath, task.execution.command));
            }
        } }
    };
    const child = { execFile: (command, args, opts, cb) => {
        probes.push({ command, args: Array.from(args), opts });
        if (options.nativeProbe) return execFile(command, args, opts, cb);
        if (options.duringProbe) options.duringProbe({ root, script, state, vscode });
        const output = options.versions ? options.versions[command] : 'Python 3.13.5';
        if (output) cb(null, output, '');
        else cb(Object.assign(new Error('not found'), { code: 'ENOENT' }), '', '');
    } };
    const injected = Object.create(fs);
    injected.lstatSync = (p, ...args) => {
        if (options.denied && p === script) throw Object.assign(new Error('fixture access denied'), { code: 'EACCES' });
        return fs.lstatSync(p, ...args);
    };
    const sandbox = { exports: {}, console: { log: noop }, process: { platform: options.platform || process.platform },
        require: id => id === 'vscode' ? vscode : id === 'child_process' ? child : id === 'fs' ? injected : require(id) };
    vm.runInNewContext(code, sandbox, { filename: entry });
    const activate = () => sandbox.exports.activate({ subscriptions: [] });
    const launch = async () => commands.get('agent-os.startPhase0')();
    return { tmp, root, script, state, folder, commands, messages, probes, tasks, sent, dispatched, results, bar, activate, launch, nativeRun };
}
function stopped(f, diagnostic) {
    assert.equal(f.tasks.length, 0); assert.equal(f.sent.length, 0);
    assert.match(f.messages.at(-1)[1], diagnostic);
}

// On Linux the historical command executes the sentinel via shell expansion. The candidate
// runs the exact reference script through a real Python process with literal argv and cwd.
test('literal workspace path, no shell expansion, first question and resume preserve state', { skip: !python || process.platform === 'win32' }, async t => {
    const f = fixture(t, { literal: true, nativeProbe: true, run: true }); f.activate(); await f.launch();
    assert.equal(fs.existsSync(path.join(f.root, 'phase0-sentinel')), false);
    assert.equal(f.sent.length, 0); assert.equal(f.tasks.length, 1);
    assert.equal(f.results[0].status, 0, f.results[0].stderr);
    const first = JSON.parse(f.results[0].stdout);
    assert.equal(first.question_number, 1); assert.ok(first.question_en); assert.ok(first.question_tr);
    const before = fs.readFileSync(f.state); await f.launch(); assert.deepEqual(fs.readFileSync(f.state), before);
    const response = f.nativeRun([relativeScript, 'answer', '--value', 'Türkçe answer']);
    assert.equal(response.status, 0, response.stderr); assert.equal(JSON.parse(response.stdout).question_number, 2);
    const progressed = fs.readFileSync(f.state); await f.launch(); assert.deepEqual(fs.readFileSync(f.state), progressed);
    assert.equal(JSON.parse(f.results.at(-1).stdout).question_number, 2);
    assert.deepEqual(Array.from(f.tasks[0].execution.args), [relativeScript, 'start']);
    assert.equal(f.tasks[0].presentationOptions.close, false);
});

test('fixed argv and folder scope contain no interpolated absolute path', async t => {
    const f = fixture(t); f.activate(); await f.launch();
    assert.equal(f.sent.length, 0); assert.equal(f.tasks.length, 1); assert.equal(f.tasks[0].scope, f.folder);
    assert.equal(f.tasks[0].execution.command, 'python');
    assert.deepEqual(Array.from(f.tasks[0].execution.args), [relativeScript, 'start']);
    assert.equal(f.tasks[0].execution.opts.cwd, '${workspaceFolder}');
    assert.deepEqual(f.probes.map(p => [p.command, p.args]), [['python', ['--version']]]);
    assert.equal(f.probes[0].opts.cwd, f.root); assert.equal(f.probes[0].opts.timeout, 5000);
});

test('Python 3 fallback is probed without starting the interview twice', async t => {
    const f = fixture(t, { versions: { python: 'Python 2.7.18', python3: 'Python 3.13.5' } }); f.activate(); await f.launch();
    assert.deepEqual(f.probes.map(p => p.command), ['python', 'python3']); assert.equal(f.tasks.length, 1);
    assert.equal(f.tasks[0].execution.command, 'python3'); assert.equal(f.sent.length, 0);
});

test('Windows launcher fallback uses separate -3 argument (host fixture)', async t => {
    const f = fixture(t, { platform: 'win32', versions: { py: 'Python 3.12.0' } }); f.activate(); await f.launch();
    assert.deepEqual(f.probes.map(p => [p.command, p.args]), [['python', ['--version']], ['python3', ['--version']], ['py', ['-3', '--version']]]);
    assert.equal(f.tasks.length, 1); assert.equal(f.tasks[0].execution.command, 'py');
    assert.deepEqual(Array.from(f.tasks[0].execution.args), ['-3', relativeScript, 'start']);
});

test('no Python produces a diagnostic and no task', async t => {
    const f = fixture(t, { versions: {} }); f.activate(); await f.launch(); stopped(f, /Python 3 is unavailable/);
    assert.equal(fs.existsSync(f.state), false);
});

test('restricted workspace does not probe or execute', async t => {
    const f = fixture(t, { trusted: false }); f.activate(); await f.launch(); stopped(f, /trusted workspace/); assert.equal(f.probes.length, 0);
});

for (const option of ['noFolder', 'empty']) test(`${option} is handled by activation and all workspace commands`, async t => {
    const f = fixture(t, { [option]: true }); f.activate(); assert.match(f.bar.text, /No Workspace/);
    for (const name of ['initWorkspace', 'showStatus', 'verifyGovernance', 'startPhase0']) {
        await f.commands.get(`agent-os.${name}`)(); assert.match(f.messages.at(-1)[1], /No workspace folder/i);
    }
    assert.equal(f.probes.length, 0); assert.equal(f.tasks.length, 0);
});

test('missing script preserves initialize action', async t => {
    const f = fixture(t, { noScript: true, action: 'Initialize Workspace' }); f.activate(); await f.launch();
    stopped(f, /script not found/); assert.deepEqual(f.dispatched, ['agent-os.initWorkspace']); assert.equal(f.probes.length, 0);
});

for (const kind of ['script-dir', 'script-link', 'ancestor-link', 'state-dir-file', 'state-dir-link', 'state-link', 'state-hardlink', 'state-file-dir']) test(`${kind} rejects unsafe existing entry without probe or mutation`, { skip: process.platform === 'win32' && kind.includes('link') }, async t => {
    const f = fixture(t); const outside = path.join(f.tmp, 'outside'); fs.mkdirSync(outside);
    const external = path.join(outside, 'phase0_contract.json'); const original = Buffer.from([0, 255, 12]); fs.writeFileSync(external, original);
    if (kind === 'script-dir') { fs.unlinkSync(f.script); fs.mkdirSync(f.script); }
    if (kind === 'script-link') { fs.unlinkSync(f.script); fs.symlinkSync(external, f.script); }
    if (kind === 'ancestor-link') { fs.rmSync(path.dirname(f.script), { recursive: true }); fs.copyFileSync(source, path.join(outside, path.basename(f.script))); fs.symlinkSync(outside, path.dirname(f.script)); }
    if (kind === 'state-dir-file') fs.writeFileSync(path.dirname(f.state), original);
    if (kind === 'state-dir-link') fs.symlinkSync(outside, path.dirname(f.state));
    if (['state-link', 'state-hardlink', 'state-file-dir'].includes(kind)) {
        fs.mkdirSync(path.dirname(f.state));
        if (kind === 'state-link') fs.symlinkSync(external, f.state);
        if (kind === 'state-hardlink') fs.linkSync(external, f.state);
        if (kind === 'state-file-dir') fs.mkdirSync(f.state);
    }
    f.activate(); await f.launch(); stopped(f, /INVALID|Unsafe destination/);
    assert.equal(f.probes.length, 0); assert.deepEqual(fs.readFileSync(external), original);
});

test('unavailable script is not treated as missing or runnable', async t => {
    const f = fixture(t, { denied: true }); f.activate(); await f.launch(); stopped(f, /UNAVAILABLE \(EACCES\)/);
    assert.equal(f.probes.length, 0); assert.deepEqual(f.dispatched, []);
});

test('script changed during probe stops before task', async t => {
    const f = fixture(t, { duringProbe: ({ script }) => fs.unlinkSync(script) }); f.activate(); await f.launch();
    stopped(f, /changed or became unavailable/);
});

test('trust changed during probe stops before task', async t => {
    const f = fixture(t, { duringProbe: ({ vscode }) => { vscode.workspace.isTrusted = false; } }); f.activate(); await f.launch();
    stopped(f, /selection or trust changed/);
});

test('task API rejection is visible and never retries the interview', async t => {
    const f = fixture(t, { reject: true }); f.activate(); await f.launch();
    assert.equal(f.tasks.length, 1); assert.equal(f.sent.length, 0); assert.match(f.messages.at(-1)[1], /fixture task rejected/);
});
