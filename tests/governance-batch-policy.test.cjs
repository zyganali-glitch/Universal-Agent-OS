// Source-policy regression, not a claim of runtime enforcement or independent QA.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
function groups(){return {en:["en/AGENTS.md","en/AGENT_OS_RULES.md","en/AGENT_OS_PLAN_TEMPLATE.md","examples/minimal-saas/AGENTS.md","examples/minimal-saas/AGENT_OS_RULES.md","examples/minimal-saas/AGENT_OS_PLAN_TEMPLATE.md"],tr:["tr/AGENTS.md","tr/AGENT_OS_RULES.md","tr/AGENT_OS_PLAN_TEMPLATE.md"]}}
function validateCore(sources){
 const errors=[];
 function req(p,s,terms){for(const term of terms)if(!s.includes(term))errors.push(p+": missing "+term)}
 const keys={en:["Batch scope","Execution authority","Safe stop","Evidence and ownership","IL-15 planning readiness","IL-17 snapshot"],tr:["Paket kapsamı","İcra yetkisi","Güvenli duruş","Kanıt ve sahiplik","IL-15 plan hazırlığı","IL-17 snapshot"]};
 const required={
 en:[
 ["explicitly authorized by the owner and active plan","normally 4-5 coherent tasks within one phase","at most 5 per batch","at most 3 tasks per round","no padding, scope expansion, extra round, or phase-gate bypass","not a concurrency allowance"],
 ["Default to review only when implementation intent is absent or unclear","Explicit authorized implementation selects CODE-CHANGE","real code/config/test/doc changes","Phase-0, IL-15, IL-17 and required approvals","do not force another interview or micro-approval","remain non-mutating","does not make the executor read-only and cannot confer write permission"],
 ["STOP the affected action","missing permission/approval","failed mandatory gate","unresolved dependency","Continue only explicitly authorized independent work","A shared or phase-level blocker stops the whole affected scope","Do not bypass real gates"],
 ["One accountable writer","fallback-to-sequential","per-task evidence","Candidate delivery is not independent acceptance","a different non-executor assesses the full batch","no self-certification","no DONE/PASS while required gates or approvals remain open","NOT_RUN is not PASS","normally a full phase-closure review","Do not impose a separate independent QA pause","not unaffected authorized tasks","without a changed prerequisite"],
 ["ALL necessary child plans must be drafted and prioritized before coding","requirements, scope, dependencies, risks, approvals, tasks, acceptance criteria and test/evidence strategy","A title-only register or placeholders are not drafts","Later refinement strengthens already sufficient plans","newly discovered work returns to the roadmap","Fast-Track cannot waive IL-15, IL-16 or IL-17"],
 ["Before each new phase or child execution plan","recoverable snapshot or commit","preserve dirty/unpublished user changes","Never use destructive reset or overwrite","No snapshot evidence means the affected execution waits"]],
 tr:[
 ["Sahibin ve aktif planın açıkça yetkilendirdiği","normalde aynı fazda 4-5 uyumlu görev","paket başına en fazla 5","tur başına en fazla 3 görev","yapay görev, kapsam genişletme, ek tur veya faz kapısı atlama yoktur","eşzamanlı çalışma izni değildir"],
 ["Uygulama niyeti yoksa veya belirsizse varsayılan incelemedir","Açık yetkili uygulama KOD-DEGISIKLIGI","gerçek kod/yapılandırma/test/belge değişikliği","Phase-0, IL-15, IL-17 ve gerekli onaylar","yeni mülakat veya mikro-onay dayatma","ayrıca yetkilendirilmedikçe değişiklik yapmaz","yürütücüyü salt-okunur yapmaz ve yazma yetkisi veremez"],
 ["etkilenen işlem için STOP","Eksik izin/onay","başarısız zorunlu gate","çözülmemiş bağımlılık","açıkça yetkili bağımsız işlere devam et","Ortak veya faz düzeyindeki engel etkilenen kapsamın tamamını durdurur","Gerçek gate'leri"],
 ["tek sorumlu yazar","fallback-to-sequential","görev başına kanıt","Aday teslim bağımsız kabul değildir","yürütücü olmayan ayrı denetçi tüm paketi inceler","öz-onay","gerekli gate veya onaylar açıkken DONE/PASS yoktur","NOT_RUN, PASS değildir","normalde bütünsel faz kapanışında","ayrı bağımsız QA duruşu dayatma","etkilenmeyen yetkili görevleri engellemez","önkoşul değişmedikçe"],
 ["Gerekli TÜM alt planlar kodlamadan önce hazırlanıp önceliklendirilmelidir","gereksinimleri, kapsamı, bağımlılıkları, riskleri, onayları, görevleri, kabul ölçütlerini ve test/kanıt stratejisini","Yalnız başlık listesi veya yer tutucu taslak değildir","Sonraki ayrıntılandırma zaten yeterli olan planları","keşfedilen yeni iş icradan önce ana yol haritasına","Fast-Track, IL-15, IL-16 veya IL-17'yi kaldıramaz"],
 ["Her yeni faz veya alt yürütme planı öncesinde","geri yüklenebilir snapshot'ını veya commit'ini","kaydedilmemiş/yayımlanmamış kullanıcı değişikliklerini koru","Yıkıcı reset veya üzerine yazmayı","Snapshot kanıtı yoksa etkilenen icra bekler"]]};
 for(const [lang,paths] of Object.entries(groups())){
  let canonical;
  for(const p of paths){
   const s=sources[p]||"";
   const lines=keys[lang].map(k=>{const m=s.split("\n").filter(l=>l.startsWith("- **"+k+":**"));if(m.length!==1)errors.push(p+": missing/duplicate "+k);return m[0]||""});
   lines.forEach((l,i)=>req(p+" / "+keys[lang][i],l,required[lang][i]));
   const block=lines.join("\n");if(canonical===undefined)canonical=block;else if(canonical!==block)errors.push(p+": locale contract drift");
   if(/\/AGENT_OS_(?:RULES|PLAN_TEMPLATE)\.md$/.test(p)){
    const registry=s.split(/\n### (?:0\.2|Authorized safe batch contract|Yetkili güvenli paket sözleşmesi)/)[0];
    const ids=[...registry.matchAll(/^(?:- )?(?:\*\*)?IL-(\d{2})(?=[ :*])/gm)].map(m=>Number(m[1]));
    if(ids.join(",")!==Array.from({length:17},(_,i)=>i+1).join(","))errors.push(p+": invalid registry "+ids.join(","));
   }
  }
 }
 for(const [p,s] of Object.entries(sources))if(/2\s*[-–]\s*3\s+(?:active|aktif|micro[- ]phase|mikro[- ]faz)/i.test(s))errors.push(p+": obsolete cap");
 req("AGENTS.md",sources["AGENTS.md"]||"",["maximum 5 per batch, 3 per round","read-only tools do not change the executor's authorized role","IL-09 (Status rollback protocol)","IL-10 (Cross-table parity audit)","Fast-Track does NOT bypass IL-15, IL-16 or IL-17"]);
 for(const p of ["en/.agent/workflows/continue.md","en/.agent/skills/global-governance/SKILL.md"])req(p,sources[p]||"",["4-5 coherent tasks","at most 5 per batch and 3 per round","Read-only tools do not downgrade that role","never claim DONE or independent QA"]);
 for(const p of ["tr/.agent/workflows/devam.md","tr/.agent/skills/global-governance/SKILL.md"])req(p,sources[p]||"",["4-5 uyumlu görev","paket başına en fazla 5","tur başına en fazla 3","Salt-okunur araçlar bu rolü değiştirmez","zorunlu kanıt olmadan DONE veya bağımsız QA"]);
 req("en bootstrap",sources["en/.agent/workflows/session-bootstrap.md"]||"",["ALL necessary child plans are drafted","A title register is not a plan","Reuse valid existing decisions and approvals"]);
 req("tr bootstrap",sources["tr/.agent/workflows/session-bootstrap.md"]||"",["gerekli TÜM alt planlar","Başlık listesi plan değildir","geçerli mevcut karar ve onayları yeniden kullan"]);
 return errors;
}
function exerciseCore(sources){
 const results=[];const {en,tr}=groups();
 function expect(name,s,ok){const errors=validateCore(s);if((errors.length===0)!==ok)throw Error(name+": "+JSON.stringify(errors));results.push({name,errors:errors.length})}
 function mutate(paths,from,to){const s={...sources};for(const p of paths){if(!s[p].includes(from))throw Error("fixture missing: "+p+" "+from);s[p]=s[p].replace(from,to)}return s}
 expect("actual candidate source",sources,true);
 expect("locale surface drift",mutate(["en/AGENTS.md"],"at most 5 per batch","at most 6 per batch"),false);
 expect("coordinated EN batch widening",mutate(en,"at most 5 per batch","at most 6 per batch"),false);
 expect("coordinated TR batch widening",mutate(tr,"paket başına en fazla 5","paket başına en fazla 6"),false);
 expect("review-only downgrade",mutate(en,"does not make the executor read-only and cannot confer write permission","forces the executor into read-only mode"),false);
 expect("write authority escalation",mutate(tr,"yazma yetkisi veremez","yazma yetkisi verebilir"),false);
 expect("unaffected work permission loss",mutate(en,"Continue only explicitly authorized independent work","Stop every unrelated task"),false);
 expect("unsafe gate bypass",mutate(tr,"Ortak veya faz düzeyindeki engel etkilenen kapsamın tamamını durdurur","Faz engelleri yok sayılabilir"),false);
 expect("self-certification",mutate(en,"a different non-executor assesses the full batch","the executor independently approves the full batch"),false);
 expect("NOT_RUN promoted",mutate(tr,"NOT_RUN, PASS değildir","NOT_RUN, PASS sayılır"),false);
 expect("title-only planning",mutate(en,"A title-only register or placeholders are not drafts","A title-only register is sufficient"),false);
 expect("deferred child planning",mutate(tr,"Gerekli TÜM alt planlar kodlamadan önce hazırlanıp önceliklendirilmelidir","Alt planlar kodlama sonrasında hazırlanabilir"),false);
 expect("snapshot waiver",mutate(en,"No snapshot evidence means the affected execution waits","Snapshot is optional"),false);
 expect("destructive rollback",mutate(tr,"Yıkıcı reset veya üzerine yazmayı bunun yerine kullanma","Yıkıcı reset ile geri dön"),false);
 expect("registry omission",mutate(["en/AGENT_OS_RULES.md"],"- IL-17 Snapshot Lock\n",""),false);
 expect("registry renumbering",mutate(["tr/AGENT_OS_PLAN_TEMPLATE.md"],"- **IL-17** Anlık Görüntü Kilidi","- **IL-18** Anlık Görüntü Kilidi"),false);
 expect("legacy workflow cap",{...sources,"en/.agent/workflows/continue.md":sources["en/.agent/workflows/continue.md"]+"\n- Maximum 2-3 active micro-phases."},false);
 expect("legacy skill cap",{...sources,"tr/.agent/skills/global-governance/SKILL.md":sources["tr/.agent/skills/global-governance/SKILL.md"]+"\n- Maksimum 2-3 aktif mikro-faz."},false);
 expect("bootstrap plan readiness removed",mutate(["en/.agent/workflows/session-bootstrap.md"],"A title register is not a plan","A title register is a plan"),false);
 expect("automatic QA after every round",mutate(en,"Do not impose a separate independent QA pause","Impose a separate independent QA pause"),false);
 expect("TR unaffected work blocked",mutate(tr,"etkilenmeyen yetkili görevleri engellemez","etkilenmeyen yetkili görevleri engeller"),false);
 expect("phase QA erased",mutate(en,"normally a full phase-closure review","never a phase-closure review"),false);
 return results;
}
const corePaths = [
  "AGENTS.md",
  "en/AGENTS.md",
  "tr/AGENTS.md",
  "en/AGENT_OS_RULES.md",
  "tr/AGENT_OS_RULES.md",
  "en/AGENT_OS_PLAN_TEMPLATE.md",
  "tr/AGENT_OS_PLAN_TEMPLATE.md",
  "examples/minimal-saas/AGENTS.md",
  "examples/minimal-saas/AGENT_OS_RULES.md",
  "examples/minimal-saas/AGENT_OS_PLAN_TEMPLATE.md",
  "en/.agent/workflows/continue.md",
  "tr/.agent/workflows/devam.md",
  "en/.agent/skills/global-governance/SKILL.md",
  "tr/.agent/skills/global-governance/SKILL.md",
  "en/.agent/workflows/session-bootstrap.md",
  "tr/.agent/workflows/session-bootstrap.md"
];
const root = path.resolve(__dirname, "..");
const sources = Object.fromEntries(corePaths.map(p => [p, fs.readFileSync(path.join(root,p),"utf8").replace(/\r\n/g,"\n")]));
test("current source governance contract", () => assert.deepEqual(validateCore(sources), []));
test("source policy mutations are rejected", () => assert.equal(exerciseCore(sources).length, 22));
