# Global Workspace Rule: Governance / No-New-Debt

This rule is the Antigravity-native behavior lock for the English locale pack.
If it conflicts with the live repo `AGENTS.md`, `AGENTS.md` wins.
The canonical donor source in this package is `AGENT_OS_RULES.md`; this rule translates that donor into the Antigravity rule surface.

## Load Order
1. `AGENT_OS_RULES.md`
2. `AGENTS.md`
3. the active plan
4. this rule

## Non-Negotiables
- Plan -> Evidence -> Test
- No-New-Debt
- Scope lock + allowlist + denylist
- Modularity is the default
- Mobile/responsive + accessibility + i18n + security + offline/PWA are closure criteria
- Selftest-by-page + related tests are mandatory
- Header + phase + backlog + request + task + gate + risk + handoff/checkpoint are updated atomically
- Completed plans move to `plans/completed/`
- Triple-Sync Lock applies to push/deploy/repo-sync work
- The chat-facing agent is the main agent and default single writer
- If no real subagent support exists, write `fallback-to-sequential`

## Bootstrap Behavior
- In a new or weak-governance repo, align with the user first.
- Prepare the repo-root planning template before implementation; write it only with explicit scope authority. In review, inspect it without mutation.
- Create a master roadmap plus child execution plans before isolated coding.

## Global Plan Requirement
- Every new task is planned from `/AGENT_OS_PLAN_TEMPLATE.md` first.
- If there is no active plan, open one.
- Completed plans remain available under `plans/completed/` as historical fallback.
- No `DONE` while mandatory gates remain open.

## Output Format
- Summary
- Evidence / Findings
- Risks
- Actions
- Smoke test steps
- Gate results
- Score

Authorized safe batch and execution boundary: follow `AGENTS.md` / `AGENT_OS_RULES.md`. Do not downgrade authorized code changes to review because a tool is read-only; preserve Phase-0, IL-15/17, single-writer ownership, required STOP, evidence and independent QA.


## Execution authority boundary
Follow the matching locale's authorized safe batch contract and IL-01 through IL-17. QA/REVIEW and prompt-building remain non-mutating, including plans, memory and adapters. Read-only baseline and alignment discovery is allowed before Phase-0; it grants no write authority. Explicit authorized implementation is CODE-CHANGE; a read-only tool does not downgrade that role or grant permission. Use permitted write tools only within the approved scope, after Phase-0, complete drafted and prioritized child plans (IL-15), recoverable snapshot (IL-17), and required approvals. IL-14 inspection is read-only; modernize only with existing scoped write authority and those prerequisites. Preserve single-writer, required STOP and independent QA boundaries; continue unaffected authorized work, record NOT_RUN, and never self-certify independent acceptance.
