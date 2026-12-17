# Agent Collective Memory — Architecture & Patterns

> This file is part of the Agent Governance OS Collective Memory system.
> Agents MUST read this file at session start to understand the project's architectural context.
> Update this file when architectural decisions are made or patterns are established.

---

## Tech Stack

<!-- Document the chosen technology stack as decided during Phase 0. -->
<!-- Format: -->
<!-- - **Language:** e.g., TypeScript, Python -->
<!-- - **Framework:** e.g., Next.js, FastAPI -->
<!-- - **Database:** e.g., PostgreSQL, MongoDB -->
<!-- - **Infrastructure:** e.g., Docker, Kubernetes, Vercel -->
<!-- - **Testing:** e.g., Jest, Pytest -->

_Tech stack not yet defined. Complete Phase 0 interview first._

---

## Architecture Decisions

<!-- Log significant architectural decisions using ADR-lite format. -->
<!-- Format: ### ADR-NNN: Decision Title -->
<!-- - **Status:** Proposed / Accepted / Deprecated -->
<!-- - **Context:** Why this decision was needed -->
<!-- - **Decision:** What was decided -->
<!-- - **Consequences:** Trade-offs and implications -->
<!-- - **Date:** YYYY-MM-DD -->

_No architecture decisions logged yet._

---

## Design Patterns

<!-- Document recurring design patterns used in this project. -->
<!-- Format: ### Pattern Name -->
<!-- - **Intent:** What problem it solves -->
<!-- - **Where Used:** Modules/components using this pattern -->
<!-- - **Implementation Notes:** Project-specific details -->

_No design patterns documented yet._

---

## Module Structure

<!-- Document the high-level module/component structure of the project. -->
<!-- Format: ### Module Name -->
<!-- - **Purpose:** What this module does -->
<!-- - **Location:** Path in the repo -->
<!-- - **Dependencies:** Other modules it depends on -->
<!-- - **Public API:** Key exports or interfaces -->

_Module structure not yet defined. Complete Phase 0 and initial planning first._


## Trust and freshness

Current source takes precedence over stale architectural memories. Bind observed facts to a source SHA, use targeted recall by topic when helpful, and revalidate conflicts. An advisory navigation map is not rule or plan authority.

Use actual installer preflight for preview and an exclusive, hash-bound copy for one selected backup; never replace current files by default.

Batch recovery is additive: bounded, hash-bound inventory and exclusive new-directory export; no in-place rollback.

Opt-in snapshot captures bounded ordinary workspace entries to a separate sibling; hash-bound restore creates a new sibling, never overwrites.

Keep snapshot format 1 byte-only; optional format 2 binds mode, millisecond mtime and owner/group identity to the manifest digest, keeps backup bytes private and applies metadata only after explicit restore to a new sibling with matching identities.

Keep VSIX archive integrity, unique members, XML/JSON identity, compiled JavaScript and any included source map checks separate from locked source compilation and native activation.

Keep reusable distribution regressions independent of private planning records; optional local marker scans supplement actual archive and installed-workspace checks.

Handoff validation rejects duplicate test identities and preserves open-evidence warnings for empty test ledgers.

Reconciliation validates consumed receipt structure, unique task identities and conservative state recommendations separately from digest comparison.

Adaptive auditor and receipt projection both flag same-source linked FAILED/BLOCKED evidence for PASS or SELFTEST_PASS_AWAITING_QA; this remains read-only/advisory.

Route product notices separately in brownfield workspaces; reuse exact root or dedicated notice bytes and publish new notices without replacement. Reject conflicting dedicated destinations during preflight.


MCP distribution boundary: the npm package and Bash, PowerShell and VS Code workspace installers transfer only `mcp-server/index.js` and `mcp-server/package.json`. The shared MCP root is not recursively copied; generated dependency trees, lock/shrinkwrap files and caches are not transferred. Locale packs cannot override this shared root. Existing target-local dependencies and user files outside these two runtime paths are preserved. No automatic dependency installation, upgrade or removal is performed. Any future reviewed lock or notice file must be explicitly included in the distribution inventory. Optional MCP dependency security, stdio compatibility and rights acceptance are separate gates.


Optional MCP source lock and notice inventory are maintenance-only; runtime distribution remains an explicit two-file allowlist, with no automatic target dependency changes.
