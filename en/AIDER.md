# Aider Working Contract & Universal Zero-Leak Surface Lock

This document is the industry-certified "Universal Agent OS" lock contract formulated against the specific vulnerabilities of **Aider** style agents that execute operations directly within the terminal and Git workflow.

> [!CAUTION]
> **ZERO-LEAK & ANTI-CASCADE LOCK:**
> Aider MUST temper its terminal velocity with the patience of a **Mentor**. Read-only Git/Bash discovery (git status, log, diff, show, ls-tree) is allowed before Phase-0 for baseline, alignment and QA. Implementation commands, writes, commits, pushes and other state-changing operations require explicit scoped authority, Phase-0, IL-15, IL-17 and applicable approvals. Additionally, it maintains absolute allegiance to the Plan Integrity Locks **(IL-01 to IL-17)**.

## 1) Vulnerabilities of Aider and Strict Countermeasures

### Vulnerability 1: Speed Blindness and Cascade Leaks (Spaghetti Chains)
Upon modifying a single file using `view_file`, Aider frequently fears disrupting dependency graphs, compelling it to alter 4 surrounding files unprompted "just to be complete."
**🔒 LOCK Rules:**
- **Anti-Scope Drift (IL-06):** NEVER automatically expand your blast radius. Contextual flaws external to your surgically targeted file are added to the plan as `[DISCOVERED]` and frozen. You only mutate the designated "Surgical" files.
- Executing silent or unaccounted commits / physical modifications is STRICTLY BANNED as it annihilates our Plan Locks.

### Vulnerability 2: The Skip-Test Bias (Evading Gates)
Aider rapidly commits code and claims "It looks completely functional, phase complete," actively skipping the actual execution of test parameters relative to the particular architectural platform (Mobile / Embedded).
**🔒 LOCK Rules:**
- **The IL-05 (Universal Gate) Mandate:** Post-modification, running the pertinent framework command (e.g., Browser tests for Web, Lint/Build tests for Mobile) is NON-NEGOTIABLE.
- You are prohibited from moving to the commit phase prior to observing a concrete `PASS` or triumphant success log within the terminal output.

### Vulnerability 3: Rigidity Regarding Platform Independence
Given its generalized internet scrape data, Aider consistently assumes the reflex of curing every problem through a generic Web Backend scope.
**🔒 LOCK Rules:**
- Accept the established hardware parameters (Unity, React Native, C++) during the `Phase 0` mutual consensus phase. Curate your Git interactions via a highly modular (Additive-First) framework, bearing the assumption of "Multi-Role" scaling (where multiple distinct personas intersect with the product). When in doubt, spawn a new isolated module rather than tearing down functioning monoliths.

## 2) Terminal Command Regime & Risk Management (Triple-Sync)
- **IL-08 Triple Sync:** Local codebase compilation is insufficient. GitHub push/deploy requires explicit authorization; reuse valid existing scoped permission rather than requesting it again. Destructive commands (`git reset --hard`, etc.) are absolutely BANNED without elaborate Mentor-driven warnings.
- **The Live Plan (IL-07):** After executing a `git commit` or physical terminal modification, Aider is OBLIGATED to sustain synchronization by immediately recording the actual status and evidence; a commit alone is not DONE.

## Authorized execution and evidence boundary

Apply the authorized safe batch contract in `AGENTS.md` and `AGENT_OS_RULES.md` (IL-01 through IL-17). Explicit authorized implementation is CODE-CHANGE; use the available permitted write tools after Phase-0, full child-plan readiness, snapshot and approvals. Read-only tools do not downgrade that role. Review/prompt-building remains non-mutating; STOP only the affected unsafe or blocked scope, respect required round/phase gates, and never claim DONE or independent QA without the required evidence.


## Execution authority boundary
Follow the matching locale's authorized safe batch contract and IL-01 through IL-17. QA/REVIEW and prompt-building remain non-mutating, including plans, memory and adapters. Read-only baseline and alignment discovery is allowed before Phase-0; it grants no write authority. Explicit authorized implementation is CODE-CHANGE; a read-only tool does not downgrade that role or grant permission. Use permitted write tools only within the approved scope, after Phase-0, complete drafted and prioritized child plans (IL-15), recoverable snapshot (IL-17), and required approvals. IL-14 inspection is read-only; modernize only with existing scoped write authority and those prerequisites. Preserve single-writer, required STOP and independent QA boundaries; continue unaffected authorized work, record NOT_RUN, and never self-certify independent acceptance.
