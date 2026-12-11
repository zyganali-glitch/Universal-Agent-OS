// Development-only source boundary regression. Not an artifact or installer acceptance test.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
function validateBoundary(sources, paths) {
  const errors = [];
  const explicit = /^(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\/?$/;
  function checkEntries(label, entries) {
    if (!Array.isArray(entries) || !entries.length) { errors.push(label + ": missing explicit allowlist"); return; }
    for (const entry of entries) {
      if (typeof entry !== "string" || !explicit.test(entry) || entry.split("/").some(p => p === "." || p === "..") || /^plans(?:\/|$)/i.test(entry)) errors.push(label + ": unsafe entry " + String(entry));
    }
  }
  checkEntries("npm files", JSON.parse(sources["package.json"]).files);
  const declarations = [
    ["init-agent-os.sh", /(?:^|\n)SHARED_DIRECTORIES=\(([^)]*)\)/g, /(?:^|\n)SHARED_FILES=\(([^)]*)\)/g],
    ["init-agent-os.ps1", /(?:^|\n)\$SharedDirectories\s*=\s*@\(([^)]*)\)/g, /(?:^|\n)\$SharedFiles\s*=\s*@\(([^)]*)\)/g],
    ["extensions/vscode/src/extension.ts", /(?:^|\n)const SHARED_DIRECTORIES\s*=\s*\[([^\]]*)\]/g, /(?:^|\n)const SHARED_FILES\s*=\s*\[([^\]]*)\]/g],
    ["extensions/vscode/out/extension.js", /(?:^|\n)const SHARED_DIRECTORIES\s*=\s*\[([^\]]*)\]/g, /(?:^|\n)const SHARED_FILES\s*=\s*\[([^\]]*)\]/g]
  ];
  for (const [path, ...patterns] of declarations) {
    for (const pattern of patterns) {
      const matches = [...sources[path].matchAll(pattern)];
      if (matches.length !== 1) { errors.push(path + ": ambiguous or missing declaration"); continue; }
      const body = matches[0][1];
      const entries = [...body.matchAll(/(["'])([^"']*)\1/g)].map(m => m[2]);
      if (body.replace(/(["'])([^"']*)\1/g, "").replace(/[\s,]/g, "")) errors.push(path + ": dynamic/unrecognized declaration");
      checkEntries(path, entries);
    }
  }
  const forbidden = new Set(["plan_20261011_uaos_adaptive_governance_evolution.md","uaos_evolution_status.md"]);
  for (const path of paths) {
    const parts = path.toLowerCase().split("/");
    if (forbidden.has(parts.at(-1)) && !(parts.length === 2 && parts[0] === "plans")) errors.push("development-only file outside root plans/: " + path);
  }
  return errors;
}
function cases(sources, paths) {
  const proposed=paths.filter(p=>p!=="docs/UAOS_EVOLUTION_STATUS.md");
  if (!proposed.includes("plans/UAOS_EVOLUTION_STATUS.md")) proposed.push("plans/UAOS_EVOLUTION_STATUS.md");
  const results=[];
  function expect(name,s,p,good){const errs=validateBoundary(s,p);if((errs.length===0)!==good)throw Error(name+": "+JSON.stringify(errs));results.push({name,errors:errs});}
  expect("proposed explicit source boundary",sources,proposed,true);
  expect("status in copied docs",sources,[...proposed,"docs/UAOS_EVOLUTION_STATUS.md"],false);
  expect("master plan copied under extension",sources,[...proposed,"extensions/vscode/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md"],false);
  expect("master plan copied under locale",sources,[...proposed,"tr/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md"],false);
  for(const entry of ["plans/","**/*",".","../plans","PLANS/"]) {const pkg=JSON.parse(sources["package.json"]);pkg.files.push(entry);expect("npm rejects "+entry,{...sources,"package.json":JSON.stringify(pkg)},proposed,false);}
  const pkg=JSON.parse(sources["package.json"]);delete pkg.files;expect("npm rejects missing files",{...sources,"package.json":JSON.stringify(pkg)},proposed,false);
  for(const path of ["init-agent-os.sh","init-agent-os.ps1","extensions/vscode/src/extension.ts","extensions/vscode/out/extension.js"]){expect(path+" rejects plan copy",{...sources,[path]:sources[path].replace(/(["'])docs\1/, "$1plans$1")},proposed,false); }
  expect("legitimate example plans remain",sources,[...proposed,"examples/minimal-saas/plans/ordinary.md"],true);
  return results;
}
const root = path.resolve(__dirname, "..");
const sourcePaths = ["package.json","init-agent-os.sh","init-agent-os.ps1","extensions/vscode/src/extension.ts","extensions/vscode/out/extension.js"];
const sources = Object.fromEntries(sourcePaths.map(p => [p, fs.readFileSync(path.join(root,p),"utf8")]));
const paths = execFileSync("git",["ls-files","-z"],{cwd:root,encoding:"utf8"}).split("\0").filter(Boolean);
test("actual tracked source boundary", () => assert.deepEqual(validateBoundary(sources,paths), []));
test("positive and adversarial boundary cases", () => assert.equal(cases(sources,paths).length, 15));
