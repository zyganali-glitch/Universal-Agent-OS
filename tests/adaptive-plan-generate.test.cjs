'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { generatePlan, previewAdoption } = require('../cli/adaptive-plan/generate');
const fixtures = require('./fixtures/adaptive-plan/v1-examples.json');
function copy(value){return JSON.parse(JSON.stringify(value))}
function draftOf(p){const {identity,scope,phase0,profile,decisions,requirements,children,tasks,risks,tests,navigation}=copy(p);return {identity,scope,phase0,profile,decisions,requirements,children,tasks:tasks.map(({status,evidenceIds,gateIds,...t})=>t),risks,tests,navigation}}
for (const {plan, expectedRisk} of fixtures) test(plan.identity.id+' '+plan.identity.locale,()=>{const draft=draftOf(plan), before=JSON.stringify(draft);const out=generatePlan(draft);assert.equal(out.status,'CANDIDATE',JSON.stringify(out.issues));assert.equal(out.risk.level,expectedRisk);assert.equal(JSON.stringify(draft),before);assert.deepEqual(generatePlan(draft),out);assert.equal(out.executionAuthorized,false);assert.ok(out.markdown.includes('CH-1'));assert.ok(out.plan.tasks.every(t=>t.status==='PENDING'));const entries=[{path:'plans/custom.md',kind:'file',content:'# custom\n<!-- retain -->'}];const old=JSON.stringify(entries);assert.equal(previewAdoption(entries,draft).status,'PREVIEW');assert.equal(JSON.stringify(entries),old);});
const negatives=[["FEATURE_REVIEW",d=>{d.profile.features.dataEgress.value="UNKNOWN";d.decisions.find(x=>x.id==="D-dataEgress").value="UNKNOWN"}],
["UNTRUSTED_APPROVAL",d=>{d.decisions[0].source="PROPOSED"}],
["DECISION_CONFLICT",d=>d.decisions.push({...d.decisions[0],id:"D-conflict",value:"different"})],
["ORPHAN_REQUIREMENT",d=>d.requirements.push({...d.requirements[0],id:"REQ-orphan",acceptance:[{...d.requirements[0].acceptance[0],id:"AC-orphan"}]})],
["TASK_SCOPE_DRIFT",d=>d.tasks[0].implementationPaths=["../secret"]],
["DEPENDENCY_CYCLE",d=>d.tasks[0].dependsOn=["TASK-1"]],
["CHANGE_BUDGET",d=>d.scope.changeBudget.maxFiles=1],
["INVALID_DRAFT_OR_PREEXISTING_CLAIM",d=>d.tasks[0].status="PASS"],
["REQUIRED",d=>delete d.risks],
["CHILD_APPROVAL_REQUIRED",d=>d.children[0].approvals=["D-nonexistent"]],
["UNTESTED_TASK_ACCEPTANCE",d=>d.tasks[0].testIds=["TEST-no"]],
["STRING_SIZE",d=>d.tests[0].command="   "]];
for(const [code,mutate] of negatives)test(code,()=>{const d=draftOf(fixtures[0].plan);mutate(d);const out=generatePlan(d);assert.equal(out.status,'REVIEW_REQUIRED');assert.ok(out.issues.some(x=>x.code===code),JSON.stringify(out));});
test('adoption preserves collisions and rejects links',()=>{const d=draftOf(fixtures[0].plan);for(const entries of [[{path:'plans/adaptive-tiny-offline.json',kind:'file',content:'existing'}],[{path:'plans',kind:'link'}],[{path:'../outside',kind:'file',content:'x'}]]){const out=previewAdoption(entries,d);assert.equal(out.status,'REVIEW_REQUIRED');assert.deepEqual(out.writes,[]);}});
