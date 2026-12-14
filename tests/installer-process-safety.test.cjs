// Native process/filesystem regressions; the VS Code host and remote clone are mocked.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const root = path.resolve(__dirname, '..');

function put(file, content) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
}

test('CLI uses literal script paths, not shell substitution', {
    skip: process.platform === 'win32' || spawnSync('bash', ['--version']).status !== 0
}, () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-cli-test-'));
    try {
        const source = path.join(tmp, 'payload $(touch injected)');
        const target = path.join(tmp, 'workspace');
        fs.mkdirSync(target);
        fs.mkdirSync(path.join(source, 'cli'), { recursive: true });
        for (const module of ['init.js', 'surfaces.js', 'payload.js']) {
            fs.copyFileSync(path.join(root, 'cli', module), path.join(source, 'cli', module));
        }
        const { sourceEntries } = require(path.join(root, 'cli/payload.js'));
        for (const locale of ['en', 'tr']) {
            for (const [relative, kind] of sourceEntries(locale)) {
                const dest = path.join(source, relative);
                if (kind === 'directory') fs.mkdirSync(dest, { recursive: true });
                else put(dest, 'fixture');
            }
        }
        fs.copyFileSync(path.join(root, 'init-agent-os.sh'), path.join(source, 'init-agent-os.sh'));
        for (const locale of ['en', 'tr']) put(path.join(source, locale, 'AGENTS.md'), locale);
        for (const locale of ['en', 'tr']) {
            const result = spawnSync(process.execPath, ['-e', 'require(process.argv[1])(["--locale",process.argv[2],"--legacy"])', path.join(source, 'cli/init.js'), locale], { cwd: target, encoding: 'utf8' });
            assert.equal(result.status, 0, result.stderr);
            assert.equal(fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8'), locale);
            assert.equal(fs.existsSync(path.join(target, 'injected')), false);
        }
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

for (const scenario of ['en', 'tr', 'clone-error', 'payload-error']) {
    test(`IDE command preserves user temp folder and cleans owned clone: ${scenario}`, async () => {
        const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-ide-test-'));
        try {
            const workspace = path.join(tmp, 'workspace $(literal)');
            const sentinel = path.join(workspace, '.agentos-temp', 'user.bin');
            const userBytes = Buffer.from([0, 255, 10]);
            put(sentinel, userBytes);
            const commands = new Map();
            let progress, clonePath;
            const locale = scenario === 'tr' ? 'tr' : 'en';
            const noop = () => {};
            const vscode = {
                workspace: { workspaceFolders: [{ uri: { fsPath: workspace } }], createFileSystemWatcher: () => ({ onDidCreate: noop, onDidDelete: noop }), onDidSaveTextDocument: noop, openTextDocument: async () => ({}) },
                window: { createStatusBarItem: () => ({ show: noop }), showQuickPick: async () => ({ id: locale }), withProgress: (_, fn) => { progress = fn({ report: noop }); progress.catch(noop); return progress; }, showErrorMessage: noop, showWarningMessage: noop, showInformationMessage: async () => undefined, showTextDocument: async () => ({}) },
                StatusBarAlignment: { Right: 1 }, ProgressLocation: { Notification: 1 },
                commands: { registerCommand: (name, fn) => { commands.set(name, fn); return {}; }, executeCommand: noop },
                languages: { createDiagnosticCollection: () => ({}) }, Uri: { file: p => p }
            };
            const childProcess = {
                execFile(file, args, options, cb) {
                    assert.equal(file, 'git');
                    assert.deepEqual(Array.from(args.slice(0, 4)), ['clone', '--depth', '1', 'https://github.com/zyganali-glitch/Universal-Agent-OS.git']);
                    assert.equal(options.cwd, workspace);
                    clonePath = args[4];
                    assert.equal(path.dirname(clonePath), tmp);
                    assert.equal(fs.existsSync(clonePath), true);
                    if (scenario === 'clone-error') return cb(new Error('fixture clone failed'));
                    if (scenario !== 'payload-error') put(path.join(clonePath, locale, 'AGENTS.md'), locale);
                    cb(null);
                },
                exec() { throw new Error('shell execution is forbidden in this fixture'); }
            };
            const sandbox = { exports: {}, console, require: id => id === 'vscode' ? vscode : id === 'child_process' ? childProcess : id === 'os' ? { tmpdir: () => tmp } : require(id) };
            vm.runInNewContext(fs.readFileSync(path.join(root, 'extensions/vscode/out/extension.js'), 'utf8'), sandbox);
            sandbox.exports.activate({ subscriptions: [] });
            await commands.get('agent-os.initWorkspace')();
            if (scenario.endsWith('error')) await assert.rejects(progress);
            else {
                await progress;
                assert.equal(fs.readFileSync(path.join(workspace, 'AGENTS.md'), 'utf8'), locale);
            }
            assert.deepEqual(fs.readFileSync(sentinel), userBytes);
            assert.ok(clonePath);
            assert.equal(fs.existsSync(clonePath), false);
        } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    });
}
