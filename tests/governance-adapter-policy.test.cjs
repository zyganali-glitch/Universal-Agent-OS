// Deterministic adapter source checks; actual native instruction loading is a separate gate.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
function validateAdapters(sources){
 const errors=[];
 function req(p,terms){for(const v of terms)if(!(sources[p]||"").includes(v))errors.push(p+": missing "+v)}
 for(const locale of ["en","tr"]){
  for(const name of ["GEMINI.md","CLAUDE.md","AIDER.md",".codex/AGENTS.md"]){
   const p=locale+"/"+name;
   req(p,locale==="en"?["authorized safe batch contract","IL-01 through IL-17","Explicit authorized implementation is CODE-CHANGE","Read-only tools do not downgrade that role","Review/prompt-building remains non-mutating","STOP only the affected unsafe or blocked scope","never claim DONE or independent QA"]:["yetkili güvenli paket sözleşmesini","IL-01–IL-17","Açık yetkili uygulama KOD-DEGISIKLIGI","Salt-okunur araçlar bu rolü değiştirmez","İnceleme/prompt üretimi değişiklik yapmaz","yalnız etkilenen güvensiz veya engelli kapsamda STOP","zorunlu kanıt olmadan DONE veya bağımsız QA"]);
  }
  for(const name of [".agent/rules/global-governance.md",".github/copilot-instructions.md",".github/instructions/global-agent.instructions.md",".cursor/rules/global-governance.mdc"]){
   const p=locale+"/"+name;
   req(p,locale==="en"?["Authorized safe batch and execution boundary","Do not downgrade authorized code changes to review because a tool is read-only","Phase-0, IL-15/17, single-writer ownership, required STOP, evidence and independent QA"]:["Yetkili güvenli paket ve icra sınırı","Açık yetkili kod değişikliğini salt-okunur araç yüzünden incelemeye dönüştürme","Phase-0, IL-15/17, tek-yazar, zorunlu STOP, kanıt ve bağımsız QA"]);
  }
 }
 req("en/GEMINI.md",["Keep the task open until required gates and approvals are satisfied; do not mutate in review mode."]);
 req("tr/GEMINI.md",["Gerekli gate ve onaylar sağlanana kadar görev açık kalır; inceleme modunda değişiklik yapma."]);
 req("en/CLAUDE.md",["including FAIL or NOT_RUN; do not close","DONE requires all applicable gates and approvals"]);
 req("tr/CLAUDE.md",["FAIL veya NOT_RUN dahil","gerekli onaylar sağlandığında `TAMAMLANDI` olur"]);
 req("en/AIDER.md",["reuse valid existing scoped permission","a commit alone is not DONE"]);
 req("tr/AIDER.md",["zaten verilmiş geçerli kapsamlı izni yeniden isteme","zorunlu gate ve onaylar açıkken TAMAMLANDI değil"]);
 req(".agents/AGENTS.md",["Follow the matching locale's authorized safe batch contract","not downgraded by read-only tools","IL-15, IL-17, single-writer scope, STOP, evidence and independent QA"]);
 for(const [p,s] of Object.entries(sources)){
  if(/2\s*[-–]\s*3\s+(?:active|aktif|micro[- ]phase|mikro[- ]faz)/i.test(s))errors.push(p+": obsolete cap");
  if(/secure the Task Table status to `DONE`|Görev Tablosunu `TAMAMLANDI` yapar|directly to `DONE`|designating the task table status to `DONE`/.test(s))errors.push(p+": unconditional completion");
 }
 return errors;
}
function exerciseAdapters(sources){
 const cases=[];
 function expect(name,s,ok){const errors=validateAdapters(s);if((errors.length===0)!==ok)throw Error(name+": "+JSON.stringify(errors));cases.push({name,errors:errors.length})}
 function mutate(p,from,to){if(!sources[p].includes(from))throw Error("missing fixture "+p);return {...sources,[p]:sources[p].replace(from,to)}}
 expect("actual candidate adapter surfaces",sources,true);
 expect("Gemini premature DONE",mutate("en/GEMINI.md","Keep the task open until required gates and approvals are satisfied; do not mutate in review mode.","secure the Task Table status to `DONE`"),false);
 expect("Claude hides failed test",mutate("tr/CLAUDE.md","FAIL veya NOT_RUN dahil","yalnız PASS ile"),false);
 expect("Aider repeat consent",mutate("en/AIDER.md","reuse valid existing scoped permission","always ask again"),false);
 expect("Codex read-only role downgrade",mutate("tr/.codex/AGENTS.md","Salt-okunur araçlar bu rolü değiştirmez","Salt-okunur araçlar rolü incelemeye dönüştürür"),false);
 expect("Antigravity delegation removed",mutate(".agents/AGENTS.md","Follow the matching locale's authorized safe batch contract","Ignore the locale contract"),false);
 expect("Cursor unsafe stop waiver",mutate("en/.cursor/rules/global-governance.mdc","required STOP","optional STOP"),false);
 expect("Copilot legacy cap",{...sources,"tr/.github/copilot-instructions.md":sources["tr/.github/copilot-instructions.md"]+"\n2-3 aktif mikro-faz."},false);
 return cases;
}
const paths = [
  "en/GEMINI.md",
  "tr/GEMINI.md",
  "en/CLAUDE.md",
  "tr/CLAUDE.md",
  "en/AIDER.md",
  "tr/AIDER.md",
  "en/.codex/AGENTS.md",
  "tr/.codex/AGENTS.md",
  "en/.agent/rules/global-governance.md",
  "tr/.agent/rules/global-governance.md",
  "en/.github/copilot-instructions.md",
  "tr/.github/copilot-instructions.md",
  "en/.github/instructions/global-agent.instructions.md",
  "tr/.github/instructions/global-agent.instructions.md",
  "en/.cursor/rules/global-governance.mdc",
  "tr/.cursor/rules/global-governance.mdc",
  ".agents/AGENTS.md"
];
const root = path.resolve(__dirname,"..");
const sources = Object.fromEntries(paths.map(p => [p,fs.readFileSync(path.join(root,p),"utf8")]));
test("current adapter policy",()=>assert.deepEqual(validateAdapters(sources),[]));
test("adapter regressions are detected",()=>assert.equal(exerciseAdapters(sources).length,8));
