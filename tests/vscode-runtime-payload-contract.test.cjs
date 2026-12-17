'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { sourceEntries, installedEntries } = require('../cli/payload');
const code = fs.readFileSync(process.env.UAOS_TEST_VSCODE || path.join(__dirname, '../extensions/vscode/out/extension.js'), 'utf8');
const bootstraps = ['init-agent-os.sh', 'init-agent-os.ps1'].map(name => [name, 'file']);
function inventory(locale) { return [...sourceEntries(locale), ...bootstraps]; }
function put(root, rel, bytes = rel) {
    const p = path.join(root, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, bytes); return p;
}
function exists(p) { return !!fs.lstatSync(p, { throwIfNoEntry: false }); }
function snapshot(root) {
    const entries = [];
    function walk(dir) {
        for (const name of fs.readdirSync(dir).sort()) {
            const p = path.join(dir, name), stat = fs.lstatSync(p);
            entries.push([path.relative(root, p), stat.isSymbolicLink() ? ['link', fs.readlinkSync(p)] : stat.isDirectory() ? ['dir'] : ['file', fs.readFileSync(p).toString('hex')]]);
            if (stat.isDirectory()) walk(p);
        }
    }
    walk(root); return entries;
}
function fixture(t, locale, legacy = false, full = true) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-ide-contract-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const source = path.join(tmp, 'source'), target = path.join(tmp, 'workspace');
    fs.mkdirSync(source); fs.mkdirSync(target);
    if (full) {
        for (const [name, kind] of inventory(locale)) {
            if (kind === 'directory') fs.mkdirSync(path.join(source, name), { recursive: true });
            else put(source, name);
        }
    } else {
        put(source, `${locale}/AGENTS.md`); put(source, `${locale}/README.md`);
    }
    if (legacy) {
        put(target, 'README.md', 'owner readme'); put(target, 'AGENTS.md', Buffer.from([0,255,3]));
        put(target, 'LICENSE', Buffer.from([0,255,7])); put(target, 'LICENSING.md', 'owner terms');
    }
    const injected = Object.create(fs);
    let drop = '', dropDirectory = '', deny = '', messages = [], verdict;
    injected.renameSync = (src, dest) => {
        if (dest === path.join(target, drop) && drop) return;
        return fs.renameSync(src, dest);
    };
    injected.mkdirSync = (dest, ...args) => {
        if (dropDirectory && dest === path.join(target, dropDirectory)) return;
        return fs.mkdirSync(dest, ...args);
    };
    injected.lstatSync = (file, ...args) => {
        if (deny && file === path.join(source, deny)) throw Object.assign(new Error('denied'), { code: 'EACCES' });
        return fs.lstatSync(file, ...args);
    };
    const commands = new Map();
    const vscode = {
        workspace: { workspaceFolders: [{ uri: { fsPath: target } }], createFileSystemWatcher: () => ({ onDidCreate() {}, onDidDelete() {} }),
            onDidSaveTextDocument() {}, openTextDocument: async () => ({}) },
        window: { createStatusBarItem: () => ({ show() {} }), showQuickPick: async () => ({ id: locale }),
            withProgress: (_, fn) => fn({ report() {} }), showErrorMessage: msg => messages.push(['error',msg]),
            showInformationMessage: async msg => { messages.push(['info',msg]); }, showWarningMessage: msg => messages.push(['warning',msg]), showTextDocument: async () => {} },
        commands: { registerCommand: (name, fn) => { commands.set(name,fn); return {}; }, executeCommand() {} },
        languages: { createDiagnosticCollection: () => ({}) }, StatusBarAlignment: { Right: 1 }, ProgressLocation: { Notification: 1 }, Uri: { file: p => p }
    };
    // Clone is simulated; actual installation uses the compiled code and real files.
    const execFile = (command, args, opts, cb) => {
        assert.equal(command, 'git'); assert.equal(args[0], 'clone');
        fs.cpSync(source, args.at(-1), { recursive: true }); cb(null);
    };
    const sandbox = { exports: {}, console: { log() {} }, require: id => id === 'vscode' ? vscode : id === 'fs' ? injected : id === 'child_process' ? { execFile } : require(id) };
    vm.runInNewContext(code + '\nexports.fixture = { installAgentOSPayload, collectWorkspaceSnapshot };', sandbox);
    const api = sandbox.exports.fixture;
    const run = () => api.installAgentOSPayload(source, target, locale, legacy, api.collectWorkspaceSnapshot(target), result => { verdict = result; });
    const reject = pattern => { const before = snapshot(tmp); assert.throws(run, pattern); assert.deepEqual(snapshot(tmp), before); assert.equal(verdict, undefined); };
    const ui = () => { sandbox.exports.activate({ subscriptions: [] }); return commands.get('agent-os.initWorkspace')(); };
    return { source, target, run, reject, ui, messages, get verdict() { return verdict; }, drop: name => { drop = name; }, dropDirectory: name => { dropDirectory = name; }, deny: name => { deny = name; } };
}
for (const locale of ['en','tr']) {
    for (const [name] of inventory(locale)) test(`${locale}: marked source missing ${name} rejects before writes`, t => {
        const f = fixture(t, locale, true); put(f.source, 'package.json', '{}'); fs.rmSync(path.join(f.source,name), { recursive: true });
        f.reject(/Incomplete or invalid source payload|ordinary AGENTS/);
    });
    for (const legacy of [false,true]) test(`${locale}: full ${legacy ? 'brownfield' : 'greenfield'} bytes and contract`, t => {
        const f = fixture(t, locale, legacy); put(f.source, '.git/config'); put(f.source, 'cli/index.js'); put(f.source, 'plans/private.md');
        const before = snapshot(f.source); f.run(); assert.equal(f.verdict, true); assert.deepEqual(snapshot(f.source), before);
        for (const [name, kind] of inventory(locale)) {
            const relative = name.startsWith(`${locale}/`) ? name.slice(locale.length+1) : name;
            const dest = legacy && ['README.md','LICENSE','LICENSING.md'].includes(relative) ? 'AGENT_OS_' + relative : relative;
            const actual = path.join(f.target,dest); assert.ok(kind === 'directory' ? fs.statSync(actual).isDirectory() : fs.statSync(actual).isFile());
            if (kind === 'file') assert.equal(fs.readFileSync(actual,'utf8'),name);
        }
        for (const [name] of installedEntries(locale)) assert.ok(exists(path.join(f.target,name)),name);
        for (const name of ['.git','cli','plans/private.md']) assert.equal(exists(path.join(f.target,name)),false);
        assert.match(fs.readFileSync(path.join(f.target,'NEXT_STEPS.md'),'utf8'),locale === 'tr' ? /zorunlu kurulum yapisi.*dogrulandi/ : /required installation structure has been verified/);
        if (legacy) {
            const [backup] = fs.readdirSync(path.join(f.target,'.agentos-backups'));
            assert.deepEqual(fs.readFileSync(path.join(f.target,'.agentos-backups',backup,'AGENTS.md')),Buffer.from([0,255,3]));
            assert.equal(fs.readFileSync(path.join(f.target,'README.md'),'utf8'),'owner readme');
            assert.deepEqual(fs.readFileSync(path.join(f.target,'LICENSE')),Buffer.from([0,255,7]));
            assert.equal(fs.readFileSync(path.join(f.target,'LICENSING.md'),'utf8'),'owner terms');
            const notice = path.join(f.target,'AGENT_OS_LICENSE'), time = fs.statSync(notice).mtimeMs;
            f.run(); assert.equal(fs.statSync(notice).mtimeMs,time); assert.deepEqual(fs.readFileSync(path.join(f.target,'LICENSE')),Buffer.from([0,255,7]));
        }
    });
    test(`${locale}: unmarked reduced copy reports reduced, not full`, t => {
        const f=fixture(t,locale,false,false); f.run(); assert.equal(f.verdict,false);
        assert.match(fs.readFileSync(path.join(f.target,'NEXT_STEPS.md'),'utf8'),locale==='tr'?/tam kurulum dogrulanmadi/:/full installation has not been verified/);
    });
    test(`${locale}: reduced invalid mandatory nested type fails`, t => {
        const f=fixture(t,locale,true,false); put(f.source,`${locale}/.codex/AGENTS.md/child`); f.reject(/Incomplete or invalid source payload/);
    });
    test(`${locale}: existing helper preserved in reduced copy`, t => {
        const f=fixture(t,locale,true,false); put(f.target,'NEXT_STEPS.md','owner notes'); f.run(); assert.equal(f.verdict,false);
        assert.equal(fs.readFileSync(path.join(f.target,'NEXT_STEPS.md'),'utf8'),'owner notes');
    });
    for (const missing of ['.codex/AGENTS.md','docs/ARCHITECTURE.md','init-agent-os.sh','init-agent-os.ps1','AGENT_OS_README.md']) test(`${locale}: successful rename without ${missing} fails before notes`, t => {
        const f=fixture(t,locale,true); f.drop(missing); assert.throws(f.run,/Required installed workspace structure.*earlier changes may remain.*Collision backups retained/);
        assert.equal(f.verdict,undefined); assert.equal(exists(path.join(f.target,'NEXT_STEPS.md')),false);
        assert.equal(exists(path.join(f.target,'TECH_DEBT_AND_SECURITY.md')),false); assert.equal(fs.readFileSync(path.join(f.target,'README.md'),'utf8'),'owner readme');
    });
    test(`${locale}: missing selected workflow despite opposite valid target fails`, t => {
        const f=fixture(t,locale,true); put(f.target,`.agent/workflows/${locale==='tr'?'continue':'devam'}.md`);
        f.drop(`.agent/workflows/${locale==='tr'?'devam':'continue'}.md`); assert.throws(f.run,/Required installed workspace structure/);
    });
    test(`${locale}: successful mkdir without archive directory fails before notes`, t => {
        const f=fixture(t,locale); f.dropDirectory('plans/completed'); assert.throws(f.run,/Required installed workspace structure/);
        assert.equal(f.verdict,undefined); assert.equal(exists(path.join(f.target,'NEXT_STEPS.md')),false);
    });
    for (const full of [true,false]) test(`${locale}: ${full?'full':'reduced'} command result is explicit`, async t => {
        const f=fixture(t,locale,false,full); await f.ui();
        assert.match(f.messages.find(([type])=>type==='info')[1],full?/required structure verified/:/full installation not verified/);
    });
}
for (const marker of ['cli','.git']) test(`recognizable ${marker} source cannot downgrade`, t => {
    const f=fixture(t,'en',true,false); put(f.source,`${marker}/marker`); f.reject(/Incomplete or invalid source payload/);
});
test('dangling source marker cannot downgrade', { skip: process.platform==='win32' }, t => {
    const f=fixture(t,'en',true,false); fs.symlinkSync(path.join(f.source,'missing'),path.join(f.source,'.git')); f.reject(/Incomplete or invalid source payload/);
});
test('unavailable required source cannot downgrade', t => {
    const f=fixture(t,'en',true,false); f.deny('en/AGENT_OS_RULES.md'); f.reject(/UNAVAILABLE/);
});

test('brownfield dedicated license collision rejects before writes', t => {
    const f=fixture(t,'en',true); put(f.target,'AGENT_OS_LICENSE','unrelated notice');
    f.reject(/license|notice/i);
});
