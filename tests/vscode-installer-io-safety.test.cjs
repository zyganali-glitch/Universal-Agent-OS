'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

// Exercise the actual compiled installer functions, with the host and faulting
// filesystem calls replaced. This is not a live VS Code activation test.
const entry = path.join(__dirname, '../extensions/vscode/out/extension.js');
const code = fs.readFileSync(entry, 'utf8');
const start = code.indexOf('function isLegacyWorkspace(');
const end = code.indexOf('function verifyTargetWorkspace(');
assert.ok(start >= 0 && end > start, 'installer fragment missing');
const fragment = code.slice(start, end);

function fixture(t, fault = '', locale = 'tr') {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-io-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const source = path.join(root, 'source');
    const target = path.join(root, 'workspace');
    const put = (base, rel, data) => {
        const file = path.join(base, rel);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, data);
        return file;
    };
    const original = Buffer.from([0, 255, 1, 2]);
    const existing = put(target, 'AGENTS.md', original);
    fs.chmodSync(existing, 0o640);
    put(target, 'docs/first.md', 'old first');
    put(target, 'README.md', 'user readme');
    put(target, 'NEXT_STEPS.md', 'user notes');
    put(source, 'docs/first.md', 'new first');
    const payload = put(source, `${locale}/AGENTS.md`, 'new rules');
    put(source, `${locale}/README.md`, 'agent readme');
    const injected = Object.create(fs);
    injected.readdirSync = (file, ...args) => {
        if (fault === 'scan' && file === target) throw new Error('injected scan failure');
        if (fault === 'source-scan' && file === path.join(source, 'docs')) throw new Error('injected source scan failure');
        return fs.readdirSync(file, ...args);
    };
    injected.copyFileSync = (src, dest, ...args) => {
        if ((fault === 'backup' && src === existing) || (fault === 'copy' && src === payload)) {
            fs.writeFileSync(dest, 'partial bytes');
            throw new Error('injected copy failure');
        }
        return fs.copyFileSync(src, dest, ...args);
    };
    injected.renameSync = (src, dest) => {
        if (fault === 'rename' && dest === existing) throw new Error('injected rename failure');
        return fs.renameSync(src, dest);
    };
    const api = vm.runInNewContext(fragment + '\n({isLegacyWorkspace, installAgentOSPayload, createNextSteps})', {
        fs: injected, path, CLEAN_FOLDER_IGNORES: new Set(['.agentos-backups']),
        SHARED_DIRECTORIES: ['docs'], SHARED_FILES: [], safeTimestamp: () => 'fixed',
        formatWorkspaceSnapshot: () => 'fixture snapshot', Error
    });
    const run = () => {
        const legacy = api.isLegacyWorkspace(target);
        api.installAgentOSPayload(source, target, locale, legacy, {});
        api.createNextSteps(target, locale, legacy);
    };
    const backupRoot = () => {
        const base = path.join(target, '.agentos-backups');
        const entries = fs.readdirSync(base);
        assert.equal(entries.length, 1);
        return path.join(base, entries[0]);
    };
    const noStages = () => assert.ok(!fs.readdirSync(target, { recursive: true }).some(name => name.includes('.agentos-stage-')));
    return { target, existing, original, run, backupRoot, noStages };
}

for (const fault of ['scan', 'source-scan']) test(`${fault} fails before writes`, t => {
    const f = fixture(t, fault);
    assert.throws(f.run, /scan failure/);
    assert.deepEqual(fs.readFileSync(f.existing), f.original);
    assert.equal(fs.existsSync(path.join(f.target, '.agentos-backups')), false);
    assert.equal(fs.readFileSync(path.join(f.target, 'docs/first.md'), 'utf8'), 'old first');
});

for (const fault of ['copy', 'rename']) test(`${fault} preserves original and recoverable backup`, t => {
    const f = fixture(t, fault);
    assert.throws(f.run, /earlier changes may remain.*Collision backups retained at:/);
    assert.deepEqual(fs.readFileSync(f.existing), f.original);
    const backup = f.backupRoot();
    assert.deepEqual(fs.readFileSync(path.join(backup, 'AGENTS.md')), f.original);
    assert.equal(fs.readFileSync(path.join(backup, 'docs/first.md'), 'utf8'), 'old first');
    fs.copyFileSync(path.join(backup, 'docs/first.md'), path.join(f.target, 'docs/first.md'));
    assert.equal(fs.readFileSync(path.join(f.target, 'docs/first.md'), 'utf8'), 'old first');
    assert.equal(fs.readFileSync(path.join(f.target, 'NEXT_STEPS.md'), 'utf8'), 'user notes');
    f.noStages();
});

test('failed backup is not published', t => {
    const f = fixture(t, 'backup');
    assert.throws(f.run, /injected copy failure/);
    assert.deepEqual(fs.readFileSync(f.existing), f.original);
    assert.equal(fs.existsSync(path.join(f.backupRoot(), 'AGENTS.md')), false);
    f.noStages();
});

test('failed new file remains absent', t => {
    const f = fixture(t, 'copy');
    fs.unlinkSync(f.existing);
    assert.throws(f.run, /injected copy failure/);
    assert.equal(fs.existsSync(f.existing), false);
    f.noStages();
});

for (const locale of ['en', 'tr']) test(`${locale} success preserves user notes and original bytes`, t => {
    const f = fixture(t, '', locale);
    f.run();
    assert.equal(fs.readFileSync(f.existing, 'utf8'), 'new rules');
    if (process.platform !== 'win32') assert.equal(fs.statSync(f.existing).mode & 0o777, 0o640);
    assert.deepEqual(fs.readFileSync(path.join(f.backupRoot(), 'AGENTS.md')), f.original);
    assert.equal(fs.readFileSync(path.join(f.target, 'README.md'), 'utf8'), 'user readme');
    assert.equal(fs.readFileSync(path.join(f.target, 'AGENT_OS_README.md'), 'utf8'), 'agent readme');
    assert.equal(fs.readFileSync(path.join(f.target, 'NEXT_STEPS.md'), 'utf8'), 'user notes');
    f.noStages();
});
