'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const repo=path.resolve(__dirname,'..');
const sharedDirs=['.agent','.github','.gitlab','agents','docs','examples','mcp-server','skills'];
const sharedFiles=['CHANGELOG.md','LICENSE','LICENSING.md','VERSION','VERSIONING.md','agent_memory.json','init-agent-os.ps1','init-agent-os.sh','requirements-dev.txt','sweep.yaml','walkthrough.md'];
function put(root, name, data) {
  const p=path.join(root,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,data);
}
function fixture(t) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'uaos-mcp-isolation-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const source=path.join(root,'source'),target=path.join(root,'workspace');
  fs.mkdirSync(source);fs.mkdirSync(target);
  for(const name of [...sharedDirs,...sharedFiles,'en','tr','package.json','cli']){
    fs.cpSync(path.join(repo,name),path.join(source,name),{recursive:true,filter:p=>!['node_modules','npm-shrinkwrap.json','package-lock.json'].includes(path.basename(p))});
  }
  put(source,'mcp-server/node_modules/owner/dependency.bin',Buffer.from([1,2,3]));
  put(source,'mcp-server/node_modules/.package-lock.json','dirty generated lock');
  put(source,'mcp-server/npm-shrinkwrap.json','dirty shrinkwrap');
  put(source,'mcp-server/cache.bin','dirty cache');
  put(target,'mcp-server/node_modules/owner/dependency.bin',Buffer.from([0,255,7]));
  put(target,'mcp-server/user-config.json','owner config');
  put(target,'mcp-server/package-lock.json','owner lock');
  put(target,'AGENTS.md','owner rules');
  return {source,target};
}
function check(f) {
  for(const name of ['index.js','package.json']) assert.deepEqual(fs.readFileSync(path.join(f.target,'mcp-server',name)),fs.readFileSync(path.join(f.source,'mcp-server',name)));
  assert.deepEqual(fs.readFileSync(path.join(f.target,'mcp-server/node_modules/owner/dependency.bin')),Buffer.from([0,255,7]));
  assert.equal(fs.readFileSync(path.join(f.target,'mcp-server/user-config.json'),'utf8'),'owner config');
  assert.equal(fs.readFileSync(path.join(f.target,'mcp-server/package-lock.json'),'utf8'),'owner lock');
  assert.equal(fs.existsSync(path.join(f.target,'mcp-server/DEPENDENCY_NOTICES.json')),false);
  for(const name of ['node_modules/.package-lock.json','npm-shrinkwrap.json','cache.bin']) assert.equal(fs.existsSync(path.join(f.target,'mcp-server',name)),false,name);
  assert.deepEqual(fs.readFileSync(path.join(f.source,'mcp-server/node_modules/owner/dependency.bin')),Buffer.from([1,2,3]));
  const backups=path.join(f.target,'.agentos-backups');
  for(const name of fs.existsSync(backups)?fs.readdirSync(backups):[]) assert.equal(fs.existsSync(path.join(backups,name,'mcp-server/node_modules')),false);
}
function command(bin,args,opts={}) {const r=spawnSync(bin,args,{encoding:'utf8',timeout:120000,...opts}); assert.equal(r.status,0,String(r.error||'')+'\n'+r.stdout+'\n'+r.stderr);return r.stdout;}
test('dirty source: actual npm pack excludes MCP dependencies and generated files',t=>{
  const f=fixture(t);
  const out=command(process.platform==='win32'?'npm.cmd':'npm',['pack','--json','--ignore-scripts'],{cwd:f.source,shell:process.platform==='win32'});
  const packed=JSON.parse(out)[0];
  assert.ok(fs.statSync(path.join(f.source,packed.filename)).size>0);
  const paths=command('tar',['-tzf',packed.filename],{cwd:f.source}).split(/\r?\n/).filter(x=>x.startsWith('package/mcp-server/')).map(x=>x.slice(8)).sort();
  assert.deepEqual(paths,['mcp-server/index.js','mcp-server/package.json']);
});
for(const locale of ['en','tr']){
  test('dirty full source: native Bash preserves target MCP dependencies '+locale,{skip:spawnSync('bash',['--version']).status!==0||(process.platform==='win32'&&!/^(msys|cygwin)/.test(spawnSync('bash',['-c','printf %s "$OSTYPE"'],{encoding:'utf8'}).stdout||''))},t=>{
    const f=fixture(t);command('bash',[path.join(f.source,'init-agent-os.sh'),f.target,locale,'--legacy']);check(f);
  });
  test('dirty full source: native PowerShell preserves target MCP dependencies '+locale,{skip:spawnSync('pwsh',['-NoProfile','-Command','$PSVersionTable.PSVersion.ToString()']).status!==0},t=>{
    const f=fixture(t);command('pwsh',['-NoProfile','-File',path.join(f.source,'init-agent-os.ps1'),'-TargetDir',f.target,'-Locale',locale,'-Legacy']);check(f);
  });
  test('dirty full source: compiled VS Code installer preserves target MCP dependencies '+locale,t=>{
    const f=fixture(t);
    const code=fs.readFileSync(path.join(repo,'extensions/vscode/out/extension.js'),'utf8');
    const start=code.indexOf('function isLegacyWorkspace('),end=code.indexOf('function verifyTargetWorkspace(',start);
    assert.ok(start>=0&&end>start);
    const api=vm.runInNewContext(code.slice(start,end)+'\n({installAgentOSPayload})',{fs,path,CLEAN_FOLDER_IGNORES:new Set(['node_modules','.agentos-backups']),SHARED_DIRECTORIES:sharedDirs,SHARED_FILES:sharedFiles,safeTimestamp:()=> 'fixed',formatWorkspaceSnapshot:()=> 'fixture inventory',Error});
    api.installAgentOSPayload(f.source,f.target,locale,true,{});
    check(f);
  });
}

test('optional MCP source lock and notice inventory agree without distributing dependency bytes',()=>{
  const read=name=>JSON.parse(fs.readFileSync(path.join(repo,'mcp-server',name),'utf8'));
  const manifest=read('package.json'),lock=read('package-lock.json'),inventory=read('DEPENDENCY_NOTICES.json');
  assert.equal(manifest.dependencies['@modelcontextprotocol/sdk'],'1.32.2');
  assert.deepEqual(lock.packages[''].dependencies,manifest.dependencies);
  assert.equal(lock.packages['node_modules/@modelcontextprotocol/sdk'].version,manifest.dependencies['@modelcontextprotocol/sdk']);
  for(const [name,version] of Object.entries(manifest.overrides)) assert.equal(lock.packages['node_modules/'+name].version,version);
  const byPath=new Map(inventory.packages.map(p=>[p.path,p]));
  const entries=Object.entries(lock.packages).filter(([p])=>p!=='');
  assert.equal(byPath.size,entries.length);
  assert.equal(inventory.packages.length,entries.length);
  for(const [p,entry] of entries){
    const actual=byPath.get(p);
    assert.ok(actual,p);
    assert.equal(actual.version,entry.version,p);
    assert.equal(actual.integrity,entry.integrity,p);
    assert.ok(actual.license&&actual.integrity&&actual.notices.length,p);
    for(const n of actual.notices) assert.match(n.sha256,/^[0-9a-f]{64}$/);
  }
});
