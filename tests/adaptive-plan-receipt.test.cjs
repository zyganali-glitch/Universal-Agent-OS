'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const { createReceipt,reconcileReceipt,recordRetry }=require('../cli/adaptive-plan/receipt');
const fixtures=require('./fixtures/adaptive-plan/v1-examples.json');
const context={
  "mainBaseSha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "featureHead": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "tree": "cccccccccccccccccccccccccccccccccccccccc",
  "changedPaths": [
    "src/feature",
    "docs/usage.md"
  ],
  "ownership": "ACTIVE",
  "runnerFingerprint": "1111111111111111111111111111111111111111111111111111111111111111",
  "dependencyFingerprint": "2222222222222222222222222222222222222222222222222222222222222222",
  "fixtureFingerprint": "3333333333333333333333333333333333333333333333333333333333333333",
  "asOf": "2026-12-15T13:00:00+03:00"
};
for(const {plan} of fixtures)test('receipt '+plan.identity.id+' '+plan.identity.locale,()=>{
  const text=JSON.stringify(plan),result=createReceipt(text,context);
  assert.equal(result.status,'RECEIPT_PROJECTED',JSON.stringify(result.issues));
  const r=result.receipt;
  assert.equal(r.planSha256,crypto.createHash('sha256').update(text).digest('hex'));
  assert.equal(r.executionAuthorized,false);
  assert.equal(r.independentQA,'NOT_VERIFIED');
  assert.ok(r.tasks[0].gaps.some(g=>g.code==='TEST_EXECUTION_UNPROVEN'));
  assert.deepEqual(createReceipt(text,context),result);
  assert.equal(reconcileReceipt(r,{...context,planSha256:r.planSha256}).status,'MATCHING_DECLARATIONS_ONLY');
  for(const key of ['runnerFingerprint','dependencyFingerprint','fixtureFingerprint','planSha256'])assert.equal(reconcileReceipt(r,{...context,planSha256:r.planSha256,[key]:'e'.repeat(64)}).status,'STALE_REVIEW_REQUIRED');
  const tampered=JSON.parse(JSON.stringify(r));tampered.source.tree='e'.repeat(40);
  assert.equal(reconcileReceipt(tampered,{...context,planSha256:r.planSha256}).issues[0].code,'RECEIPT_DIGEST_MISMATCH');
});
test('simulation, false PASS and retry never promote or block unrelated work',()=>{
  const p=JSON.parse(JSON.stringify(fixtures[0].plan));p.tasks[0].status='PASS';
  p.evidence.push({id:'E-1',origin:'SIMULATION',verdict:'VERIFIED',sourceSha:context.featureHead,runner:'synthetic-private-text',observedAt:context.asOf,locator:'synthetic-private-text',testIds:['TEST-1'],gateIds:['G-TEST'],actor:'executor'});
  p.tasks[0].evidenceIds=['E-1'];const r=createReceipt(JSON.stringify(p),context).receipt;
  assert.equal(r.tasks[0].suggestedState,'REPAIR');assert.equal(r.evidence[0].origin,'SIMULATION');assert.ok(!JSON.stringify(r).includes('synthetic-private-text'));
  let history=[];for(let i=0;i<3;i++){const next=recordRetry(history,{taskId:'TASK-1',fingerprint:'f'.repeat(64),sourceSha:context.featureHead,verdict:'FAILED',observedAt:context.asOf});history=next.history;if(i===2){assert.equal(next.status,'ESCALATE_AFFECTED_TASK');assert.equal(next.unrelatedWorkBlocked,false);}}
});

// An unkeyed digest is not a schema validator or proof of authority.
function receiptWithDigest(body){
  const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
  return {...body,receiptSha256:crypto.createHash('sha256').update(canonical(body)).digest('hex')};
}
function reconciliationBody(){return {
  receiptVersion:'1.0.0',planId:'PLAN-1',planSha256:'d'.repeat(64),
  source:{mainBaseSha:context.mainBaseSha,featureHead:context.featureHead,tree:context.tree,changedPaths:[...context.changedPaths].sort(),ownership:context.ownership},
  fingerprints:{runner:context.runnerFingerprint,dependencies:context.dependencyFingerprint,fixtures:context.fixtureFingerprint},
  asOf:context.asOf,evidence:[],trace:[],authority:'DECLARED_INPUT_ONLY',independentQA:'NOT_VERIFIED',executionAuthorized:false,
  tasks:[{taskId:'TASK-1',declaredState:'PASS',suggestedState:'SELFTEST_PASS_AWAITING_QA',gaps:[],stage:'DECLARED_EXECUTION_CANDIDATE',independentQA:'NOT_VERIFIED',mainIntegration:'NOT_VERIFIED',publication:'NOT_VERIFIED',artifact:[],executionAuthorized:false}]
};}
test('well-formed receipt preserves matching and stale declarations without granting authority',()=>{
  const b=reconciliationBody(),r=receiptWithDigest(b),current={...context,planSha256:b.planSha256};
  const match=reconcileReceipt(r,current);assert.equal(match.status,'MATCHING_DECLARATIONS_ONLY');assert.equal(match.taskRecommendations[0].suggestedState,'SELFTEST_PASS_AWAITING_QA');assert.equal(match.executionAuthorized,false);
  const stale=reconcileReceipt(r,{...current,asOf:'2026-12-15T12:00:00+03:00'});assert.equal(stale.status,'STALE_REVIEW_REQUIRED');assert.ok(stale.changes.includes('observationTime'));assert.equal(stale.taskRecommendations[0].suggestedState,'REPAIR');
});
for(const [name,mutate] of [
  ['invalid observation time',b=>{b.asOf='not-a-date'}],
  ['empty task ledger',b=>{b.tasks=[]}],
  ['null task',b=>{b.tasks=[null]}],
  ['duplicate task identity',b=>{b.tasks.push({...b.tasks[0]})}],
  ['forged PASS recommendation',b=>{b.tasks[0].suggestedState='PASS'}],
  ['forged authority',b=>{b.executionAuthorized=true}],
  ['invalid source path',b=>{b.source.changedPaths=['../outside']}],
  ['missing evidence array',b=>{delete b.evidence}]
])test('recomputed digest cannot validate '+name,()=>{
  const b=reconciliationBody();mutate(b);const result=reconcileReceipt(receiptWithDigest(b),{...context,planSha256:b.planSha256});
  assert.equal(result.status,'REVIEW_REQUIRED');assert.equal(result.executionAuthorized,false);assert.equal(result.issues[0].code,'INVALID_RECEIPT_SHAPE');
});
