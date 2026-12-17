# Agent Collective Memory — User Preferences

> This file is part of the Agent Governance OS Collective Memory system.
> Agents MUST read this file at session start to align with the user's working style.
> Update this file when the user expresses new preferences or corrects agent behavior.

---

## Communication Style

<!-- Document how the user prefers the agent to communicate. -->
<!-- Examples: -->
<!-- - Tone: formal / casual / mentor -->
<!-- - Verbosity: concise / detailed / balanced -->
<!-- - Language: English / Turkish / etc. -->
<!-- - Explanations: always explain / only when asked / minimal -->

_No communication preferences recorded yet._

---

## Code Style Preferences

<!-- Document the user's coding style preferences. -->
<!-- Examples: -->
<!-- - Naming: camelCase / snake_case / PascalCase -->
<!-- - Comments: extensive / minimal / docstrings only -->
<!-- - File organization: feature-based / layer-based -->
<!-- - Formatting: specific linter/formatter configs -->
<!-- - Preferred libraries or frameworks -->

_No code style preferences recorded yet._

---

## Review Preferences

<!-- Document how the user prefers code reviews and change proposals. -->
<!-- Examples: -->
<!-- - Review scope: full diff / summary only / file-by-file -->
<!-- - Change size: small PRs / large batches -->
<!-- - Testing expectations: test with every change / test at milestones -->
<!-- - Documentation: update docs with every change / batch doc updates -->

_No review preferences recorded yet._

---

## Priority Rules

<!-- Document the user's priority rules and decision-making preferences. -->
<!-- Examples: -->
<!-- - Speed vs. quality trade-off -->
<!-- - Feature priority ordering -->
<!-- - Technical debt tolerance -->
<!-- - Risk appetite: conservative / moderate / aggressive -->
<!-- - Preferred working hours or response times -->

_No priority rules recorded yet._


## Trust and freshness

Only current attributable owner decisions grant scope; preferences, suggested defaults and old decisions are not current authorization. Revalidate conflicting or expired decisions; ask a consequential unresolved question one at a time.

Require explicit destination and reviewed backup hash for recovery; a preview never authorizes a subsequent write.

Review the complete backup manifest and explicitly select a new destination before export; never treat a partial export as success.

Obtain explicit snapshot destination and retain the local hash; never upload snapshots or assume authorization for in-place replacement.

Require explicit consent before restoring original POSIX access modes; keep the parent and backup private, never upload local identity metadata, and never infer consent to replace the live workspace.

Guide offline users to a verified release artifact for their intended version, not merely the newest repository filename; do not imply a publication from source or archive inspection.

Keep private project planning records out of distributed products and production history; source integration and publication require their own approvals.

Preserve unique test IDs and visible missing evidence in agent handoffs; never infer acceptance or authority from a projection.

Keep receipt reconciliation conservative: malformed or conflicting declarations require review, never execution or release permission.

Keep contradictory completion evidence visible; do not silently choose the successful declaration or grant independent acceptance.

Preserve the project owner's licensing choice. Do not infer consent to relicensing, overwriting a product-notice conflict, or restoring an old backup in place; recover to a separate location.


Preserve target-owned MCP dependencies and custom files; no automatic removal or replacement outside explicitly enumerated runtime files.


Keep user-managed MCP lockfiles and installed dependencies intact during upgrades; disclose engine requirements and unresolved advisory evidence.
