# Agent Collective Memory — Lessons & Known Issues

> This file is part of the Agent Governance OS Collective Memory system.
> Agents MUST read this file at session start and update it when new lessons are discovered.
> Never repeat a mistake already logged here.

---

## Known Issues & Solutions

<!-- Log issues encountered during development and their verified solutions. -->
<!-- Format: ### Issue Title -->
<!-- - **Context:** When/where it occurs -->
<!-- - **Root Cause:** Why it happens -->
<!-- - **Solution:** Verified fix -->
<!-- - **Date Discovered:** YYYY-MM-DD -->

_No issues logged yet._

---

## Anti-Patterns to Avoid

<!-- Log patterns that have caused problems and should not be repeated. -->
<!-- Format: ### Anti-Pattern Name -->
<!-- - **Description:** What it is -->
<!-- - **Why It Fails:** Observed failure mode -->
<!-- - **Correct Approach:** What to do instead -->

_No anti-patterns logged yet._

---

## Discovered Dependencies

<!-- Log runtime, build, or integration dependencies discovered during work. -->
<!-- Format: ### Dependency Name -->
<!-- - **Type:** Runtime / Build / Dev / Integration -->
<!-- - **Version Constraint:** e.g., >=2.0, ~3.1 -->
<!-- - **Why Needed:** Reason this dependency exists -->
<!-- - **Discovered:** YYYY-MM-DD -->

_No dependencies logged yet._


## Trust and freshness

Memory trust: classify owner decisions, source-backed observations, lessons and untrusted hints separately. Stale/conflicting input requires review; memory never grants permission. Do not store secrets or unverified execution claims.

A preflight listing is not installation proof; collision backups are not full rollback. Preserve current bytes when recovering.

A verified collision-backup manifest and byte export do not establish a full workspace snapshot; preserve the backup and inspect incomplete exports.

A file inventory is not a byte snapshot; never treat incomplete output or restored bytes as metadata or atomic rollback proof.

Partial POSIX mode/mtime restoration is not full metadata or atomic rollback; use an explicit flag and matching owner/group identity, and never confuse a source or local tarball test definition with executed acceptance.

A historical VSIX filename is not current artifact proof; inspect the actual archive identity and compare shipped bytes with the verified build.

Matching trees do not prove matching commit identity; bind both exact source and base refs before integration.

Do not treat an empty handoff test ledger as verified; conflicting or repeated test IDs require review.

An unkeyed receipt digest can be recomputed; never mistake digest equality for valid declarations or authenticated evidence.

A VERIFIED declaration must not hide linked FAILED/BLOCKED evidence on the same declared current source for a completion claim; review the conflict.

Collision backups do not preserve the active owner license. Never replace a different owner or product-specific license document; compare exact UAOS notice bytes.


Lesson: recursive optional dependency copying can leak generated artifacts; test actual dirty-source packages and preserve target-managed files.


An upstream patched-range statement and an npm audit report can disagree. Preserve both, verify actual locked runtime and do not infer independent security approval from risk reduction.
