'use strict';
// Full source / real npm tarball integration; no substitute payload or installer.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const repo = path.join(__dirname,'..');
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const platformInstaller = process.platform === 'win32' ? 'powershell' : 'bash';
const native = spawnSync(platformInstaller, process.platform === 'win32' ? ['-NoProfile','-Command','exit 0'] : ['--version']).status === 0;
function run(executable,args,cwd) {
  const r=spawnSync(executable,args,{cwd,encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024});
  assert.equal(r.status,0,executable+' '+args.join(' ')+'\n'+(r.error || '')+'\n'+r.stdout+'\n'+r.stderr);
  return r.stdout;
}
function fixture(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'uaos-real-chain-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const root=path.join(dir,'workspace'); fs.mkdirSync(root);
  return {dir,root};
}
function inventory(root) {
  const result=[];
  function visit(relative) {
    for(const name of fs.readdirSync(path.join(root,relative)).sort()) {
      const rel=relative?relative+'/'+name:name, file=path.join(root,rel), st=fs.lstatSync(file);
      assert.equal(st.isSymbolicLink(),false,rel);
      if(st.isDirectory()){result.push([rel,'directory']);visit(rel);}
      else {assert.ok(st.isFile(),rel);result.push([rel,digest(fs.readFileSync(file))]);}
    }
  }
  visit(''); return result;
}
const cli=(entry,root,...args)=>run(process.execPath,[entry,...args],root);
function checkInstall(entry,root,locale,payload) {
  cli(entry,root,'verify','--target');
  assert.deepEqual(fs.readFileSync(path.join(root,'AGENTS.md')),fs.readFileSync(path.join(payload,locale,'AGENTS.md')));
  assert.equal(fs.existsSync(path.join(root,'plans','PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md')),false);
  assert.equal(fs.existsSync(path.join(root,'plans','evidence','P00-source-only-projection.json')),false);
}
function restore(entry,dir,root,backup,name,before,metadata=false) {
  const sha=digest(fs.readFileSync(path.join(dir,backup,'manifest.json')));
  const r=cli(entry,root,'snapshot','restore',backup,sha,name,...(metadata?['--posix-metadata']:[]));
  assert.match(r,/SNAPSHOT_RESTORED_TO_NEW_DIRECTORY/);
  assert.deepEqual(inventory(path.join(dir,name)),before);
}
test('real source greenfield init with snapshot, verify and empty workspace restore (EN)',{skip:!native},t=>{
  const {dir,root}=fixture(t), entry=path.join(repo,'cli','index.js');
  const output=cli(entry,root,'init','--en','--snapshot','before');
  assert.match(output,/SNAPSHOT_CREATED/); assert.match(output,/Initialization complete!/);
  checkInstall(entry,root,'en',repo);
  restore(entry,dir,root,'before','restored',[]);
  assert.ok(fs.existsSync(path.join(root,'AGENTS.md')));
});
test('real source brownfield init and offline packed npm upgrade preserve custom workspace (TR)',{skip:!native || process.platform==='win32'},t=>{
  const {dir,root}=fixture(t), entry=path.join(repo,'cli','index.js');
  fs.mkdirSync(path.join(root,'plans')); fs.mkdirSync(path.join(root,'src')); fs.mkdirSync(path.join(root,'empty'));
  fs.writeFileSync(path.join(root,'AGENTS.md'),'custom original governance\n');
  fs.writeFileSync(path.join(root,'README.md'),'user documentation\n');
  fs.writeFileSync(path.join(root,'plans','custom.md'),'# user nonstandard plan\n');
  fs.writeFileSync(path.join(root,'src','run.sh'),Buffer.from([0,255,10]),{mode:0o750});
  const original=inventory(root);
  const output=cli(entry,root,'init','--tr','--legacy','--snapshot','before','--snapshot-posix-metadata');
  assert.match(output,/posixModeAndMtimeCaptured/); assert.match(output,/Initialization complete!/);
  checkInstall(entry,root,'tr',repo);
  restore(entry,dir,root,'before','restored',original,true);
  assert.equal(fs.statSync(path.join(dir,'restored','src','run.sh')).mode & 0o777,0o750);
  const packed=JSON.parse(run('npm',['pack','--offline','--ignore-scripts','--json','--pack-destination',dir],repo))[0];
  const privatePlan=path.join(repo,'plans','PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md');
  const privateHash=fs.existsSync(privatePlan)?digest(fs.readFileSync(privatePlan)):null;
  const prefix=path.join(dir,'npm-local'); fs.mkdirSync(prefix);
  run('npm',['install','--offline','--ignore-scripts','--no-audit','--no-fund','--prefix',prefix,path.join(dir,packed.filename)],dir);
  const payload=path.join(prefix,'node_modules','universal-agent-os'), packaged=path.join(payload,'cli','index.js');
  for(const {path:rel} of packed.files){
    assert.doesNotMatch(rel,/^plans\//);
    const bytes=fs.readFileSync(path.join(payload,rel));
    assert.deepEqual(bytes,fs.readFileSync(path.join(repo,rel)),rel);
    if(privateHash) assert.notEqual(digest(bytes),privateHash,rel);
  }
  assert.ok(packed.files.some(x=>x.path==='cli/snapshot.js'));
  fs.writeFileSync(path.join(root,'AGENTS.md'),'custom governance before upgrade\n');
  const beforeUpgrade=inventory(root);
  const updated=cli(packaged,root,'init','--tr','--legacy','--snapshot','pre-upgrade');
  assert.match(updated,/SNAPSHOT_CREATED/); assert.match(updated,/Initialization complete!/);
  checkInstall(packaged,root,'tr',payload);
  restore(packaged,dir,root,'pre-upgrade','restored-upgrade',beforeUpgrade);
  assert.equal(fs.readFileSync(path.join(root,'README.md'),'utf8'),'user documentation\n');
  assert.equal(fs.readFileSync(path.join(root,'plans','custom.md'),'utf8'),'# user nonstandard plan\n');
  assert.deepEqual(fs.readFileSync(path.join(root,'src','run.sh')),Buffer.from([0,255,10]));
});
