---
name: global-governance
description: Reusable governance skill. Use this when creating, adapting, reviewing, or hardening AGENTS/instructions/workflows/skills/global plan templates across repositories without narrowing repo-specific contracts.
---

# Global Governance Skill

This skill is the operating checklist for governance propagation and governance hardening work.
In a live repo, `AGENTS.md`, relevant rule files, the active plan, and the root `AGENT_OS_PLAN_TEMPLATE.md` are higher authority.
In this package, the first reference is `AGENT_OS_RULES.md`; the skill applies it without narrowing it.

## Use Cases
- bootstrapping a new governed repo
- hardening existing agent instruction surfaces
- adapting the starter kit to a new ecosystem
- reviewing whether governance files are too shallow or contradictory

## First Steps
1. Read `AGENTS.md`.
2. Read `AGENT_OS_RULES.md`.
3. Read the relevant rule/workflow files.
4. Read the root global plan template.
5. Find the active plan or open a new one.
6. In authorized planning scope, write the scope lock, allowlist, and denylist; otherwise report proposals without mutation.
7. Define the main-agent / supporting-role matrix.
8. State the `Plan -> Evidence -> Test` closure lock explicitly.

## Scope of the Skill
- This skill is not the formal governance authority on its own.
- `AGENTS.md` remains the main source.
- Adapter files may be concise, but not empty shells.
- A reusable donor package is incomplete if it stops at one markdown file and ignores adapter, workflow, skill, and planning-template surfaces.

## Orchestration Protocol
- Main agent = chat-facing agent.
- Single writer by default.
- Follow the authorized safe batch contract: normally 4-5 coherent tasks across owner/plan-agreed sequential rounds, at most 5 per batch and 3 per round.
- Default roles: live bug hunter, plan challenger, test/gate verifier.
- Optional roles: i18n, accessibility, security, performance, docs, release, domain.
- If real subagents do not exist, the sequential fallback note is mandatory.

## Non-Negotiables
- No-New-Debt
- no fake completion
- modularity
- mobile/accessibility/i18n/security/offline continuity
- completed-plan archive
- Triple-Sync Lock
- role parity

## Evidence Standard
- file + symbol + why it matters
- diff summary
- test/gate result
- manual steps

## Output Format
1. Summary
2. Evidence / Findings
3. Risks
4. Actions
5. Smoke test steps
6. Gate results
7. Score

## Authorized execution and evidence boundary

Apply the authorized safe batch contract in `AGENTS.md` and `AGENT_OS_RULES.md` (IL-01 through IL-17). Explicit authorized implementation is CODE-CHANGE; use the available permitted write tools after Phase-0, full child-plan readiness, snapshot and approvals. Read-only tools do not downgrade that role. Review/prompt-building remains non-mutating; STOP only the affected unsafe or blocked scope, respect required round/phase gates, and never claim DONE or independent QA without the required evidence. Integrate implementation, focused tests, architecture/regression review and scoped repairs throughout each authorized round. Independent QA is normally a full phase-closure review; perform it earlier for genuine security, authority, critical architecture, blocking dependency or explicitly required approval gates. Do not impose a separate independent QA pause after each task or round. Pending independent acceptance blocks dependent or unsafe work, not unaffected authorized tasks. Record NOT_RUN with the cause; do not repeat unchanged unavailable-environment checks without a changed prerequisite.


## Execution authority boundary
Follow the matching locale's authorized safe batch contract and IL-01 through IL-17. QA/REVIEW and prompt-building remain non-mutating, including plans, memory and adapters. Read-only baseline and alignment discovery is allowed before Phase-0; it grants no write authority. Explicit authorized implementation is CODE-CHANGE; a read-only tool does not downgrade that role or grant permission. Use permitted write tools only within the approved scope, after Phase-0, complete drafted and prioritized child plans (IL-15), recoverable snapshot (IL-17), and required approvals. IL-14 inspection is read-only; modernize only with existing scoped write authority and those prerequisites. Preserve single-writer, required STOP and independent QA boundaries; continue unaffected authorized work, record NOT_RUN, and never self-certify independent acceptance.
