// Development-only, read-only source projection verifier. Never writes Git refs.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {execFileSync} = require("node:child_process");
const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
const same = (a,b) => a === b || (!!a && !!b && a.mode === b.mode && a.type === b.type && a.sha === b.sha);
const delta = (a,b) => [...new Set([...Object.keys(a),...Object.keys(b)])].filter(p=>!same(a[p],b[p])).sort();
function safePath(p) {
  return typeof p==="string" && !!p && !p.includes("\\") && !p.split("/").some(x=>!x||[".","..","__proto__","constructor","prototype"].includes(x));
}
function regular(e) {return !e || (e.type==="blob" && ["100644","100755"].includes(e.mode) && /^[a-f0-9]{40}$/.test(e.sha));}
function project(base,candidate,m) {
  const rules=new Map();
  for(const [kind,entries] of [["allow",m.allowed],["exclude",m.excluded],["review",m.review]]) for(const row of entries) {
    const p=kind==="allow"?row.path:row;
    assert(safePath(p),"invalid path");
    assert(!rules.has(p),"duplicate classification: "+p);
    if(kind==="allow"){
      assert(!p.startsWith("plans/"),"root plans cannot be transferred");
      assert(regular(base[p])&&regular(candidate[p]),"non-regular object: "+p);
      assert(same(base[p],row.before||undefined)&&same(candidate[p],row.after||undefined),"blob or mode drift: "+p);
    }
    rules.set(p,kind);
  }
  const changes=delta(base,candidate);
  assert.deepEqual([...rules.keys()].sort(),changes,"unclassified or stale delta");
  const result=Object.assign(Object.create(null),base);
  for(const p of changes)if(rules.get(p)==="allow"){
    if(own(candidate,p))result[p]=candidate[p];else delete result[p];
  }
  return result;
}
function verifyIntegration(base,candidate,m,actual,parents){
  assert.deepEqual(parents,[m.baseCommit],"integration must have exactly current main as parent");
  assert.deepEqual(delta(project(base,candidate,m),actual),[],"integration tree differs from projection");
}
function verifySourceRefs(m,baseRef,candidateRef){
  assert.equal(m.format,1,"unsupported projection format");
  assert.equal(baseRef,m.baseCommit,"stale main; regenerate and review manifest");
  assert.equal(candidateRef,m.observedSource,"stale candidate; regenerate and review manifest");
}
function exercise(base,candidate,m){
  const projected=project(base,candidate,m),out=[];
  function check(name,fn,ok){let success=true;try{fn();}catch(e){success=false;}assert.equal(success,ok,name);out.push(name);}
  const path=m.allowed[0].path,excluded=m.excluded.find(p=>p.startsWith("plans/"));
  check("exact source refs",()=>verifySourceRefs(m,m.baseCommit,m.observedSource),true);
  check("stale main ref",()=>verifySourceRefs(m,"f".repeat(40),m.observedSource),false);
  check("stale candidate ref",()=>verifySourceRefs(m,m.baseCommit,"f".repeat(40)),false);
  check("explicit projection",()=>verifyIntegration(base,candidate,m,projected,[m.baseCommit]),true);
  check("whole branch rejected",()=>verifyIntegration(base,candidate,m,candidate,[m.baseCommit]),false);
  check("wrong parent",()=>verifyIntegration(base,candidate,m,projected,["f".repeat(40)]),false);
  check("merge parent",()=>verifyIntegration(base,candidate,m,projected,[m.baseCommit,"f".repeat(40)]),false);
  check("unclassified path",()=>project(base,{...candidate,"unexpected.txt":candidate[path]},m),false);
  check("stale base blob",()=>project({...base,[path]:{...candidate[path],sha:"e".repeat(40)}},candidate,m),false);
  check("candidate drift",()=>project(base,{...candidate,[path]:{...candidate[path],sha:"d".repeat(40)}},m),false);
  check("mode drift",()=>project(base,{...candidate,[path]:{...candidate[path],mode:"120000"}},m),false);
  check("duplicate classification",()=>project(base,candidate,{...m,excluded:[...m.excluded,path]}),false);
  check("root plan promoted",()=>project(base,candidate,{...m,excluded:m.excluded.filter(p=>p!==excluded),allowed:[...m.allowed,{path:excluded,before:base[excluded]||null,after:candidate[excluded]}]}),false);
  check("excluded metadata leak",()=>verifyIntegration(base,candidate,m,{...projected,[excluded]:candidate[excluded]},[m.baseCommit]),false);
  // Keep the negative case meaningful after the real review list is resolved.
  const reviewPath=m.review[0]||path;
  const reviewManifest=m.review.length?m:{...m,allowed:m.allowed.filter(x=>x.path!==reviewPath),review:[reviewPath]};
  const reviewProjection=project(base,candidate,reviewManifest);
  if(own(candidate,reviewPath))reviewProjection[reviewPath]=candidate[reviewPath];else delete reviewProjection[reviewPath];
  check("review-only promotion",()=>verifyIntegration(base,candidate,reviewManifest,reviewProjection,[m.baseCommit]),false);
  return out;
}
function exactCommit(ref){
  assert(/^[a-f0-9]{40}$/.test(ref),"exact commit SHA required");
  assert.equal(execFileSync("git",["rev-parse","--verify",ref+"^{commit}"],{encoding:"utf8"}).trim(),ref);
  return ref;
}
function gitTree(ref){
  const result=Object.create(null);
  for(const record of execFileSync("git",["ls-tree","-r","-z","--full-tree",exactCommit(ref)],{encoding:"utf8",maxBuffer:32*1024*1024}).split("\0").filter(Boolean)){
    const at=record.indexOf("\t"),p=record.slice(at+1),[mode,type,sha]=record.slice(0,at).split(" ");
    assert(safePath(p)&&!own(result,p),"unsafe or duplicate git path");result[p]={mode,type,sha};
  }
  return result;
}
if(require.main===module){
  const [manifestPath,baseRef,candidateRef,integrationRef]=process.argv.slice(2);
  assert(manifestPath&&baseRef&&candidateRef,"usage: node verifier.cjs manifest.json exact-main-sha exact-development-sha [exact-integration-sha]");
  const m=JSON.parse(fs.readFileSync(manifestPath,"utf8"));
  verifySourceRefs(m,baseRef,candidateRef);
  const b=gitTree(baseRef),c=gitTree(candidateRef),p=project(b,c,m),results=exercise(b,c,m);
  if(integrationRef)verifyIntegration(b,c,m,gitTree(integrationRef),execFileSync("git",["show","-s","--format=%P",exactCommit(integrationRef)],{encoding:"utf8"}).trim().split(/\s+/));
  console.log(JSON.stringify({base:baseRef,candidate:candidateRef,projectionPaths:Object.keys(p).length,fixtureCases:results.length,integrationVerified:!!integrationRef,readOnly:true},null,2));
}
module.exports={project,verifyIntegration,verifySourceRefs,exercise,delta};
