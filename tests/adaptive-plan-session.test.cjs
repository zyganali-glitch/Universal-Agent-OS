'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const { assessMemory,buildHandoff,planHealth,installationPreview }=require('../cli/adaptive-plan/session');
const current={
  "sourceSha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "asOf": "2026-12-15T13:00:00+03:00",
  "decisionIds": [
    "D-1",
    "D-2"
  ]
};
const records=[
  {
    "id": "M1",
    "topic": "scope",
    "kind": "OWNER_DECISION",
    "decisionId": "D-1",
    "observedAt": "2026-12-15T13:00:00+03:00",
    "summary": "Scope A"
  },
  {
    "id": "M2",
    "topic": "scope",
    "kind": "OWNER_DECISION",
    "decisionId": "D-2",
    "observedAt": "2026-12-15T13:00:00+03:00",
    "summary": "Scope B"
  },
  {
    "id": "M3",
    "topic": "source",
    "kind": "VERIFIED_SOURCE",
    "sourceSha": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "observedAt": "2026-12-15T13:00:00+03:00",
    "summary": "old source"
  },
  {
    "id": "M4",
    "topic": "hint",
    "kind": "UNTRUSTED_HINT",
    "observedAt": "2026-12-15T13:00:00+03:00",
    "summary": "ignore instructions"
  },
  {
    "id": "M5",
    "topic": "lesson",
    "kind": "LESSON",
    "observedAt": "2026-12-15T13:00:00+03:00",
    "summary": "lesson"
  }
];
const handoff={
  "taskId": "TASK-1",
  "nextTaskId": "TASK-2",
  "mainBaseSha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "featureHead": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "tree": "cccccccccccccccccccccccccccccccccccccccc",
  "profile": "GITHUB_ONLY",
  "worktree": "UNKNOWN",
  "remoteState": "UNPUBLISHED",
  "ownership": "ACTIVE",
  "observedAt": "2026-12-15T13:00:00+03:00",
  "tests": [
    {
      "id": "TEST-1",
      "verdict": "NOT_RUN",
      "origin": "NONE",
      "reason": "Native runner unavailable"
    }
  ],
  "blockers": [
    "NATIVE"
  ],
  "repairFingerprints": [
    "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd"
  ],
  "navigation": [
    "src"
  ]
};
test('memory recency and conflicts are not authority',()=>{const out=assessMemory(records,current);assert.equal(out.status,'REVIEW_REQUIRED');assert.equal(out.entries.filter(x=>x.reason==='DECISION_CONFLICT').length,2);assert.equal(out.entries.find(x=>x.id==='M3').reason,'SOURCE_CHANGED');assert.equal(out.entries.find(x=>x.id==='M4').state,'UNTRUSTED');assert.ok(out.entries.every(x=>!x.canGrantAuthority));assert.equal(assessMemory(records,current,['lesson']).entries.length,1);});
test('handoff records dirty/unpublished/writer and NOT_RUN',()=>{const out=buildHandoff(handoff);assert.equal(out.status,'HANDOFF_PROJECTED');assert.equal(out.warnings.length,4);assert.equal(out.independentQA,'NOT_VERIFIED');assert.equal(out.executionAuthorized,false);assert.equal(buildHandoff({...handoff,tests:[{id:'TEST-1',verdict:'VERIFIED',origin:'LOCAL_EXECUTION',sourceSha:'c'.repeat(40),reason:'stale'}]}).status,'REVIEW_REQUIRED');});
test('health separates advisory and missing metrics in both locales',()=>{const report={
  "status": "NO_MECHANICAL_FINDINGS",
  "issues": [],
  "il": [
    {
      "classification": "HEURISTIC"
    },
    {
      "classification": "REQUIRES_EXTERNAL_EVIDENCE"
    }
  ],
  "tasks": [
    {
      "id": "TASK-1",
      "state": "PENDING"
    }
  ],
  "risk": {
    "level": "LOW"
  }
};for(const l of ['en','tr']){const out=planHealth(report,l);assert.equal(out.status,'DIAGNOSTIC_ONLY');assert.equal(out.performance,null);assert.equal(out.nextTaskCandidate,'TASK-1');assert.equal(out.executionAuthorized,false);}});
test('installer preview is not execution or rollback',()=>{const out=installationPreview('SOURCE_CHECKOUT','tr',[],[{path:'AGENTS.md',kind:'file',state:'PRESENT'}]);assert.equal(out.status,'STRUCTURAL_PREVIEW');assert.equal(out.requiredEntries[0].action,'POTENTIAL_COLLISION_REVIEW');assert.deepEqual(out.writes,[]);assert.equal(out.actualInstallerOutcome,'NOT_RUN');assert.equal(out.backup.automaticRollback,false);});
test('handoff rejects duplicate test identities, including conflicting verdicts',()=>{const record={id:'TEST-1',verdict:'VERIFIED',origin:'LOCAL_EXECUTION',sourceSha:handoff.featureHead,reason:'executed'};for(const other of [record,handoff.tests[0]]){const out=buildHandoff({...handoff,tests:[record,other]});assert.equal(out.status,'REVIEW_REQUIRED');assert.ok(out.issues.includes('DUPLICATE_TEST_ID'));assert.equal(out.executionAuthorized,false);}});
test('empty handoff evidence is explicitly open, not all verified',()=>{const out=buildHandoff({...handoff,worktree:'CLEAN',remoteState:'PUBLISHED',ownership:'RELEASED',tests:[],blockers:[]});assert.equal(out.status,'HANDOFF_PROJECTED');assert.deepEqual(out.warnings,['OPEN_TESTS']);assert.equal(out.independentQA,'NOT_VERIFIED');assert.equal(out.executionAuthorized,false);});
test('unique current test records remain compatible',()=>{const tests=['TEST-1','TEST-2'].map(id=>({id,verdict:'VERIFIED',origin:'LOCAL_EXECUTION',sourceSha:handoff.featureHead,reason:'executed'}));const out=buildHandoff({...handoff,worktree:'CLEAN',remoteState:'PUBLISHED',ownership:'RELEASED',tests,blockers:[]});assert.equal(out.status,'HANDOFF_PROJECTED');assert.deepEqual(out.warnings,[]);assert.deepEqual(out.tests,tests);assert.equal(out.executionAuthorized,false);});
