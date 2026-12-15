'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

// Actual compiled installer functions, real filesystem; not a live VS Code host.
const code = fs.readFileSync(process.env.UAOS_TEST_VSCODE || path.join(__dirname, '../extensions/vscode/out/extension.js'), 'utf8');
const start = code.indexOf('function isLegacyWorkspace(');
const end = code.indexOf('function verifyTargetWorkspace(', start);
assert.ok(start >= 0 && end > start, 'installer fragment missing');
const fragment = code.slice(start, end);
const dirs = ['.agent', '.github', '.gitlab', 'agents', 'docs', 'examples', 'mcp-server', 'skills'];
const files = ['CHANGELOG.md', 'LICENSE', 'LICENSING.md', 'VERSION', 'VERSIONING.md', 'agent_memory.json',
    'init-agent-os.ps1', 'init-agent-os.sh', 'requirements-dev.txt', 'sweep.yaml', 'walkthrough.md'];
function put(root, rel, data = 'payload') {
    const p = path.join(root, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); return p;
}
function tree(root) {
    const entries = [];
    function visit(dir) {
        for (const name of fs.readdirSync(dir).sort()) {
            const p = path.join(dir, name), s = fs.lstatSync(p), rel = path.relative(root, p);
            entries.push([rel, s.isSymbolicLink() ? ['link', fs.readlinkSync(p)] : s.isDirectory() ? ['dir'] : ['file', fs.readFileSync(p).toString('hex')]]);
            if (s.isDirectory() && !s.isSymbolicLink()) visit(p);
        }
    }
    visit(root); return entries;
}
function fixture(t, locale = 'en', legacy = false, nested = null) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-map-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const target = path.join(root, 'workspace'), source = nested ? path.join(target, nested) : path.join(root, 'source');
    fs.mkdirSync(target, { recursive: true });
    for (const loc of ['en', 'tr']) {
        put(source, `${loc}/AGENTS.md`, `${loc} rules`);
        put(source, `${loc}/README.md`, `${loc} readme`);
    }
    if (legacy) {
        put(target, 'AGENTS.md', Buffer.from([0,255,1,2])); put(target, 'README.md', 'owner readme');
        put(target, 'NEXT_STEPS.md', 'owner notes');
    }
    const api = vm.runInNewContext(fragment + '\n({installAgentOSPayload, isLegacyWorkspace})', {
        fs, path, CLEAN_FOLDER_IGNORES: new Set(['node_modules', '.agentos-backups']),
        SHARED_DIRECTORIES: dirs, SHARED_FILES: files, safeTimestamp: () => 'fixed',
        formatWorkspaceSnapshot: () => 'fixture inventory', Error
    });
    const run = (src = source, dst = target, loc = locale, mode = legacy) => api.installAgentOSPayload(src, dst, loc, mode, {});
    const reject = (message, src = source, dst = target, loc = locale, mode = legacy) => {
        const before = tree(root); assert.throws(() => run(src,dst,loc,mode), message); assert.deepEqual(tree(root), before);
    };
    return { root, source, target, run, reject, read: rel => fs.readFileSync(path.join(target, rel), 'utf8') };
}
for (const locale of ['en','tr']) {
    for (const state of ['missing','directory','link']) test(`${locale}: constitution ${state} rejected without writes`, t => {
        const f=fixture(t,locale,true), p=path.join(f.source,locale,'AGENTS.md'); fs.unlinkSync(p);
        if(state==='directory') fs.mkdirSync(p);
        if(state==='link') {
            try { fs.symlinkSync(path.join(f.source,locale==='en'?'tr':'en','AGENTS.md'),p); }
            catch (err) { if (err && err.code === 'EPERM') { t.skip('NOT_RUN: symlink privilege unavailable'); return; } throw err; }
        }
        f.reject(/ordinary AGENTS|Unsafe payload entry/);
    });
    for (const name of ['docs','.agent','skills']) test(`${locale}: shared directory ${name} cannot be a file`,t=>{
        const f=fixture(t,locale);put(f.source,name);f.reject(/Unexpected payload root type/);
    });
    for (const name of ['VERSION','agent_memory.json','init-agent-os.sh']) test(`${locale}: shared file ${name} cannot be directory`,t=>{
        const f=fixture(t,locale,true);put(f.source,`${name}/unexpected`);f.reject(/Unexpected payload root type/);
    });
    for (const sharedDir of [false,true]) test(`${locale}: shared/locale type conflict (${sharedDir}) before writes`,t=>{
        const f=fixture(t,locale,true);put(f.source,`docs/nested/conflict${sharedDir?'/child':''}`);
        put(f.source,`${locale}/docs/nested/conflict${sharedDir?'':'/child'}`);f.reject(/Shared\/locale payload type conflict/);
    });
    for (const legacy of [false,true]) test(`${locale}: valid ${legacy?'brownfield':'greenfield'} local package and overlay`,t=>{
        const f=fixture(t,locale,legacy,'node_modules/universal-agent-os');
        put(f.source,'docs/shared.md','shared'); put(f.source,`${locale}/docs/shared.md`,'localized');
        put(f.source,'docs/other.md','other'); put(f.source,`${locale}/docs/local.md`,'local');
        put(f.source,'init-agent-os.sh','bootstrap');
        if(legacy)put(f.target,'docs/shared.md','owner bytes'); const before=tree(f.source);
        f.run();assert.deepEqual(tree(f.source),before); assert.equal(f.read('AGENTS.md'),`${locale} rules`);
        assert.equal(f.read('docs/shared.md'),'localized');assert.equal(f.read('docs/other.md'),'other');
        assert.equal(f.read('docs/local.md'),'local');assert.equal(f.read('init-agent-os.sh'),'bootstrap');
        if(legacy){assert.equal(f.read('README.md'),'owner readme');assert.equal(f.read('AGENT_OS_README.md'),`${locale} readme`);
            assert.equal(f.read('NEXT_STEPS.md'),'owner notes');const [backup]=fs.readdirSync(path.join(f.target,'.agentos-backups'));
            assert.equal(f.read(`.agentos-backups/${backup}/docs/shared.md`),'owner bytes');}
        else assert.equal(fs.existsSync(path.join(f.target,'.agentos-backups')),false);
    });
}
for (const name of ['plans','.git','node_modules','extensions','tests','.agentos-backups','NEXT_STEPS.md','TECH_DEBT_AND_SECURITY.md','AGENT_OS_README.md','Plans']) test(`reserved locale destination ${name}`,t=>{
    const f=fixture(t,'tr',true); put(f.source,'tr/'+name+(name.endsWith('.md')?'':'/unexpected'));f.reject(/Reserved locale payload entry/);
});
for(const relative of ['docs/package','custom/package','nested\n/package']) test(`mapped destination contains source ${relative}`, { skip: process.platform === 'win32' && relative.includes('\n') }, t=>{
    const f=fixture(t,'en',true,relative);const top=relative.split('/')[0];put(f.source,top==='docs'?'docs/new.md':`en/${top}/new.md`);f.reject(/Destination overlaps installer source/);
});
for(const mode of ['source','locale','alias']) test(`target overlaps ${mode}`,t=>{
    const f=fixture(t);let dest=mode==='source'?f.source:path.join(f.source,'en');
    if(mode==='alias'){dest=path.join(f.root,'alias');try{fs.symlinkSync(f.source,dest,'dir');}catch(err){if(err&&err.code==='EPERM'){t.skip('NOT_RUN: symlink privilege unavailable');return;}throw err;}}f.reject(/Target overlaps installer source/,f.source,dest);
});
for(const loc of ['fr','../source/en','']) test(`unsupported locale ${JSON.stringify(loc)}`,t=>{
    const f=fixture(t);if(loc==='fr')put(f.source,'fr/AGENTS.md','other');f.reject(/Unsupported installer locale/,f.source,f.target,loc);
});
test('linked locale rejected before writes',t=>{
    const f=fixture(t);fs.rmSync(path.join(f.source,'en'),{recursive:true});try{fs.symlinkSync(path.join(f.source,'tr'),path.join(f.source,'en'),'dir');}catch(err){if(err&&err.code==='EPERM'){t.skip('NOT_RUN: symlink privilege unavailable');return;}throw err;}f.reject(/Unsafe payload entry/);
});
test('physical workspace alias retains user collision backups',t=>{
    const f=fixture(t,'en',true);const alias=path.join(f.root,'alias');try{fs.symlinkSync(f.target,alias,'dir');}catch(err){if(err&&err.code==='EPERM'){t.skip('NOT_RUN: symlink privilege unavailable');return;}throw err;}f.run(f.source,alias);
    assert.equal(f.read('AGENTS.md'),'en rules');const [backup]=fs.readdirSync(path.join(f.target,'.agentos-backups'));
    assert.deepEqual(fs.readFileSync(path.join(f.target,'.agentos-backups',backup,'AGENTS.md')),Buffer.from([0,255,1,2]));
});
