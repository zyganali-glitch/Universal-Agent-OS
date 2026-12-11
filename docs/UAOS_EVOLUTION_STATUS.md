# UAOS Evolution — development-branch status

> Navigation pointer only. The public development-branch master plan is the single task/phase authority; this file does not independently certify QA.

- PUBLIC development branch: `evolution/adaptive-governance-20261212`.
- Branch-tracked full Master Plan: `plans/PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md` (**v04**, public and versioned on this branch; read current branch blob each session).
- Baseline public `main`: `6b83b06212101c238ec28076a2ba7ae819f483f2` at branch creation (refresh before work).
- P-00.01 through P-00.03: **PENDING external QA / no development task independently accepted**. Branch configuration and plan tracking are administrative setup only.
- Last independently QA-verified development SHA: **NONE**.
- Development window: `TUR-1/2` + `TUR-2/2`; separate non-executor QA after a bounded batch.
- Release containment: master plan must **NOT** enter `main` Git tree/history, npm/VSIX packages, installers, user workspaces or release archives. Standard full Git clones may fetch branch objects; branch is public.
- Final release: **filtered source-only integration** after explicit owner `MERGE APPROVED`; never an ordinary merge/unfiltered squash or cherry-pick of plan-bearing history. npm / Marketplace remain separately authorized.
- `main` / npm / Marketplace: **NOT UPDATED BY THIS DEVELOPMENT WORK**.

Do not mark a plan task PASS on the basis of this document, a commit alone, or an unexecuted test.
