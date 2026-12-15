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

// Exercise generated notes through the real payload installer, including the
// old caller contract so baseline failures are observable before the repair.
function generatedFixture(t, locale, legacy, note, fault) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-notes-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const source = path.join(root, 'source');
    const target = path.join(root, 'workspace');
    fs.mkdirSync(path.join(source, locale), { recursive: true });
    fs.mkdirSync(target);
    fs.writeFileSync(path.join(source, locale, 'AGENTS.md'), 'new rules');
    if (legacy) fs.writeFileSync(path.join(target, 'AGENTS.md'), 'original rules');
    const file = path.join(target, note);
    let activeFault = fault;
    const injected = Object.create(fs);
    injected.writeFileSync = (dest, data, ...args) => {
        const title = note === 'NEXT_STEPS.md' ? '# Agent OS Next Steps' : '# Legacy Quarantine & Tech Debt';
        if (activeFault === 'write' && String(data).startsWith(title)) {
            fs.writeFileSync(dest, 'partial bytes', ...args);
            throw new Error('injected note write failure');
        }
        return fs.writeFileSync(dest, data, ...args);
    };
    injected.linkSync = (src, dest) => {
        if (dest === file && activeFault === 'publish') throw new Error('injected note publication failure');
        if (dest === file && activeFault === 'collision') fs.writeFileSync(dest, 'concurrent note', { flag: 'wx' });
        return fs.linkSync(src, dest);
    };
    const api = vm.runInNewContext(fragment + '\n({installAgentOSPayload, createNextSteps})', {
        fs: injected, path, SHARED_DIRECTORIES: [], SHARED_FILES: [],
        safeTimestamp: () => 'fixed', formatWorkspaceSnapshot: () => 'fixture snapshot', Error
    });
    const run = () => api.installAgentOSPayload(source, target, locale, legacy, {}) ?? api.createNextSteps(target, locale, legacy);
    const retry = () => { activeFault = ''; return run(); };
    const noStages = () => assert.ok(!fs.readdirSync(target, { recursive: true }).some(name => name.includes('.agentos-stage-')));
    return { target, file, run, retry, noStages };
}

for (const locale of ['en', 'tr']) {
    for (const [legacy, note] of [[false, 'NEXT_STEPS.md'], [true, 'NEXT_STEPS.md'], [true, 'TECH_DEBT_AND_SECURITY.md']]) {
        for (const fault of ['write', 'publish']) test(`${locale} ${legacy ? 'legacy' : 'greenfield'} ${note} ${fault} failure and retry`, t => {
            const f = generatedFixture(t, locale, legacy, note, fault);
            assert.throws(f.run, error => {
                assert.match(error.message, /earlier changes may remain/);
                if (legacy) {
                    const root = error.message.match(/Collision backups retained at: (.*?)\. Use the pre-install/)[1];
                    assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), 'original rules');
                }
                return true;
            });
            assert.equal(fs.existsSync(f.file), false);
            f.noStages();
            const quarantine = path.join(f.target, 'TECH_DEBT_AND_SECURITY.md');
            const completed = legacy && note === 'NEXT_STEPS.md' ? fs.readFileSync(quarantine) : null;
            assert.equal(f.retry(), path.join(f.target, 'NEXT_STEPS.md'));
            assert.match(fs.readFileSync(f.file, 'utf8'), note === 'NEXT_STEPS.md' ? /Phase-0/ : /fixture snapshot/);
            if (completed) assert.deepEqual(fs.readFileSync(quarantine), completed);
            f.noStages();
        });
    }
    test(`${locale} generated note concurrent publication preserves winner`, t => {
        const f = generatedFixture(t, locale, true, 'NEXT_STEPS.md', 'collision');
        assert.equal(f.run(), f.file);
        assert.equal(fs.readFileSync(f.file, 'utf8'), 'concurrent note');
        f.noStages();
    });
}

for (const kind of ['directory', 'dangling-link']) test(`existing generated note ${kind} is preserved`, t => {
    const f = generatedFixture(t, 'en', true, 'NEXT_STEPS.md', '');
    if (kind === 'directory') fs.mkdirSync(f.file);
    else {
        try { fs.symlinkSync(path.join(f.target, 'missing'), f.file); }
        catch (err) { if (err && err.code === 'EPERM') { t.skip('NOT_RUN: symlink privilege unavailable'); return; } throw err; }
    }
    assert.equal(f.run(), f.file);
    if (kind === 'directory') assert.ok(fs.lstatSync(f.file).isDirectory());
    else assert.ok(fs.lstatSync(f.file).isSymbolicLink());
    assert.equal(fs.existsSync(path.join(f.target, 'missing')), false);
    f.noStages();
});
