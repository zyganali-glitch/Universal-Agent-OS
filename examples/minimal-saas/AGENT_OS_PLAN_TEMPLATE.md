# UNIVERSAL AGENT OS - GLOBAL PLAN & TASK TRACKING TEMPLATE

This template is self-contained.
It MUST be initialized and configured as a task-specific plan for every new repository, platform (Web, Mobile, Game, Embedded, Data), or major feature request. Agents are comprehensively restricted from outputting code before this constitution is locked (Zero-Leak Lock).

---

## 0) Document Identity (Phase 0 Output)

- Plan filename: `{{PLAN_FILENAME}}`
- Active plan directory: `plans/{{PLAN_FILENAME}}`
- Archive directory: `plans/completed/{{PLAN_FILENAME}}`
- Plan ID: `{{PLAN_ID}}`
- Project Target Platform: `{{WEB | MOBILE (IOS/ANDROID) | GAME (UNITY/UNREAL) | API | DATA }}`
- Last updated: `{{YYYY-MM-DD HH:mm TZ}}`
- Plan owner: `{{OWNER_AGENT_OR_TEAM}}`
- Active status: `{{PLANNING|IN_PROGRESS|HARDENING|CLOSURE|DONE|BLOCKED}}`
- **Agent Context Load (MANDATORY TO READ BEFORE EXECUTING ANY CODE!):**
  1. Bug/Lessons Minefield: `AGENT_MEMORY_AND_LESSONS.md`
  2. Arch/Pattern Memory: `AGENT_ARCHITECTURE_AND_PATTERNS.md`
  3. API/Env Boundary Memory: `AGENT_ENVIRONMENT_AND_API.md`
  4. User Preferences: `AGENT_USER_PREFERENCES.md` (Do not violate the user's documented communication style, prompt rules, and tone!)

### 0.1) Master Integrity Lock (IL) Registry — Non-Negotiable

This section establishes universal, ironclad rules to prevent agentic infinite loops and internal tracking leaks. A protocol violation blocks the affected scope; a shared or phase-level violation blocks the whole affected scope.

- **IL-01** Single source of truth (Task table)
- **IL-02** Atomic updates
- **IL-03** Staged closure
- **IL-04** Date integrity
- **IL-05** Gate closure lock
- **IL-06** Header/task sync
- **IL-07** Discovered-work blocking
- **IL-08** Live task-table operation
- **IL-09** Status rollback protocol
- **IL-10** Cross-table parity audit
- **IL-11** Automated validation plus next-phase notice
- **IL-12** Triple-Sync Lock
- **IL-13** Live-Docs Sync (Dynamic README & Ecosystem)
- **IL-14** Adapter Currency Lock
- **IL-15** Master Roadmap & Coding Lock
- **IL-16** Continuous Sync & Collective Memory Lock
- **IL-17** Snapshot Lock

### Authorized safe batch contract
- **Batch scope:** Use the largest safe contiguous batch explicitly authorized by the owner and active plan: normally 4-5 coherent tasks within one phase, at most 5 per batch, with the owner and active plan determining the number of sequential rounds (default two, at most 3 tasks per round). Smaller batches or a single round are valid when warranted; no padding, scope expansion, extra round, or phase-gate bypass. Record task IDs, dependencies, allowlist, round boundaries and required approvals before editing. The batch size is not a concurrency allowance.
- **Execution authority:** Default to review only when implementation intent is absent or unclear. Explicit authorized implementation selects CODE-CHANGE; perform real code/config/test/doc changes within scope once Phase-0, IL-15, IL-17 and required approvals are satisfied. Reuse existing decisions and approvals; do not force another interview or micro-approval. QA/review and prompt-building remain non-mutating unless separately authorized. A read-only tool or supporting scout does not make the executor read-only and cannot confer write permission.
- **Safe stop:** STOP the affected action on missing permission/approval, unsafe or irreversible work, stale/conflicting state, failed mandatory gate, unresolved dependency or scope violation. Continue only explicitly authorized independent work whose prerequisites and safety are unaffected; record the blocker and NOT_RUN evidence. A shared or phase-level blocker stops the whole affected scope. Do not bypass real gates or owner-required round boundaries.
- **Evidence and ownership:** One accountable writer for shared state; supporting roles are read-only unless a disjoint write scope is explicitly assigned, and fallback-to-sequential remains valid. Execute dependencies in order, record per-task evidence, tests and live ledger/doc updates; checkpoint each agreed round. Candidate delivery is not independent acceptance. When independent QA is required, a different non-executor assesses the full batch or phase scope, as applicable; no self-certification, no fabricated subagents, no DONE/PASS while required gates or approvals remain open. NOT_RUN is not PASS. Integrate implementation, focused tests, architecture/regression review and scoped repairs throughout each authorized round. Independent QA is normally a full phase-closure review; perform it earlier for genuine security, authority, critical architecture, blocking dependency or explicitly required approval gates. Do not impose a separate independent QA pause after each task or round. Pending independent acceptance blocks dependent or unsafe work, not unaffected authorized tasks. Record NOT_RUN with the cause; do not repeat unchanged unavailable-environment checks without a changed prerequisite.
- **IL-15 planning readiness:** After Phase-0, create the project-specific global plan template and Master Roadmap (Plan Creation Plan). ALL necessary child plans must be drafted and prioritized before coding: each draft covers requirements, scope, dependencies, risks, approvals, tasks, acceptance criteria and test/evidence strategy at proportionate but sufficient depth. A title-only register or placeholders are not drafts. Later refinement strengthens already sufficient plans before their execution; newly discovered work returns to the roadmap and affected plan before execution. Fast-Track cannot waive IL-15, IL-16 or IL-17.
- **IL-17 snapshot:** Before each new phase or child execution plan, take a recoverable snapshot or commit of the current state; preserve dirty/unpublished user changes, identify the baseline, and verify a safe rollback path. Never use destructive reset or overwrite as a substitute. No snapshot evidence means the affected execution waits.

Record before execution: `{{BATCH_ID / TASK_IDS / ROUND_BOUNDARIES / ALLOWLIST / APPROVALS / SNAPSHOT_REF / QA_REQUIREMENTS}}`.

## 1) Universal Consensus Variables (Phase 0)

Acting as a Mentor, the agent conducts an initial interview and records decisions here.
- **Tone & Persona:** `{{Formal / Mentor / Guide}}`
- **Ultimate Platform:** `{{Browser / App Store / Desktop / Embedded}}`
- **Architectural Strategy:** `{{Monolith / Microservices / Native / PWA / Engine-Specific}}`
- **Auth/Billing Matrix:** `{{Early Implementation / None}}`
- **QA Rigor:** `{{Absolute Unit Testing / Loose Prototyping}}`

---

## 2) Zero-Leak & Universal Security Protocol
1. **Additive-First Evolution & Distinct Naming:** Rather than obliterating legacy logic, establish new, modular delegation patterns. If a feature breaches scope scale, spawn a new file rather than engorging a Monolith. New files MUST have unique, highly descriptive names (e.g., `auth_token_validator.ts`, never lazy names like `utils.js` or `helpers.ts`).
4. **Zero-Zombie-Code Policy:** Refactoring must be entirely sanitary. If logic is moved or rewritten, the old dead code and unused imports MUST be aggressively cleaned up in the same commit. No orphaned code left behind.
5. **Truncation-Safe Editing:** When modifying large files, the agent must ensure the entire file is fully written. Accidental truncation due to context-window limits must be immediately reverted and approached via surgical/chunked replacements.
2. **Blind Execution Ban:** Generating filesystem assumptions without running validation tools (`ls`, `view_file`) is forbidden.
3. **Dynamic Role Parity (Multi-Role Audit):** Every code insertion MUST survive the hypothetical scrutiny of a Cybersecurity Engineer, Universal QA, and **5 Sector-Specific Personas** fiercely tailored by the Agent during Phase 0 based on the project nature (e.g., if it is a Medical App, the Agent enforces a 'Health Data Expert' role into the template).

---

## 3) Scope Lock, Allowlist, Denylist

### 3.1 Scope Lock boundaries
- Included: `{{definition}}`
- Excluded: `{{boundary definition - agents cannot breach this}}`

### 3.2 Allowlist (Sanctioned Files)
- `{{isolated_module_1.ts}}`
- `{{specific_ui_component_2.js}}`

---

## 4) Universal Selftest Topology

Every feature bows to self-testing compliant with its platform.
| Platform Node | Test Suite / Suite Area | Smoke Requirement | Status |
|---|---|---|---|
| `{{Web Frontend}}` | Component/DOM Test | i18n, responsive, a11y | `{{READY/NA}}` |
| `{{Platform Target Check}}` | Phase-0 Decision | Excellence on targeted platforms (e.g. overflow). N/A if unmatched | `{{READY/NA}}` |
| `{{Game Engine}}` | Collision/Entity | Memory Leak, Physics boundaries | `{{READY/NA}}` |
| `{{Backend/API}}` | Route/Controller | Auth/Token, Payload integrity | `{{READY/NA}}` |

---

## 5) Micro-Phase Operations Backlog

| Task ID | Objective (Surgical) | Status | Agent | Date | Evidence/Note |
|---|---|---|---|---|---|
| `{{W-01}}` | `{{code target}}` | `{{PENDING\|IN_PROGRESS\|DONE}}` | `{{name}}`| `{{date}}` | `{{...}}` |
| `{{W-D1}}` | `[DISCOVERED] {{new issue}}`| `{{PENDING\|...}}` | `{{name}}`| `{{date}}` | `{{...}}` |

---

## 6) The Task Tracking Ledger (SINGLE SOURCE OF TRUTH)

> [!CAUTION]
> **IL-08/13 LIVE TRACKING & README LOCK:** No code can be committed and no task can be closed unless the Agent INSTANTLY updates this tracking ledger to `IN_PROGRESS` and eventually `DONE`, detailing the evidence. The Agent's singular duty is not just writing code; they MUST reflect every micro-change LIVE onto this table and the corresponding living documents `(e.g., TECH_DEBT, USER_GUIDE)`!
> **ATTENTION:** Before closing any task, the Agent MUST ask: *"Does this new feature, dependency, or architecture change affect the master **`README.md`**?"*. If so, the task CANNOT be closed until the `README.md` is updated (Live-Sync)!

| Step | Description | Status | Parent ID | Agent | Started | Completed | Evidence/Notes |
|---|---|---|---|---|---|---|---|
| `1.1` | `{{Target detail}}` | `{{PENDING/IN_PROGRESS/DONE/BLOCKED}}` | `-` | `{{Bot}}` | `-` | `-` | `{{Evidence}}` |
| `1.D1`| `[DISCOVERED] {{Hotfix}}` | `{{PENDING}}` | `1.1` | `{{Bot}}` | `-` | `-` | `{{...}}` |

---

## 7) Universal Validation Gates Matrix

| Gate Designation | Scope | Assessment Vector | Expected | Result | Log / Artifact |
|---|---|---|---|---|---|
| **Platform Smoke**| Verifies Crash-Free Startup | `{{build/run_command}}` | PASS | `{{...}}` | `{{...}}` |
| **No-UI-Regression**| Theme (Dark/Light) / i18n (Based on Phase-0) | `{{Visual / linter}}` | PASS | `{{...}}` | `{{...}}` |
| **Integrity-Lock**| Date fidelity & IL-01..11 synchronization | Plan Parity Check | PASS | `{{...}}` | `{{...}}` |
| **Triple-Sync** | Local, Repo (GitHub), and Live State parity | `git/deploy logs` | PASS | `{{...}}` | `{{...}}` |
| **[{{Agent GENERATED Dynamic Gate 1}}]**| `{{Sector-Specific Goal}}` | `{{Sector-Specific Audit Command}}` | PASS | `{{...}}` | `{{...}}` |
| **[{{Agent GENERATED Dynamic Gate 2}}]**| `{{Sector-Specific Goal}}` | `{{Sector-Specific Audit Command}}` | PASS | `{{...}}` | `{{...}}` |

> **AGENT INITIATIVE:** The bracketed Dynamic Gates above are generated from scratch by the Agent based strictly on the project's native traits (Fintech vs Web-Game) when the template is first deployed.

---

## 8) Token Apex and Handoff Checkpoint
Should context memory approach limitations, the agent relinquishes execution by logging:

```markdown
## CHECKPOINT - HANDOFF
- Last Concluded Micro-Step: {{phase.step}}
- Status: {{DONE|IN_PROGRESS|BLOCKED}}
- Approaching Micro-Step: {{phase.step}}
- Critical Evidence/Gate Status: {{PASS/FAIL/NOT_RUN}}
```
