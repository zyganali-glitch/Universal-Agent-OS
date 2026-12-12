# UNIVERSAL AGENT OS — ADAPTIVE GOVERNANCE EVOLUTION
## PUBLIC DEVELOPMENT-BRANCH MASTER ROADMAP + LIVE TASK LEDGER

> **Status:** `2026-12-12 / P-00 CLOSURE REPAIR TUR-2/2 CANDIDATE / PHASE CLOSURE NOT READY`
> **Revision:** `v06 — B-00A two-turn candidate: source boundary, IL-17 registry, complete IL-15 planning and bounded execution; external QA pending` (exact original 2026-10-11 task IDs and order preserved; no task promoted to PASS).
> **Plan ID:** `UAOS-EVO-20261011`
> **Plan file:** `plans/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md`
> **Distribution boundary:** `THIS MASTER PLAN IS PUBLICLY TRACKED ONLY ON THE DEVELOPMENT BRANCH; MUST NEVER ENTER main, npm/VSIX, installer copy payload, user workspace, release artifacts or a main ancestor.` Owner explicitly authorized visible branch storage on 2026-12-12; never store secrets/personal notes in the plan.
> **Canonical repository:** `zyganali-glitch/Universal-Agent-OS` (PUBLIC).
> **Development branch:** `evolution/adaptive-governance-20261212` (PUBLIC branch — development code and commit ancestry are openly visible). Created from public `main` at `6b83b06212101c238ec28076a2ba7ae819f483f2` on 2026-12-12; **verify actual branch HEAD before every change**.
> **Observed setup commits on development branch:** `a231562300f4f1425369bee704888224998e9bdd` (superseded private-plan ignore) and `18c628a3a3611d2ac76c54d499766d3293c480b5` (sanitized status); **administrative, NOT a task PASS**. v04 explicitly reverses the ignored-plan rule on the development branch only.
> **Release branch:** `main`, initially observed `6b83b06212101c238ec28076a2ba7ae819f483f2`; READ ONLY for development. Final merge/publish requires a separate explicit owner approval after P-08.
> **Observed OPRADOX donor HEAD:** `f48e6f546072d0c782d1f4ee0940e2895179615a`; donor reference only, **NOT independently certified acceptance**.
> **Last independently QA-VERIFIED UAOS development SHA:** `NONE`. Never promote observed or self-reported commits to independent PASS.
> **Executor:** the owner-selected sole active coding agent; ChatGPT with connected GitHub preferred, Codex/Antigravity/Cursor/etc. permitted across nonoverlapping batches. **Independent QA:** separate NON-EXECUTOR review context; the executor cannot audit its own work independently.
> **Window rhythm:** normally exactly TWO consecutive development rounds per new executor chat — `TUR-1/2` then `TUR-2/2` — one consolidated report/handoff; integrated quality checks each round and independent QA normally at phase closure or an earlier genuine gate. Exceptions for security/ownership/phase gates; no fabricated PASS.
> **Languages:** Turkish operator dialogue and all self-contained agent execution, independent QA, repair and next-window handoff prompts. Preserve original technical identifiers and code terminology. EN/TR parity of user-facing governance/installer assets remains mandatory.
> **Baseline metadata:** npm/core `1.2.2`, VS Code extension manifest `1.4.7` in observed source; these are not proof of currently published npm/Marketplace versions.
> **Mission:** preserve a provider-neutral, free, consultation-first governance core; adapt plan depth to project risk and enforce truth about requirements, changes, execution evidence, current state, approvals and cross-environment results.
> **Visibility:** OWNER ACCEPTS public branch development **and a public versioned evolution plan** for durable GitHub-based continuity. This is not a secret document. Normal main-branch source ZIP and packaged installers do not select the branch automatically, but ordinary full `git clone` can fetch branch objects into `.git`; never promise total non-downloadability to source cloners. DO NOT merge plan-bearing ancestry into main.

---

## 0) DOCUMENT IDENTITY, GOVERNANCE HIERARCHY AND RELEASE CONTAINMENT

**Owner decision — 2026-12-12 — UAOS-EVO-PLAN-REVISION-AND-PROMPT-LANGUAGE-20261212 (development program only):** The canonical master plan stays at the same path and retains revision `v06`. Routine task/status/evidence/date/checkpoint updates and commits MUST NOT increment the plan revision or create a new versioned plan file; Git commit SHA, blob SHA and history provide exact identity and traceability. Change the revision only when a material change to methodology or scope genuinely warrants it, with the reason and owner decision recorded. All agent execution, independent QA, consolidated repair and next-window handoff prompts MUST be in Turkish; preserve original technical identifiers and code terminology. This is a UAOS development-program convention, not a universal product restriction; EN/TR product parity remains unchanged. This owner-authorized administrative plan update does not reopen the two-round B-00A executor window, advance tasks, alter acceptance criteria or confer QA/merge/release approval.

### 0.1 Required source / two-turn bootstrap

Read: (1) current UAOS `AGENTS.md`, canonical EN/TR donor rules, plan templates and native adapter; (2) **this exact versioned feature-branch master plan**, (3) four Collective Memory pillars; (4) exact PUBLIC `main` and feature-branch SHAs, ancestry, complete changed-file set, applicable package/CLI/extension tests; (5) relevant OPRADOX donor source only when analyzing or planning its universal abstractions; (6) last actual independent QA verdict. Use source fingerprints and versioned evidence; never infer the authorized task from branch name or a navigation index.

**Distinct authorities:** owner approvals and this branch master plan authorize intent; current feature branch and exact tests/CI establish candidate implementation truth; non-executor QA grants independent PASS; public `main` and actual npm/Marketplace readback establish release truth. A success log is not a live deployment; a staged branch commit is not a release. Reconcile at both turns and before any branch update.

**Read-only until authorization:** user authorized feature-branch setup and public-safe tracking in this conversation, not automatic implementation of all tasks. Later prompts must explicitly bound the two turns. Do not rename, publish, add paid services, copy donor code, edit OPRADOX or mutate `main` without separate scope/approval.

### 0.2 BRANCH-TRACKED PLAN / USER DISTRIBUTION ISOLATION

**Owner decision (2026-12-12):** The complete roadmap is **PUBLIC** and version-controlled at `plans/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md` on `evolution/adaptive-governance-20261212`. This is the **single active plan/task ledger** for development and multi-PC/ChatGPT continuity, not a chat attachment or a second local SSOT. All task updates belong in this branch file; `plans/UAOS_EVOLUTION_STATUS.md` is a short navigation projection, never a rival ledger. Secrets, private user data, tokens, personal machine paths and confidential decisions MUST NOT be written into either file.

**The real containment boundary is distribution, not visibility.** A normal checkout or ZIP of default `main` has its own branch tree; npm's current `package.json.files` whitelist excludes `plans/`; current Bash/PowerShell bootstraps copy localized root governance + enumerated shared directories/files, NOT `plans/` contents; the VS Code workspace initializer uses similar enumerated payloads. The VSIX is packaged from `extensions/vscode/`, not repository-root plans. These are **source inspections, not executed package acceptance**. Require actual negative proof by P-00.04/P-07.05/P-08 before release: `npm pack --dry-run --json`, VSIX manifest/package inspection, installer output diff, and `main` tree/history scanning at the exact intended SHA. Future packaging changes must not widen to `plans/` accidentally.

**Important Git nuance:** `git clone` commonly fetches *remote-tracking branches and their Git objects*, even though the default working tree checks out `main`; anyone intentionally checking out or downloading the feature branch can access this PUBLIC plan. We promise it will not ship in the normal **working tree of main, npm/VSIX packages, or installer's target workspace**, not that the plan is invisible to all source Git users. A single-branch main clone/ZIP is more narrowly scoped. The owner accepts this transparency.

**Before a branch commit:** read fresh branch HEAD; inspect complete planned changed paths and content; verify the plan is tracked on the **development** branch and that `main` remains unchanged. The obsolete `.gitignore` exact-plan rule introduced in setup commit `a2315623…` must be removed *on this development branch* as an administrative reconciliation. Never force-add files by bypassing ignore rules; do not touch `main` to change ignores. Never copy this plan into `docs/`, `en/`, `tr/`, npm payload, `.agent/`, extension package, `examples/`, release archive or `plans/completed/` as a release workaround.

**Before final main integration:** do not use an ordinary merge commit, cherry-pick of plan-bearing commits, or an unfiltered squash/PR that would carry the plan or its text into `main` history. Build **a clean, source-only integration tree/commit from current main** using an explicit allowlist excluding this plan and branch-only status/history, with owner-approved method and independent diff/evidence verification. The development branch retains the plan as history/ongoing audit record; it need not be deleted. If a plan file, its content or a secret enters main or a published artifact, STOP and disclose; deleting a later file does not erase history.

**Development vs release:** current `main`, npm, VS Code Marketplace and other user distributions remain unchanged until separate owner approval. This plan's publication on a public feature branch is **not** permission for release or donor-code copy.

### 0.2A OPEN FEATURE BRANCH → OWNER-APPROVED MAIN MERGE

1. Source: `zyganali-glitch/Universal-Agent-OS`, `main` (initial observed BASE `6b83b06212101c238ec28076a2ba7ae819f483f2`). Development target: **the same PUBLIC repository**, branch `evolution/adaptive-governance-20261212`. The branch was created; its original exact-name `.gitignore` guard was subsequently superseded by the owner-authorized plan-tracking decision. Check fresh branch HEAD, branch/base ancestry, scope and changes before writing. New source commits MUST target only the named branch, not default `main`.
2. Feature branch is PUBLIC. Its content, commit messages, history and possibly CI logs can be public immediately. Use only nonsecret, releasable code/doc/test artifacts; NO secrets, personal user notes, tokens, dataset, personal account information, unlicensed third-party code, unpublished sensitive vulnerability details or confidential owner-only evidence. The owner-authorized public master plan is allowed ONLY at its exact `plans/` path on the development branch.
3. During development the owner allows public visibility but does **NOT** authorize public releases, tags, GitHub Releases, npm publication, Marketplace publication, production deployments, product rename or merging to main. Every authorized `TUR` can commit scoped work to this branch; capture exact HEAD and read back changes. Never silently switch targets to main, PR/fork or second branch.
4. Development commits remain visible on the feature branch, but **plan-bearing branch ancestry must not become an ancestor of `main`**. At P-08 refresh main, review all commits/files/licenses/history and ask for approval of a **clean filtered source-tree integration** (for example, a new single main commit applying only the approved tested product diff, without plan/history). Ordinary merge commits, unfiltered PR merges/squashes or cherry-picks that import plan text/history are prohibited. No automatic release/merge authorization.
5. Commit using expected-current-ref discipline and non-force CAS where supported. GitHub Contents API file updates require current blob SHA; reread branch HEAD and full batch diff before/after; detect intervening commits rather than clobbering them. No force push, blind rebase or destructive reset.
6. Trigger scoped CI/tests as applicable and safe. A branch-only push may not trigger workflows configured only for `main`/PR. Report exact-SHA CI as `NOT_RUN` unless actually executed. Verify permissions/billing before enabling runners; no unexpected paid usage. In ChatGPT GitHub-only mode, available static/source checks ≠ native Node/VS Code/Windows execution; mark missing checks explicitly.
7. **TSL-01, generalized:** SOURCE/branch sync, tested candidate, actual published artifact and running deployment are distinct evidence surfaces. During branch development, compare local candidate (if any) ↔ feature branch HEAD and mark main/npm/Marketplace/live as intentionally unchanged; they are NOT required to match a WIP branch. At merge, verify `main` readback. At actual npm/Marketplace/live publication, independently verify that specific installed/deployed artifact and health where applicable. No target means justified `N/A`, not fictitious Triple-Sync PASS.
8. Filtered source-only integration to main is allowed only after P-08 whole-scope independent QA and the user's explicit **MERGE APPROVED** decision. Keep branch and main SHA namespaces distinct. Package/extension release and rename have separate explicit approvals.

### 0.2A.1 USER INSTALL SURFACES — VERIFIED SOURCE VS PENDING EXECUTION

| Channel | Current source behavior (observed on 2026-12-12) | Required negative test before public release |
|---|---|---|
| `main` checkout / GitHub main ZIP | Default branch remains `main`; development plan is not in its tree. | Exact `main` tree and chosen ZIP/commit must exclude `plans/PLAN_20261011_...md`. |
| Plain `git clone` of public repo | Git may fetch other branch histories into `.git`; default checked-out working tree is `main`. | **Never claim the plan is absent from every clone's underlying Git database.** A branch checkout intentionally exposes it. |
| npm / npx | `package.json.files` is a whitelist (`cli/`, `en/`, `tr/`, `docs/` etc.), **not** root `plans/`. | `npm pack --dry-run --json` + tarball content comparison; no exact plan filename, text fingerprint or extra plan artifact. |
| Bash / PowerShell bootstrap | Enumerated source dirs/files + selected `en/` or `tr/`, creates target `plans/completed` dirs; does not copy repo-root active plans. | Execute greenfield and brownfield installs and search output tree for plan filename/fingerprint; ensure no unwanted directory walk. |
| VS Code Marketplace / VSIX workspace init | Extension distributed from `extensions/vscode/`; bootstrap enumerates shared files/dirs, not branch plan. | Build/inspect VSIX and run actual workspace init where available; trace source ref (`main`) and ensure installed user folder excludes master plan. |
| Approved final `main` integration | A release must be made from a **filtered clean tree** without bringing over plan-bearing ancestry. | Verify `main` history/trees, published artifact manifests, installed user output and actual version/readback; fresh candidate != shipped release. |

Current evidence includes the TUR-1/2 deterministic source-boundary checks; full executable package/installer negatives remain `NOT_RUN` and are assigned to P-00.04, P-02.05, P-07.05 and P-08. The navigation pointer is now under root `plans/`, not recursively copied `docs/`.

### 0.2B RECENT OPRADOX GOVERNANCE HARVEST (read-only donor, latest 2026-12-12)

Observed OPRADOX commits: `50fb96bab085` (`REPO-MAP-01`), `fe30ec2fbe11` (`AGENT-OPS-01`), `f48e6f546072` (`PRODUCTION-CONTINUITY-01`). These are source observations, not proof of independent acceptance. Its `plans/PLAN_20261212_agent_governance_modernization.md` still marks `AO-P1..P4` `DEVAM`; actual real Node/Windows/complete governance gates were NOT_RUN per donor document.

| Donor pattern | Provider-neutral UAOS extraction | Existing tasks | Excluded product specifics |
|---|---|---|---|
| REPO-MAP-01 | Optional compact source ownership/entrypoint map; current-source verification before broad scans; source navigation never outranks repository reality | P-01.04, P-02.02/03, P-05.02/04 | OPRADOX-specific paths or universal 150-line limit |
| PLAN_INDEX / MEMORY_INDEX | Indexed targeted discovery with source hash, stable task links and ambiguity handling | P-03.01/04, P-05.01/02 | Fixed OPRADOX section syntax, aliases or authority |
| Agent environment profile and handoff | LOCAL / GITHUB_ONLY / AUTHORIZED_CLOUD / HYBRID / offline; actual capabilities, dirty state, identity and one-writer release | P-04.03/04/05, P-05.02/04 | Pretend distributed locks or automatic permission grants |
| Test impact, evidence reuse, retry history | Scope-aware conservative test suggestions, freshness/fingerprint comparisons, bounded repeat attempts and real measurements | P-03.03/05, P-04.05, P-05.02/03 | OPRADOX suite paths, hard-coded token limits, old PASS as current evidence |
| PRODUCTION-CONTINUITY-01 | Explicit authorized implementation stays productive; read-only tool ≠ read-only agent; only affected unsafe action blocks, real STOP and Phase-0 remain binding | P-00.03, P-01.04, P-03.04, P-04.03, P-05.04, P-07.04 | DOT-only restrictions, authority escalation, main-only write rule |
| Scoped rules + adapter routing | Universal core, exact task-scoped rules, real client discovery and role fallback; check semantic EN/TR parity and rule-to-adapter mapping | P-01.02/03, P-02.04/05, P-05.04 | The fixed eight OPRADOX personas or forced 27 gates |
| Manual GitHub intermediate delivery | Distinguish source integration, final actual acceptance, and release; independent safe tasks can continue within owner-approved scope | P-00.02/05, P-04.03/05, P-07.05, P-08.03/04 | Automatic main integration or mere selftest → final PASS |

### 0.2C EARLIER OPRADOX GOVERNANCE HARVEST — BROAD AUDIT

Inspected donor sources: OPRADOX `AGENTS.md` §§0–14; `/GLOBAL_PLAN_TASK_TRACKING_TEMPLATE.md` §§0–37; `.github/instructions/_ARCHITECTURE.md` and selected domain skills; current donor HEAD above. **Classification** is about UAOS v02 plan coverage, not a claim of independently tested donor runtime.

| Legacy protocol / idea | Prior UAOS v02 coverage | Universalization decision + necessary negative cases | Stable target task(s) |
|---|---|---|---|
| **TSL-01 / Triple-Sync** local↔Git↔live | Present as IL-12, release detail incomplete | Strengthen as conditional source↔candidate↔published-artifact↔runtime proof matrix; no live target => justified N/A, no false released/verified; separate npm and VS Code installed package readback | P-01.03, P-04.02/03/05, P-07.05, P-08.01/03/04 |
| **Dependency-Freeze / reproducible clean environments** | Partial | Lockfile integrity, clean-package/test reproducibility and drift detection for Node/Python/extension; do not impose a foreign language/toolchain | P-00.04, P-02.05, P-03.03/05, P-07.05, P-08.01 |
| **No-New-Debt / zero-loss edits / zero-zombie** | Existing principle, thin proof | Show actual debt delta + relevant removed/moved code tests; prevent truncated files, orphan imports, broken references; zero debt is objective, not invented self-attestation | P-00.04, P-03.05, P-04.01, P-07.02/04 |
| **DoR, DoD, cross-section atomic IL sync** | Partial | Risk-based required fields and atomic task/status/gate/risks/deviations; distinguish plan quality from heading count; close only with required evidence | P-01.01/03, P-02.03/04, P-03.02/03 |
| **Domain Discovery + Surface Impact Declaration** | Present in spirit | Derive applicable gates and impacted interfaces (CLI/npm, IDE, docs, agent adapters, API if any) based on real scope; no blanket 27 gate copy | P-01.02/03/05, P-02.04/05, P-03.03 |
| **Gate Automation Status + manual fallback** | Partial | Identify executable validators, manually audited gates and `NOT_RUN`; do not claim a script enforces what only prose requires | P-03.02/04/05, P-04.02/03, P-07.05 |
| **REQ→phase→code→selftest→related test** | Present | Add bidirectional traceability + independent actual test/source bindings, no file-only PASS | P-01.05, P-03.03, P-04.01/04 |
| **Change Budget / anti-monolith guardrails** | Weak | Bounded reversible slices, architecture-scaled thresholds, risk/owner escalation for excessive files or dependency scope; no hard 400-line universal ban | P-01.02/03, P-02.03, P-03.03, P-05.04 |
| **Flaky-test policy and negative-oracle discipline** | Weak | Distinguish flaky, environment limitation, stable test and real failing product; repeat critical flaky suites with recorded conditions where applicable | P-03.05, P-04.02/05, P-07.04/05 |
| **Exceptions/waivers protocol** | Partial | Owner-bound scoped exception with reason, expiry, impact, rollback, gate identity; cannot waive truthfulness, security consent or real provenance | P-01.01/03, P-02.04, P-03.03/05, P-04.03 |
| **Source↔dist mirror and browser freshness** | Partial | Generic source→packaged npm tarball / compiled VS Code extension→installed user artifact parity and stale-package detection; browser SW/cache only when target project actually has one | P-00.04, P-02.05, P-04.05, P-07.05, P-08.01/02/04 |
| **Multi-role review + accessibility** | Existing | Dynamic review perspectives suited to project users/risk; sequential perspective ≠ independent auditor; ergonomic user tasks, accessibility where relevant | P-01.04, P-02.01, P-05.03/04, P-07.01/03 |
| **Secrets, offline/PWA, admin/billing continuity** | Mixed | Preserve a universal no-surprise-cost/data-exfiltration boundary; only project-specific billing/admin/PWA gates when Phase-0 declares them relevant | P-01.02/03, P-02.04, P-03.05, P-07.03/05 |
| **Release, rollback and historical archive placement** | Present, improved need | Reversible release strategy, honest current published identity, archived plan traceability and no development-plan content in main/package/installer; installed package ≠ GitHub source | P-02.03, P-04.03/05, P-08.02/04/05 |
| **Durable memory/lesson and quarterly health review** | Partial | Source-backed stable lessons, expiry/conflict checks, optional project-scale periodic health audit; no compulsory per-session filler entry | P-05.01/02, P-07.05, P-08.03 |
| **Outcome-first vertical slice / bounded change rhythm** | Present in batching | Demonstrate a useful user-visible path as early as safely possible, group coherent microtasks without weakening phase gates; handoff avoids repeated repo scans | P-00.03/04, P-02.01/03, P-05.03, P-07.01 |

**Priority:** old gaps with highest UAOS value are conditional TSL-01/package readback, deterministic DoR/DoD and exceptions, reproducible toolchain, source-to-distribution parity, and verified adaptive gate/impact discovery. Do not make all OPRADOX product-specific locks universal. New functionality remains **planned**, not implemented by adding this table.

**Donor provenance:** default `CONCEPT_ONLY`; any direct OPRADOX or other donor code copying is governed by P-06 and requires owner approval, immutable donor SHA, third-party rights/license check, source→target map, test/adapter compatibility and introduction commit. Repo-wide author identity is not a third-party license waiver.

### 0.2D TWO DEVELOPMENT ROUNDS PER EXECUTOR WINDOW — TUR-1/2 + TUR-2/2

**Owner decision — UAOS-EVO-CONTINUOUS-INTEGRATED-QA-20261212 (2026-12-12):** The owner authorizes B-00B in existing P-00 scope and supersedes the automatic B-00A / whole-window independent QA stop. Each round integrates real implementation, focused tests, architecture/regression review and same-scope repairs. Independent holistic QA normally occurs at phase closure; earlier QA remains mandatory for genuine security, authority, critical architecture, blocking dependency or explicit required approval gates. Pending independent acceptance cannot stop unrelated safe authorized tasks. NOT_RUN remains NOT_RUN; do not repeat unchanged environment-blocked checks unless prerequisites change. The executor never self-certifies. TUR-1/2 provides a brief checkpoint and awaits DEVAM for TUR-2/2; after TUR-2/2 provide one consolidated report and next authorized two-round prompt or phase-closure QA prompt when ready. No P-01 before independent phase acceptance and owner authority. This decision does not change task IDs, acceptance criteria, v06, history, product invariants or release permissions. The two-round ChatGPT rhythm is this development program only, not a mandatory universal user rhythm.

Owner decision, 2026-12-12, replacing earlier single-turn/private-staging assumption:

- Default **exactly two substantive development rounds in one ChatGPT executor window**, labeled `TUR-1/2` and `TUR-2/2`. Each round advances the next authorized, nonoverlapping safe task slice and produces actual branch code/config/test work when permitted. No QA-only pretending to implement.
- At round start, refresh development branch SHA and exact changed file/allowed scope. At round end, report the changed files, actual commands/tests or `NOT_RUN`, commit SHA, residual risks and next safe action. **Neither round self-certifies independent PASS.**
- The first window uses B-00A: `TUR-1/2` = P-00.01–P-00.02 (baseline + branch plan/release boundary); `TUR-2/2` = P-00.03 (policy/EN/TR/adapter update with tests), only if scope/permissions are safe. B-00A used the legacy 2–3 cap; the P-00.03 candidate now defines the replacement contract, which originally gated B-00B; the owner decision above supersedes that administrative hold, not unresolved technical dependencies or independent acceptance.
- From B-00B onward, distribute normally 4–5 coherent same-phase microtasks between two rounds in the window. Focused tests per round and one consolidated report/handoff after TUR-2/2. **Independent QA in another non-executor context** normally at phase closure, earlier only at genuine required gates; no automatic whole-window QA. If independent QA is required before safely starting TUR-2/2, STOP and obtain it rather than fake a review or ignore the boundary.
- After TUR-2/2, produce a compact Turkish self-contained prompt for the NEXT executor window (branch SHA, last external QA, next task, scope, forbidden actions, tests/NOT_RUN, owner). No third development round in same window unless owner explicitly changes the two-turn rule. User can later reduce to one turn via explicit decision without rewriting task IDs.
- When independent QA is required, review the complete affected phase or earlier required scope, all same-scope defects together and ONE repair prompt. External QA verdict cannot be issued by the executor itself. An executor may perform self-review/independent-like perspectives but label them honestly.

### 0.3 Master Integrity Lock (IL) Registry — preserve all seventeen

| Lock | Invariant | Evolution enforcement target |
|---|---|---|
| IL-01 | Single source of truth | One canonical task-ID / state mapping; no incompatible duplicate task tables. |
| IL-02 | Atomic updates | Code + materially affected tests/config/docs in coherent commit(s). |
| IL-03 | Staged closure | Implementation claim ≠ gate PASS ≠ external QA acceptance. |
| IL-04 | Date integrity | Explicit timestamp/timezone and real event order, never invented. |
| IL-05 | Gate closure lock | Incomplete/NOT_RUN required gates never silently close. |
| IL-06 | Header/task sync | Plan header/status and task state agree. |
| IL-07 | Discovered-work blocking | Newly found mandatory blockers recorded, cannot be skipped. |
| IL-08 | Live task-table operation | Local branch master task ledger + optional concise status projection, never competing task authority. |
| IL-09 | Status rollback | Reopen/downgrade when current evidence contradicts earlier status. |
| IL-10 | Cross-table parity | Roadmap, child plan, requirement/traceability tables reconcile. |
| IL-11 | Automated validation + next phase | Evidence-backed results and precise next safe batch. |
| IL-12 | Triple-Sync Lock | Development branch / main / packaged release / actually deployed target are distinct; conditional exact-SHA parity after owner-approved merge or publication, no fake live proof. |
| IL-13 | Live-Docs Sync | Material behavior/installation/security docs update; cosmetic text batched. |
| IL-14 | Adapter Currency Lock | CLI/VS Code/agent adapter surfaces tested against actual current interfaces. |
| IL-15 | Master Roadmap & Coding Lock | Project-specific global template and Master Roadmap (Plan Creation Plan); ALL necessary child plans drafted with requirements, scope, dependencies, risks, approvals, tasks, acceptance and test/evidence strategy, prioritized and required approvals obtained before coding. Heading-only registers and placeholders are insufficient; progressive elaboration strengthens already sufficient plans, not deferred planning. |
| IL-16 | Continuous Sync & Collective Memory | Relevant stable decisions/lessons persist; no untrusted memory promotion. |
| IL-17 | Snapshot Lock | Provenance: pre-existing root and EN/TR AGENTS requirement; P-00.03 candidate adds it to both donor registries and both global templates without renumbering IL-01–16. Recoverable snapshot/commit before each phase or child execution plan, preserve user changes and verify rollback. Independent QA pending. |

**Compatibility note:** At the B-00A baseline the canonical rules had a 2–3-micro-phase cap and the root/locale AGENTS carried IL-17 while donor registries and templates stopped at IL-16. P-00.03 candidate reconciles both: normally 4–5 same-phase tasks per explicitly authorized batch, maximum 5 and maximum 3 per agreed round, one writer and no concurrency expansion, with all 17 locks preserved. This is an implementation candidate, not independent QA; B-00B is now owner-authorized for unaffected safe work; independent acceptance and actual dependencies remain open. Five sector-specific review *perspectives* can be sequential; never claim five independent agents.

---


### 0.2D 2026 DEVELOPER PAIN / ORIGINAL PRODUCT HYPOTHESES (research, NOT observed UAOS PASS)

**External signals checked 2026-12-12:** Stack Overflow Developer Survey 2026 reports that **48%** of surveyed respondents say they trust AI output when they can easily verify it; reported verification tactics include **running locally (about 76%)**, comparison with repository context (**about 64%**) and checking tests/security (**about 53%**). See https://survey.stackoverflow.co/2026/ai and https://survey.stackoverflow.co/2026/ai/data/ai-work-next. The 2025 survey separately reported AI answers “almost right” as a leading frustration (66%) and time-consuming debugging (45%): https://survey.stackoverflow.co/2025/ai. These are sampled developer responses, not proof that any UAOS feature is defective. OWASP's agentic security guidance identifies tool misuse, privilege violations and untrusted instruction sources as important classes of risk: https://owasp.github.io/www-project-agentic-skills-top-10/ ; platform/permission constraints remain opt-in and project-specific.

**Original strategic interpretation, to validate rather than assume:** UAOS should compete on **time to first trustworthy change**, not length/number of rules. On an existing repository, a user should get an actionable, short diagnosis: what the agent can safely do now, what evidence is missing, which requirement changed and how to undo it. A lengthy interview or an impressive green status screen with no semantic audit is not user value. Preserve novice communication and existing Phase-0 decisions, but avoid repetitive questioning, fake complete plans, hidden tool permissions and noisy unverified evidence.

| Candidate gap observed in UAOS source vs user pain | Research/inspection basis | Existing phase/task target | Acceptance intent / negative counterexample |
|---|---|---|---|
| **Presence ≠ semantic plan health** | Current `cli/verify.js --target` mainly tests required path existence; VS Code gate likewise checks workspace files. | P-00.04, P-03.02..05, P-05.03 | A verbose-but-unsafe plan must FAIL; a short-complete low-risk plan can PASS. Distinguish structural verify from proof. |
| **Ambiguous 16 vs 17 locks** | Root and EN/TR `AGENTS.md` include IL-17 Snapshot Lock; donor `en/AGENT_OS_RULES.md` enumerates through IL-16. | P-00.01, P-00.03, P-03.02, P-05.04 | Detect drift, keep snapshot/rollback safety, reconcile official registry and tests explicitly; no silent lock deletion or fake parity. |
| **Interview fatigue and model denial of authorized work** | Root says Phase-0 one question at a time and zero-leak; Fast-Track and existing brownfield exceptions are not identical in all texts. | P-01.04, P-02.02/04, P-05.04/05 | Reuse answered questions, offer relevant one-at-a-time when essential, preserve approval; authorized scoped fixes must not be blocked by a diagnostic CLI. |
| **Untrusted agent instructions, skills and tool overreach** | OWASP agentic guidance and repo cross-platform adapters; file content may imitate policy/permission. | P-01.02/03, P-02.04, P-03.05, P-07.03/04 | Reject malicious task/issue/skill text seeking secrets, destructive commands, higher authority, unauthorized network, model impersonation; explicit capability map and security tests. |
| **Packaged truth and updater surprise** | `package.json.files` excludes root `plans/`, but includes `docs/`; installers recursively copy shared `docs/`; VSIX works from extension subtree. | P-00.04, P-02.05, P-05.05, P-07.05, P-08.03/04 | Execute real negative searches for master plan in npm/VSIX/installed target and main ancestry; inspect preview, backup, rollback, and distribution idempotence. |
| **Missing context / excess noise** | Research plus OPRADOX's compact REPO_MAP and PLAN/MEMORY indexes. | P-01.04, P-02.02/03, P-05.01/02 | Prioritize exact owner symbols/gates, show uncertainty, measure actual files read/latency when available; no forced online embedding. |
| **Failure recovery and flaky proof laundering** | OPRADOX bounded retry/receipt concepts, source vs actual runtime distinctions. | P-03.03/05, P-04.02/04/05, P-07.04 | Simulate stale SHA, duplicate attempts, flaky tests, cancelled mid-write, missing owner release; visible safe resume and no fabricated PASS. |
| **Measurable onboarding utility** | Current Phase-0/VS Code status prompts and survey verification preference. | P-05.03/05, P-07.01/02/05 | Measure steps/questions/time to first *verified* edit, false-block rate and install/update loss, using repeatable fixtures; no fabricated benchmark numbers. |

**No roadmap inflation:** these are evidence-based acceptance extensions to **existing P-00..P-08 exact IDs**, not automatic extra phases, donor-code copy permission, or mandatory universal policy changes. Further complexity must justify itself in Phase-0 and preserve offline/free use.

## 1) PHASE-0 CONSENSUS / UNIVERSAL SCOPE LOCK

**The user has already established these decisions; do not re-ask answered interview questions.** The 2026-12-12 owner update explicitly authorized **creation of the public feature branch and a sanitized tracking file**; setup/ignore commit was made. P-00.02 has prior independent task-level source/branch acceptance only; other P-00 tasks and holistic phase QA remain open. No main/packaging publication is authorized. If a genuinely blocking new decision emerges, ask only that one question.

| Phase-0 variable | Locked decision |
|---|---|
| Identity | Existing UAOS governs coding agents; **not** a new all-in-one agent executor/agent SaaS. |
| Users | Beginners, solo builders, small teams and regulated/enterprise users, across many app types. |
| Platforms | Existing GitHub source + EN/TR governance packs, CLI/npm, VS Code extension, agent instructions/adapters, examples; ChatGPT/GitHub remote-only development must work where permitted. |
| Architecture | Provider-neutral, **local/offline-first**, modular, backward-compatible; **one active executor at a time, freely replaceable between batches**. |
| Revenue/billing | Free/open source; no paid service, card, automatic PAYG, trial-to-paid or forced API. |
| UX | Novice-friendly VS Code path; CLI optional for developer workflows. |
| Language | Operator TR; product must maintain EN/TR consistency and explicit localization boundaries. |
| Change style | Additive-first, preserve installed users, no silent downgrade of existing IL-01..16 **or already-present IL-17 Snapshot Lock**; public feature branch development, public main untouched until explicit owner-approved merge. |
| QA | Tests + non-executor read-only inspection of exact feature-branch SHA; separately approved main merge and actual published-package verification when released. Original intent, current state and provenance remain distinct. |
| Scope | Adaptive plan quality, plan integrity verification, evidence traceability, memory trust, ergonomics and optional extensions. |
| Non-goals | Turning UAOS into ChangeMesh/StillDone/Basebreak, running model calls by default, cloud-hosted agent orchestration, forced brand rename. |

### 1.1 Scope / allowlist / denylist

**Initially allowed for safe inspection:** all public repo files, read-only GitHub/CI metadata, test configurations; local nonsecret project copies and versioned branch master plan. feature-branch writes require fresh exact-ref and connector permission checks; the named branch already exists, and no main/second-branch fallback is authorized.

**Implementation allowlist by authorized phase:** relevant files under `cli/`, `en/`, `tr/`, `docs/`, `tests/`, `extensions/vscode/src/`, `extensions/vscode/package.json`, `skills/`, `.github/workflows/` and required package/version manifests **only as justified**. Exact per-task files are established in child plans after P-00 inventory, not invented now.

**Always denied without explicit owner authorization:** billing, credentials/secrets, live customer repositories or mutation, network telemetry, cloud DB, arbitrary shell execution on end-users' machines, transitive heavy runtime dependencies, removal of existing protections, release/publish, Marketplace identity change, GitHub repository rename, destructive broad refactor, donor source copy without provenance/rights test, leaking local plan.

**Architectural invariant:** Distinguish *documented agent policy*, *deterministically enforced checks*, *advisory semantic analysis* and *external/runtime integration*. Never label a Markdown instruction an executable guardrail.

### 1.2 Roles (agent-neutral, one active executor at a time)

- **Executor / architecture implementer:** whichever AI coding agent and IDE the owner chooses for the *current batch* (e.g., Antigravity, Codex, Cursor, Gemini, Claude, OpenCode or another compatible agent). This is **not** a permanent platform dependency. One accountable executor per active batch; sequential security/test/reviewer perspectives allowed, no fictitious independent review.
- **Operator / owner:** decisions, exceptional approvals, multi-PC plan custody.
- **Independent QA:** ChatGPT reviewing remote diff, exact tests/CI and provided evidence; issue scoped PASS / REPAIR decisions; does not infer test execution from self-report.
- **Dynamic project-domain review perspectives:** security, correctness/QA, accessibility/novice UX and *relevant* domain perspectives chosen by project type. Irrelevant personas may be documented N/A with reasons, not fabricated review certificates.

### 1.3 Executor switch & native-instruction compatibility contract

- The owner chooses or changes the execution tool/model **per batch or phase**, without modifying plan IDs, QA gates or the product's underlying contracts. Do not assume Antigravity, one proprietary UI, or one model is installed.
- On switch, stop the preceding executor, capture its last report, check for uncommitted/unpushed work and pending secrets; the next executor must independently read canonical repo rules, the tracked branch master plan, current remote main, the **tracked branch master plan**, and last *external* QA verdict. No parallel unsynchronized writes or branch races.
- Native adapters (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agent/`, `.codex/`, `.cursor/`, `.github/` etc.) are **entrypoints/format translations**, not rival constitutions. Preserve the core meaning and supported EN/TR surfaces; because tool-specific instruction discovery/priority differs, **test rather than assume** each adapter actually loads the canonical rules.
- If a model/tool cannot perform a required command or independent live check, report exact `NOT_RUN` and evidence gap; use a user-approved equivalent tool or stop at that gate. Never invent CLI access, execution capabilities or test evidence.
- Handoff minimum: active executor/tool name, exact task IDs and scope, starting/current remote SHA, dirty-worktree status, commit/push state, verified and NOT_RUN checks, branch-tracked master plan path and distribution-exclusion guard, last independent QA PASS, outstanding blockers and next authorized batch. The next executor **does not inherit** its predecessor's asserted PASS.

---

## 2) PLAN PRODUCTION, PORTFOLIO & DEPENDENCY GRAPH

### 2.1 Plan hierarchy

- **This file:** PUBLIC development-branch canonical master roadmap/status ledger; recover from GitHub at the exact feature-branch SHA across PCs/chats. No private side ledger or mandatory chat attachment.
- **Phase child plans:** `plans/PLAN_YYYYMMDD_uaos_pXX_<topic>.md` only where complexity justifies separate documents, **on development branch only**; default is a concise section/appendix in this canonical branch plan. All plan-specific children must be excluded from main and user distributions. No fabricated child-plan completion.
- **Branch operational status:** optional short `plans/UAOS_EVOLUTION_STATUS.md` pointer in the feature branch, not a second status authority. The full branch plan governs exact tasks/approvals and is itself public; the status pointer is expendable and should be excluded from normal user installer payload at final release. Never mark `INDEPENDENT_QA_PASS` before non-executor QA.
- **Evidence:** test logs/exact SHA CI, sanitized commands/results, diff, deterministic test/receipt artifacts; public only if safe and necessary.
- **Donor record:** if source from OPRADOX or another cross-repo donor is reused, branch-only `plans/evidence/UAOS_DONOR_PROVENANCE.md` (or carefully curated user-facing provenance at release) must identify source path + immutable SHA + author/rights + license + target/transformation + tests + introduction commit. Default reuse class `CONCEPT_ONLY`. No donor-code transfer before P-06-specific authorization.

### 2.2 Dependency order / hard phase gates

`P-00 public feature-branch setup, baseline & authorized policy reconciliation` → `P-01 Adaptive specification & schema` → `P-02 Plan generation & compatibility` → `P-03 Deterministic integrity auditor` → `P-04 Evidence/traceability & truthful closure` → `P-05 Memory/adapter/novice UX` → `P-06 Optional donor integrations` → `P-07 Real-world QA matrix` → `P-08 release readiness`. `P-09 branding` is **optional**, separately authorized and never part of default implementation.

A phase is **externally accepted** only when each required task has: exact **feature-branch SHA**, direct proof of its acceptance criteria, no material new security regression, scoped tests with honest NOT_RUN, and the **non-executor independent QA verdict**. Branch QA acceptance is not `main` merge or package release. Informational/cosmetic documentation drift can be accumulated and closed at a phase boundary. A false PASS or broken existing installer/test is material.

### 2.3 Batching contract / operator speed

- Default: **one agent prompt for normally 4–5 consecutive, same-phase, coherent, independently testable tasks across TUR-1/2 and TUR-2/2**, written only to the explicitly authorized feature branch after fresh ref/ignore checks. Execute in order, produce per-task evidence, report once. Independent QA reviews the complete phase (or earlier required scope) and issues PASS/REPAIR by task. Phase transitions require independent QA.
- B-00A bootstrap used the old cap. P-00.03 candidate sets maximum 5 per authorized batch and 3 per round, with smaller batches when appropriate; B-00B is authorized by the new owner decision; only genuine dependencies or required gates block affected work.
- Single-task exception only for first live external write, irreversible operation, security/authority change, donor-copy introduction, publisher release, unknown blocking dependency or phase boundary where independent QA establishes a prerequisite fact.
- Discover defects throughout an authorized batch; no unrelated phase leak. Within an authorized scope, collect related defects in a **single consolidated repair**.
- No artificial mandatory pause/review after each microtask. Focused checks remain necessary per task; broad tests and **feature-branch public-safe status** consolidation at window/phase boundaries; main/package release stays withheld.
- Current repo rule that changes must be fully tested still applies; **faster process ≠ weaker proof**.

---

## 3) MASTER ROADMAP — EXACT TASK REGISTRY (DO NOT RENAME IDS)

Every microtask must be recorded as `PENDING | IN_PROGRESS | SELFTEST_PASS_AWAITING_QA | PASS | REPAIR | BLOCKED | NOT_RUN | N/A`. `PASS` is reserved for *independent QA*. Dates/agent/remote SHA/evidence should be filled as work progresses. Tasks have stable IDs; `P-XX.Dn` for discovered tasks, require scope classification.

### P-00 — BASELINE, PLAN DISTRIBUTION ISOLATION AND POLICY CONFLICT RESOLUTION

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-00.01** | Read-only exact-SHA baseline, clean worktree and current CLI/npm/VS Code/locale inventory | Exact current main/branch SHA/tree/ancestry, GitHub permissions, branch-tracked master-plan SHA/visibility, source/package/extension CI and existing failures; audit source-based distribution paths and the **IL-17 registry mismatch**. Administration/setup is not task QA PASS. | REPAIR |
| **P-00.02** | Set up branch-tracked plan, release-payload exclusion and rollback-safe multi-PC handoff | Verify plan lives at exact branch `plans/` path; obsolete `.gitignore` block removed only on branch; independent `main` tree/ancestry unchanged; classify plain clone vs main ZIP vs npm/VSIX/installer; define clean filtered main-integration and release-negative-tests; preserve source history and one-writer branch CAS. Admin setup is NOT whole-task QA PASS. | PASS |
| **P-00.03** | Reconcile legacy 2–3 task cap, IL-17 and safe-batch policy | Testable canonical+EN/TR+adapter reconciliation: 2–3 cap → bounded 4–5 tasks across TWO turns, preserve 16 donor locks **plus observed IL-17 Snapshot Lock** and explicit provenance/priority; cannot silently renumber/drop protections. Verify execution authorization vs read-only tools; negative tests and compatibility. | REPAIR |
| **P-00.04** | Characterize existing CLI/VS Code install, Fast-Track, plan and target verification behavior | Golden reproducible greenfield/brownfield EN/TR and CLI/IDE fixtures; source→npm pack/VSIX→installed workspace negative proof **the branch master plan is absent**; assert VS Code clone/ref selection, `main` Git history boundary and false completeness of presence-only `verify --target`; clean-lock reproducibility. Review-only vs authorized code-change distinction. | IN_PROGRESS |
| **P-00.05** | Freeze product/non-goals, public progress and release boundaries | Public branch-tracked plan as task SSOT; optional status pointer as projection; user-install exclusion, **filtered source-only main integration**, branch/main/npm/VSIX distinct truth, source/rights/security checks, P-01 detail, owner-approved merge/release gates; no promised privacy from full Git clone. | IN_PROGRESS |

**P-00 Gate:** branch master plan readable and versioned, **not** in main or normal user distributions; first real npm/VSIX/installer checks completed or explicitly NOT_RUN as an open gap, never a substitute for required acceptance; IL-17 mismatch recorded and reconciled safely; integrated QA and bounded execution policy independently reviewed; `main` unchanged.

### P-01 — ADAPTIVE PLAN SPECIFICATION (MODEL-NEUTRAL)

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-01.01** | Define versioned portable plan **schema**, required sections and canonical task state vocabulary | Deterministic contract separates identity/scope/decisions/requirements/tasks/gates/evidence/risks/links; schema accepts valid legacy inputs or signals migration need, never silently changes them. | PENDING |
| **P-01.02** | Define risk/features classifier (solo/startup/enterprise/regulated) | Explainable interview-derived inputs: project type, user capabilities, data sensitivity, irreversible action, external service/deploy/release, provider/offline needs, dependency budget, integration, scale, existing code and access/billing. Include trusted/untrusted tool/content boundary, optional third-party skills and data-egress risk. Conditional TSL/release gates, change-budget and valid N/A; no blanket OPRADOX 27 gates or model-confidence-as-risk fact. | PENDING |
| **P-01.03** | Define adaptive completeness rubric & justified N/A | Conditional DoR/DoD, impact/gate/waiver and target-publication matrix proportional to Phase-0 decisions; record whether published artifact and live runtime exist. Compact low-risk plans pass when complete, risky omissions fail. Scoped owner-bound exceptions cannot waive factual truth/consent. No fixed heading count or literal OPRADOX 27 gates. | PENDING |
| **P-01.04** | Define Phase-0 agreement and question-evidence mapping | Owner interview captures product spirit, application class and risks; reuses answered decisions, asks minimal consequential follow-ups, preserves explicit authority. Derive a compact **project-specific repository navigation map** only when useful; source map is not rule/plan authority. Avoid **interview fatigue**: ask one consequential question at a time when needed, reuse existing Phase-0 answers, permit safe defaults and a reviewable agreement summary; never invent consent or force interviews on understood brownfield. Accessibility/platform gates relevant to actual target. | PENDING |
| **P-01.05** | Define requirements→tasks→acceptance→tests→docs trace model | Stable IDs, bidirectional requirement→task→implementation→selftest/related test→docs→published artifact where applicable; discovered work, untested acceptance and orphan claims visibly flagged. | PENDING |

**P-01 Gate:** at least four contrasting example specs (tiny offline tool, existing brownfield, regulated data tool, multi-platform product) classified transparently; no false uniform plan depth.

### P-02 — GENERATION, ADOPTION, COMPATIBILITY

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-02.01** | Add additive greenfield template generation from the P-01 contract | Actual output includes justified scope, requirements, roadmap and gate matrix; never create blank placeholders and call it complete. | PENDING |
| **P-02.02** | Add brownfield-aware plan strengthening without destructive rewriting | Detect existing rules/plans, prepare targeted map/entrypoint inventory and preview upgrade; preserve users' sections, decisions, comments, history, custom gates, exceptions and nonstandard task-table formats without blind scanning or truncating files. | PENDING |
| **P-02.03** | Produce master roadmap plus proportionate child plans / progressive elaboration | Before coding, draft and prioritize ALL necessary child plans to sufficient depth (IL-15): requirements, scope, dependencies, risks, approvals, tasks, acceptance and test/evidence strategy. A register alone is insufficient; subsequent elaboration strengthens already sufficient plans before execution. Compact navigation index from actual source when needed, advisory only. No duplicate authoritative task ledger, no per-turn boilerplate or orphan changes. | PENDING |
| **P-02.04** | Add omission/intent-drift and conflict surfacing in generated plans | Missing risky requirement, contradictory owner decisions, missing surface-impact, conditional gate/N/A, unapproved exception/waiver, **untrusted instruction injection** and source-to-package impact flagged with evidence; no silent relaxation of security, QA or authorization. | PENDING |
| **P-02.05** | Ensure EN/TR and installer/published package template parity | Snapshot/structural EN/TR parity, clean-lock reproducibility and source/package/VSIX actual content tests; existing Phase-0 and legacy install/upgrades remain compatible. | PENDING |

**P-02 Gate:** generate plans from fixtures across domains, compare with human-known expected clauses; install or generate twice safely (idempotency, no overwrites without clear consent).

### P-03 — DETERMINISTIC PLAN INTEGRITY AUDITOR

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-03.01** | Build safe local parse/normalization layer for Markdown/schema plans | Parse exact task/status/source ranges + optional source SHA-256, recognize multiple valid plan formats, fail to `REVIEW_REQUIRED` on ambiguous structures. No executing Markdown/network; bounded file/path inputs. OPRADOX helper is concept-only donor until separately approved. | PENDING |
| **P-03.02** | Validate required IL-01…IL-17 invariants **where mechanically checkable** | Map each IL to `ENFORCED / HEURISTIC / REQUIRES_EXTERNAL_EVIDENCE / POLICY_ONLY`; no false claim that all 17 are machine-enforced. | PENDING |
| **P-03.03** | Validate dependency, scope, status, cross-table and traceability parity | Missing links, duplicate IDs, invalid DONE, NOT_RUN mismatch, stale base/branch/runtime and package claims, missing approval/waiver/expiry, unresolved DoR/DoD/impact/change budget and flaky-test classification flagged with severity. Test hints never waive required tests. | PENDING |
| **P-03.04** | Extend CLI target verification with optional `--plan` / `--report` capability | Keep existing `agent-os verify --package` / `--target` compatible; optional **read-only** plancheck/report/profile views, source links and clear NOT_RUN warnings. Explicitly distinguish diagnostic mode from executor authorization; no silent read-only agent lock, network, proprietary provider or implicit mutation. | PENDING |
| **P-03.05** | Build comprehensive adversarial tests and fixtures | Detect verbose fake plans, missing risky parts, fabricated PASS, stale branch/main/published artifact claims, wrong IDs, invalid exceptions, fake clean-environment proof, flaky false PASS, conflicting authorization and mode denial, **repo/skill/issue text that attempts to override authority, secrets or tool permission**; accept short-but-complete/N_A. | PENDING |

**P-03 Gate:** meaningful defect catch rate against curated fixtures; false positives documented/controlled; existing verification commands not regressed. Agent text alone cannot produce auditor PASS.

### P-04 — TRACEABILITY, EVIDENCE, REVOCABLE COMPLETION

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-04.01** | Add deterministic requirement→implementation→test→documentation map | Every completed requirement has linked exact proof or visible gap; no file existence masquerading as test execution. | PENDING |
| **P-04.02** | Separate evidence **provenance** from **verdict** | FIXTURE / SIMULATION / LOCAL_EXECUTION / RECORDED_LIVE / LIVE_WRITE as applicable; NOT_RUN, FAILED, BLOCKED, VERIFIED independent of origin; labels do not promote simulation to live. | PENDING |
| **P-04.03** | Add staged task-closure checks with independent-QA handoff | Distinguish executor selftest, feature-branch CI/other tests, non-executor QA, branch candidate, main merge and actual npm/Marketplace deployment. User-authorized work may continue independently where one candidate blocks; review-only stays read-only; no invented approval. | PENDING |
| **P-04.04** | Add content/SHA-bound local evidence manifest/receipt projection | Bind exact task/requirements, MAIN_BASE_SHA, FEATURE_BRANCH HEAD/tree, changed paths, actual tests, ownership release and fingerprints; no secret/user-private data; branch master plan identity and hash may be referenced. Receipt projects truth but cannot grant write/QA/merge authority. | PENDING |
| **P-04.05** | Add staleness/reconciliation and status rollback logic where verifiable | HEAD/evidence/runner/dependency/fixture changes invalidate affected past evidence; optional fingerprint-aware reuse, bounded retry history surviving agent/window changes and source-state readback. Keep historical PASS as history, not current release proof; repeat-fix escalation cannot silently block unrelated safe work. | PENDING |

**P-04 Gate:** run a simulated false-success case and ensure `NOT_RUN`/stale/failed semantics persist; prove real code/CI result never sourced only from model prose.

### P-05 — COLLECTIVE MEMORY, IDE UX, ADAPTER PARITY

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-05.01** | Introduce memory trust/freshness rules to existing Four Pillars | Distinguish owner decisions, verified source facts, lessons and untrusted hints; optional local filename/index-based targeted recall before expensive semantic retrieval, no forced embeddings or duplicated lesson spam. Stale/untrusted memory cannot override current repo. | PENDING |
| **P-05.02** | Make session handoff concise, contextual and falsification-resistant | Handoff records exact task, feature-branch SHA/tree, main baseline, actual execution profile, owner release, dirty/unpublished status, actual tests/NOT_RUN, blockers and repeated repair fingerprint; no false cross-PC clean handoff or public-release claim. Include optional short project map/index when justified. | PENDING |
| **P-05.03** | Add usable **VS Code** plan-health + next safe action experience | Compact, explainable plan health, source links, applicable gate/N/A, evidence and measured performance where available, including **what is genuinely machine-enforced versus advisory, and why each next action is safe/blocked**. Never infer missing metric as zero or confuse advisory warnings with permission denial. Accessible, non-destructive and novice-friendly. | PENDING |
| **P-05.04** | Reconcile CLI/npm/VS Code and native coding-agent adapter behavior | Test actual supported native instruction loading across EN/TR, Fast-Track, brownfield, user-approved coding-mode continuity, tool/model switching and GitHub-only/feature-branch workflow. Slim scoped adapters defer to core, no OPRADOX-specific client or DOT policy leakage; passive files are not runtime enforcement. | PENDING |
| **P-05.05** | Improve installer/update/rollback novice flow | Show what will change, distinguish preview vs write, avoid overwriting existing files invisibly, portable local backups and recovery; **separate source checkout vs packaged install**, no master-plan payload; no auto-publish. | PENDING |

**P-05 Gate:** beginner can see meaningful plan diagnosis without a terminal; test at least two distinct supported coding-agent instruction entrypoints plus a cross-agent handoff; legacy workspace preserved, no mandatory new API/database/service.

### P-06 — OPTIONAL DONOR HARVEST (SEPARATE PER-DONOR AUTHORIZATION)

**Important:** This phase is permitted to begin only after P-00..P-05 independent QA and owner re-approval. **Default** is `CONCEPT_ONLY`; no bulk-copy, platform coupling or heavy dependencies. The initial roadmap does **not** authorize introduction of donor code.

| ID | Candidate | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-06.01** | Cross-repo provenance/licensing audit + donor selection ADR | Include **OPRADOX governance** and originally listed donor repos, immutable source SHA/path→target mapping, copyright/third-party rights/license, migration/additive impact, tested provenance status and class. OPRADOX AO-P1..P4 currently OPEN; do not promote source to verified without actual donor acceptance. | PENDING |
| **P-06.02** | Codex Control Tower traceability/review/preflight patterns | Extract provider-neutral algorithms/contracts first; opt-in; regression tests in both baseline and enhanced flows. | PENDING |
| **P-06.03** | ChangeMesh + ContextSeal scoped authority/evidence and impact preview | Portable, evidence-based optional risk/approval package; no forced DataHub/GCP. | PENDING |
| **P-06.04** | StillDone current-truth/read-back and Basebreak causal witness *where appropriate* | Optional integration hooks only; never claim web/service mutation or causal proof without real external/current evidence. | PENDING |
| **P-06.05** | UiPath/GitLab/Qwen/ZeroKit/As Intended capabilities as adapters or concepts | Per-platform adapter contracts; optional local memory, config preview and authority lessons; no automatic license/cost/external dependency. | PENDING |

**P-06 Gate:** owner approves each donor source-copy event separately; sidecar/extension must be removable with core still passing all mandatory gates. `N/A` is acceptable where donor adds weight without broad benefit.

### P-07 — UNIVERSAL REAL-WORLD ACCEPTANCE & REGRESSION MATRIX

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-07.01** | Tiny offline greenfield test | Short, appropriate plan passes; irrelevant billing/cloud/i18n gates explicitly N/A; false bureaucratic alarms minimized. | PENDING |
| **P-07.02** | Existing brownfield app with nonstandard plan and heavy history | Install/update preserves project; discovered requirements/risks not erased; plan health useful without rewriting. | PENDING |
| **P-07.03** | High-risk/regulated test | Incomplete authority/privacy/migration/rollback plan fails reliably; owner approvals and NOT_RUN remain visible. | PENDING |
| **P-07.04** | Adversarial incomplete/evasive agent output | Fake PASS, missing test, duplicate task ID, scope drift, false live/public claim, future-phase leakage, fake ownership release, read-only-helper mistaken for agent ban, **malicious repo/skill instructions**, reviewer-role spoofing, unauthorized tool/ejection attempt and false cross-stage QA properly flagged. | PENDING |
| **P-07.05** | EN/TR + CLI/IDE + offline/no-cost + cross-agent migration check | Reproducible commands, lockfile clean install, npm pack/extension compile/VSIX/installer **negative search for development plan**, GitHub-only mode on public feature branch, two executor rounds per window and agent-switch handoff without false QA/main/release claims; no-cost/offline modes remain. | PENDING |

**P-07 Gate:** independent full-suite QA at exact SHA, plus disclosed unrun end-user Marketplace/install validation if not executed. Confirm no silent change to old adopters.

### P-08 — RELEASE READINESS / PUBLIC CLAIMS / FINAL DISTRIBUTION SWEEP

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-08.01** | Clean-checkout reproducible complete verification | Exact feature-branch SHA clean checkout, locked package/target verify, Python/Node tests and VS Code compilation, npm pack/VSIX payload matching source, applicable security/secret scan, outputs captured; branch CI may remain NOT_RUN if workflow not triggered. | PENDING |
| **P-08.02** | Truthful product docs and release migration package | Existing/new capabilities labeled real vs planned; novice installation instructions and upgrade note; minor doc queue consolidated. | PENDING |
| **P-08.03** | Independent P-Ω architecture, plan integrity and regression audit | Independent non-executor audit of exact feature-branch final tree/ancestry, branch plan versioned task ledger, real tests/NOT_RUN, donor/license, source/adapter/package parity and **negative distribution proof; plan intentionally present on branch**. Distinct from later main/installed-package verification. | PENDING |
| **P-08.04** | Version/release readiness decision **without automatic publication** | Semver/core/npm/extension proposals and rollback plan. Only if **MERGE APPROVED**, refresh main and branch ancestry, audit rights/history and integrate **clean filtered tested source without plan-bearing branch ancestry** via specifically approved method; CAS/readback/exact-main-SHA CI distinct from branch QA. npm/Marketplace/rename still require separate approvals. | PENDING |
| **P-08.05** | Branch plan retention / multi-PC end-state / public handoff closure | Final independently verified main SHA after approved filtered integration; retain development-branch plan/lineage as the historical master record; verify **no plan file or fingerprint in main Git ancestry, npm/VSIX installer outputs**. Mark the branch plan complete only with actual evidence; do not auto-copy it to main. | PENDING |

**P-08 Gate:** project considered technically ready only with independent QA; new versions/release actions require separate explicit operator approval.

### P-09 — OPTIONAL REBRANDING, NOT AUTHORIZED NOW

| ID | Task | Explicit acceptance / proof | Initial status |
|---|---|---|---|
| **P-09.01** | Research short-list names, package/VS Code/domain/GitHub conflicts and brand rights | Document real availability checks and risks; no assumption that a GitHub search constitutes trademark clearance. | DEFERRED |
| **P-09.02** | Backward-compatible rename/migration plan | Protect existing npm/VS Code identity and installs; tested redirects, hard-coded URLs, package names, CI, documentation, external references. | DEFERRED |
| **P-09.03** | Execute rename/publish only after separate owner approval | Stage/migrate/verify with documented rollback; don't infer publishing permission from this master plan. | DEFERRED |

**P-09 Gate:** phase remains out of scope until explicitly requested.

---

## 4) UNIVERSAL SELFTEST TOPOLOGY

| Surface | Focused tests / smoke | Mandatory boundary |
|---|---|---|
| CLI / npm package | `npm test` (current script delegates to pytest), `npm run verify:package`, `npm run verify:target` where applicable; new plan auditor commands | Existing documented invocations and exit codes remain compatible; report command existence honestly. |
| Python governance tests | `python -m pytest tests -v` or repository's exact current dependency/setup commands | Locale parity, structure, security and package assertions; baseline pre-existing failures distinguishable. |
| VS Code extension | compile `npm run compile` from extension path; extension tests/smoke where available | Marketplace `displayName`/ID preserved absent approval; novice UI and no-op behavior tested. |
| EN/TR governance assets | Paired fixture/snapshot validations | Equivalent lock meaning, no drift; intentionally translated labels allowed. |
| Greenfield / brownfield fixtures | Existing scaffold remains intact; idempotent installation/update | No silent overwrites or ownership transfer of product files. |
| Plan audit adversarial | Short-complete, verbose-incomplete, fake PASS, plan omissions | Deterministic honest verdict and explanatory findings. |
| File/network security | Path traversal/symlink/secret privacy tests; offline mode | No automatic spend, remote writes or execution of plan-contained commands. |
| Optional donor integrations | Isolated contract + no-donor fallback | Core works without source repository/service/API. |
| Live/public surfaces | Explicit only if owner authorizes live checks | NOT_RUN cannot become PASS; no automatic npm/Marketplace publish. |

**Minimum proof per microtask:** scoped diff + exact tests/commands/results + source/revision identity + material documentation truth + omitted gates + rollback/impact assessment. A test failing due to old known baseline issue must be identified, not explained away as current PASS.

---

## 5) MICRO-PHASE OPERATIONS BACKLOG (LIVE)

Suggested coherent batches, **not automatic authorization to jump phase gates**; each executor chat has TUR-1/2 and TUR-2/2 unless a genuine safety prerequisite stops the window:

| Batch | Exact contiguous tasks | Independent QA boundary / notes | Status |
|---|---|---|---|
| B-00A | P-00.01 → P-00.03 | TUR-1/2 = P-00.01–02; TUR-2/2 = P-00.03; both candidates recorded; consolidated same-scope repair candidate in §11.3; independent re-QA remains open, consolidated at P-00 closure unless an earlier genuine gate requires it. | REPAIR |
| B-00B | P-00.04 → P-00.05 | Both repair rounds delivered as candidates (§11.7–11.8); native Git metadata projection and focused installer regressions executed; full native distribution/rollback and independent P-00 gate open. | IN_PROGRESS |
| B-01 | P-01.01 → P-01.05 | 5 contract/spec tasks, inspect together. | PENDING |
| B-02 | P-02.01 → P-02.05 | 5 generation/compatibility tasks. | PENDING |
| B-03 | P-03.01 → P-03.05 | 5 auditor/negative tests tasks. | PENDING |
| B-04 | P-04.01 → P-04.05 | 5 traceability/evidence tasks. | PENDING |
| B-05 | P-05.01 → P-05.05 | 5 memory/UX/adapter tasks. | PENDING |
| B-06 | P-06.01 → P-06.05 | **Not authorized** before explicit owner donor approvals. | PENDING |
| B-07 | P-07.01 → P-07.05 | 5 real-world QA scenarios. | PENDING |
| B-08 | P-08.01 → P-08.05 | Release readiness, **no release/publish**. | PENDING |
| B-09 | P-09.01 → P-09.03 | OPTIONAL, owner approval needed. | DEFERRED |

If adjacent tasks must be separated for safety/unknown dependencies, executor reports exact reason and verified prerequisites; avoid artificial single-task QA. The two turns in an approved window execute **sequentially**, run focused tests per turn, then collect full window checks and one report; independent QA only in separate non-executor context at phase closure or earlier genuine required gate. Repair discovered scoped defects within the round where possible; independent QA defects are consolidated into one same-scope repair request.

---

## 6) THE TASK TRACKING LEDGER (SINGLE SOURCE OF TRUTH)

Maintain updates here **on the authorized development branch**. Public `plans/UAOS_EVOLUTION_STATUS.md` is a sanitized *projection*, not competing task authority. Full task specifications and stable IDs live in §3; do **not** create a second divergent description table. Required fields per task follow:

| Task ID | Parent | Owner | Started (TZ) | Completed (TZ) | Current status | Remote SHA / Evidence / Notes |
|---|---|---|---|---|---|---|
| P-00.01 | P-00 | ChatGPT/GitHub | 2026-12-12 +03:00 | — | REPAIR | Fresh remote baseline, exact native Git commit/tree metadata reconstruction and readback §11.7–11.8; full blob checkout, clean worktree, history and remaining native gates NOT_RUN; re-QA pending. |
| P-00.02 | P-00 | ChatGPT/GitHub | 2026-12-12 +03:00 | — | PASS | Owner-provided independent QA PASS at task source/branch isolation level only; 15 source cases rechecked; runtime/release gates remain NOT_RUN. §11.3. |
| P-00.03 | P-00 | ChatGPT/GitHub | 2026-12-12 +03:00 | — | REPAIR | Consolidated adapter-authority repair candidate, 19 core + 8 prior adapter + 11 authority cases, 55 source surfaces checked; native execution/loading NOT_RUN; independent re-QA pending. §11.3. |
| P-00.04 | P-00 | ChatGPT/GitHub | 2026-12-12 +03:00 | read current remote HEAD | IN_PROGRESS | Installer collision and process safety repairs with native focused fixtures §11.7–11.8; full product, clean-lock, PowerShell, live IDE and artifact acceptance open. |
| P-00.05 | P-00 | ChatGPT/GitHub | 2026-12-12 +03:00 | — | IN_PROGRESS | Scope freeze §11.6; native Git metadata projection 12/12 and refreshed manifest §11.8; full history, artifact, rights/security and independent closure evidence open. |
| P-01.01 | P-01 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-01.02 | P-01 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-01.03 | P-01 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-01.04 | P-01 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-01.05 | P-01 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-02.01 | P-02 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-02.02 | P-02 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-02.03 | P-02 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-02.04 | P-02 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-02.05 | P-02 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-03.01 | P-03 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-03.02 | P-03 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-03.03 | P-03 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-03.04 | P-03 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-03.05 | P-03 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-04.01 | P-04 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-04.02 | P-04 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-04.03 | P-04 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-04.04 | P-04 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-04.05 | P-04 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-05.01 | P-05 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-05.02 | P-05 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-05.03 | P-05 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-05.04 | P-05 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-05.05 | P-05 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-06.01 | P-06 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-06.02 | P-06 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-06.03 | P-06 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-06.04 | P-06 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-06.05 | P-06 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-07.01 | P-07 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-07.02 | P-07 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-07.03 | P-07 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-07.04 | P-07 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-07.05 | P-07 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-08.01 | P-08 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-08.02 | P-08 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-08.03 | P-08 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-08.04 | P-08 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-08.05 | P-08 | UNASSIGNED | — | — | PENDING | Pending evidence + independent QA. |
| P-09.01 | P-09 | UNASSIGNED | — | — | DEFERRED | No authorization; pending explicit owner approval. |
| P-09.02 | P-09 | UNASSIGNED | — | — | DEFERRED | No authorization; pending explicit owner approval. |
| P-09.03 | P-09 | UNASSIGNED | — | — | DEFERRED | No authorization; pending explicit owner approval. |

**Per-task closeout record contract** (add detail directly to matching row or a scoped `## Evidence` subsection):
`Task ID | starting SHA | commit(s) | final remote SHA | exact changed files | focused check(s) + results | CI link/ID | accepted/not-run gates | docs/tech-debt delta | risk/limitations | independent QA verdict + decision date`.

**Discovered work:** use `P-XX.D1` etc., identify parent, minimum-safe containment, risk, why mandatory, which later tasks blocked. No scope expansion or new donor without owner approval.

---

## 7) VALIDATION GATES MATRIX (ADAPTIVE, NO THEATER)

| Gate | Applies to | PASS requires | Initial status |
|---|---|---|---|
| G-DIST | All / release | Master plan **is tracked on PUBLIC development branch**; never enters `main` tree/history, npm/VSIX, installer target or normal release payload; clone/ZIP behavior accurately described; no secrets in branch plan | NOT_RUN |
| G-BRANCH | All development | Correct PUBLIC feature-branch/base ancestry, fresh branch SHA, main untouched before merge, ownership and safe write/readback, no paid CI surprise | NOT_RUN |
| G-AUTH | Modes/CLI/adapters | Read-only helper ≠ read-only executor; explicit authorization preserved; real STOP/Phase-0/scope still binding | NOT_RUN |
| G-TURNS | Executor windows | TUR-1/2 + TUR-2/2, no third unapproved round, exact SHA/affected files/tests each; non-executor QA at phase closure/earlier genuine required gate | NOT_RUN |
| G-CONTEXT | Plans/memory/handoff | Navigation advisory; source current; owner/dirty/unpublished handoff honest, no imaginary distributed lease | NOT_RUN |
| G-BASE | P-00 onward | Refreshed main and feature-branch SHAs; pre-existing failures and baseline tests distinguished | NOT_RUN |
| G-IL | P-00 onward | IL-01..17 preserved, source registry reconciled in candidate, machine-enforceable subset honestly classified | NOT_RUN |
| G-DEPTH | P-01..03 | Risk-adaptive completeness, DoR/DoD, bounded exceptions and justified N/A without heading-count theater | NOT_RUN |
| G-TRACE | P-01..04 | Actual REQ→task→implementation→related tests→docs→release artifact where applicable | NOT_RUN |
| G-LEGACY | P-02/05/07 | Existing workspaces, plans and installation method preserved | NOT_RUN |
| G-EN-TR | Governance/template changes | Meaning parity across EN/TR and supported native adapters | NOT_RUN |
| G-CLI | CLI/package changes | Legacy `verify --package/--target`, statuses and exit codes preserved; new commands tested | NOT_RUN |
| G-VSCODE | Extension changes | Compiles; extension ID/Marketplace stay unchanged absent release approval | NOT_RUN |
| G-REPRO | Package/extension tests | Lockfile clean-run reproducibility, source→npm pack/VSIX content evidence, flaky state not laundered | NOT_RUN |
| G-EVID | P-04 onward | Real runner/CI/external evidence, origin ≠ verdict, NOT_RUN != PASS, historical != fresh | NOT_RUN |
| G-TSL | Branch/merge/publish/deploy transitions | Conditional exact-SHA source/candidate/main/package/runtime observations; no live target => N/A; branch sync != public release | NOT_RUN |
| G-DONOR | P-06 | Specific owner approval, immutable source SHA, source rights/licenses and isolated tests | NOT_RUN |
| G-OFFLINE | All | No forced paid provider, external telemetry, account or cloud dependency | NOT_RUN |
| G-RELEASE | P-08 | Independent branch QA, separate MERGE APPROVED, current-main readback/CI; npm/Marketplace/live have separate approvals and tests | NOT_RUN |
| G-P-OMEGA | Phase/final/material event | Full scope/architecture/evidence/locks/docs/QA reconciliation | NOT_RUN |

**Gate interpretation:** policy-only ≠ machine-enforced. `NOT_RUN` names missing prerequisite and enabling action; `N/A` names the reason that execution is irrelevant. Do not treat an advisory impact classifier, a green fixture or an old CI result as final user acceptance.

---

## 8) RISKS / DEPENDENCIES / MIGRATION CONSTRAINTS

| Risk | Severity | Trigger | Containment |
|---|---|---|---|
| False plan completeness | Critical | Heading/checklist accepted without adequate semantics | Negative fixtures, decision-specific acceptance and honest machine-vs-policy separation |
| Excess ceremony | High | Tiny project forced into enterprise template | Risk-aware short-complete fixtures, justified N/A, exceptions with owner/expiry |
| Silent protection regression | Critical | Adaptive profile weakens scope/authorization/evidence | Preserve IL-01..16 **plus existing IL-17 Snapshot Lock**; source + EN/TR + native adapter regression |
| Existing usage broken | High | npm CLI/VS Code ID/install workflow regressed | Locked clean checkout + source/packaged/VSIX parity, revert plan |
| Master plan delivered to users | Critical | Branch-only plan appears in main history, npm/VSIX, installer output or release archive | Only source-only filtered main integration; actual pack/VSIX/installer/tree negative tests. Branch public exposure is explicitly accepted. |
| Public feature-branch visibility | Accepted transparency risk | WIP code/commit log visible before main merge | Sanitize ALL branch files/messages/logs; user explicitly opted into public progress |
| CI/cost surprise | High | Branch workflow/runner causes spend | Confirm settings/triggers; no paid CI or card changes; NOT_RUN when unavailable |
| Branch/merge/package identity conflation | Critical | Branch QA PASS called released or main SHA inferred | Namespaced refs and receipts, explicit MERGE APPROVED, main/package readback |
| Legacy TSL-01 literal copy | High | Library/CLI forced to have live server | Conditional tested target matrix; no target => N/A, no fictitious parity |
| Reproducibility theater | High | Lockfile drift, stale VSIX/npm artifact or flaky test falsely PASS | Clean-environment and actual packaged-artifact checks |
| Waiver abuse | High | Model marks security approval/real tests N/A | Owner-bound scoped exception/expiry, deny waiver of evidence truth/consent |
| Untrusted memory | High | Old or source-free note treated as current authority | Source, age/conflict checks, quarantine and deterministic current truth |
| Evidence laundering | Critical | Fixture/old recorded run called current live | Origin/verdict separation, readback, freshness, exact refs |
| Provider/dependency capture | High | Donor forces AWS/GCP/DataHub/model/API | Concept-first optional plugins, license and cost gates |
| Rights/license contamination | High | Personal repo includes third-party components/rights | Provenance, license and NOTICE review before donor-copy |
| Multi-PC owner or stale-source collision | High | Agent writes from stale ref/dirty status | One writer, release receipt, **GitHub branch plan as shared source**, fresh SHA/CAS |
| False independent QA | High | Same executor marks own code external PASS | Separate NON-EXECUTOR review; selftest is not independent QA |
| Branding/publishing accidental | Medium | Repo visibility misunderstood as release approval | P-09 optional; main/Marketplace/npm separate explicit consent |

**Tech debt:** report actual delta `0/+N/-N/N/A` with evidence and source impacts, never decorative zero. Do not create unapproved debt; risk-based exception if objectively needed, owner-bound and disclosed.

**Release:** feature-branch commits are public development source, NOT public `main`, npm, Marketplace or live deployment. At P-08 propose tested version/merge method, get independent QA + explicit MERGE APPROVED, verify main exact SHA/readback; obtain separate approval for each package release, rename or deployment.

---

## 9) QA HANDOFF / PER-WINDOW EXECUTOR REPORT CONTRACT

After `TUR-1/2` provide a short real change/evidence checkpoint; after `TUR-2/2` one consolidated two-round report:

1. Current batch + exact task IDs per round, observed initial and final MAIN_BASE_SHA, feature-branch start/turn1/turn2 SHAs and complete commit ancestry.
2. Complete changed-file set including renames/deletions, branch-only paths and tests; plan updates tracked on authorized branch only, no secrets; `main` remains unchanged.
3. Per-task acceptance evidence, actual commands/runners/results/NOT_RUN, source/plan/gate provenance and status (selftest is not independent PASS).
4. Branch exact-SHA CI if executed; otherwise NOT_RUN with reason (no branch workflow ≠ PASS). Dependency-lock/source/packaging checks if applicable.
5. Material docs, EN/TR/adapter parity, donor/license/cost and actual debt delta, owner/next-window release record.
6. Full same-scope defects and deferred cosmetic items; compact Turkish self-contained next-window handoff after TUR-2/2, then STOP.

**Independent QA (phase closure or earlier genuine required gate, not every window):** use a different non-executor window; read exact branch ancestry since last independently verified SHA (none initially), compare main baseline, code/config/tests/docs/full changes, source-vs-package evidence, claims vs provenance, privacy and relevant runtime/CI truth. Report `P-XX.XX — PASS ✅` or `REPAIR ❌` per task; collect all reasonably discoverable same-scope issues and ONE consolidated repair prompt. Do not call self-review independent QA. Do not start a new phase without genuine phase-gate external QA. If TUR-2/2 depends on external approval after TUR-1/2, pause early and obtain that gate.

Two repair loops, wrong SHA, leakage, role/permission confusion or degraded context => `YENİ AKTİF AJAN PENCERESİ AÇ`, with branch, exact prior QA verdict, next task, safe scope and tests. The owner may choose any executor/model between windows; one active overlap writer at a time.

---

## 10) OPERATOR FIRST-RUN INSTRUCTIONS — BRANCH IS THE MASTER PLAN

1. **Do not manually transfer or reattach the plan.** At new executor/QA window read the exact `plans/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md` from `evolution/adaptive-governance-20261212` and establish its blob/branch HEAD. Source of task truth lives **here**, not in memory or an old chat attachment. Owner approvals still have to be explicit and current.
2. The branch was created from public main at `6b83b06212101c238ec28076a2ba7ae819f483f2`; setup commits initially installed an ignore rule and status pointer. v04 deliberately supersedes that ignore rule only on the development branch and tracks this plan. Refresh current branch HEAD, never assume past SHA current. No completed tasks or independent PASS by mere plan commit.
3. B-00A candidate and repair evidence is recorded in §11. Under UAOS-EVO-CONTINUOUS-INTEGRATED-QA-20261212 the owner authorizes safe B-00B work: TUR-1/2 P-00.04; TUR-2/2 P-00.05 after DEVAM. P-00.01/03 remain REPAIR until independent acceptance. Genuine technical prerequisites and the P-00 phase gate remain binding. No writing `main`/npm/Marketplace.
4. At each TUR refresh SHA and update **this same branch plan**: task ID/status/evidence/NOT_RUN, risk, dependencies and checkpoint; no copied official ledger. At TUR-2/2 provide a single consolidated report and compact new-window prompt, then end the window; separate independent QA only when phase closure is ready or an earlier genuine required gate applies.
5. Independent QA checks exact branch code and task acceptance. Only that non-executor context may approve PASS; the authoring executor updates the branch plan with externally received verdict, evidence and exact QA reference, never self-approves.
6. A second PC simply checks out the authorized feature branch (or reads it remotely) and verifies current source; coordinate one writer/owner release. Default source clones may fetch public branch history, which is accepted; normal main worktree and published installers must **not** contain the plan.
7. At P-08 obtain explicit **MERGE APPROVED** for a **clean, filtered source-only integration to main**, excluding this plan and plan-bearing ancestry. Verify exact main history/tree, npm tarball, extension VSIX and installed workspace; separate consent for actual publishing. Retain branch plan as the permanent historical ledger.

### 10.1 NEW-WINDOW EXECUTOR PROMPT — TWO-TURN BRANCH MASTER PLAN

A fresh executor prompt must be written in Turkish and should say: read the live **branch-tracked** plan first; no local attachment is required. Never promote a plan commit to task PASS or main release. Implement only specifically authorized P-00 scope; keep exact ID/QA and two-turn contracts.

---

## 11) TOKEN CHECKPOINT / HANDOFF

```markdown
## UAOS-EVO CHECKPOINT — BRANCH MASTER PLAN
- Active phase/batch: P-00 / B-00B IN_PROGRESS; P-00.01 and P-00.03 REPAIR with consolidated repair candidate; P-00.02 independent task-level PASS per owner-provided QA; P-00.04 and P-00.05 IN_PROGRESS; both rounds delivered; phase closure not ready; independent QA pending.
- Master plan revision: v06 (fixed for routine updates); tracked on feature branch, read exact blob/SHA each window. All execution, independent QA, repair and next-window handoff prompts: Turkish.
- MAIN_BASE_SHA (observed): 6b83b06212101c238ec28076a2ba7ae819f483f2
- FEATURE_BRANCH: evolution/adaptive-governance-20261212; refresh from GitHub, no fabricated HEAD
- Last independently QA-VERIFIED SHA: NONE
- Window start: cff9c9d776626bb38affe28ee9ad97437d087ac8; TUR-1/2 candidate: 70d63a83dcaa438aee5934ae0ed61e5b6fe88455; TUR-2/2 candidate: read current remote HEAD (this plan is in that commit).
- P-00.01/P-00.03: consolidated repair candidate evidence in §11.3; P-00.02 source/branch isolation PASS only; unresolved checks NOT_RUN; no holistic independent acceptance.
- Source inspections: npm package whitelist and installer enumeration omit root plans; actual pack/VSIX/install tests NOT_RUN
- Legacy cap and IL-17 registry mismatch reconciled in P-00.03 candidate; 16 old registry entries unchanged on all six checked donor/template surfaces; source tests do not prove native loading.
- Main/package/live publication: NOT AUTHORIZED; no release truth implied by public branch.
- Plan visibility: owner approved public branch, never ship master plan to main, npm/VSIX or user workspaces.
- Next action: next owner-authorized two-round same-scope repair/native evidence window: P-00.01/03/04 then P-00.04/05, including brownfield loss/rollback and actual package/IDE checks; independent full P-00 phase QA when ready. No P-01 authorization.
- Forbidden: ordinary plan-bearing merge to main, release/publish, P-09 branding, unauthorized P-06 donor code, paid tools, credentials.
```


### 11.1 TUR-1/2 executor evidence — 2026-12-12 (QA_PENDING)

- Start main: `6b83b06212101c238ec28076a2ba7ae819f483f2`, tree `ac63074bd7dfbf402ebfe939114737cd848f722b`; start development: `f0fab9ca0af59069ac81086cc5d175d5adf96f8e`, tree `d2e2edf76b3bf9883ee7cacd9a5fb513c6083f3b`. Compare: main is merge base, branch 5 ahead/0 behind; exactly .gitignore, old status pointer and master plan differed. Recursive trees were not truncated (205/208 entries). The master plan blob at start is `c80237cf70e12bff16f6d105ff76122d62270d33`; absent from current main tree. Repository public, GitHub read/write allowed. Main historical ancestry scan beyond merge-base proof NOT_RUN. Local worktree cleanliness NOT_RUN (GitHub API mode; direct clone DNS unavailable). This checkpoint is committed with its candidate; derive current SHA via remote ref, do not embed a circular self-SHA.
- P-00.01 source inventory: npm 1.2.2 / Node >=18 / bin agent-os; CLI init (EN/TR, legacy, Bash/PowerShell), verify package/target, status. EN/TR rules, templates, root AGENTS, Antigravity/Codex/Claude/Gemini adapters inspected; full native adapter loading and semantic parity NOT_RUN. Root and EN/TR AGENTS include IL-17; both donor rules and both global templates enumerate only IL-01–16. Both locales retain 2–3 microphase cap; IL-15 requires drafted and prioritized child plans, not a heading register. Do not reconcile until P-00.03. VS Code manifest 1.4.7 / lockfile 1.4.5 / tracked artifact named 1.4.6.vsix; source and compiled entrypoints present; actual binary and clean-lock verification NOT_RUN (P-00.04). Existing pytest files: test_governance.py, test_locale_parity.py, test_skills.py. Two main push workflows completed success at exact main SHA; branch start had no push runs/statuses. CI workflows trigger main pushes or PRs, not this branch push. Historical CI is not fresh candidate testing; GitLab configuration inspected, live GitLab status NOT_RUN. Existing test failures cannot be ruled out without a fresh full run.
- P-00.02: existing exact-plan ignore removed on branch; master plan already tracked. Move the branch-only status pointer from docs/ to plans/ because npm and all three installers recursively include docs/. No product runtime or published surface changed. New Node deterministic source guard checks explicit npm and Bash/PowerShell/TS/compiled-JS copy allowlists and forbidden named files outside root plans/. Python wrapper integrates it into existing pytest suite. Real code-mode execution on pinned source: 15 positive/adversarial cases succeeded, including original docs pointer rejection, wildcard/root/missing npm allowlist, all four copy-list regressions, relocated plan, legitimate example plans. Native Node/pytest run on full checkout NOT_RUN; this is source-boundary evidence, not a real package, binary, or installer run. Actual package/VSIX/installer tests and source-to-artifact parity remain assigned to P-00.04 and release gates. Guard does not prove absence of renamed/copied plan text or arbitrary changes to copy logic; later artifact fingerprint checks required.
- Multi-PC contract: stop previous executor; record dirty/unpushed state (unknown is not clean), fetch branch and main, check exact HEAD and clean checkout before editing, use one writer and expected-HEAD non-force update, compare and read back; do not force push/reset. Rollback by scoped forward revert on authorized branch (after owner approval if destructive), retain plan history. For final main integration only after P-08 and explicit MERGE APPROVED: new commit from refreshed main using allowlisted product paths, exclude root plans and development-only pointer/history; inspect candidate tree, ancestry and actual npm/VSIX/installed output before separate publication approval. Plain full Git clone can retrieve public branch objects; default main working tree/ZIP does not. No credentials or personal data. No release authorized or performed by this window.
- Owner clarification: public branch plan explicitly authorized, earlier local-only project instruction superseded. Keep progress here only; pointer is navigation, not a ledger. P-00.01–02 remain IN_PROGRESS pending independent QA and outstanding execution evidence. P-00.03 remains untouched. Gates G-DIST/G-BRANCH/G-BASE remain NOT_RUN for whole-gate acceptance; partial evidence above. No next-phase gate passed.

### 11.2 TUR-2/2 executor evidence — 2026-12-12 (QA_PENDING)

*Historical checkpoint; subsequent owner decision §0.2D supersedes its automatic QA stop, not its evidence.*

- Owner's explicit DEVAM authorized P-00.03 only. Ref refresh: main `6b83b06212101c238ec28076a2ba7ae819f483f2`, branch start `9e2f67bab9e820954bfb2567055bd1a15ef443f8`, tree `1a433b9e6f0e39d693e19f10f38c21fb7c5f1ce5`; this existing commit is the reversible pre-flight reference. The window start was `f0fab9ca0af59069ac81086cc5d175d5adf96f8e`. Source-only candidate was staged in Git tree `6f06d0e6efa81226f6adf6aaf152320808027c13` before updating this plan; no intermediate ref write. Final commit identity is read from the authorized remote branch (avoid circular self-SHA).
- P-00.03: donor EN/TR registry and templates explicitly enumerate IL-01–17. Six registries (including example mirrors) compared against TUR-1/2: all 16 previous registry lines unchanged, IL-17 appended. Root AGENTS incorrect shorthand names for IL-09/10 now defer to canonical rollback/parity meanings while retaining cross-surface and anti-loop duties. Existing snapshot requirement retained and clarified. Same-phase safe batch normally 4–5 tasks, maximum 5 per authorized batch, maximum 3 per agreed round; no concurrency allowance, artificial tasks, unapproved rounds, or phase bypass. Product users can agree to smaller/single-round batches; no imposed ChatGPT-only workflow. Explicit implementation selects code-change; read-only tools do not change executor role or grant write permission; genuine STOP is scoped to affected dependencies, independent QA cannot be self-certified. Existing valid Phase-0 decisions reused; full IL-15 child-plan readiness required before coding. Owner's explicit clarification recorded for P-02.03, and future P-03.02 registry coverage reflects 17 locks; neither future task is started.
- Adapter and documentation reconciliation: old cap removed in locale AGENTS, donor, continue workflows, global-governance skills and copied minimal-SaaS example. Native entrypoints defer to canonical policy; affected Gemini/Claude/Aider/Codex/Antigravity/Cursor/Copilot surfaces clarified. Premature DONE, fake PASS, repeated permission demands and heading-only planning guidance corrected without removing scope, safety, actual tests or approvals. README, architecture, adoption/profile/scenario docs and generic collective lesson/pattern synced. Existing installer, CLI, extension source/dist, versions, package manifest and CI triggers not modified. No new dependencies or external service.
- Executed deterministic JavaScript source regressions in connector code runtime on actual staged Git blobs: core 19/19 (16 source files; positive current candidate and 18 negative cases), adapter 8/8 (17 source files; positive current candidate and 7 negative cases). Negative fixtures cover batch widening, EN/TR drift, old cap, read-only role downgrade, privilege escalation, unsafe STOP, self-approval, NOT_RUN promotion, IL-15 placeholder/deferred plans, missing/renumbered IL-17, unsafe rollback and adapter early DONE. First core test attempt miscounted explanatory IL-15/17 bullets; corrected parser to restrict to the registry and reran successfully. Added Node regression scripts and pytest integration. These are static source/fixture assertions, not runtime policy enforcement, independent QA or actual agent instruction-loading tests. No claim of semantic completeness from strings alone. Direct native git ls-remote failed DNS (Could not resolve host: github.com); local Node v22.16.0 and pytest 9.0.2 available but no full checkout. Native Node/pytest full suite, CLI verification, native agent loading, actual package/VSIX/installer negatives, clean-lock extension build, full main historical scan, live GitLab and release checks remain NOT_RUN. Existing lockfile 1.4.5 / manifest 1.4.7 / named VSIX 1.4.6 unresolved for P-00.04. Other historical adapter lock-label/format issues outside this scoped reconciliation require subsequent P-03.02/P-05.04 validation, not silent renumbering.
- TUR-2/2 changed paths (including this plan; source diff verified against starting tree): `.agents/AGENTS.md`, `AGENTS.md`, `README.md`, `agent_memory.json`, `docs/ARCHITECTURE.md`, `docs/BROWNFIELD_ADOPTION_PLAYBOOK.md`, `docs/GOVERNANCE_PROFILES.md`, `docs/REAL_WORLD_SCENARIOS.md`, `en/.agent/rules/global-governance.md`, `en/.agent/skills/global-governance/SKILL.md`, `en/.agent/workflows/continue.md`, `en/.agent/workflows/session-bootstrap.md`, `en/.codex/AGENTS.md`, `en/.cursor/rules/global-governance.mdc`, `en/.github/copilot-instructions.md`, `en/.github/instructions/global-agent.instructions.md`, `en/AGENTS.md`, `en/AGENT_OS_PLAN_TEMPLATE.md`, `en/AGENT_OS_RULES.md`, `en/AIDER.md`, `en/CLAUDE.md`, `en/GEMINI.md`, `en/README.md`, `examples/minimal-saas/AGENTS.md`, `examples/minimal-saas/AGENT_OS_PLAN_TEMPLATE.md`, `examples/minimal-saas/AGENT_OS_RULES.md`, `plans/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md`, `tests/governance-adapter-policy.test.cjs`, `tests/governance-batch-policy.test.cjs`, `tests/test_governance_batch_policy.py`, `tr/.agent/rules/global-governance.md`, `tr/.agent/skills/global-governance/SKILL.md`, `tr/.agent/workflows/devam.md`, `tr/.agent/workflows/session-bootstrap.md`, `tr/.codex/AGENTS.md`, `tr/.cursor/rules/global-governance.mdc`, `tr/.github/copilot-instructions.md`, `tr/.github/instructions/global-agent.instructions.md`, `tr/AGENTS.md`, `tr/AGENT_OS_PLAN_TEMPLATE.md`, `tr/AGENT_OS_RULES.md`, `tr/AIDER.md`, `tr/CLAUDE.md`, `tr/GEMINI.md`, `tr/README.md`.
- G-AUTH/G-IL/G-EN-TR/G-TURNS: partial source/fixture and workflow evidence above; full gate acceptance remains NOT_RUN/QA_PENDING. G-DIST/G-BASE/G-BRANCH: source and readback evidence, artifact and native checks pending. B-00A all three tasks remain IN_PROGRESS pending consolidated independent PASS/REPAIR and outstanding verification. No P-00.04 or later implementation. Stop after this round. Next safe action is separate QA for exact full B-00A change set; on PASS plus owner authorization B-00B (P-00.04 then P-00.05). No main integration/publishing.

### 11.3 B-00A consolidated same-scope repair — 2026-12-12 (independent re-QA pending)

*Historical checkpoint: authorization and STOP statements below describe that delivery, superseded prospectively by §0.2D owner decision UAOS-EVO-CONTINUOUS-INTEGRATED-QA-20261212. Evidence and verdicts are unchanged.*

- Owner-provided independent QA verdict: P-00.01 REPAIR (baseline evidence gaps), P-00.02 PASS (task-level source and branch isolation only), P-00.03 REPAIR (root/native authority conflicts and insufficient regressions), B-00A REPAIR, B-00B unauthorized, last holistic independent QA-verified development SHA NONE. This repair is explicitly authorized for P-00.01/P-00.03 only plus P-00.02 regression; no new phase, release, or self-approval.
- Fresh remote baseline: development HEAD `10ac87722b05611ce2d8427aada93e4725b7c48e`, tree `98462fe38f3aef0e1a6df789e1811de5b73c3b8c`, master-plan blob `902cdb031f144bb394ac170c622813c222c46c09`; main `6b83b06212101c238ec28076a2ba7ae819f483f2`, tree `ac63074bd7dfbf402ebfe939114737cd848f722b`. GitHub compare: main is merge base, 8 ahead/0 behind; recursive trees complete (development 213 entries, main 205); both named development plan/pointer absent from main tree. Repository public, connector repository metadata pull/push/admin/maintain/triage=true; this does not establish native local access or bypass explicit authority. Existing development HEAD is reversible pre-flight snapshot; scoped forward revert is rollback path, never force reset or discard user changes. No local worktree was available. Full main historical scan beyond merge base remains NOT_RUN.
- P-00.01 inventory: `VERSION` 1.2.2 (blob `23aa8390630cc1ae7f102ddd472e4ba48b689844`), npm 1.2.2 (manifest `705bf4445a4338112bc6d85a3f27b14ef4ad732c`), Node >=18, CLI init EN/TR/legacy delegates Bash/PowerShell, status, verify package/target; npm files whitelist includes EN/TR, root adapters, enumerated shared paths, excludes root plans/. Bash/PowerShell and VS Code TS/compiled JS enumerate shared copy surfaces; locale native/legacy instructions and root entrypoints inventoried. VS Code manifest 1.4.7 (blob `a43a9757aae143992370f75056f8b19882e04ebb`), lockfile 1.4.5 (blob `b7873f1928aa6a36770de9b1a48893698ec4c581`), tracked filename 1.4.6.vsix (blob `76279e358d8a322f4f173eab2267277af3d3c93a`); unresolved, no binary inspection or version repair in this scope. Root AGENTS blob `8165a043dada4c32a309fc4029e60055e096ada9`; EN/TR AGENTS blobs `b9f5b3163ec4f6de45f95ef9bfa5088db9373f1d` / `608fadab8591ae81acd2672347ce38bba239f17d`; EN/TR donor blobs `eab4985557255bbb9b94c4b2b05f4ce3493b6ac5` / `3eca1e883175fd9df19ed01a132454efec0ad8ab`. Both main workflows (Agent Compliance Check, Universal Agent OS Package Check) completed success at exact main SHA; development start had zero Actions runs. Historical main CI is not candidate testing.
- Native environment and real commands: Node v22.16.0, Python 3.13.5, pytest 9.0.2, git 2.47.3. `git ls-remote https://github.com/zyganali-glitch/Universal-Agent-OS.git refs/heads/main refs/heads/evolution/adaptive-governance-20261212` exit 128 (Could not resolve host: github.com); `git status --porcelain` exit 128 (not a git repository). Native full checkout, cleanliness, `node --test tests/*.test.cjs`, `python -m pytest tests -v`, CLI verification, native agent loading and runtime semantic acceptance NOT_RUN. No exit code invented for unexecuted tests.
- P-00.03 source repair: root and localized legacy/native entrypoints, canonical AGENTS/donor and resume/bootstrap/skill surfaces plus affected example core mirrors now explicitly separate read-only baseline/alignment and review/prompt-building from authorized implementation. IL-14 inspection is read-only; modernization is conditional on existing scoped authority, Phase-0, IL-15, IL-17 and required approvals. Direct unconditional Claude/Gemini action clauses and Aider blanket Git/Bash restriction corrected, including explicit read-only Git/Bash discovery vs state-changing commands. Plan/memory updates are authorized implementation duties, not review mutation. Existing anti-paralysis, one-writer, STOP, full planning, snapshot and independent QA requirements retained. Existing legacy mixed-language formatting and non-authority historical lock-label issues remain outside this repair. GitLab Duo flow and VS Code chat prompt/runtime enforcement not changed; actual loading and permission behavior remain open to native/phase-specific verification. No changes to CLI, package manifests, extension runtime/source/dist, installer, CI, dependencies or published artifacts.
- Exact staged source/test tree before this ledger update: `2e98a30d60c8a515c0f51ee609a90e0c0f14d88c`. Connector JavaScript runtime executed actual test functions extracted from pinned tree blobs (not native Node wrappers): existing core 19/19 (16 source files), existing adapter 8/8 (17 files), distribution 15/15 (five packaging/copy sources + recursive tree; source boundary checked on earlier staged tree `0c7788930717b12f26ceb160e6c9323f26d54c85`, same distribution sources on final staged tree); new authority contract positive validation 55/55 source paths in groups plus 11/11 positive/adversarial cases (10 negative cases exercised against actual involved blobs). First existing adapter test failed because duplicate appended Antigravity delegation text masked its negative fixture; corrected the duplicate wording and reran successfully. First grouped test read exceeded connector call limit; split into groups, all checked. These are deterministic source assertions and injected regression fixtures, not native loading, executable permission enforcement or independent QA. New Node test integrated into pytest wrapper; full native suites NOT_RUN.
- Changed paths (58, including this plan): `.agentrules`, `.agents/AGENTS.md`, `.clinerules`, `.cursorrules`, `.devinrules`, `.github/copilot-instructions.md`, `.openhands_instructions`, `.roorules`, `.windsurfrules`, `AGENTS.md`, `AIDER.md`, `CLAUDE.md`, `GEMINI.md`, `en/.agent/rules/global-governance.md`, `en/.agent/skills/global-governance/SKILL.md`, `en/.agent/workflows/continue.md`, `en/.agent/workflows/session-bootstrap.md`, `en/.agentrules`, `en/.clinerules`, `en/.codex/AGENTS.md`, `en/.cursor/rules/global-governance.mdc`, `en/.cursorrules`, `en/.devinrules`, `en/.github/copilot-instructions.md`, `en/.github/instructions/global-agent.instructions.md`, `en/.openhands_instructions`, `en/.roorules`, `en/.windsurfrules`, `en/AGENTS.md`, `en/AGENT_OS_RULES.md`, `en/AIDER.md`, `en/CLAUDE.md`, `en/GEMINI.md`, `examples/minimal-saas/AGENTS.md`, `examples/minimal-saas/AGENT_OS_RULES.md`, `plans/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md`, `tests/governance-adapter-authority.test.cjs`, `tests/test_governance_batch_policy.py`, `tr/.agent/rules/global-governance.md`, `tr/.agent/skills/global-governance/SKILL.md`, `tr/.agent/workflows/devam.md`, `tr/.agent/workflows/session-bootstrap.md`, `tr/.agentrules`, `tr/.clinerules`, `tr/.codex/AGENTS.md`, `tr/.cursor/rules/global-governance.mdc`, `tr/.cursorrules`, `tr/.devinrules`, `tr/.github/copilot-instructions.md`, `tr/.github/instructions/global-agent.instructions.md`, `tr/.openhands_instructions`, `tr/.roorules`, `tr/.windsurfrules`, `tr/AGENTS.md`, `tr/AGENT_OS_RULES.md`, `tr/AIDER.md`, `tr/CLAUDE.md`, `tr/GEMINI.md`. No source files deleted. P-00.02 remains owner-provided independent PASS for task-level source/branch isolation only; runtime package/VSIX/install and main history gates remain open. Whole B-00A remains REPAIR until independent re-QA of complete scope. No P-00.04/P-00.05/P-01 started.
- Delivery: single atomic commit with starting HEAD as parent, fresh expected-HEAD non-force update, then exact ref/tree/blob readback required. Read final SHA from remote ref (avoid circular self-SHA). Main remains read-only. STOP after repair; separate non-executor re-QA required, with P-00.01 native evidence gaps and P-00.03 real native semantics explicitly assessed; B-00B still unauthorized.

**Final boundary (revision v06):** Canonical development plan is versioned in public feature branch for ChatGPT/multi-PC continuity; it is **intentionally visible in branch history** but not a shipped artifact. Clean filtered main integration must exclude both the plan file and its ancestry. Existing users, all original donor locks plus observed IL-17, free/offline-first architecture, Phase-0 intent and non-executor QA remain protected.

### 11.4 B-00B TUR-1/2 — methodology checkpoint — 2026-12-12

- Owner decision §0.2D implemented; this checkpoint is NOT a development round by itself. Start HEAD `cff9c9d776626bb38affe28ee9ad97437d087ac8`, tree `e5319a164695d1eb89082197bec002dcfa705933`, main `6b83b06212101c238ec28076a2ba7ae819f483f2`; development ahead 9, behind 0, common base main, 75 changed paths. Existing commit is recoverable snapshot; local clean worktree unavailable. EN/TR generic governance, example and resume/skill surfaces preserve IL-01–17 and owner-defined cadence, integrate phase-level QA. Shipped memory templates remain project-neutral. Core source policy fixtures 22/22 (19 prior + 3 new) executed via connector JavaScript runtime on same candidate texts in preceding staging attempt; native Node/full checkout NOT_RUN; no independent acceptance. Changed paths: `AGENTS.md`, `en/AGENTS.md`, `tr/AGENTS.md`, `en/AGENT_OS_RULES.md`, `tr/AGENT_OS_RULES.md`, `en/AGENT_OS_PLAN_TEMPLATE.md`, `tr/AGENT_OS_PLAN_TEMPLATE.md`, `examples/minimal-saas/AGENTS.md`, `examples/minimal-saas/AGENT_OS_RULES.md`, `examples/minimal-saas/AGENT_OS_PLAN_TEMPLATE.md`, `en/.agent/workflows/continue.md`, `tr/.agent/workflows/devam.md`, `en/.agent/skills/global-governance/SKILL.md`, `tr/.agent/skills/global-governance/SKILL.md`, `tests/governance-batch-policy.test.cjs`, `plans/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md`. P-00.04 real baseline and regression work follows within TUR-1/2. No main/release write.


### 11.5 B-00B TUR-1/2 — P-00.04 integrated baseline candidate — 2026-12-12

- Methodology commit `0bb06a89767a44b403e159a5c5f70ea8ad2ca749` read back with tree `da48c9c06baa89ca750a724688b44c2510fe88c9` and parent `cff9c9d776626bb38affe28ee9ad97437d087ac8`. Core candidate 22/22 source policy scenarios from §11.4. P-00.04 scoped work: CLI target verify now accepts EN continue.md or TR devam.md matching status and IDE; explicitly reports structural-only evidence. Status missing-workflow message lists both. Extension lockfile root metadata aligned to manifest 1.4.7; all dependency records and integrity unchanged. EN/TR installation documentation updated. No runtime VS Code change, release bump or binary re-labeling.
- Executed 15/15 existing distribution source/fixture cases in connector JS runtime using exact pinned sources and proposed tracked file set. Executed 7/7 CLI verify/status source scenarios against simulated filesystem/process: old TR fails, corrected EN/TR pass, missing workflow fails, semantic limitation message, status consistency and both missing workflow names. Source simulation is NOT native Node or installed workspace acceptance. Prior adapter and authority cases retained; not rerun in this checkpoint. No independent QA claim.
- Added `tests/test_product_baseline.py` for native CLI EN/TR greenfield/brownfield, source verify and lock checks, actual npm pack dry-run + tarball + offline install, VSIX fingerprint/manifest/compiled-output inspection. Test infrastructure added, native execution NOT_RUN: direct GitHub DNS unavailable; Node 22.16.0/npm 10.9.2 present but full checkout unavailable; PowerShell/VSCE unavailable. Actual native CLI/Bash/PowerShell, npm pack/install, extension npm ci/compile/VSIX, native IDE/adapter loading, exact candidate CI and full main history scan remain NOT_RUN. Current tracked 1.4.6 VSIX is not a 1.4.7 candidate; source and compiled JS observe remote default branch clone, actual IDE clone/ref selection NOT_RUN. Presence-only intentionally not semantic validation.
- Open brownfield risks from source inspection: generated NEXT_STEPS.md can be overwritten without collision backup; second-resolution backup directory naming can collide on quick repeat. Full repeated-install/rollback and source-to-dist/native behavior remain open. No unsupported source-map or installer edits. P-00.01/03 remain REPAIR, P-00.02 historical source-scope PASS preserved; P-00.04 IN_PROGRESS and P-00.05 PENDING. Changed paths (7): `docs/INSTALLATION_MANIFEST.md`, `README.md`, `extensions/vscode/package-lock.json`, `cli/verify.js`, `cli/status.js`, `tests/test_product_baseline.py`, `plans/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md`. Methodology and baseline commits together comprise TUR-1/2; no separate administrative QA stop. Main/release unchanged by this work. Await DEVAM for P-00.05 without entering P-01.


### 11.6 B-00B TUR-2/2 — P-00.05 scope freeze and source-only integration rehearsal — 2026-12-12

**Frozen product contract (candidate, no release authority):** §1 remains authoritative. UAOS is a provider-neutral governance framework, not an agent runtime, orchestration SaaS, paid API gateway or donor-product clone. Preserve all 17 locks, Phase-0 agreement, IL-15 complete drafted/prioritized child plans, IL-17 recoverable snapshots, brownfield zero-loss behavior, EN/TR, current CLI/npm/VS Code/install/upgrade/adapters, offline/free use and MIT rights. Adaptive planning changes depth, not mandatory completeness or evidence. No telemetry, paid services, forced API, model lock-in, automatic publish or brand change. Scope changes require owner decision in this plan. Source policy, deterministic checks, advisory analysis and actual external integration stay separate. Branch status pointer is a projection only.

**Source-only integration / rollback contract:** current main `6b83b06212101c238ec28076a2ba7ae819f483f2`, tree `ac63074bd7dfbf402ebfe939114737cd848f722b`; TUR-2 start `70d63a83dcaa438aee5934ae0ed61e5b6fe88455`, tree `41214da5c5790be66b007852da189f9e038851a2`; common base main, ahead 11, behind 0, 80 changed paths. Public branch objects may be fetched by full clone. Exact current main tree contains neither plan nor status pointer. Main-history path queries for exact plan, plans/status and historical docs/status returned zero commits (narrow path check, NOT full history content scan). At P-08 regenerate explicit per-path before/after SHA+mode allowlist against fresh main and tested branch; independent QA inspects rights, secrets, content, source/dist and excluded history. Only after MERGE APPROVED create a clean source-only commit with exactly current main as parent, no merge/cherry-pick or plan-bearing ancestry. Verify complete projected tree and single parent, non-force CAS and exact readback. Drift, extra path, leaked plan/fingerprint or unexpected parent => STOP affected integration. No integration commit created here. Rollback via a new reviewed inverse source-only commit from current main, preserving unrelated changes; no force/reset. Installer acceptance requires recoverable snapshots, collision backups, original user files and verified restore/reinstall. Releases require separate explicit consent after exact-main artifact tests, published version/manifest/checksum/installed payload verification; rollback/republication separately authorized. Do not rename stale VSIX or imply release from source version.

**Executable read-only rehearsal:** `plans/evidence/verify-source-only-integration.cjs` and `plans/evidence/P00-source-only-projection.json` are branch-only evidence, not a second task ledger or shipped product. Manifest pins 74 eligible source paths; 7 excluded paths (branch-specific .gitignore, plan/status, branch-only boundary tests and these evidence files); 1 held for review (native baseline test contains branch-specific markers and needs production-safe review). Unchanged main files preserved. Proposed delta 82 paths; projected tree 153 entries. Executed actual metadata projection and 12/12 positive/adversarial cases in connector JS runtime using remote tree identities and proposed new source blobs; rejects wholesale branch tree, extra paths, stale blob/mode, duplicate classification, plan promotion and wrong/multiple parents. Not an integration commit or native Git execution. Local read-only command: node plans/evidence/verify-source-only-integration.cjs plans/evidence/P00-source-only-projection.json <exact-main-SHA> <exact-development-SHA> [exact-integration-SHA]. Regenerate and independently approve at P-08; no production write authority. All 74 eligible pre-round changed text blobs scanned for five plan identity markers and common credential patterns, zero matches; three modified eligible files rechecked for plan markers. Limited pattern inspection, not comprehensive security/rights clearance. LICENSE/LICENSING remain MIT; no donor code, dependency or license change this round.

**P-01 prerequisite detail (planning only; IDs and acceptance criteria in §3 unchanged):**

| Existing ID | Required design/test handoff | Dependencies and risk |
|---|---|---|
| P-01.01 | Portable versioned schema, vocabulary, legacy migration/error fixtures; identity/scope/decisions/requirements/tasks/gates/evidence/risks/links. | P-00 independent acceptance; no silent migration. |
| P-01.02 | Explainable features/risk inputs, four contrasting fixtures, conditional gates and trust/data-egress boundaries. | P-01.01 vocabulary; no confidence-based risk facts or paid/vendor dependence. |
| P-01.03 | Conditional DoR/DoD, reasoned N/A and approval-bound waivers; missing-risk and short-complete fixtures. | P-01.01/02; factual truth, consent and mandatory gates cannot be waived. |
| P-01.04 | Phase-0 decision/question evidence, reuse decisions, minimal consequential follow-ups, optional source map; novice/brownfield fixtures. | P-01.01–03; no invented consent or repeated interview; proportional accessibility. |
| P-01.05 | Stable bidirectional requirement/task/implementation/test/docs/artifact trace; orphan/missing evidence negatives. | P-01.01–04; no false publication or fabricated evidence. |

Before P-01 implementation independently close P-00, obtain owner authorization, verify all necessary child plans across roadmap drafted and prioritized at sufficient depth under IL-15, and snapshot source. This table refines existing P-01 scope but does not certify all child-plan readiness or start P-01. Later tasks and P-01 Gate unchanged.

**Round evidence and remaining gaps:** README and architecture corrected stale cadence/IL-14 documentation; generic collective memory updated without branch details. No installer/CLI behavior or compiled VS Code files changed in TUR-2. P-00.01/03 retain REPAIR; P-00.02 historical source-scope PASS; P-00.04/05 IN_PROGRESS. Native full checkout, all native tests including npm/VSIX/install, Windows/PowerShell, IDE adapter loading, clean-lock compile, tracked stale VSIX, full historical fingerprint/security/license audit and repeated brownfield collision/rollback repair remain open. Known NEXT_STEPS overwrite and timestamp collision across installer surfaces need coherent source+compiled+native repair; do not claim zero-loss. P-00 closure NOT READY; next two-round window must use a capable native executor (or GitHub+verified local execution) and consolidate same-scope repairs/evidence. No futile DNS retry. No P-01 or main/release write. Independent QA not performed by executor. Combined TUR-1/2 and TUR-2/2: 44/44 earlier source fixtures + 12/12 projection cases, distinct suites, not native acceptance. Initial projection script evaluation failed due to shebang in JS function evaluation; corrected and reran, no ref write from failed attempt.


### 11.7 P-00 kapanış geliştirmesi — TUR-1/2 — 2026-12-12

- Owner-authorized scope: P-00.01, P-00.03, P-00.04 only; `UAOS-EVO-CONTINUOUS-INTEGRATED-QA-20261212`. Retain v06, existing task IDs, single writer, two sequential rounds; main is read-only. Existing Phase-0 decisions reused; prior exact feature commit is recoverable source snapshot (IL-17). P-01 implementation and release not authorized.
- Start development HEAD `1af59eb9454bfeb72356b3a89f2cbcf44ae11995`, tree `88a44e0b0ce154fba43624bc520eff0973e90471`, parent `70d63a83dcaa438aee5934ae0ed61e5b6fe88455`; main `6b83b06212101c238ec28076a2ba7ae819f483f2`, tree `ac63074bd7dfbf402ebfe939114737cd848f722b`, common base main, ahead 12 behind 0. Remote tree inspected; full native checkout/working-tree status NOT_RUN (GitHub DNS unavailable). Canonical rules, locale templates, Turkish memory pillars and applicable adapter read; no policy/lock changes in this round.
- Reproduced native defects with exact Bash blob `c628c50f5d5def5daf74f5d0f4baa6cfa5f54b52`: same-second reinstallation reuses backup root; shared then locale `.github/copilot-instructions.md` copy overwrites original backup; ordinary NEXT_STEPS.md is already preserved but a dangling symlink creates an external file. The actual recursive Git tree confirms that Copilot file overlap in both locale packs. Correct the previous broad overwrite hypothesis: regular existing NEXT_STEPS.md was not overwritten in these fixtures.
- Real implementation: unique backup root per legacy install (Bash mktemp, PowerShell GUID and exclusive directory creation, VS Code mkdtemp); preserve original collision bytes once; skip shared copies when the selected locale owns the same file; create onboarding and quarantine helpers exclusively; reject backup-parent links/junctions; VS Code avoids opening a nonregular NEXT_STEPS entry. No dependency, manifest version, lockfile, public interface or release change. Changed path allowlist: `init-agent-os.sh`, `init-agent-os.ps1`, `extensions/vscode/src/extension.ts`, `extensions/vscode/out/extension.js`, `extensions/vscode/out/extension.js.map`, `tests/test_installer_collision_safety.py`, `docs/INSTALLATION_MANIFEST.md`, `docs/ARCHITECTURE.md`, `README.md`, `agent_memory.json`, this plan.
- Native execution evidence: Linux Bash + Node 22.16.0, npm 10.9.2, Git 2.47.3, globally installed tsc 5.8.3; exact remote TypeScript source `98b7fdfbfe62c26ccc2492349e8589fb99f9ce30` transcribed and Git-hashed; baseline tsc emission exactly matched tracked JS `71487ba9134d2233b601df9baefe253b7996679c` and map `b1f9847d2875d53997f533ee18334c29adb00abc`. Candidate tsc -p ./ emitted JS/map but returned errors because locked dependencies/type declarations were absent; NOT a successful clean-lock compile (locked compiler 5.9.3). Native emitted candidate TS/JS/map blobs: `2a7599d3a4e19400c293ca6bd4b0625bc6ecd882`, `efadc18039e408fcdb5d6a38c7e3ccc687e5037f`, `7edc08eccb092a459b745b082beb893503b56789`. Bash syntax and Node syntax passed. New test `python -m pytest tests/test_installer_collision_safety.py -q -rs`: unmodified baseline 10 FAIL, 4 PASS, 7 SKIP; repaired candidate 14 PASS, 7 SKIP (PowerShell NOT_RUN). Native files and actual byte comparisons, not source simulation; VS Code JavaScript installer functions executed with mocked vscode module, NOT live IDE. Fixed-time Bash and Node fixtures, both locales, greenfield, repeat/upgrade-style install, original copilot/AGENTS/README helper collision bytes, untouched user README/notes/quarantine/app bytes, missing overlap not spuriously backed up, explicit restore of all overwritten fixture originals, reinstall, dangling helper link, backup-parent symlink. Partial payload fixture is not full product install or full rollback; root plan non-copy fixture not full artifact containment.
- Candidate blobs verified against actual local Bash, TS, emitted JS/map and test blobs: Bash `238d594c277dfc79aa3d05302ca6b083f1232f44`; test `b4650ecd87a46fc8aafd990724f87584e233fd98`. PowerShell source candidate only, native parse and runtime NOT_RUN. Preserve normal EN/TR governance, CLI, Phase-0/Fast-Track/IL-15/IL-17 and structural verify behavior; full native governance core, adapter-policy/authority, distribution-boundary suite and CLI tests NOT_RUN (full exact checkout unavailable). Earlier 56/56 source/fixture evidence is separate, not repeated or converted to native PASS.
- Remaining risks / NOT_RUN: actual Windows PowerShell, clean-lock tsc compile, native IDE activation and instruction loading; full checkout, all native core/CLI/adapter suites, actual npm pack and offline install, real candidate VSIX, source-only integration manifest refresh and native Git verification (TUR-2 scope), full main history, security/dependency/license and package equality; full workspace rollback including newly introduced files/metadata and safe failure at arbitrary destination links/type conflicts remain unproven. Existing VS Code fixed `.agentos-temp` cleanup and default remote main clone remain open safety/installed-candidate concerns; do not claim blanket zero-loss or actual release. No automatic transactional rollback implemented. PowerShell candidate requires native validation; no package/production write. No independent acceptance by executor.
- Status: P-00.01 REPAIR, P-00.02 prior independent source-scope PASS unchanged, P-00.03 REPAIR, P-00.04 IN_PROGRESS, P-00.05 IN_PROGRESS. Phase closure NOT READY. Delivery target only feature branch, atomic tree, expected start HEAD/non-force CAS and exact readback; record resulting SHA from remote rather than self-referential plan. Await owner DEVAM for TUR-2/2 in the same window; no separate QA prompt or P-01.


### 11.8 P-00 kapanış geliştirmesi — TUR-2/2 — 2026-12-12

- Owner DEVAM authorizes only the second sequential round of the existing P-00 closure window (P-00.04/05 and scoped remaining safety repairs); v06 retained, no P-01 implementation. Start development `d0398ad6f5bb720402fdb8bec4d8dcdd9f77f38e`, tree `40c630e3cfc1055d9501a36c3be35a086177a586`, parent `1af59eb9454bfeb72356b3a89f2cbcf44ae11995`. Main `6b83b06212101c238ec28076a2ba7ae819f483f2`, tree `ac63074bd7dfbf402ebfe939114737cd848f722b`, ahead 13 behind 0, merge base main. Fresh canonical plan/rules and applicable adapter inspected. Exact remote commit is IL-17 source snapshot. No native full worktree claim.
- Real remaining product repairs: CLI bootstrap invokes PowerShell/Bash with `execFileSync` argument arrays rather than interpolated shell strings; preserves existing locale/legacy parameters. VS Code initializes a unique OS temporary clone directory (mkdtemp), invokes Git with `execFile` argument array and preserves existing workspace `.agentos-temp` user data. Owned clone cleaned on successful or failed fetch/configuration; cleanup failure warns. Default-branch clone behavior unchanged, no live remote clone tested. No dependency or version changes. Native global tsc 5.8.3 emitted source/JS/map; clean compilation failed because locked declarations unavailable, not PASS. Candidate blobs CLI `9a11255d0ed58b12325ee3cd0b9ff12ce8683f09`, TS `2c2a451c584b0500d0437080b32f3afb5072199f`, JS `f2d7c2e0f0e5e95bc63b9c888ab84b6af5349fbd`, map `1fde1d1d54d7bad3abe90804457d4cb868dac4bd`; local-to-staged SHA equality verified.
- Native regressions: `node --test tests/installer-process-safety.test.cjs` baseline 0 PASS/5 FAIL, repaired 5 PASS/0 FAIL. Real Bash via CLI in a literal path containing shell metacharacters, EN/TR; compiled VS Code command success EN/TR, clone error, payload error with mocked IDE host/remote clone but real files and exact byte preservation. `python -m pytest tests/test_installer_collision_safety.py -q -rs`: 15 PASS, 7 SKIP (PowerShell unavailable), including one wrapper of those 5 Node cases; do not double-count the wrapper. Thus 14 collision + 5 process cases = 19 distinct native focused cases, 7 NOT_RUN, not full native product or live IDE acceptance. Existing fixture backup restore verified §11.7; whole workspace rollback/new-file removal, destination-link/type-conflict and failure-mid-copy safety remain unproven. No new policy/lock changes. Test blobs `d42413dec16665d815e6a8c49cf7f7266b11ccfc` and `92363326e94baa1cc39e16440b986a6829619ce9`.
- Real native Git metadata exercise: obtained complete remote recursive tree records (149 main, 161 start development regular files, 88 changed paths, no truncation); used isolated bare Git and `git mktree --missing -z` to reconstruct trees with exact remote tree hashes and `git hash-object -w -t commit --stdin` to reconstruct both exact unsigned commit objects from public metadata. No refs moved. Exact verifier blob `5bc7e64eb60b4fca484da6be41023ec5d30a84fd` run through native Node/actual `git ls-tree` against both exact commit IDs and regenerated start-snapshot manifest: 12/12, 154 projected paths, integrationVerified=false. This is native Git metadata verification, not full content checkout/history scan. Refreshed branch-only projection manifest for this round's source delta: `8949b5a4784ced114a70cd107ac76d78eb31af93`, 82 allowed, 7 excluded, 1 review-only, 90 changes, 155 projected paths. observedSource records round start; allowed before/after identities bind current source candidate. Recheck final exact candidate after delivery; no actual integration commit or release authorized.
- Actual extension clean-lock attempt: copied exact manifest `a43a9757aae143992370f75056f8b19882e04ebb` and lock `9ef609d26deead7c0f536d33c4ba858d5a3b34bb` into isolated local directory, hashes match. `npm ci --offline --ignore-scripts --no-audit --no-fund` exit 1 ENOTCACHED (undici-types 8.3.0 absent); lock unchanged. Native global tsc emitted JS/map with missing dependency/type errors (exit 2); full clean-lock compile remains blocked. Separate alternative archive retrieval attempt failed; no full exact source checkout. Actual npm pack dry-run/tarball, offline npm install, full EN/TR installed workspace equivalence, real candidate VSIX, actual IDE loading, PowerShell, full native core/adapter suite, full main history fingerprint/rights/security/dependency advisory checks remain NOT_RUN. No relabeling old VSIX. Strengthened `tests/test_product_baseline.py` to compare tar and npm-installed file bytes against exact source, and VSIX manifest command/engine fields/compiled JS, updated direct clone contract assertion; this strengthened full artifact test not executed. This is review-only integration classification pending production-safe marker review, not shipped plan.
- Limited rights/security: MIT licensing source and extension license inspected, unchanged dependency/license records (MIT and Apache-2.0 declared by lock), no donor-code/service additions. 12 eligible source blobs from installer repair rounds scanned for five branch-plan identity markers and common credential patterns, zero matches; not comprehensive security/license clearance. Main tree excludes root development plan/status; ancestry from remote compare unchanged, full historical content not checked. Earlier source fixtures (56/56) are historical and distinct from these native checks.
- IL-15 / P-01 readiness: §2.1 permits in-plan child drafts. §3 and §5 provide prioritized tasks and phase gates, §11.6 provides P-01 dependencies and test handoff. They do not yet demonstrate sufficiently detailed project-specific global execution template plus all required P-01–P-08 child drafts with per-phase requirements/scope/dependencies/risks/approvals/tasks/acceptance/test strategy. Before starting P-01, complete/verify those drafts within this plan (or excluded branch-only child documents where justified), including P-02 migration safety, P-03 parser/adversarial limits, P-04 evidence staleness, P-05 native IDE/adapter UX, P-06 conditional donor rights/approval (no donor authorization), P-07 native acceptance matrix, P-08 source-only release/rollback gates. P-09 optional remains unauthorized. This is an explicit IL-15 prerequisite gap, not new task IDs or a P-01 start. No promotion of roadmap placeholders to ready.
- Two-round consolidated state: P-00.01 REPAIR; P-00.02 prior independent source-level PASS unchanged; P-00.03 REPAIR; P-00.04/05 IN_PROGRESS; P-00 NOT READY for independent phase closure. Scope-preserving delivery allowlist: `cli/init.js`, `extensions/vscode/src/extension.ts`, `extensions/vscode/out/extension.js`, `extensions/vscode/out/extension.js.map`, `tests/installer-process-safety.test.cjs`, `tests/test_installer_collision_safety.py`, `tests/test_product_baseline.py`, `docs/INSTALLATION_MANIFEST.md`, `docs/ARCHITECTURE.md`, `README.md`, `agent_memory.json`, `plans/evidence/P00-source-only-projection.json`, this plan. No main/publish/release/P-01, no independent self-approval. Fresh non-force expected-SHA CAS and exact tree/blob readback required. Next window should use a full native checkout plus Windows/PowerShell and VS Code toolchain, not repeat the same partial environment checks; consolidate remaining real work into two sequential rounds, independent full P-00 QA only when ready.
