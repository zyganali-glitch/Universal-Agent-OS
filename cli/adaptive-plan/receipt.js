'use strict';
const { createHash } = require('node:crypto');
const { parsePlan } = require('./audit');
const { shapeIssues, planningIssues } = require('./generate');
const hash = value => createHash('sha256').update(value,'utf8').digest('hex');

function gitHash(x){return typeof x==="string"&&/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(x)}

function sha256(x){return typeof x==="string"&&/^[a-f0-9]{64}$/.test(x)}

function safePath(p){return typeof p==="string"&&p.length<=512&&!/[\x00-\x1f\\:]/.test(p)&&!p.startsWith("/")&&!p.endsWith("/")&&p.split("/").every(x=>x&&x!=="."&&x!=="..")}

function canonical(v){if(v===null||typeof v!=="object")return JSON.stringify(v);if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}"}

function contextIssues(c){const issues=[];const add=(code,path)=>issues.push({code,path});if(!c||typeof c!=="object"||Array.isArray(c))return [{code:"INVALID_CONTEXT",path:"context"}];for(const k of ["mainBaseSha","featureHead","tree"])if(!gitHash(c[k]))add("INVALID_GIT_IDENTITY",k);for(const k of ["runnerFingerprint","dependencyFingerprint","fixtureFingerprint"])if(!sha256(c[k]))add("INVALID_FINGERPRINT",k);if(!Array.isArray(c.changedPaths)||c.changedPaths.length>2000||c.changedPaths.some(p=>!safePath(p))||new Set(c.changedPaths).size!==c.changedPaths.length)add("INVALID_CHANGED_PATHS","changedPaths");if(!["ACTIVE","RELEASED","UNKNOWN"].includes(c.ownership))add("INVALID_OWNERSHIP","ownership");if(typeof c.asOf!=="string"||!Number.isFinite(Date.parse(c.asOf)))add("INVALID_AS_OF","asOf");return issues}

function traceRequirements(plan){
 const evidence=new Map(plan.evidence.map(e=>[e.id,e])), tests=new Map(plan.tests.map(t=>[t.id,t]));const targets=plan.targets.filter(t=>t.applicability==="REQUIRED").map(t=>({id:t.id,kind:t.kind,evidenceIds:[...t.evidenceIds]}));
 return plan.requirements.map(r=>{const tasks=plan.tasks.filter(t=>t.requirementIds.includes(r.id));return {requirementId:r.id,discovered:r.discovered,taskIds:tasks.map(t=>t.id),implementationPaths:[...new Set(tasks.flatMap(t=>t.implementationPaths))].sort(),docPaths:[...new Set(tasks.flatMap(t=>t.docPaths))].sort(),acceptance:r.acceptance.map(a=>({acceptanceId:a.id,testIds:[...a.testIds],links:a.testIds.map(testId=>({testId,linkedBack:!!tests.get(testId)?.requirementIds.includes(r.id),taskIds:tasks.filter(t=>t.testIds.includes(testId)).map(t=>t.id),evidenceIds:[...new Set(tasks.flatMap(t=>t.evidenceIds))].filter(id=>evidence.get(id)?.testIds.includes(testId))}))})),targets,claimsOnly:true}})
}

function evaluateTask(plan,task,context){
 const byId=new Map(plan.evidence.map(e=>[e.id,e])), gates=new Map(plan.gates.map(g=>[g.id,g])), tasks=new Map(plan.tasks.map(t=>[t.id,t]));const gaps=[],add=(code,id)=>gaps.push({code,id});const asOf=Date.parse(context.asOf);
 function qualifies(e){return !!e&&e.verdict==="VERIFIED"&&e.sourceSha===context.featureHead&&["LOCAL_EXECUTION","RECORDED_LIVE","LIVE_WRITE"].includes(e.origin)&&Number.isFinite(Date.parse(e.observedAt))&&Date.parse(e.observedAt)<=asOf}
 for(const id of task.testIds)if(!task.evidenceIds.some(x=>{const e=byId.get(x);return qualifies(e)&&e.testIds.includes(id)}))add("TEST_EXECUTION_UNPROVEN",id);
 for(const id of task.gateIds){const g=gates.get(id);if(!g||g.applicability==="REVIEW_REQUIRED"||(g.applicability==="REQUIRED"&&(g.status!=="VERIFIED"||!g.evidenceIds.some(x=>{const e=byId.get(x);return qualifies(e)&&e.gateIds.includes(id)}))))add("GATE_OPEN",id)}
 for(const id of task.dependsOn)if(!["PASS","SELFTEST_PASS_AWAITING_QA"].includes(tasks.get(id)?.status))add("DEPENDENCY_OPEN",id);
 if(context.ownership==="UNKNOWN")add("OWNERSHIP_UNVERIFIED",task.id);
 const hasFailure=task.evidenceIds.some(id=>{const e=byId.get(id);return e&&["FAILED","BLOCKED"].includes(e.verdict)&&e.sourceSha===context.featureHead});
 if(hasFailure)add("FAILED_OR_BLOCKED_EVIDENCE",task.id);
 const artifact=plan.targets.filter(t=>t.applicability==="REQUIRED"&&["PUBLISHED_ARTIFACT","LIVE_RUNTIME"].includes(t.kind)).map(t=>({targetId:t.id,kind:t.kind,declaredLiveEvidence:t.evidenceIds.some(id=>{const e=byId.get(id);return qualifies(e)&&["RECORDED_LIVE","LIVE_WRITE"].includes(e.origin)}),verified:false}));
 let suggestedState=task.status;if(["PASS","SELFTEST_PASS_AWAITING_QA"].includes(task.status)&&gaps.length)suggestedState="REPAIR";else if(task.status==="PASS")suggestedState="SELFTEST_PASS_AWAITING_QA";
 return {taskId:task.id,declaredState:task.status,suggestedState,gaps,stage:gaps.length?"EVIDENCE_GAPS":"DECLARED_EXECUTION_CANDIDATE",independentQA:"NOT_VERIFIED",mainIntegration:"NOT_VERIFIED",publication:"NOT_VERIFIED",artifact,executionAuthorized:false}
}

function projectReceipt(plan,planSha,context,digest){
 const issues=contextIssues(context);if(!sha256(planSha))issues.push({code:"INVALID_PLAN_HASH",path:"planSha256"});if(issues.length)return {status:"REVIEW_REQUIRED",issues};
 // Projection omits arbitrary actor/runner/locator strings and command/log text.
 const source={mainBaseSha:context.mainBaseSha,featureHead:context.featureHead,tree:context.tree,changedPaths:[...context.changedPaths].sort(),ownership:context.ownership};
 const fingerprints={runner:context.runnerFingerprint,dependencies:context.dependencyFingerprint,fixtures:context.fixtureFingerprint};
 const evidence=plan.evidence.map(e=>({id:e.id,origin:e.origin,verdict:e.verdict,sourceSha:e.sourceSha,observedAt:e.observedAt,testIds:[...e.testIds],gateIds:[...e.gateIds],recordSha256:digest(canonical(e))}));
 const body={receiptVersion:"1.0.0",planId:plan.identity.id,planSha256:planSha,source,fingerprints,asOf:context.asOf,evidence,trace:traceRequirements(plan),tasks:plan.tasks.map(t=>evaluateTask(plan,t,context)),authority:"DECLARED_INPUT_ONLY",independentQA:"NOT_VERIFIED",executionAuthorized:false};
 return {status:"RECEIPT_PROJECTED",receipt:{...body,receiptSha256:digest(canonical(body))}};
}

// The digest detects accidental changes, not authenticity or schema validity.
function validReceiptShape(r){
 const object=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
 const id=x=>typeof x==="string"&&/^[A-Za-z][A-Za-z0-9_.-]{0,79}$/.test(x);
 const states=["PENDING","IN_PROGRESS","SELFTEST_PASS_AWAITING_QA","PASS","REPAIR","BLOCKED","NOT_RUN","N/A"];
 if(!object(r)||!id(r.planId)||!object(r.source)||!object(r.fingerprints)||r.authority!=="DECLARED_INPUT_ONLY"||r.independentQA!=="NOT_VERIFIED"||r.executionAuthorized!==false||!Array.isArray(r.evidence)||!Array.isArray(r.trace)||!Array.isArray(r.tasks)||!r.tasks.length||r.tasks.length>2000)return false;
 if(contextIssues({...r.source,runnerFingerprint:r.fingerprints.runner,dependencyFingerprint:r.fingerprints.dependencies,fixtureFingerprint:r.fingerprints.fixtures,asOf:r.asOf}).length)return false;
 const seen=new Set();
 for(const t of r.tasks){
  if(!object(t)||!id(t.taskId)||seen.has(t.taskId)||!states.includes(t.declaredState)||!Array.isArray(t.gaps)||t.executionAuthorized!==false||t.independentQA!=="NOT_VERIFIED"||t.mainIntegration!=="NOT_VERIFIED"||t.publication!=="NOT_VERIFIED")return false;
  seen.add(t.taskId);
  const expected=["PASS","SELFTEST_PASS_AWAITING_QA"].includes(t.declaredState)&&t.gaps.length?"REPAIR":t.declaredState==="PASS"?"SELFTEST_PASS_AWAITING_QA":t.declaredState;
  if(t.suggestedState!==expected)return false;
 }
 return true;
}

function reconcileReceipt(receipt,current,digest){
 const errors=contextIssues(current);if(!receipt||typeof receipt!=="object"||!sha256(receipt.receiptSha256)||!sha256(receipt.planSha256)||!Array.isArray(receipt.tasks)||!receipt.source||!receipt.fingerprints||!sha256(current?.planSha256))errors.push({code:"INVALID_RECEIPT_OR_CONTEXT",path:"receipt"});
 if(errors.length)return {status:"REVIEW_REQUIRED",issues:errors,executionAuthorized:false};
 const {receiptSha256,...body}=receipt;
 if(receipt.receiptVersion!=="1.0.0"||digest(canonical(body))!==receiptSha256)return {status:"REVIEW_REQUIRED",issues:[{code:"RECEIPT_DIGEST_MISMATCH",path:"receipt"}],executionAuthorized:false};
 if(!validReceiptShape(receipt))return {status:"REVIEW_REQUIRED",issues:[{code:"INVALID_RECEIPT_SHAPE",path:"receipt"}],executionAuthorized:false};
 const changes=[];for(const k of ["mainBaseSha","featureHead","tree","ownership"])if(receipt.source[k]!==current[k])changes.push(k);
 if(receipt.planSha256!==current.planSha256)changes.push("planSha256");
 for(const [a,b] of [["runner","runnerFingerprint"],["dependencies","dependencyFingerprint"],["fixtures","fixtureFingerprint"]])if(receipt.fingerprints[a]!==current[b])changes.push(b);
 if(canonical(receipt.source.changedPaths)!==canonical([...current.changedPaths].sort()))changes.push("changedPaths");
 if(Date.parse(current.asOf)<Date.parse(receipt.asOf))changes.push("observationTime");
 const stale=changes.length>0;return {status:stale?"STALE_REVIEW_REQUIRED":"MATCHING_DECLARATIONS_ONLY",changes,taskRecommendations:receipt.tasks.map(t=>({taskId:t.taskId,previousDeclaredState:t.declaredState,suggestedState:stale&&["PASS","SELFTEST_PASS_AWAITING_QA"].includes(t.declaredState)?"REPAIR":t.suggestedState})),historicalReceiptRetained:true,executionAuthorized:false,independentQA:"NOT_VERIFIED"};
}

function recordRetry(history,event){
 if(!Array.isArray(history)||history.length>20||!event||!sha256(event.fingerprint)||typeof event.taskId!=="string"||!/^[A-Za-z][A-Za-z0-9_.-]{0,79}$/.test(event.taskId)||!gitHash(event.sourceSha)||!["FAILED","BLOCKED","VERIFIED","NOT_RUN"].includes(event.verdict)||typeof event.observedAt!=="string"||!Number.isFinite(Date.parse(event.observedAt)))return {status:"REVIEW_REQUIRED",history:[]};
 const valid=x=>x&&sha256(x.fingerprint)&&gitHash(x.sourceSha)&&typeof x.taskId==="string"&&/^[A-Za-z][A-Za-z0-9_.-]{0,79}$/.test(x.taskId)&&["FAILED","BLOCKED","VERIFIED","NOT_RUN"].includes(x.verdict)&&typeof x.observedAt==="string"&&Number.isFinite(Date.parse(x.observedAt));
 if(!history.every(valid))return {status:"REVIEW_REQUIRED",history:[]};
 const clean=x=>({taskId:x.taskId,fingerprint:x.fingerprint,sourceSha:x.sourceSha,verdict:x.verdict,observedAt:x.observedAt});
 const next=[...history.map(clean),clean(event)].slice(-20);let count=0;for(const x of [...next].reverse()){if(x.taskId!==event.taskId||x.fingerprint!==event.fingerprint)continue;if(x.verdict==="VERIFIED")break;if(["FAILED","BLOCKED"].includes(x.verdict))count++}
 return {status:count>=3?"ESCALATE_AFFECTED_TASK":"RECORDED",affectedTask:event.taskId,repeatedFailures:count,history:next,unrelatedWorkBlocked:false,executionAuthorized:false}
}
function createReceipt(planText,context) {
  const parsed = parsePlan(planText);
  if(parsed.kind!=='v1') return {status:'REVIEW_REQUIRED',issues:parsed.issues};
  const shape=shapeIssues(parsed.plan);
  if(shape.length)return {status:'REVIEW_REQUIRED',issues:shape};
  const issues=planningIssues(parsed.plan);
  if(issues.length)return {status:'REVIEW_REQUIRED',issues};
  return projectReceipt(parsed.plan,hash(planText),context,hash);
}
module.exports = { createReceipt, reconcileReceipt: (receipt,current) => reconcileReceipt(receipt,current,hash), recordRetry, traceRequirements };
