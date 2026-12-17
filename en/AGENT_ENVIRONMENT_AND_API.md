# Agent Collective Memory — Environment & API

> This file is part of the Agent Governance OS Collective Memory system.
> Agents MUST read this file at session start to understand the project's runtime environment.
> Update this file when new environment variables, APIs, or services are added.

---

## Environment Variables

<!-- Document all environment variables required by the project. -->
<!-- Format: ### VARIABLE_NAME -->
<!-- - **Required:** Yes / No -->
<!-- - **Default:** Default value if any -->
<!-- - **Description:** What this variable controls -->
<!-- - **Example:** Example value (never log real secrets here) -->

_No environment variables documented yet._

---

## API Endpoints

<!-- Document internal and external API endpoints used by the project. -->
<!-- Format: ### Endpoint Name -->
<!-- - **Method:** GET / POST / PUT / DELETE -->
<!-- - **Path:** /api/v1/resource -->
<!-- - **Auth:** Required auth method -->
<!-- - **Request Body:** Expected payload -->
<!-- - **Response:** Expected response shape -->
<!-- - **Notes:** Rate limits, caching, etc. -->

_No API endpoints documented yet._

---

## External Services

<!-- Document third-party services and integrations. -->
<!-- Format: ### Service Name -->
<!-- - **Purpose:** What it is used for -->
<!-- - **Documentation:** Link to official docs -->
<!-- - **Auth Method:** API key / OAuth / etc. -->
<!-- - **Rate Limits:** Known constraints -->
<!-- - **Environment:** Which env vars configure it -->

_No external services documented yet._

---

## Database Schema

<!-- Document the database schema and key data models. -->
<!-- Format: ### Table/Collection Name -->
<!-- - **Purpose:** What data it stores -->
<!-- - **Key Fields:** Important columns/fields -->
<!-- - **Relationships:** Foreign keys or references -->
<!-- - **Indexes:** Performance-critical indexes -->
<!-- - **Migration Notes:** Schema evolution details -->

_No database schema documented yet._


## Trust and freshness

Distinguish observed local/remote environment, exact runner/source/fingerprints and NOT_RUN; never infer a clean workspace, live service or released artifact from a handoff. No secrets in memory or receipts.

Preview and recovery are local CLI functions; filesystem write capability and each native platform require separate tests. Distinguish source checkout, CLI package, and installed governance workspace.

Recovery-set export requires a local CLI, ordinary paths and a quiescent workspace; native platform acceptance is separate.

Snapshot is local Node filesystem I/O requiring a quiescent workspace and private destination; unsupported entries fail closed and native platform acceptance is separate.

POSIX metadata capture/restore is opt-in, rejects unsupported Windows use and special permission bits, and checks identity without changing ownership. Native source/pack/install, platform and IDE evidence remain separate.

Use the actual candidate VSIX for artifact checks; a historical archive or generated fixture does not establish current host activation or source-build acceptance.

Distinguish exact source identity, native Git validation, archive content, installed workspace and external host evidence; missing execution remains NOT_RUN.

Handoff diagnostics: duplicate test IDs return `REVIEW_REQUIRED` with `DUPLICATE_TEST_ID`; empty tests retain `OPEN_TESTS`. Native and independent verification remain separate.

Reconciliation returns REVIEW_REQUIRED / INVALID_RECEIPT_SHAPE for rehashed malformed declarations; independent QA and live source evidence remain unverified.

Source SHA in auditor context is declared, not authenticated. Keep exact native function/module/CLI test coverage distinct and never infer a full integration PASS.

Bash, PowerShell and VS Code preserve owner license bytes; native full payload, matching-version CLI notice checks and actual package/license inventories are distinct evidence. Reduced or older target checks report NOTICE_NOT_VERIFIED.


MCP remains optional and local. Distinguish actual archive inspection, native installer tests, SDK advisories, subprocess interoperability and rights inventory; never infer one from another.
