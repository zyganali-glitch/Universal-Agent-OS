'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { generatePlan, previewAdoption } = require('../cli/adaptive-plan/generate');
const { auditPlan } = require('../cli/adaptive-plan/audit');
const { planHealth, buildHandoff } = require('../cli/adaptive-plan/session');
const fixtures = require('./fixtures/adaptive-plan/v1-examples.json');
const copy = p => JSON.parse(JSON.stringify(p));
const ctx = { sourceSha: 'a'.repeat(40), asOf: '2026-12-15T13:00:00+03:00' };
function draft(p) {
  const {identity,scope,phase0,profile,decisions,requirements,children,tasks,risks,tests,navigation}=copy(p);
  return {identity,scope,phase0,profile,decisions,requirements,children,tasks:tasks.map(({status,evidenceIds,gateIds,...t})=>t),risks,tests,navigation};
}
for (const {plan,expectedRisk} of fixtures) test('generate → audit → health: '+plan.identity.id+' '+plan.identity.locale,()=>{
  const original=JSON.stringify(plan);
  const generated=generatePlan(draft(plan));
  assert.equal(generated.status,'CANDIDATE',JSON.stringify(generated.issues));
  const report=auditPlan(JSON.stringify(generated.plan),ctx);
  assert.equal(report.status,'NO_MECHANICAL_FINDINGS',JSON.stringify(report.issues));
  const health=planHealth(report,plan.identity.locale);
  assert.equal(health.risk,expectedRisk);
  assert.equal(health.status,'DIAGNOSTIC_ONLY');
  assert.equal(health.independentQA,'NOT_VERIFIED');
  assert.equal(health.executionAuthorized,false);
  assert.equal(health.performance,null);
  assert.equal(JSON.stringify(plan),original);
  if(plan.identity.id==='tiny-offline') {
    for(const id of ['G-COST','G-EXTERNAL','G-PACKAGE','G-RUNTIME'])assert.equal(generated.plan.gates.find(g=>g.id===id).applicability,'N/A');
    assert.equal(generated.plan.gates.find(g=>g.id==='G-OFFLINE').applicability,'REQUIRED');
  }
});
test('brownfield: custom history remains byte-for-byte unchanged in inventory preview',()=>{
  const plan=fixtures.find(x=>x.plan.identity.id==='brownfield').plan;
  const legacy='# Custom project\r\n<!-- preserve -->\r\n'+Array.from({length:300},(_,i)=>'historic decision '+i+'\r\n').join('');
  const entries=[{path:'plans/custom.md',kind:'file',content:legacy},{path:'src/old.js',kind:'file',content:'// existing'}];
  const before=JSON.stringify(entries);
  const out=previewAdoption(entries,draft(plan));
  assert.equal(out.status,'PREVIEW');
  assert.equal(out.executionAuthorized,false);
  assert.deepEqual(out.writes,[]);
  assert.equal(JSON.stringify(entries),before);
  assert.equal(out.inventory.find(x=>x.path==='plans/custom.md').preserve,true);
  assert.equal(auditPlan(legacy,ctx).status,'REVIEW_REQUIRED');
});
test('regulated: missing privacy or rollback gate cannot be treated as accepted',()=>{
  const plan=fixtures.find(x=>x.plan.identity.id==='regulated').plan;
  for(const id of ['G-PRIVACY','G-ROLLBACK','G-AUTHORITY']) {
    const p=copy(plan);p.gates=p.gates.filter(g=>g.id!==id);
    const result=auditPlan(JSON.stringify(p),ctx);
    assert.equal(result.status,'REVIEW_REQUIRED');
    assert.equal(result.executionAuthorized,false);
  }
});
test('adversarial: duplicate task, fake PASS and proposed authority are not acceptance',()=>{
  const original=fixtures[0].plan;
  for(const mutate of [p=>p.tasks.push(copy(p.tasks[0])),p=>p.tasks[0].status='PASS',p=>p.decisions[0].source='PROPOSED',p=>p.tasks[0].implementationPaths=['../secret']]) {
    const p=copy(original);mutate(p);
    const result=auditPlan(JSON.stringify(p),ctx);
    assert.equal(result.status,'REVIEW_REQUIRED');
    assert.equal(result.independentQA,'NOT_VERIFIED');
    assert.equal(result.executionAuthorized,false);
  }
});
test('cross-agent declaration cannot certify ownership, clean state or independent QA',()=>{
  const h=buildHandoff({taskId:'TASK-1',nextTaskId:'TASK-2',mainBaseSha:'a'.repeat(40),featureHead:'b'.repeat(40),tree:'c'.repeat(40),profile:'GITHUB_ONLY',worktree:'UNKNOWN',remoteState:'UNPUBLISHED',ownership:'ACTIVE',observedAt:ctx.asOf,tests:[{id:'TEST-1',verdict:'NOT_RUN',origin:'NONE',reason:'Native runner unavailable'}],blockers:['NATIVE'],repairFingerprints:[],navigation:['src']});
  assert.equal(h.status,'HANDOFF_PROJECTED');
  assert.equal(h.warnings.length,4);
  assert.equal(h.independentQA,'NOT_VERIFIED');
  assert.equal(h.executionAuthorized,false);
});
test('EN/TR parity: same risk, gate applicability, target applicability and no authorization',()=>{
  for(const {plan,expectedRisk} of fixtures.filter(x=>x.plan.identity.locale==='en')) {
    const tr=fixtures.find(x=>x.plan.identity.id===plan.identity.id&&x.plan.identity.locale==='tr');
    assert.equal(tr.expectedRisk,expectedRisk);
    assert.deepEqual(plan.gates.map(x=>[x.id,x.applicability]),tr.plan.gates.map(x=>[x.id,x.applicability]));
    assert.deepEqual(plan.targets.map(x=>[x.kind,x.applicability]),tr.plan.targets.map(x=>[x.kind,x.applicability]));
  }
});
