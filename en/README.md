# English Locale Pack

This folder is the self-contained English pack of the Universal Agent OS.

Required starting spine:
- `AGENT_OS_RULES.md`
- `AGENTS.md`
- `AGENT_OS_PLAN_TEMPLATE.md`

Agent-native surfaces:
- `.agent/rules/global-governance.md`
- `.agent/skills/global-governance/SKILL.md`
- `.agent/workflows/session-bootstrap.md`
- `.agent/workflows/continue.md`
- `.codex/AGENTS.md`
- `.github/copilot-instructions.md`
- `.github/instructions/global-agent.instructions.md`
- `CLAUDE.md`
- `GEMINI.md`
- `.cursor/rules/global-governance.mdc`
- `AIDER.md`

Suggested flow:
1. Read the donor file first.
2. Read `AGENTS.md` and the planning template.
3. Select the native surface that matches the target agent ecosystem.
4. Adapt the pack to the target repo root.
5. Write or harden the repo-specific root template.
6. Create a master roadmap and draft and prioritize ALL necessary child execution plans before implementation (IL-15); no heading-only register. Follow the authorized safe batch contract and snapshot requirement (IL-17) in `AGENTS.md`.

Rule:
- Agent-native files are not thin bridge notes. They are richer operational surfaces for each ecosystem.
- None of them may weaken the donor, `AGENTS.md`, or the planning-template hierarchy.

## Adapter Discovery Information

To ensure agents automatically discover and apply these governance rules, place the adapter files in the following locations in your project root:

- **Claude**: `CLAUDE.md` in the root directory.
- **Gemini**: `GEMINI.md` in the root directory.
- **Aider**: `AIDER.md` or `.aider.conf.yml` referencing the rules.
- **Cursor**: `.cursor/rules/global-governance.mdc`
- **GitHub Copilot**: `.github/copilot-instructions.md`
- **GitLab Duo / Agent OS**: `.agent/rules/global-governance.md`

By keeping these adapters in their standard locations, the respective agents will automatically pick up the governance framework when they operate in the repository.


## Local installation preview and collision recovery

With an available local CLI, `agent-os init --en --preview` lists intended file actions without payload or backup writes. Direct Bash accepts `--preview`, PowerShell accepts `-Preview`. Preflight is not installation proof. Use `agent-os recover preview <run> <relative-file>` to inspect one collision backup and `agent-os recover copy <run> <relative-file> <sha256> <new-relative-file>` to copy its bytes to an absent destination with an existing ordinary parent. No overwrite, no automatic whole-workspace rollback; see `docs/INSTALLATION_MANIFEST.md` for limits and recovery guidance.


Use `agent-os recover inventory <run>` to inspect a collision-backup run without writes. Review its sorted manifest and SHA-256; `agent-os recover export <run> <sha256> <new-relative-directory>` copies the enumerated files and directories to an absent destination with an existing ordinary parent. Existing files and backups are preserved. Limits: 1,024 entries, depth 32, 64 MiB per file, 128 MiB total; links and portable name collisions are rejected. Stop concurrent changes before recovery. A failed export can leave an incomplete new directory; inspect it and choose another absent destination. This is byte recovery only, not atomic whole-workspace rollback, metadata restoration or proof of a complete pre-install snapshot.


## Opt-in pre-install workspace byte snapshot

From the workspace, run `agent-os init --en --snapshot uaos-before` (or `--tr`); preview runs first, then a verified snapshot in a new sibling before installation. Or use `agent-os snapshot create uaos-before` before manual changes. Record the SHA-256 receipt locally; `agent-os snapshot restore uaos-before <sha256> uaos-restored` restores into a new sibling, never over the current workspace. Stop concurrent writes. All ordinary files, including hidden files and potentially secrets, are copied; keep the sibling private and never commit or upload it. Limits: 4,096 entries, depth 32, 64 MiB/file, 128 MiB total and 8 MiB manifest. Unsupported links, special files, nonportable names or excess size are rejected. Default format 1: bytes and directory structure only, not permissions, timestamps, ACLs or atomic in-place rollback. Inspect incomplete output and choose a new name. For unsupported workspaces use an independent full backup. Standalone Bash/PowerShell and VS Code do not automatically invoke this option.

## Optional POSIX metadata snapshot (format 2)

Default format 1 remains byte-only. On supported POSIX systems opt in with `agent-os init --en --snapshot uaos-before --snapshot-posix-metadata` (or `--tr`), or `agent-os snapshot create uaos-before --posix-metadata`. The SHA-256 manifest binds ordinary permission bits, mtime rounded to milliseconds, and local owner/group IDs for files, directories and the root; the backup payload stays private. Restore bytes as before, or explicitly run `agent-os snapshot restore uaos-before <sha256> uaos-restored --posix-metadata` to apply and read back those modes and times (within 1 ms of recorded mtime). Owner/group IDs must match the new output; ownership is never changed. Special permission bits and unsupported metadata are refused. Restoring original access modes may widen access: keep the parent private and stop concurrent writers. Format 1 remains readable but cannot restore uncaptured metadata; older clients may not understand format 2. Windows rejects this option; byte-only recovery remains available. No ACL, xattr, ownership change, atime, birthtime, full metadata or atomic in-place rollback claim. Failure may leave an incomplete new directory; inspect it and choose another absent sibling. Never upload snapshots or local IDs. Full source/package and native platform acceptance are separate.

## VS Code Plan Health & Windows Installer Parity

In VS Code (`1.4.7`), run `Agent OS: Plan Health & Next Safe Action` (`agent-os.planHealth`) or `Agent OS: Show Status` for a read-only `Plan Health Summary` with clickable `file://` references, `REQUIRED`/`N/A` gates, `origin`/`verdict` separation, and `SAFE_NOW`/`BLOCKED`/`ADVISORY_REVIEW` guidance. On Windows, `init-agent-os.ps1` enforces staged writes, reparse-point refusal, bounded snapshots, and EN/TR `NEXT_STEPS.md` parity matching `init-agent-os.sh`.

## Distribution regression checks

Product baseline tests can run without private development records. When private source plans are present, distribution tests check their filenames and distinctive content in the actual npm archive, candidate VSIX and fresh installed workspaces. Source-only checks and artifact/runtime acceptance remain separate.

Handoff diagnostics reject duplicate test IDs and warn on empty test evidence (`OPEN_TESTS`); no authority is granted.

Receipt reconciliation rejects malformed or contradictory receipt fields even when the unkeyed digest has been recomputed; INVALID_RECEIPT_SHAPE is advisory rejection, not authentication.

For a task claiming PASS or SELFTEST_PASS_AWAITING_QA, the adaptive auditor reports `FAILED_OR_BLOCKED_EVIDENCE` when a linked FAILED/BLOCKED record declares the same current source, even alongside a VERIFIED record. Like receipt projection, it is conservative, read-only and does not authenticate evidence or grant authority.

## Project license preservation

The installers preserve existing owner `LICENSE` and `LICENSING.md` in place. Fresh greenfield workspaces receive the original root notice names; brownfield workspaces use `AGENT_OS_LICENSE` and `AGENT_OS_LICENSING.md` unless the respective root file already contains the exact product notice. Matching notices are reused without a write. A different or unsafe destination is rejected at preflight, not overwritten; inspect and resolve it explicitly before retrying. New notices are staged and published without replacement. Full installer and CLI post-install checks compare actual UAOS notice bytes; `verify --target` checks notice bytes for recognizable same-version full installs and retains the historical structural gate for reduced/older targets with explicit NOTICE_NOT_VERIFIED. An old overwrite is not silently restored: inspect the snapshot or collision backups, recover separately, and reconcile deliberately. No automatic project relicensing or transactional rollback is implied. Bash and VS Code also probe hard-link support when a new notice needs publication, even if both helper notes exist.


MCP distribution boundary: the npm package and Bash, PowerShell and VS Code workspace installers transfer only `mcp-server/index.js` and `mcp-server/package.json`. The shared MCP root is not recursively copied; generated dependency trees, lock/shrinkwrap files and caches are not transferred. Locale packs cannot override this shared root. Existing target-local dependencies and user files outside these two runtime paths are preserved. No automatic dependency installation, upgrade or removal is performed. Any future reviewed lock or notice file must be explicitly included in the distribution inventory. Optional MCP dependency security, stdio compatibility and rights acceptance are separate gates.


Optional MCP dependency maintenance: the SDK is pinned to 1.32.2, with Hono node-server 1.19.20 and Zod 4.6.7 pinned through overrides. The root CLI retains Node >=18.0.0; optional MCP's transitive engine requirements are separate (the locked candidate was actually exercised on Node 18.20.8; Hono requires at least 18.14.1 on the 18.x line). The reviewed source-only `mcp-server/package-lock.json` supports a reproducible `npm ci --ignore-scripts` in the repository; `DEPENDENCY_NOTICES.json` inventories installed package integrity and notice hashes. Neither source maintenance file nor dependency bytes is automatically copied to target workspaces or the root npm package. Preserve the target's existing lock and dependencies; a user choosing to enable MCP must deliberately reconcile their local dependencies with the new manifest. The server remains stdio-only. The upstream Hono maintainer lists 1.19.19 as patched for GHSA-rmxm-3fg6-px4f, but npm audit still reports a moderate finding at 1.19.20. Treat this discrepancy as unresolved; the upgrade reduces risk and restores compatibility, not a clean security or release verdict. No independent rights approval is implied.
