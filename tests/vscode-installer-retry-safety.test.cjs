'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const code = fs.readFileSync(path.join(__dirname, '../extensions/vscode/out/extension.js'), 'utf8');
const start = code.indexOf('function isLegacyWorkspace(');
const end = code.indexOf('function verifyTargetWorkspace(');
assert.ok(start >= 0 && end > start, 'installer fragment missing');
const fragment = code.slice(start, end);

function fixture(t, locale, legacy) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-retry-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const source = path.join(root, 'source');
    const target = path.join(root, 'workspace with spaces');
    fs.mkdirSync(path.join(source, locale), { recursive: true });
    fs.mkdirSync(target);
    fs.writeFileSync(path.join(source, locale, 'AGENTS.md'), 'new rules');
    fs.writeFileSync(path.join(source, locale, 'README.md'), 'agent readme');
    const put = (name, bytes) => fs.writeFileSync(path.join(target, name), bytes);
    const read = name => fs.readFileSync(path.join(target, name), 'utf8');
    const exists = name => !!fs.lstatSync(path.join(target, name), { throwIfNoEntry: false });
    if (legacy) {
        put('AGENTS.md', 'original rules');
        put('README.md', 'user readme');
    }
    let activeFault = '';
    const injected = Object.create(fs);
    injected.linkSync = (src, dest) => {
        if (activeFault === 'unsupported' || (activeFault === 'late' && dest === path.join(target, 'NEXT_STEPS.md'))) {
            throw Object.assign(new Error('injected link failure'), { code: 'ENOTSUP' });
        }
        return fs.linkSync(src, dest);
    };
    injected.writeFileSync = (dest, data, ...args) => {
        if (activeFault === 'probe-write' && path.basename(dest) === 'probe') throw new Error('injected probe write failure');
        return fs.writeFileSync(dest, data, ...args);
    };
    const api = vm.runInNewContext(fragment + '\n({isLegacyWorkspace, installAgentOSPayload})', {
        fs: injected, path, CLEAN_FOLDER_IGNORES: new Set(['.git', '.agentos-backups']),
        SHARED_DIRECTORIES: [], SHARED_FILES: [], safeTimestamp: () => 'fixed',
        formatWorkspaceSnapshot: () => 'fixture snapshot', Error
    });
    const run = (fault = '') => {
        activeFault = fault;
        try {
            return api.installAgentOSPayload(source, target, locale, api.isLegacyWorkspace(target), {});
        } finally {
            assert.ok(!fs.readdirSync(target, { recursive: true }).some(name => name.includes('.agentos-stage-')));
        }
    };
    const backup = () => {
        const base = path.join(target, '.agentos-backups');
        const entries = fs.readdirSync(base);
        assert.equal(entries.length, 1);
        return path.join(base, entries[0]);
    };
    return { target, put, read, exists, run, backup };
}

for (const locale of ['en', 'tr']) {
    for (const legacy of [false, true]) test(`${locale} ${legacy ? 'legacy' : 'greenfield'} unsupported link stops before payload`, t => {
        const f = fixture(t, locale, legacy);
        assert.throws(() => f.run('unsupported'), /hard-link preflight failed/);
        assert.deepEqual(fs.readdirSync(f.target).sort(), legacy ? ['AGENTS.md', 'README.md'] : []);
        if (legacy) {
            assert.equal(f.read('AGENTS.md'), 'original rules');
            assert.equal(f.read('README.md'), 'user readme');
        }
        assert.equal(f.run(), path.join(f.target, 'NEXT_STEPS.md'));
        assert.equal(f.exists('TECH_DEBT_AND_SECURITY.md'), legacy);
    });
    test(`${locale} existing notes do not require hard links`, t => {
        const f = fixture(t, locale, true);
        for (const name of ['NEXT_STEPS.md', 'TECH_DEBT_AND_SECURITY.md']) f.put(name, 'user notes');
        assert.equal(f.run('unsupported'), path.join(f.target, 'NEXT_STEPS.md'));
        for (const name of ['NEXT_STEPS.md', 'TECH_DEBT_AND_SECURITY.md']) assert.equal(f.read(name), 'user notes');
    });
    test(`${locale} late greenfield failure reclassifies current workspace on retry`, t => {
        const f = fixture(t, locale, false);
        assert.throws(() => f.run('late'), /retry re-evaluates.*classification/);
        assert.equal(f.exists('NEXT_STEPS.md'), false);
        assert.equal(f.exists('TECH_DEBT_AND_SECURITY.md'), false);
        assert.equal(f.exists('.agentos-backups'), false);
        assert.equal(f.read('README.md'), 'agent readme');
        f.put('AGENTS.md', 'owner edits');
        f.put('README.md', 'owner readme');
        assert.equal(f.run(), path.join(f.target, 'NEXT_STEPS.md'));
        const backup = f.backup();
        assert.equal(fs.readFileSync(path.join(backup, 'AGENTS.md'), 'utf8'), 'owner edits');
        assert.equal(f.read('README.md'), 'owner readme');
        assert.equal(f.read('AGENT_OS_README.md'), 'agent readme');
        assert.match(f.read('NEXT_STEPS.md'), /Legacy\/Brownfield/);
        assert.ok(f.exists('TECH_DEBT_AND_SECURITY.md'));
        const note = f.read('NEXT_STEPS.md');
        assert.equal(f.run(), path.join(f.target, 'NEXT_STEPS.md'));
        assert.equal(f.read('NEXT_STEPS.md'), note);
        assert.equal(fs.readFileSync(path.join(backup, 'AGENTS.md'), 'utf8'), 'owner edits');
    });
}

test('probe write failure leaves no payload or backup', t => {
    const f = fixture(t, 'en', true);
    assert.throws(() => f.run('probe-write'), /hard-link preflight failed/);
    assert.deepEqual(fs.readdirSync(f.target).sort(), ['AGENTS.md', 'README.md']);
    assert.equal(f.read('AGENTS.md'), 'original rules');
});

test('existing directory and dangling note link skip the probe without mutation', t => {
    const f = fixture(t, 'en', true);
    fs.mkdirSync(path.join(f.target, 'NEXT_STEPS.md'));
    try { fs.symlinkSync(path.join(f.target, 'missing'), path.join(f.target, 'TECH_DEBT_AND_SECURITY.md')); }
    catch (err) { if (err && err.code === 'EPERM') { t.skip('NOT_RUN: symlink privilege unavailable'); return; } throw err; }
    assert.equal(f.run('unsupported'), path.join(f.target, 'NEXT_STEPS.md'));
    assert.ok(fs.lstatSync(path.join(f.target, 'NEXT_STEPS.md')).isDirectory());
    assert.ok(fs.lstatSync(path.join(f.target, 'TECH_DEBT_AND_SECURITY.md')).isSymbolicLink());
    assert.equal(f.exists('missing'), false);
});
