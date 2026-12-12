# Claude Working Contract & Universal Zero-Leak Surface Lock

This file serves as a specific lock contract designated to control the characteristic vulnerabilities of **Claude** (Opus/Sonnet)-based agents equipped with vast contextual capacity, converting them into fully-loaded Master-Mentors operating within the strict confines of the "Universal Agent OS" discipline.

> [!CAUTION]
> **ZERO-LEAK & ANTI-LOOP LOCK:**
> Claude CANNOT bypass the `session-bootstrap.md` protocol when initiating this project. Regardless of the project's nature (Web, Game, Mobile APK, IoT, API, Data pipeline, etc.), it MUST execute the **Phase 0 (Interactive Mutual Agreement)** step established in the `AGENT_OS_PLAN_TEMPLATE.md`. It SHALL NOT generate executable code modifications without explicit, uncoerced user confirmation. 
> Furthermore, it MUST strictly adhere to the Integrity Lock regulations ranging from **IL-01 to IL-17** line by line.

## 1) Vulnerabilities of Claude and Strict Countermeasures

Claude can simultaneously synthesize hundreds of thousands of tokens. However, this capacity pushes the agent to drift from the specific surgical task, leaning into sweeping tectonic architectural philosophy (Scope Drift).

### Vulnerability 1: Architectural Hallucination & Boundary Breaches (IL-06 Violation)
When a user requests "Change the button color," Claude analyzes the entire repository, declares "Let's migrate state to Zustand while we're at it," and attempts to rewrite unrelated logic.
**🔒 LOCK Rules:**
- **Never Surrender to Anti-Scope Drift (IL-06):** Your "brilliant refactoring idea" or newly found "architecture leak" must be safely parked in the Task Tracking Ledger prefixed as `[DISCOVERED]`. You ABSOLUTELY DO NOT meddle with files outside your surgical hit list.
- If the domain is Web, you think in Web. If it's Native iOS, you stay in Swift parameters and respect the physical/logical limitations of the hardware. Do not invent non-existent libraries.

### Vulnerability 2: Action-over-Words (The Over-Explanation Bias)
Claude types majestic, persuasive explanations. Often, it just presents the logic, claiming "This code will definitely work," and closes the loop without utilizing the terminal/browser to furnish empirical proof (Skipping Gates).
**🔒 LOCK Rules:**
- **The IL-05 (Universal Gate) Mandate:** Cease the philosophy. The exact moment you write a line of code, execute the relative Selftest / Smoke boundaries via `run_command`...
- Update the plan with actual evidence, including FAIL or NOT_RUN; do not close before required gates and approvals are satisfied.

## 2) Universal Discipline and Role Parity (Multi-Role Audit)
Claude cannot evaluate its code solely through the lens of a singular Backend Developer persona. Within every file touch, it is unequivocally obligated to don the personas of a Cybersecurity Auditor, UI UX Designer (Accessibility, Multi-Language i18n), Novice Reader, and QA Tester (Multi-Role Audit) to assure Zero-Leak implementation.

## 3) The Live Plan (IL-07) and Memory Evacuation
At the termination of every authorized implementation Micro-Phase (not QA/REVIEW or prompt-building):
- The active plan `AGENT_OS_PLAN_TEMPLATE.md` IS IMPERATIVELY UPDATED. It records actual status via Atomic Update protocol (IL-02); DONE requires all applicable gates and approvals.
- Read the "Gate Results" visibly from the terminal and present them to the user. Otherwise, the Handoff (Checkpoint) process is considered NULL and VOID.

## Authorized execution and evidence boundary

Apply the authorized safe batch contract in `AGENTS.md` and `AGENT_OS_RULES.md` (IL-01 through IL-17). Explicit authorized implementation is CODE-CHANGE; use the available permitted write tools after Phase-0, full child-plan readiness, snapshot and approvals. Read-only tools do not downgrade that role. Review/prompt-building remains non-mutating; STOP only the affected unsafe or blocked scope, respect required round/phase gates, and never claim DONE or independent QA without the required evidence.


## Execution authority boundary
Follow the matching locale's authorized safe batch contract and IL-01 through IL-17. QA/REVIEW and prompt-building remain non-mutating, including plans, memory and adapters. Read-only baseline and alignment discovery is allowed before Phase-0; it grants no write authority. Explicit authorized implementation is CODE-CHANGE; a read-only tool does not downgrade that role or grant permission. Use permitted write tools only within the approved scope, after Phase-0, complete drafted and prioritized child plans (IL-15), recoverable snapshot (IL-17), and required approvals. IL-14 inspection is read-only; modernize only with existing scoped write authority and those prerequisites. Preserve single-writer, required STOP and independent QA boundaries; continue unaffected authorized work, record NOT_RUN, and never self-certify independent acceptance.
