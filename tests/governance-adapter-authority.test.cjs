// Source contract only: this does not execute native agents or enforce runtime permissions.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const legacy = ["CLAUDE.md","GEMINI.md","AIDER.md",".cursorrules",".agentrules",".devinrules",".windsurfrules",".clinerules",".roorules",".openhands_instructions",".github/copilot-instructions.md"];
const native = [".agent/rules/global-governance.md",".codex/AGENTS.md",".cursor/rules/global-governance.mdc",".github/instructions/global-agent.instructions.md",".agent/workflows/session-bootstrap.md",".agent/skills/global-governance/SKILL.md"];
const authorityPaths = [...legacy,"AGENTS.md",".agents/AGENTS.md",
 ...["en","tr"].flatMap(l=>[...legacy,...native,"AGENTS.md","AGENT_OS_RULES.md"].map(p=>l+"/"+p)),
 "en/.agent/workflows/continue.md","tr/.agent/workflows/devam.md",
 "examples/minimal-saas/AGENTS.md","examples/minimal-saas/AGENT_OS_RULES.md"];
const terms = {
 en:["QA/REVIEW and prompt-building remain non-mutating, including plans, memory and adapters.",
 "Read-only baseline and alignment discovery is allowed before Phase-0; it grants no write authority.",
 "Explicit authorized implementation is CODE-CHANGE; a read-only tool does not downgrade that role or grant permission.",
 "Use permitted write tools only within the approved scope, after Phase-0, complete drafted and prioritized child plans (IL-15), recoverable snapshot (IL-17), and required approvals.",
 "IL-14 inspection is read-only; modernize only with existing scoped write authority and those prerequisites.",
 "Preserve single-writer, required STOP and independent QA boundaries; continue unaffected authorized work, record NOT_RUN, and never self-certify independent acceptance.",
 "IL-01 through IL-17"],
 tr:["QA/İNCELEME ve prompt üretimi plan, hafıza ve adaptörler dahil değişiklik yapmaz.",
 "Phase-0 öncesi salt-okunur baseline ve mutabakat keşfi yapılabilir; yazma yetkisi vermez.",
 "Açık yetkili uygulama KOD-DEGISIKLIGI modudur; salt-okunur araç bu rolü değiştirmez ve yazma yetkisi vermez.",
 "İzinli yazma araçlarını yalnız onaylı kapsamda, Phase-0, eksiksiz hazırlanıp önceliklendirilmiş alt planlar (IL-15), geri yüklenebilir snapshot (IL-17) ve gerekli onaylardan sonra kullan.",
 "IL-14 incelemesi salt-okunurdur; yalnız mevcut kapsamlı yazma yetkisi ve bu önkoşullarla modernize et.",
 "Tek-yazar, zorunlu STOP ve bağımsız QA sınırlarını koru; etkilenmeyen yetkili işe devam et, NOT_RUN kaydet ve bağımsız kabulü kendin verme.",
 "IL-01–IL-17"]
};
// Scan the entire document as well as the current contract: an appended correct
// paragraph must not hide a contradictory legacy instruction.
const conflicts = [
 /UPDATE this file first|MUST self-update the adapter file|update this file accordingly \(IL-14\)|kendini güncellemelidir|güncellemek zorundadır\*\*\./i,
 /IMMEDIATELY execute the smallest safe file edit|IMMEDIATELY manipulate the targeted file|Delivering concepts without code is outlawed/i,
 /CANNOT execute GIT\/BASH commands|onaylamadan GİT\/BASH işlemi yapamaz|NO CODING OR EXECUTION CAN START|HİÇBİR KODLAMA VEYA ÇALIŞTIRMA BAŞLAYAMAZ/i,
 /QA\/REVIEW.{0,50}(?:must|always) (?:edit|write|update)|QA\/İNCELEME.{0,50}(?:her zaman|mutlaka) (?:dosya değiştir|güncelle)/i,
 /read-only (?:tool|access).{0,40}(?:forces|requires).{0,30}(?:review|read-only)|salt-okunur araç.{0,30}incelemeye dönüştürür/i,
 /(?:IL-15|IL-17|approval|independent QA) (?:is|are) optional|skip (?:IL-15|IL-17|required approvals|independent QA)|(?:IL-15|IL-17|bağımsız QA) isteğe bağlı/i
];
function validateAuthority(sources, expectedPaths=authorityPaths) {
 const errors=[];
 for (const p of expectedPaths) {
  const s=sources[p]||"", lang=p.startsWith("tr/")?"tr":"en";
  const heading=lang==="tr"?"## İcra yetkisi sınırı":"## Execution authority boundary";
  const blocks=s.split(heading);
  if(blocks.length!==2)errors.push(p+": missing/duplicate authority boundary");
  const body=blocks[1]||"";
  for(const term of terms[lang])if(!body.includes(term))errors.push(p+": missing "+term);
  for(const pattern of conflicts)if(pattern.test(s))errors.push(p+": conflicting directive "+pattern);
  if(p.endsWith("AIDER.md")){
   const a=lang==="tr"?["salt-okunur Git/Bash keşfi","Uygulama komutları, yazma, commit, push"]:p==="AIDER.md"?["Read-only Git/Bash inspection","Implementation commands, writes, commits, pushes"]:["Read-only Git/Bash discovery","Implementation commands, writes, commits, pushes"];
   for(const term of a)if(!s.includes(term))errors.push(p+": missing Aider distinction "+term);
  }
 }
 return errors;
}
function exerciseAuthority(sources, expectedPaths=authorityPaths){
 const results=[];
 const expect=(name,s,ok)=>{const e=validateAuthority(s,expectedPaths);if((e.length===0)!==ok)throw Error(name+": "+JSON.stringify(e));results.push(name)};
 const alter=(p,from,to)=>{if(!sources[p].includes(from))throw Error("missing fixture "+p);return {...sources,[p]:sources[p].replace(from,to)}};
 const append=(p,line)=>({...sources,[p]:sources[p]+"\n"+line});
 expect("actual authority surfaces",sources,true);
 // Keep positive contract intact for injected contradictory directives.
 expect("QA unconditional edit",append("CLAUDE.md","QA/REVIEW must edit files."),false);
 expect("QA automatic IL-14 update",append(".agentrules","UPDATE this file first."),false);
 expect("read-only tool role downgrade",alter("en/.codex/AGENTS.md",terms.en[2],"Read-only tool forces review."),false);
 expect("pre-Phase-0 discovery blocked",append("en/AIDER.md","Aider CANNOT execute GIT/BASH commands before Phase-0."),false);
 expect("correct contract plus legacy conflict",append("GEMINI.md","IMMEDIATELY manipulate the targeted file."),false);
 expect("locale authority drift",alter("tr/.agentrules",terms.tr[0],"QA/İNCELEME mutlaka dosya değiştir."),false);
 expect("IL-15 bypass",append("en/.cursor/rules/global-governance.mdc","IL-15 is optional."),false);
 expect("IL-17 bypass",append("tr/.codex/AGENTS.md","IL-17 isteğe bağlı."),false);
 expect("approval boundary bypass",append(".roorules","skip required approvals"),false);
 expect("independent QA bypass",append("tr/.github/copilot-instructions.md","independent QA is optional"),false);
 return results;
}
const root = path.resolve(__dirname,"..");
const sources = Object.fromEntries(authorityPaths.map(p=>[p,fs.readFileSync(path.join(root,p),"utf8")]));
test("all root and locale adapter authority contracts",()=>assert.deepEqual(validateAuthority(sources),[]));
test("contradictory and missing authority rules are rejected",()=>assert.equal(exerciseAuthority(sources).length,11));
