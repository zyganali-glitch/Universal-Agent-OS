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
