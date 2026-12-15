'use strict';

function gitHash(x){return typeof x==="string"&&/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(x)}

function digest(x){return typeof x==="string"&&/^[0-9a-f]{64}$/.test(x)}

function stableId(x){return typeof x==="string"&&/^[A-Za-z][A-Za-z0-9_.-]{0,79}$/.test(x)}

function date(x){return typeof x==="string"&&Number.isFinite(Date.parse(x))}

function safePath(x){return typeof x==="string"&&x.length<=512&&!/[\x00-\x1f\\:]/.test(x)&&!x.startsWith("/")&&x.split("/").every(y=>y&&y!=="."&&y!=="..")}

function assessMemory(entries,current,topics=[]){
 if(!Array.isArray(entries)||entries.length>2000||!current||!gitHash(current.sourceSha)||!date(current.asOf)||!Array.isArray(current.decisionIds)||!current.decisionIds.every(stableId)||!Array.isArray(topics)||!topics.every(stableId))return {status:"REVIEW_REQUIRED",entries:[]};
 const seen=new Set(),results=[];for(const e of entries){if(!e||!stableId(e.id)||seen.has(e.id)||!stableId(e.topic)||!["OWNER_DECISION","VERIFIED_SOURCE","LESSON","UNTRUSTED_HINT"].includes(e.kind)||!date(e.observedAt)||typeof e.summary!=="string"||e.summary.length>10000)return {status:"REVIEW_REQUIRED",entries:[]};seen.add(e.id);
 if(topics.length&&!topics.includes(e.topic))continue;
 const future=Date.parse(e.observedAt)>Date.parse(current.asOf),expired=e.expiresAt!=null&&(!date(e.expiresAt)||Date.parse(e.expiresAt)<=Date.parse(current.asOf)),stale=e.kind==="VERIFIED_SOURCE"&&e.sourceSha!==current.sourceSha,unconfirmed=e.kind==="OWNER_DECISION"&&!current.decisionIds.includes(e.decisionId);
 const state=future||expired||stale||unconfirmed?"REVALIDATE":e.kind==="UNTRUSTED_HINT"?"UNTRUSTED":e.kind==="LESSON"?"ADVISORY":"CURRENT_DECLARATION";
 results.push({id:e.id,topic:e.topic,kind:e.kind,state,reason:future?"FUTURE_DATE":expired?"EXPIRED":stale?"SOURCE_CHANGED":unconfirmed?"DECISION_NOT_CURRENT":state,canGrantAuthority:false});
 }
 const currentByTopic=new Map();for(const e of entries){if(e.kind!=="OWNER_DECISION"||!results.some(r=>r.id===e.id&&r.state==="CURRENT_DECLARATION"))continue;if(!currentByTopic.has(e.topic))currentByTopic.set(e.topic,new Set());currentByTopic.get(e.topic).add(e.summary)}
 for(const r of results)if(r.kind==="OWNER_DECISION"&&r.state==="CURRENT_DECLARATION"&&currentByTopic.get(r.topic)?.size>1){r.state="REVALIDATE";r.reason="DECISION_CONFLICT"}
 return {status:results.some(r=>r.state==="REVALIDATE")?"REVIEW_REQUIRED":"RECALL_PROJECTED",entries:results,executionAuthorized:false};
}

function buildHandoff(input){
 if(!input||typeof input!=="object")return {status:"REVIEW_REQUIRED",issues:["INVALID_INPUT"]};
 const issues=[];for(const k of ["mainBaseSha","featureHead","tree"])if(!gitHash(input[k]))issues.push("INVALID_"+k);
 if(!stableId(input.taskId)||!stableId(input.nextTaskId))issues.push("INVALID_TASK");
 if(!["GITHUB_ONLY","LOCAL","IDE","OTHER"].includes(input.profile))issues.push("INVALID_PROFILE");
 if(!["CLEAN","DIRTY","UNKNOWN"].includes(input.worktree)||!["PUBLISHED","UNPUBLISHED","UNKNOWN"].includes(input.remoteState)||!["ACTIVE","RELEASED","UNKNOWN"].includes(input.ownership))issues.push("INVALID_STATE");
 if(!date(input.observedAt))issues.push("INVALID_TIME");
 if(!Array.isArray(input.tests)||input.tests.length>2000||input.tests.some(t=>!t||!stableId(t.id)||!["VERIFIED","FAILED","NOT_RUN","BLOCKED"].includes(t.verdict)||!["FIXTURE","SIMULATION","LOCAL_EXECUTION","RECORDED_LIVE","LIVE_WRITE","NONE"].includes(t.origin)||((t.verdict==="NOT_RUN")!==(t.origin==="NONE"))||t.verdict==="VERIFIED"&&(!gitHash(t.sourceSha)||t.sourceSha!==input.featureHead)||typeof t.reason!=="string"||!t.reason.trim()||t.reason.length>1000))issues.push("INVALID_TEST_RECORD");
 if(Array.isArray(input.tests)&&input.tests.length<=2000){const ids=new Set();for(const t of input.tests){if(!t||!stableId(t.id))continue;if(ids.has(t.id)){issues.push("DUPLICATE_TEST_ID");break;}ids.add(t.id);}}
 if(!Array.isArray(input.blockers)||input.blockers.length>100||input.blockers.some(x=>!stableId(x)))issues.push("INVALID_BLOCKERS");
 if(!Array.isArray(input.repairFingerprints)||input.repairFingerprints.length>20||!input.repairFingerprints.every(digest))issues.push("INVALID_REPAIR_FINGERPRINTS");
 if(input.navigation!==undefined&&(!Array.isArray(input.navigation)||input.navigation.length>100||!input.navigation.every(safePath)))issues.push("INVALID_NAVIGATION");
 if(issues.length)return {status:"REVIEW_REQUIRED",issues,executionAuthorized:false};
 const warnings=[];if(input.worktree!=="CLEAN")warnings.push("WORKTREE_NOT_CONFIRMED_CLEAN");if(input.remoteState!=="PUBLISHED")warnings.push("REMOTE_NOT_CONFIRMED");if(input.ownership!=="RELEASED")warnings.push("WRITER_RELEASE_NOT_CONFIRMED");if(!input.tests.length||input.tests.some(t=>t.verdict!=="VERIFIED"))warnings.push("OPEN_TESTS");
 return {status:"HANDOFF_PROJECTED",taskId:input.taskId,nextTaskId:input.nextTaskId,mainBaseSha:input.mainBaseSha,featureHead:input.featureHead,tree:input.tree,profile:input.profile,worktree:input.worktree,remoteState:input.remoteState,ownership:input.ownership,observedAt:input.observedAt,tests:input.tests.map(t=>({id:t.id,verdict:t.verdict,origin:t.origin,sourceSha:t.sourceSha||null,reason:t.reason})),blockers:[...input.blockers],repairFingerprints:[...input.repairFingerprints],navigation:(input.navigation||[]).map(path=>({path,advisory:true})),warnings,authority:"DECLARED_INPUT_ONLY",independentQA:"NOT_VERIFIED",release:"NOT_VERIFIED",executionAuthorized:false};
}

function planHealth(report,locale="en"){
 const tr=locale==="tr",T=(a,b)=>tr?b:a;
 if(!report||!Array.isArray(report.issues)||!Array.isArray(report.il))return {status:"REVIEW_REQUIRED",nextAction:T("Read a valid local plan first.","Önce geçerli bir yerel plan oku."),executionAuthorized:false};
 const tasks=Array.isArray(report.tasks)?report.tasks:[],open=tasks.filter(t=>!["PASS","N/A"].includes(t.state)),classifications={};
 for(const lock of report.il)classifications[lock.classification]=(classifications[lock.classification]||0)+1;
 const hasIssues=report.issues.length>0||report.status!=="NO_MECHANICAL_FINDINGS";const nextAction=hasIssues?T("Review findings and verify scope and actual evidence before changing affected work.","Bulguları incele, etkilenen işi değiştirmeden kapsamı ve fiili kanıtı doğrula."):open.length?T("Review dependencies, Phase-0 authority and snapshot for the next open task; this report cannot authorize execution.","Sıradaki açık görev için bağımlılık, Phase-0 yetkisi ve snapshot'ı incele; rapor icra yetkisi vermez."):T("Reconcile independent QA and actual release evidence; no automatic closure.","Bağımsız QA ve fiili yayın kanıtını uzlaştır; otomatik kapanış yok.");
 return {status:hasIssues?"REVIEW_REQUIRED":"DIAGNOSTIC_ONLY",risk:report.risk?.level??null,counts:{tasks:tasks.length,open:open.length,findings:report.issues.length},classifications,issues:report.issues.map(x=>({code:x.code,location:x.path||("line "+x.line)})),nextAction,nextTaskCandidate:open[0]?.id??null,reason:T("Diagnostics are advisory; unknown metrics and external evidence remain unverified.","Teşhis danışma amaçlıdır; bilinmeyen metrikler ve harici kanıt doğrulanmamıştır."),performance:null,independentQA:"NOT_VERIFIED",executionAuthorized:false};
}

function installationPreview(sourceKind,locale,sourceProblems,entries){
 if(!["SOURCE_CHECKOUT","PACKAGE_OR_REDUCED","UNKNOWN"].includes(sourceKind)||!["en","tr"].includes(locale)||!Array.isArray(sourceProblems)||!Array.isArray(entries)||entries.some(e=>!safePath(e.path)||!["file","directory"].includes(e.kind)||!["MISSING","PRESENT","INVALID","UNAVAILABLE"].includes(e.state)))return {status:"REVIEW_REQUIRED",writes:[]};
 const invalid=entries.some(e=>["INVALID","UNAVAILABLE"].includes(e.state));return {status:invalid||sourceProblems.length?"REVIEW_REQUIRED":"STRUCTURAL_PREVIEW",sourceKind,locale,requiredEntries:entries.map(e=>({...e,action:e.state==="PRESENT"?(e.kind==="file"?"POTENTIAL_COLLISION_REVIEW":"PRESERVE_DIRECTORY"):e.state==="MISSING"?"EXPECTED_CREATE":"REVIEW"})),sourceProblems,coverage:"FIXED_REQUIRED_CONTRACT_ONLY",writes:[],backup:{location:".agentos-backups/",scope:"COLLISION_BACKUP_ONLY",snapshotRequired:true,automaticRollback:false},developmentPlanCopy:"NOT_INSPECTED",actualInstallerOutcome:"NOT_RUN",executionAuthorized:false};
}

module.exports = { assessMemory, buildHandoff, planHealth, installationPreview };
