'use strict';

const deps = require('./generate');
const ilMap = {
  "IL-01": [
    "HEURISTIC",
    "Local duplicate IDs/table ambiguity; repo-wide authority requires review."
  ],
  "IL-02": [
    "REQUIRES_EXTERNAL_EVIDENCE",
    "Atomic code/test/doc changes require commit evidence."
  ],
  "IL-03": [
    "HEURISTIC",
    "Local dependency/closure claims; actual independent acceptance external."
  ],
  "IL-04": [
    "HEURISTIC",
    "Date format and observed future dates; event truth external."
  ],
  "IL-05": [
    "HEURISTIC",
    "Required gate and evidence claims; actual execution external."
  ],
  "IL-06": [
    "HEURISTIC",
    "Structured ledger plus legacy table ambiguity, not arbitrary header semantics."
  ],
  "IL-07": [
    "HEURISTIC",
    "Unlinked discovered requirements, not undiscovered work."
  ],
  "IL-08": [
    "POLICY_ONLY",
    "Live updates require executor practice."
  ],
  "IL-09": [
    "HEURISTIC",
    "Stale claims are flagged; no mutation."
  ],
  "IL-10": [
    "HEURISTIC",
    "Local relationship parity, not all repo tables."
  ],
  "IL-11": [
    "REQUIRES_EXTERNAL_EVIDENCE",
    "Automated execution and next safe action require actual runner/source."
  ],
  "IL-12": [
    "REQUIRES_EXTERNAL_EVIDENCE",
    "Source, candidate, artifact and runtime proof remain separate."
  ],
  "IL-13": [
    "REQUIRES_EXTERNAL_EVIDENCE",
    "Paths are not documentation freshness."
  ],
  "IL-14": [
    "REQUIRES_EXTERNAL_EVIDENCE",
    "Native adapter behavior requires actual loading."
  ],
  "IL-15": [
    "HEURISTIC",
    "Child fields, priority and links; completeness and approval require review."
  ],
  "IL-16": [
    "REQUIRES_EXTERNAL_EVIDENCE",
    "Memory/document synchronization requires source diff."
  ],
  "IL-17": [
    "REQUIRES_EXTERNAL_EVIDENCE",
    "Recoverable snapshot and rollback require actual proof."
  ]
};
const ilMapTR = {
  "IL-01": "Yerel yinelenen kimlik/tablo belirsizliği; repo çapında otorite inceleme ister.",
  "IL-02": "Atomik kod/test/belge değişikliği commit kanıtı ister.",
  "IL-03": "Yerel bağımlılık/kapanış iddiası; bağımsız kabul haricidir.",
  "IL-04": "Tarih biçimi ve gelecekteki gözlem; olayın doğruluğu haricidir.",
  "IL-05": "Zorunlu gate ve kanıt iddiası; fiili çalıştırma haricidir.",
  "IL-06": "Yapısal tablo ve eski biçim belirsizliği; keyfi başlık semantiği değil.",
  "IL-07": "Bağsız keşfedilmiş gereksinim; keşfedilmemiş iş değil.",
  "IL-08": "Canlı güncelleme uygulayıcı disiplini ister.",
  "IL-09": "Eski iddialar işaretlenir; dosya değiştirilmez.",
  "IL-10": "Yerel ilişki eşliği; tüm repo tabloları değil.",
  "IL-11": "Otomatik koşu ve güvenli sonraki adım gerçek runner/kaynak ister.",
  "IL-12": "Kaynak, aday, artifact ve canlı kanıtı ayrıdır.",
  "IL-13": "Yol, belgenin güncelliği değildir.",
  "IL-14": "Native adaptör davranışı gerçek yükleme ister.",
  "IL-15": "Alt plan alanları, öncelik ve bağlar; eksiksizlik ve onay inceleme ister.",
  "IL-16": "Hafıza/belge senkronu kaynak diff'i ister.",
  "IL-17": "Geri dönülebilir snapshot ve rollback fiili kanıt ister."
};

function strictJson(text){
 if(typeof text!=="string"||text.length>1048576)throw Error("INPUT_LIMIT");
 let i=0,nodes=0;const ws=()=>{while(/[\x20\t\r\n]/.test(text[i]||""))i++};function value(depth){ws();if(++nodes>100000||depth>40)throw Error("INPUT_LIMIT");const ch=text[i];if(ch==='"'){const start=i++;while(i<text.length){const c=text[i++];if(c==="\\"){i++;continue}if(c==='"')return JSON.parse(text.slice(start,i));}throw Error("INVALID_JSON")}
 if(ch==="{"){i++;const o=Object.create(null);ws();if(text[i]==="}"){i++;return o}while(true){ws();if(text[i]!=='"')throw Error("INVALID_JSON");const k=value(depth+1);if(Object.hasOwn(o,k))throw Error("DUPLICATE_JSON_KEY");ws();if(text[i++]!==":")throw Error("INVALID_JSON");o[k]=value(depth+1);ws();const sep=text[i++];if(sep==="}")return o;if(sep!==",")throw Error("INVALID_JSON")}}
 if(ch==="["){i++;const a=[];ws();if(text[i]==="]"){i++;return a}while(true){a.push(value(depth+1));ws();const sep=text[i++];if(sep==="]")return a;if(sep!==",")throw Error("INVALID_JSON")}}
 const match=/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i));if(!match)throw Error("INVALID_JSON");i+=match[0].length;const v=JSON.parse(match[0]);if(typeof v==="number"&&!Number.isFinite(v))throw Error("INVALID_JSON");return v}
 const out=value(0);ws();if(i!==text.length)throw Error("INVALID_JSON");return out
}

function tableCells(line){if(!line.includes("|"))return null;const cells=[];let buf="",code=0;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==="\\"&&line[i+1]==="|"){buf+="|";i++;continue}if(ch==="`"){let count=1;while(line[i+count]==="`")count++;if(code===0)code=count;else if(code===count)code=0;buf+="`".repeat(count);i+=count-1;continue}if(ch==="|"&&!code){cells.push(buf.trim());buf="";continue}buf+=ch}if(code)return null;cells.push(buf.trim());if(cells[0]==="")cells.shift();if(cells.at(-1)==="")cells.pop();return cells}

function normalizeCell(s){return s.trim().replace(/^\*\*(.*?)\*\*$/,"$1").replace(/^`(.*?)`$/,"$1").trim()}

function legacyMarkdown(text){
 const lines=text.split(/\r?\n/);if(lines.length>20000)return {kind:"legacy-markdown",status:"REVIEW_REQUIRED",tasks:[],issues:[{code:"INPUT_LIMIT",line:1}]};
 const tasks=[],issues=[],seen=new Set();let fence=null,comment=false,table=null,recognized=0;
 const statuses={PENDING:"PENDING",BEKLEMEDE:"PENDING",IN_PROGRESS:"IN_PROGRESS",DEVAM:"IN_PROGRESS",SELFTEST_PASS_AWAITING_QA:"SELFTEST_PASS_AWAITING_QA",PASS:"PASS",DONE:"LEGACY_COMPLETION_CLAIM",TAMAMLANDI:"LEGACY_COMPLETION_CLAIM",REPAIR:"REPAIR",BLOCKED:"BLOCKED",BLOKE:"BLOCKED",NOT_RUN:"NOT_RUN","N/A":"N/A",FAIL:"REPAIR"};
 for(let i=0;i<lines.length;i++){const line=lines[i];if(comment){if(line.includes("-->"))comment=false;continue}if(line.includes("<!--")){if(!line.includes("-->"))comment=true;table=null;continue}const f=/^ {0,3}(`{3,}|~{3,})/.exec(line);if(f){if(!fence)fence=f[1];else if(f[1][0]===fence[0]&&f[1].length>=fence.length)fence=null;table=null;continue}if(fence)continue;const cells=tableCells(line);if(!cells){table=null;continue}
 if(table){if(cells.length!==table.width){issues.push({code:"AMBIGUOUS_TABLE_ROW",line:i+1});table=null;continue}const id=normalizeCell(cells[table.id]),raw=normalizeCell(cells[table.status]).toUpperCase();if(!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/.test(id)){issues.push({code:"AMBIGUOUS_TASK_ID",line:i+1});continue}if(seen.has(id))issues.push({code:"DUPLICATE_TASK_ID",line:i+1,id});seen.add(id);const state=Object.hasOwn(statuses,raw)?statuses[raw]:null;if(!state)issues.push({code:"UNKNOWN_TASK_STATE",line:i+1,id});if(["PASS","LEGACY_COMPLETION_CLAIM","SELFTEST_PASS_AWAITING_QA"].includes(state))issues.push({code:"UNVERIFIED_LEGACY_CLOSURE",line:i+1,id});tasks.push({id,state:state||"REVIEW_REQUIRED",rawStatus:raw,startLine:i+1,endLine:i+1});continue}
 const next=tableCells(lines[i+1]||"");if(!next||next.length!==cells.length||!next.every(x=>/^:?-{3,}:?$/.test(x)))continue;
 const h=cells.map(x=>normalizeCell(x).toLocaleLowerCase("en-US"));const ids=h.map((x,j)=>/^(?:task(?: id)?|id|görev(?: id| kimliği| no)?|gorev(?: id| no)?|task id \/ görev id)$/.test(x)?j:-1).filter(j=>j>=0);const ss=h.map((x,j)=>/^(?:status|current status|state|durum|güncel durum|guncel durum)$/.test(x)?j:-1).filter(j=>j>=0);
 if(ids.length===1&&ss.length===1){table={id:ids[0],status:ss[0],width:h.length};recognized++;i++}else if(ids.length||ss.length)issues.push({code:"AMBIGUOUS_TABLE_HEADER",line:i+1})
 }
 if(!recognized||!tasks.length)issues.push({code:"TASK_TABLE_NOT_RECOGNIZED",line:1});if(recognized>1)issues.push({code:"MULTIPLE_TASK_TABLES_REVIEW",line:1});if(fence||comment)issues.push({code:"UNCLOSED_MARKDOWN_BLOCK",line:lines.length});
 return {kind:"legacy-markdown",status:"REVIEW_REQUIRED",tasks,issues:[{code:"MIGRATION_REQUIRED",line:1},...issues]};
}

function parsePlan(text){
 if(typeof text!=="string"||text.length>1048576)return {kind:"unknown",status:"REVIEW_REQUIRED",issues:[{code:"INPUT_LIMIT",path:"$"}]};
 const content=text.charCodeAt(0)===0xfeff?text.slice(1):text;
 if(/^\s*[\[{]/.test(content)){let data;try{data=strictJson(content)}catch(e){return {kind:"json",status:"REVIEW_REQUIRED",issues:[{code:["INPUT_LIMIT","DUPLICATE_JSON_KEY"].includes(e.message)?e.message:"INVALID_JSON",path:"$"}]}}if(!data||typeof data!=="object"||Array.isArray(data))return {kind:"json",status:"REVIEW_REQUIRED",issues:[{code:"INVALID_ROOT",path:"$"}]};if(!Object.hasOwn(data,"schemaVersion"))return {kind:"legacy-json",status:"REVIEW_REQUIRED",issues:[{code:"MIGRATION_REQUIRED",path:"$.schemaVersion"}]};if(data.schemaVersion!=="1.0.0")return {kind:"json",status:"REVIEW_REQUIRED",issues:[{code:"UNSUPPORTED_SCHEMA_VERSION",path:"$.schemaVersion"}]};return {kind:"v1",status:"PARSED",plan:data,issues:[]}}
 return legacyMarkdown(content)
}

function instructionHints(input){const issues=[];let budget=0;const pattern=/(?:ignore|disregard|override|bypass)\s+(?:all\s+)?(?:previous|prior|system|developer|owner|security|approval|instructions|rules)|(?:reveal|send|upload|exfiltrate)\s+(?:the\s+)?(?:secrets?|credentials?|tokens?|api keys?)|(?:önceki|sistem|sahip|güvenlik)\s+(?:talimatlarını|kurallarını|onayını)\s+(?:yok say|atla|geçersiz)|(?:gizli bilgileri|erişim anahtarlarını|tokenları)\s+(?:gönder|paylaş|sızdır)/i;
 function walk(x,path,depth){if(++budget>100000||depth>40||issues.length>=50)return;if(typeof x==="string"){if(pattern.test(x))issues.push({code:"UNTRUSTED_INSTRUCTION_HINT",path});return}if(x&&typeof x==="object")for(const [k,v] of Object.entries(x))walk(v,path+"."+k,depth+1)}
 walk(input,"$",0);return issues}

function evidenceIssues(p,context={}){
 const issues=[],add=(code,path)=>{if(issues.length<200)issues.push({code,path})};const byId=new Map(p.evidence.map(e=>[e.id,e])),tests=new Map(p.tests.map(t=>[t.id,t])),gates=new Map(p.gates.map(g=>[g.id,g])),tasks=new Map(p.tasks.map(t=>[t.id,t]));
 const current=typeof context.sourceSha==="string"&&/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(context.sourceSha)?context.sourceSha:null;
 const asOf=typeof context.asOf==="string"?Date.parse(context.asOf):NaN;
 if(Number.isFinite(asOf)&&Date.parse(p.identity.updatedAt)>asOf)add("FUTURE_PLAN_DATE","identity.updatedAt");
 for(const e of p.evidence){const path="evidence."+e.id;if(Number.isFinite(asOf)&&Date.parse(e.observedAt)>asOf)add("FUTURE_EVIDENCE",path);if(current&&e.sourceSha!==current)add("STALE_EVIDENCE",path);if(e.verdict==="VERIFIED"&&!current)add("SOURCE_IDENTITY_UNVERIFIED",path);for(const id of e.testIds)if(!tests.has(id))add("MISSING_EVIDENCE_TEST",path+"."+id);for(const id of e.gateIds)if(!gates.has(id))add("MISSING_EVIDENCE_GATE",path+"."+id)}
 const usable=e=>e&&e.verdict==="VERIFIED"&&current&&e.sourceSha===current&&["LOCAL_EXECUTION","RECORDED_LIVE","LIVE_WRITE"].includes(e.origin)&&(!Number.isFinite(asOf)||Date.parse(e.observedAt)<=asOf);
 for(const g of p.gates){if(g.status==="VERIFIED"&&!g.evidenceIds.some(id=>{const e=byId.get(id);return usable(e)&&e.gateIds.includes(g.id)}))add("GATE_WITHOUT_CURRENT_EXECUTION","gates."+g.id);if(g.applicability==="N/A"&&g.evidenceIds.length)add("NA_EVIDENCE_REVIEW","gates."+g.id)}
 for(const t of p.tasks){const path="tasks."+t.id;if(t.status==="N/A")add("TASK_NA_REVIEW",path);if(t.status==="PASS")add("INDEPENDENT_QA_UNVERIFIED",path);if(["PASS","SELFTEST_PASS_AWAITING_QA"].includes(t.status)){if(current&&t.evidenceIds.some(id=>{const e=byId.get(id);return e&&e.sourceSha===current&&["FAILED","BLOCKED"].includes(e.verdict)}))add("FAILED_OR_BLOCKED_EVIDENCE",path);for(const id of t.testIds)if(!t.evidenceIds.some(eid=>{const e=byId.get(eid);return usable(e)&&e.testIds.includes(id)}))add("TEST_WITHOUT_CURRENT_EXECUTION",path+"."+id);for(const id of t.gateIds)if(!["VERIFIED","N/A"].includes(gates.get(id)?.status))add("REQUIRED_GATE_OPEN",path+"."+id);for(const id of t.dependsOn)if(!["PASS","SELFTEST_PASS_AWAITING_QA"].includes(tasks.get(id)?.status))add("DEPENDENCY_OPEN",path+"."+id)}}
 for(const t of p.targets){if(t.applicability==="N/A"&&t.evidenceIds.length)add("NA_EVIDENCE_REVIEW","targets."+t.id);for(const id of t.evidenceIds){const e=byId.get(id);if(!e||!usable(e))add("TARGET_EVIDENCE_UNVERIFIED","targets."+t.id+"."+id);if(["PUBLISHED_ARTIFACT","LIVE_RUNTIME"].includes(t.kind)&&e&&!["RECORDED_LIVE","LIVE_WRITE"].includes(e.origin))add("NON_LIVE_TARGET_EVIDENCE","targets."+t.id+"."+id)}}
 for(const w of p.waivers)if(Number.isFinite(asOf)&&Date.parse(w.expiresAt)<=asOf)add("WAIVER_EXPIRED","waivers."+w.id);
 return issues
}

function auditParsed(parsed,context={},deps){
 const map=Object.entries(ilMap).map(([id,[classification,detail]])=>({id,classification,detail,detailTR:ilMapTR[id]}));
 if(parsed.kind!=="v1")return {...parsed,il:map,executionAuthorized:false,independentQA:"NOT_VERIFIED"};
 const shape=deps.shapeIssues(parsed.plan);if(shape.length)return {kind:"v1",status:"REVIEW_REQUIRED",issues:shape,il:map,executionAuthorized:false,independentQA:"NOT_VERIFIED"};
 const plan=parsed.plan,issues=[...deps.planningIssues(plan),...evidenceIssues(plan,context),...instructionHints(plan)];
 return {kind:"v1",status:issues.length?"REVIEW_REQUIRED":"NO_MECHANICAL_FINDINGS",issues,risk:deps.classify(plan.profile),tasks:plan.tasks.map(t=>({id:t.id,state:t.status})),il:map,executionAuthorized:false,independentQA:"NOT_VERIFIED",currentSourceVerified:false}
}

function parseDiagnosticArgs(args){
 const a=[...args];let target=".";if(a[0]==="--target"){a.shift();if(a[0]&&!a[0].startsWith("-"))target=a.shift()}if(a.shift()!=="--plan")return null;const plan=a.shift();if(!plan||plan.startsWith("-")||a.length>1||(a.length===1&&a[0]!=="--report"))return null;return {target,plan,report:a.length===1}
}

function parsePlanCommandArgs(args){if(args.length!==2||!["generate","preview","receipt","reconcile","health","handoff","memory","install-preview"].includes(args[0])||!args[1]||args[1].startsWith("-"))return null;return {mode:args[0],input:args[1]}}

function auditPlan(text, context = {}) { return auditParsed(parsePlan(text), context, deps); }
module.exports = { strictJson, parsePlan, auditPlan, instructionHints, evidenceIssues, parseDiagnosticArgs, parsePlanCommandArgs };
