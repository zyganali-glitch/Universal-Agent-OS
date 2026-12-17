# Architecture Overview

Product: Universal Agent OS (previously Agent Governance OS Starter Kit)

This document provides a visual overview of the Universal Agent OS architecture, governance flow, and package structure.

---

## Governance Flow

```mermaid
graph TD
    A["Agent Session Start"] --> B["Read AGENTS.md"]
    B --> C["Load Collective Memory<br/>(4 Pillars)"]
    C --> D{"Phase-0<br/>Interview"}
    D -->|"Questions one-by-one"| E["Capture: Platform, Scale,<br/>Risk, Quality, i18n"]
    E --> F["Generate/Harden<br/>AGENT_OS_PLAN_TEMPLATE.md"]
    F --> G["Create Master Roadmap<br/>+ Child Execution Plans"]
    G --> H["Implementation<br/>(Plan → Evidence → Test)"]
    H --> I["Gate Validation<br/>(Smoke, Binding, Parity, ...)"]
    I -->|PASS| J["Plan Closure<br/>+ Archive"]
    I -->|FAIL| K["Fix + Re-validate"]
    K --> I

    style A fill:#1a1a2e,color:#fff
    style D fill:#16213e,color:#fff
    style I fill:#0f3460,color:#fff
    style J fill:#2d5016,color:#fff
```

---

## Collective Memory — Four Pillars

```mermaid
graph LR
    CM["Collective Memory"] --> ML["AGENT_MEMORY<br/>_AND_LESSONS.md<br/>(Minefield History)"]
    CM --> AP["AGENT_ARCHITECTURE<br/>_AND_PATTERNS.md<br/>(Code Soul)"]
    CM --> EA["AGENT_ENVIRONMENT<br/>_AND_API.md<br/>(State Memory)"]
    CM --> UP["AGENT_USER<br/>_PREFERENCES.md<br/>(Persona)"]

    ML -->|"Never repeat<br/>past mistakes"| Agent
    AP -->|"Respect architectural<br/>decisions"| Agent
    EA -->|"Know the runtime<br/>environment"| Agent
    UP -->|"Match user's<br/>working style"| Agent

    style CM fill:#e94560,color:#fff
    style Agent fill:#533483,color:#fff
```

---

## Package Structure

```mermaid
graph TD
    Root["Universal Agent OS<br/>(Package Root)"] --> EN["en/<br/>English Locale Pack"]
    Root --> TR["tr/<br/>Turkish Locale Pack"]
    Root --> Skills["skills/<br/>Skill Library"]
    Root --> Agents["agents/<br/>Agent Definitions"]
    Root --> Docs["docs/<br/>Documentation"]
    Root --> Examples["examples/<br/>Reference Implementations"]
    Root --> Tests["tests/<br/>Governance Test Suite"]
    Root --> Init["init-agent-os.sh<br/>init-agent-os.ps1<br/>Bootstrap Scripts"]

    EN --> EN_Rules["AGENT_OS_RULES.md"]
    EN --> EN_Agents["AGENTS.md"]
    EN --> EN_Plan["AGENT_OS_PLAN_TEMPLATE.md"]
    EN --> EN_CM["Collective Memory<br/>Templates (4 files)"]
    EN --> EN_Adapters["Agent Adapters<br/>(CLAUDE/GEMINI/AIDER.md)"]
    EN --> EN_Native[".agent/ .codex/<br/>.github/ .cursor/<br/>Native Surfaces"]

    TR --> TR_Rules["AGENT_OS_RULES.md"]
    TR --> TR_Agents["AGENTS.md"]
    TR --> TR_Plan["AGENT_OS_PLAN_TEMPLATE.md"]
    TR --> TR_CM["Collective Memory<br/>Templates (4 files)"]

    style Root fill:#1a1a2e,color:#fff
    style EN fill:#16213e,color:#fff
    style TR fill:#16213e,color:#fff
```

---

## Phase-1 Auto-Activation Chain

```mermaid
graph LR
    I["Instruction Registry<br/>.github/instructions/"] --> S["Skill Registry<br/>.agent/skills/"]
    S --> R["Role Registry<br/>.github/agents/"]
    R --> P["Prompt Registry<br/>.github/prompts/"]
    P --> W["Workflow Routing<br/>.agent/workflows/"]

    style I fill:#0f3460,color:#fff
    style W fill:#533483,color:#fff
```

The registries are loaded in this order. Each downstream registry depends on its upstream sources. When any domain map changes, all affected downstream registries, workflow entries, and documentation must be updated in the same change.

---

## Installation Surface

The VS Code extension is the primary low-friction install path for novice and IDE-first users.

`Agent OS: Init Workspace` installs the selected locale pack plus the shared runtime governance payload documented in `docs/INSTALLATION_MANIFEST.md`. Existing project detection happens before any payload copy so a clean folder stays greenfield, while a populated folder enters brownfield mode and receives `TECH_DEBT_AND_SECURITY.md`.

The installer intentionally excludes source-maintenance surfaces such as `extensions/vscode/`, `tests/`, `.git/`, and build caches from target workspaces. Runtime governance surfaces such as `.agent/`, `.github/`, `.gitlab/`, `docs/`, `skills/`, `examples/`, `mcp-server/`, and locale-specific agent adapters are installed.

---

## Real-World Adoption Layer

`docs/REAL_WORLD_SCENARIOS.md` maps the universal spine to common workflows: empty projects, existing brownfield projects, beginner VS Code users, solo expert Fast-Track work, agency handoffs, corporate teams, regulated domains, open-source maintenance, and multi-agent session handoffs.

This layer is advisory. It may add examples, recommended gates, and profile guidance, but it must not weaken `AGENTS.md`, the Collective Memory contract, the brownfield quarantine model, or the evidence boundary.

`docs/GOVERNANCE_PROFILES.md` defines `solo`, `startup`, `enterprise`, and `regulated` profile guidance for choosing the right ceremony level. The profile changes the amount of planning and evidence, not the truthfulness requirements.

---

## Authorized execution and integrity locks

The EN/TR donor registry and operational AGENTS files preserve IL-01 through IL-17. Phase-0 and IL-15 require the project-specific template, master roadmap and all necessary child plans drafted and prioritized at sufficient depth before coding. IL-17 requires a recoverable snapshot before a new phase or child plan. The default authorized safe batch is 4-5 coherent same-phase tasks across owner/plan-agreed sequential rounds (default two), at most 5 per batch and 3 per round; a smaller or single-round batch is valid. Single-writer ownership, actual tests, per-task evidence and genuine STOP boundaries are unchanged. Integrate architecture/regression review and scoped repairs into each round; independent QA normally occurs at phase closure or an earlier genuine security, authority, architecture, dependency or approval gate. Never stop unaffected authorized work merely for pending independent acceptance. Read-only tooling does not downgrade authorized execution. These are governance contracts, not claims of runtime enforcement by the CLI or IDE.

## Honesty Boundary

This package enforces an explicit honesty boundary:

- If a feature is **not implemented**, it is marked as `Planned`.
- If a gate was **not run**, it is marked as `NOT_RUN` — never `PASS`.
- If data is **simulated**, it is marked as `Simulated` — never `Verified`.
- The Evidence Manifest (`docs/EVIDENCE_MANIFEST_TEMPLATE.md`) formalizes this discipline.

This prevents the common failure mode where an agent claims completion without evidence.

### Scope and evidence / Kapsam ve kanıt

Universal Agent OS governs coding-agent work; it is not a hosted agent execution service. Preserve Phase-0, complete proportionate child planning, rollback, locale parity, free local/offline adoption and provider independence. Distinguish policy, source tests, runtime tests, independent acceptance and release readback.

Universal Agent OS kodlama ajanı çalışmalarını yönetir; barındırılan bir ajan icra servisi değildir. Phase-0, orantılı ve eksiksiz alt planlama, geri dönüş, dil eşliği, ücretsiz yerel/offline benimseme ve sağlayıcı bağımsızlığı korunur. Politika, kaynak testleri, çalışma zamanı testleri, bağımsız kabul ve dağıtım readback kanıtları ayrı tutulur.

### Brownfield installer collision safety

The Bash, PowerShell and VS Code installers allocate an isolated backup root per legacy install, save pre-install collision bytes once and prefer localized files over overlapping shared payloads before writing. Generated onboarding helpers use create-only semantics. Backup-parent links are rejected. Collision restore is separate from whole-workspace rollback; the owner must keep a recoverable pre-install snapshot. No additional service or runtime dependency is introduced.

Installer subprocesses use explicit argument arrays instead of shell-composed paths. The IDE clone owns a unique OS temporary directory, cleaned on success or error, and never deletes a pre-existing workspace `.agentos-temp` directory. The existing remote default-branch behavior is preserved; local source/IDE host acceptance remains distinct from remote clone behavior.

Installers use a read-only traversal of the intended copy destinations before allocating legacy backups and writing files. Validate ancestors and destination type, reject symbolic links/reparse points, then revalidate copy destinations during writes. This protects against existing path conflicts; it is not an atomic filesystem transaction and does not eliminate concurrent mutation or hard-link risk.

Destination preflight additionally rejects existing multiply linked file destinations, including redirected README targets. Source traversal rejects links and nonregular payload entries before copying, so it does not intentionally read external content through a payload link. Platform-specific link semantics remain an acceptance test; no transactional or concurrent-mutation guarantee.

Bash bootstrap now checks the exit status of its complete NUL-delimited directory scans before using their results, including brownfield detection. Each collision backup and payload file is copied into an owned sibling staging directory before rename. Copy or rename errors stop the installation, clean the temporary entries on ordinary exit and report the retained backup location. This is per-file protection, not an all-files transaction, durability guarantee, or complete metadata/ACL recovery. PowerShell still needs equivalent failure-path implementation and verification. The VS Code payload installer likewise fails closed on workspace enumeration errors, stages collision backups and payload files beside their destinations before rename, preserves ordinary destination permission bits, and reports retained backups on a payload failure. Bash and VS Code generated onboarding and quarantine notes are staged in a private sibling directory and published with a non-replacing hard link only after a complete write. Ordinary failed writes or publication leave no new partial note; retry can complete missing notes while preserving existing notes. VS Code creates NEXT_STEPS within the payload recovery boundary so failure reports the retained collision backups when present. Bash and VS Code probe hard-link creation and cleanup in a private workspace staging directory after destination checks and before payload or backup writes, only when a generated note is missing. A successful probe does not guarantee later publication. Neither falls back to direct writes. After a late failure, both explicitly warn that retry re-evaluates the current workspace; existing files are conservatively classified rather than assuming a previous greenfield mode. Native Windows/IDE behavior, complete metadata, PowerShell helper failure paths, retry classification after partial greenfield installation, and full workspace rollback still need separate validation.

Bash onboarding inventory now checks NUL-delimited directory enumeration before using results, compares ignored names exactly, excludes its owned temporary listing, does not descend into symbolic links, and separately counts other entries. It reports a 2,000-entry recursive inventory limit and a 30-name display limit; names are shell-escaped for single-line display. The inventory is descriptive, not a recoverable snapshot. A failed attempted scan aborts before payload or collision-backup writes; an existing quarantine entry is preserved without regenerating its inventory. Native macOS/BSD behavior and concurrent mutation are not certified.

CLI `verify` and `status` now check the expected regular file or directory at each required path, rejecting symbolic links below the selected workspace root. Missing, wrong-type and unavailable entries are distinguished; either valid locale continuation workflow is accepted. Status counts immediate regular Markdown files only and reports unavailable plan counts as UNKNOWN. Package verification handles invalid JSON and content read failures after CLI startup. These are structural/limited content checks, not semantic plan or independent QA evidence; concurrent mutation and native Windows junction behavior are not certified. The IDE now uses equivalent structural inspection, including ordinary file/directory types and link rejection below the selected root. Either locale workflow is accepted. Status reports distinguish missing, invalid and unavailable surfaces, count only immediate regular Markdown plans, and never certify Phase-0, IL-15 or independent QA. Show Status opens an untitled Markdown report without writing to the workspace; save it explicitly if wanted. Brownfield inventory does not follow links, counts other entries separately, reports its 2,000-entry traversal and 30-name display limits, and stops on attempted scan errors before installer writes. Existing quarantine entries are preserved without rescanning for regeneration. The inventory is descriptive, not a recoverable backup; a single directory enumeration and concurrent mutation are not bounded by the traversal cap.

`Agent OS: Start Phase-0 Interview` requires a trusted workspace and a Python 3 interpreter visible to VS Code. It probes `python`, then `python3`, then Windows `py -3` without running the interview. It starts the installed reference script once via a folder-scoped VS Code `ProcessExecution`, not shell text. The task terminal shows the current question and stays open on completion; use a normal terminal rooted in the same workspace for subsequent `answer --value` or `status` commands (for example, `python examples/phase0-interview/phase0_interview.py status`, using the available Python 3 executable). Script and existing state path type/link conflicts are rejected before launch; the Python reference script independently checks persistence paths and state. No claim of transactional state protection, concurrent mutation safety, or live VS Code/Windows acceptance. Shell-only interpreter aliases are not a supported substitute for an executable; the extension host's interpreter probe and the task host's actual execution environment can differ.



The direct Python reference CLI also rejects linked or wrong-type state paths, multiply linked files and invalid state data. It stages complete UTF-8 JSON bytes in a private sibling directory, flushes and syncs them before publication; initial creation requires a non-replacing hard link and updates use same-filesystem replacement. Ordinary pre-publication failures preserve the existing state; filesystems without hard-link support cannot create a new contract. No automatic rollback, concurrent mutation or crash-durability/metadata guarantee.

Doğrudan Python referans CLI da bağlantılı veya yanlış türde durum yollarını, birden fazla hardlink içeren dosyaları ve geçersiz durum verisini reddeder. Tam UTF-8 JSON baytlarını aynı üst dizindeki özel bir geçici dizinde hazırlayıp yayımlamadan önce flush ve sync uygular; ilk kayıt mevcut girdiyi değiştirmeyen hardlink gerektirir, güncellemeler aynı dosya sisteminde replace kullanır. Olağan yayımlama öncesi hatalarda mevcut durum korunur; hardlink desteği olmayan dosya sistemlerinde yeni sözleşme oluşturulamaz. Otomatik geri alma, eşzamanlı değişiklik veya çökme dayanıklılığı/metadata garantisi verilmez.


CLI argument safety: `agent-os --help` and the sole `--help`/`-h` option after a known command display usage without installing or verifying. Unknown commands and extra status arguments exit nonzero. `init` validates the complete option list before invoking any installer; unknown options, invalid/missing locale values and conflicting locale choices fail without installation. Default English, explicit EN/TR, consistent repeated locale choices and `--legacy` remain supported. `verify` accepts no options (auto-detection), `--package` alone, or `--target` with at most one nonempty path; conflicting, unknown or extra arguments fail before selecting a verification scope. For paths starting with a hyphen, use an absolute path or `./` prefix. Valid verification and status retain their existing structural-only semantics.

CLI argüman güvenliği: `agent-os --help` ve bilinen bir komuttan sonra tek başına verilen `--help`/`-h`, kurulum veya doğrulama yapmadan kullanım bilgisini gösterir. Bilinmeyen komutlar ve status komutunun fazla argümanları sıfırdan farklı çıkış kodu verir. `init`, kurucuyu çağırmadan tüm seçenekleri denetler; bilinmeyen seçenekler, geçersiz/eksik dil değerleri ve çelişen dil seçimleri kurulum yapmadan reddedilir. Varsayılan İngilizce, açık EN/TR seçimi, aynı dili belirten tekrarlar ve `--legacy` korunur. `verify`, seçeneksiz otomatik algılama, tek başına `--package` veya en fazla bir boş olmayan yol ile `--target` kabul eder; çelişkili, bilinmeyen ve fazla argümanlar doğrulama kapsamı seçilmeden reddedilir. Tire ile başlayan yollar için mutlak yol veya `./` öneki kullanılır. Geçerli doğrulama ve status komutlarının mevcut yapısal kontrol anlamı korunur.

Package manifest checks: `agent-os verify --package` reads both manifests as JSON objects. Core `VERSION` must match the parsed `version`, and the top-level `license` must be the string `MIT`, independent of JSON formatting. The three existing required VS Code commands (Fast-Track, Status and Closure Check) must each have exactly one matching entry in `contributes.commands` with a nonempty string title. Text elsewhere is not a declaration. These checks do not validate the complete manifest schema, actual command registration, localized title resolution, package contents or legal rights; native/package acceptance is separate.

Paket manifesti kontrolleri: `agent-os verify --package` iki manifesti de JSON nesnesi olarak okur. Core `VERSION` değeri ayrıştırılmış `version` ile eşleşmeli, üst düzey `license` alanı JSON biçiminden bağımsız olarak `MIT` dizgesi olmalıdır. Mevcut üç zorunlu VS Code komutunun (Fast-Track, Status ve Closure Check) her biri `contributes.commands` içinde boş olmayan dizge başlığına sahip tam bir eşleşmeyle bir kez tanımlanmalıdır. Başka alanlardaki metin komut bildirimi değildir. Bu kontroller manifestin tüm şemasını, gerçek komut kaydını, yerelleştirilmiş başlık çözümlemesini, paket içeriğini veya hukuki hakları doğrulamaz; native/paket kabulü ayrıdır.

Bash entry safety: direct bootstrap rejects unknown nonempty legacy flags and excess arguments before installation; existing omitted/empty optional arguments, EN/TR and `--legacy` remain compatible. Source and target roots are resolved physically with CDPATH disabled and relative paths treated literally (including `-`). The source locale must contain an ordinary non-linked `AGENTS.md`; selecting the filesystem root, the installer source root, either locale payload or a shared payload subtree as the target is rejected. A local npm payload under the workspace remains supported. Literal trailing newlines in source/target roots and copied path components are preserved during destination resolution, staging and backup selection; collision bytes and similarly named neighboring entries are kept distinct. These are focused Linux Bash checks, not full PowerShell, macOS/BSD, native IDE, concurrent mutation or package acceptance.

Bash giriş güvenliği: doğrudan kurulum, bilinmeyen boş olmayan legacy seçeneklerini ve fazla argümanları kurulum öncesinde reddeder; mevcut belirtilmemiş/boş isteğe bağlı argümanlar, EN/TR ve `--legacy` uyumludur. Kaynak ve hedef kökleri CDPATH devre dışıyken fiziksel olarak çözülür, göreli yollar (`-` dahil) literal işlenir. Kaynak locale bağlantı olmayan normal bir `AGENTS.md` içermelidir; dosya sistemi kökünün, kurucu kaynak kökünün, iki locale payload'ından birinin veya ortak payload alt ağacının hedef seçilmesi reddedilir. Çalışma alanı içindeki yerel npm payload'ı desteklenir. Kaynak/hedef köklerinde ve kopyalanan yol bileşenlerinde sondaki satır sonları hedef çözümleme, hazırlama ve yedek seçiminde korunur; çakışan dosyanın baytları ve benzer adlı komşu girdiler ayrı tutulur. Bunlar odaklı Linux Bash kontrolleridir; tam PowerShell, macOS/BSD, native IDE, eşzamanlı değişiklik veya paket kabulü değildir.

Bash payload mapping safety: present shared roots must match their declared file or directory kind; shared/locale entries with conflicting kinds fail before workspace mutation. A mapped output subtree must not contain the installer source, while a disjoint local npm package remains supported. The selected locale cannot supply reserved top-level development, backup or generated-note destinations (including case variants) (`plans`, `.git`, `node_modules`, `extensions`, `tests`, `.agentos-backups`, `NEXT_STEPS.md`, `TECH_DEBT_AND_SECURITY.md`, `AGENT_OS_README.md`). Existing user files at those destinations are not deleted. Same-kind locale overrides and merging ordinary directories remain supported. Unmarked reduced sources retain reduced payload compatibility; full-product requirements are checked separately; they do not certify complete payload identity or integrity, concurrent filesystem safety or PowerShell/VS Code parity.

Bash payload eşleme güvenliği: mevcut ortak kök girdiler tanımlanan dosya/dizin türüyle eşleşmelidir; ortak ve locale girdilerinin türleri çakışırsa çalışma alanı değiştirilmeden işlem durur. Eşlenen hedef alt ağacı kurucu kaynağını içeremez; ayrık yerel npm paketi desteklenmeye devam eder. Seçili locale, ayrılmış üst düzey geliştirme, yedek veya üretilen not hedeflerini (harf büyüklüğü varyantları dahil) (`plans`, `.git`, `node_modules`, `extensions`, `tests`, `.agentos-backups`, `NEXT_STEPS.md`, `TECH_DEBT_AND_SECURITY.md`, `AGENT_OS_README.md`) sağlayamaz. Bu hedeflerdeki mevcut kullanıcı dosyaları silinmez. Aynı türde locale önceliği ve normal dizinlerin birleştirilmesi desteklenir. İşaretsiz azaltılmış kaynaklarda azaltılmış payload uyumluluğu korunur; tam ürün gereksinimleri ayrıca denetlenir; tam payload kimliği veya bütünlüğünü, eşzamanlı dosya sistemi güvenliğini ya da PowerShell/VS Code eşliğini doğrulamaz.

VS Code installer payload mapping: before any workspace write, the installer accepts only `en` or `tr`, physically resolves source and target directories, requires an ordinary selected locale `AGENTS.md`, rejects filesystem-root targets and targets inside the installer source, checks present shared roots against their declared types, rejects shared/locale file-directory conflicts and mapped output subtrees containing the installer source, and rejects reserved locale top-level development, backup and generated-note names (including case variants). Normal same-kind overrides, reduced fixtures with absent optional shared roots, existing user helper notes and disjoint local packages remain compatible. This is a read-only mapping preflight, not full payload authentication, a concurrent-mutation guard, native VS Code activation, or PowerShell/Windows acceptance.

VS Code kurulum payload eşlemesi: çalışma alanına yazmadan önce kurucu yalnızca `en` veya `tr` kabul eder, kaynak ve hedef dizinleri fiziksel olarak çözer, seçili locale için normal bir `AGENTS.md` gerektirir, dosya sistemi kökü ve kurucu kaynağı içindeki hedefleri reddeder, mevcut ortak kökleri tanımlı türleriyle denetler, shared/locale dosya-dizin çakışmalarını ve kurucu kaynağını içeren eşlenmiş hedef alt ağaçlarını reddeder; ayrılmış üst düzey locale geliştirme, yedek ve üretilen not adlarını (harf büyüklüğü varyantları dahil) kabul etmez. Aynı türde locale önceliği, eksik isteğe bağlı ortak köklere sahip azaltılmış fixture'lar, mevcut kullanıcı notları ve ayrık yerel paketler uyumludur. Bu salt okunur eşleme ön kontrolüdür; tam payload kimlik doğrulaması, eşzamanlı değişiklik güvenliği, native VS Code etkinleştirmesi veya PowerShell/Windows kabulü değildir.

### CLI runtime payload contract / CLI çalışma zamanı payload sözleşmesi

`agent-os init` checks the selected locale's governance files, adapters, skills and exact continuation workflow, eight shared runtime directories, required shared files/entrypoints and the platform bootstrap before invoking the installer. Missing, linked or wrong-type mandatory paths fail before invocation. After a zero exit, CLI checks the corresponding installed paths plus `plans/` and `plans/completed/` before reporting completion; failure reports that earlier writes may remain. README and generated helper notes are excluded from the postcheck to retain brownfield preservation/rename behavior. Pre-existing complete structures can satisfy the check: this is not byte provenance, semantic validity, complete recursive inventory, rollback or independent acceptance. `verify --package` uses the same inventory for both EN and TR, retaining earlier gates; `verify --target` and status retain their 11-surface structural contract. No new dependency, network call or version change. The direct Bash contract below adds structural pre/postchecks and full-source script-copy alignment with the IDE's enumerated roots; Direct IDE structural completeness is addressed below; PowerShell and native IDE acceptance remain separate. Native and packaged acceptance is separate.

`agent-os init`, kurucuyu çağırmadan seçili dilin governance dosyalarını, adaptörlerini, skill'lerini ve tam devam akışını, sekiz ortak çalışma zamanı dizinini, zorunlu ortak dosya/giriş noktalarını ve platform bootstrap betiğini denetler. Eksik, bağlantılı veya yanlış türde zorunlu yollar çağrı öncesinde reddedilir. Sıfır çıkıştan sonra CLI, ilgili kurulu yolları ve `plans/` ile `plans/completed/` dizinlerini kontrol etmeden tamamlanma bildirmez; başarısızlıkta önceki yazımların kalmış olabileceğini bildirir. Brownfield koruma/yeniden adlandırma davranışı için README ve üretilen yardımcı notlar son kontrol dışında tutulur. Önceden eksiksiz yapılar kontrolü sağlayabilir: bu, bayt kökeni, anlamsal geçerlilik, tam özyinelemeli envanter, geri alma veya bağımsız kabul değildir. `verify --package`, önceki kapıları koruyarak EN ve TR için aynı envanteri kullanır; `verify --target` ve status 11 yüzeyli yapısal sözleşmeyi korur. Yeni bağımlılık, ağ çağrısı veya sürüm değişikliği yoktur. Aşağıdaki doğrudan Bash sözleşmesi yapısal ön/son kontrol ve IDE'nin tanımlı kökleriyle tam kaynak betik kopyalama eşliği ekler; Doğrudan IDE yapısal bütünlük kontrolü aşağıda ele alınmıştır; PowerShell ve native IDE kabulü ayrı kalır. Native ve paket kabulü ayrıdır.

### Direct Bash runtime payload contract / Doğrudan Bash çalışma zamanı payload sözleşmesi

The standalone Bash installer mirrors the CLI's selected-locale and shared required source inventory without a Node runtime dependency. Sources containing `package.json`, `cli` or `.git` are treated as full product sources: missing required paths or invalid kinds/links prevent payload and collision-backup writes. Unmarked historical reduced sources retain their copy behavior and zero exit, but explicitly report that full installation was not verified; new onboarding notes reflect that result. Wrong required types are rejected even in unmarked sources. Full Bash copies its own bootstrap and the other platform's script when present, through existing collision preflight, locale precedence and backup checks, matching the IDE's enumerated roots when both scripts exist. PowerShell is unchanged. Reserved locale top-level names are rejected case-insensitively. Before full structural success, Bash checks installed required paths, the actual resolved README destination, shared and planning directories and copied scripts; existing helper notes are preserved. Late failures report potential earlier writes. These fixed-path checks and source markers establish structural expectations, not authenticity, byte provenance, complete recursive inventory, semantic validity, rollback or native/package acceptance.

Doğrudan Bash kurucusu, Node çalışma zamanı gerektirmeden CLI'nın seçili dil ve ortak zorunlu kaynak envanterini eşler. `package.json`, `cli` veya `.git` içeren kaynaklar tam ürün kaynağı sayılır: eksik zorunlu yollar veya yanlış türler/bağlantılar payload ve çakışma yedeği yazımını engeller. İşaretsiz eski azaltılmış kaynaklar kopyalama davranışını ve sıfır çıkış kodunu korur; ancak tam kurulumun doğrulanmadığını açıkça bildirir ve yeni başlangıç notu da bu sonucu yansıtır. Zorunlu yollardaki yanlış türler işaretsiz kaynaklarda da reddedilir. Tam Bash kendi bootstrap betiğini ve mevcutsa diğer platformun betiğini mevcut çakışma ön kontrolü, locale önceliği ve yedekleme kontrolleriyle kopyalar; iki betik de mevcutsa IDE'nin tanımlı kökleriyle eşleşir. PowerShell değişmemiştir. Ayrılmış üst düzey locale adları harf büyüklüğünden bağımsız reddedilir. Tam yapısal başarıdan önce Bash zorunlu kurulu yolları, gerçek çözümlenmiş README hedefini, ortak ve plan dizinlerini ve kopyalanan betikleri denetler; mevcut yardımcı notlar korunur. Geç hatada önceki yazımların kalabileceği bildirilir. Bu sabit yol kontrolleri ve kaynak işaretleri yapısal beklentiyi belirler; kimlik doğrulaması, bayt kökeni, tam özyinelemeli envanter, anlamsal geçerlilik, geri alma veya native/paket kabulü değildir.

### Direct VS Code runtime payload contract / Doğrudan VS Code çalışma zamanı payload sözleşmesi

The direct VS Code payload installer now uses the CLI fixed selected-locale and shared runtime inventory, plus both bootstrap scripts already in its copy set. A source marked by `package.json`, `cli` or `.git` cannot fall back to reduced installation when a required path is missing; invalid kinds, links or unavailable required paths fail before workspace mutation even in unmarked sources. Unmarked reduced sources retain their earlier copy set and explicitly report that full installation was not verified, including new EN/TR onboarding notes and the command notification. Before full structural success, the IDE checks the corresponding installed paths, both scripts, the pre-resolved README destination and `plans/` plus `plans/completed/`, before new onboarding notes. Existing notes and owner README bytes remain preserved; failures report possible earlier writes and retained collision backups. Both scripts are required for a full IDE payload because the IDE's existing copy set includes both; Bash still requires its own and copies the other when present. No new dependency, network call or version change. These are structural checks, not content authentication, complete recursive inventory, byte provenance, transaction/rollback, native IDE/PowerShell or installed-artifact acceptance. Pre-existing valid target paths can satisfy the postcheck.

Doğrudan VS Code payload kurucusu artık CLI'nın seçili dil ve ortak zorunlu çalışma zamanı envanterini ve mevcut kopya kümesindeki iki bootstrap betiğini kullanır. `package.json`, `cli` veya `.git` işaretli kaynak, zorunlu yol eksikse azaltılmış kuruluma düşemez; yanlış türler, bağlantılar veya erişilemeyen zorunlu yollar işaretsiz kaynaklarda da çalışma alanı değiştirilmeden reddedilir. İşaretsiz azaltılmış kaynaklar önceki kopya kümesini korur ve tam kurulumun doğrulanmadığını yeni EN/TR başlangıç notları ve komut bildiriminde açıkça belirtir. IDE, tam yapısal başarı ve yeni başlangıç notlarından önce ilgili kurulu yolları, iki betiği, önceden çözümlenmiş README hedefini, `plans/` ve `plans/completed/` dizinlerini denetler. Mevcut notlar ve kullanıcı README baytları korunur; başarısızlıkta önceki yazımların kalabileceği ve korunan çakışma yedekleri bildirilir. IDE'nin mevcut kopya kümesi iki betiği de içerdiği için tam IDE payload'ında ikisi zorunludur; Bash kendi betiğini gerektirir, diğerini mevcutsa kopyalar. Yeni bağımlılık, ağ çağrısı veya sürüm değişikliği yoktur. Bunlar yapısal kontrollerdir; içerik kimliği, tam özyinelemeli envanter, bayt kökeni, işlem/geri alma, native IDE/PowerShell veya kurulu paket kabulü değildir. Önceden geçerli hedef yolları son kontrolü sağlayabilir.

### Source-package entry contract / Kaynak paket giriş sözleşmesi

Source-package verification now checks the fixed public npm identity (`universal-agent-os`), `main` and `bin.agent-os` entry (`cli/index.js`), the VS Code `main` entry (`out/extension.js`), ordinary compiled JavaScript and source-map files, and all six existing operational command declarations with unique IDs and nonempty titles. An optional leading `./` is accepted for the fixed entry paths. Manifest-provided paths are not resolved or executed. Existing license, version, selected locale inventory and target/status 11-surface checks remain unchanged. This is a source-tree structural gate, not compilation, map accuracy, extension activation, actual npm/VSIX contents or independent QA; a present but stale/invalid compiled file still requires the separate build and artifact gates.

Kaynak paket doğrulaması artık sabit npm kimliğini (`universal-agent-os`), `main` ve `bin.agent-os` girişini (`cli/index.js`), VS Code `main` girişini (`out/extension.js`), normal derlenmiş JavaScript ve source map dosyalarını ve mevcut altı operasyonel komutun benzersiz kimlik ve boş olmayan başlık bildirimlerini denetler. Sabit giriş yollarında isteğe bağlı `./` öneki kabul edilir. Manifestte verilen yollar çözümlenmez veya çalıştırılmaz. Mevcut lisans, sürüm, dil envanteri ve hedef/status 11 yüzeyli kontrolleri değişmez. Bu kaynak ağacı yapısal kapısıdır; derleme, harita doğruluğu, eklenti etkinleştirme, gerçek npm/VSIX içeriği veya bağımsız QA değildir; mevcut fakat eski/geçersiz derlenmiş dosya ayrı derleme ve paket kapılarında denetlenmelidir.


## Adaptive plan v1 candidate / Uyarlanabilir plan v1 adayı

The optional portable contract in `cli/adaptive-plan/schema.json` and `policy.json` defines risk-based planning and traceability without changing existing Markdown plans. See [English specification](ADAPTIVE_PLAN_SPEC.md) and [Türkçe belirtim](ADAPTIVE_PLAN_SPEC_TR.md) for applicability, consent and evidence rules. Specification/fixtures are not runtime validation or released capability.

İsteğe bağlı taşınabilir sözleşme mevcut Markdown planlarını değiştirmeden risk temelli planlama ve izlenebilirliği tanımlar. Uygulanabilirlik, onay ve kanıt kuralları yukarıdaki EN/TR belirtimlerindedir. Belirtim/fixture, çalışma zamanı doğrulaması veya yayımlanmış özellik değildir.


The adaptive-plan candidate now includes a pure local generator and non-mutating adoption preview (`cli/adaptive-plan/generate.js`); see the EN/TR specification. A CANDIDATE is not execution permission or independent acceptance.

Uyarlanabilir plan adayı artık saf yerel üretici ve değişiklik yapmayan benimseme önizlemesi içerir (`cli/adaptive-plan/generate.js`); EN/TR belirtimine bakın. CANDIDATE icra izni veya bağımsız kabul değildir.


Adaptive plan CLI candidate: `agent-os plan generate <draft.json>` / `plan preview <input.json>` and `agent-os verify --plan <relative-file> [--report]`. Output only; no automatic workspace edits. NO_MECHANICAL_FINDINGS is not independent or release acceptance.

Uyarlanabilir plan CLI adayı: aynı komutlar yalnız çıktı üretir; çalışma alanını otomatik değiştirmez. NO_MECHANICAL_FINDINGS bağımsız veya yayın kabulü değildir.


Adaptive receipt candidate: `agent-os plan receipt` and `plan reconcile` project SHA-bound declared evidence and stale-state recommendations without mutation or authority. See EN/TR adaptive plan specification.

Uyarlanabilir receipt adayı: aynı komutlar SHA-bağlı beyan edilen kanıtı ve eski durum önerilerini değişiklik/yetki olmadan yansıtır. EN/TR uyarlanabilir plan belirtimine bakın.


Adaptive session candidate adds `plan memory`, `plan handoff`, `plan health`, and `plan install-preview` read-only projections. No automatic authority, native IDE integration or full installer diff is claimed.

Uyarlanabilir oturum adayı aynı salt-okunur projeksiyonları ekler. Otomatik yetki, native IDE entegrasyonu veya tam kurulum diff'i iddia edilmez.


## Local installation preview and collision recovery / Yerel kurulum önizlemesi ve çakışma kurtarma

With an available local CLI, `agent-os init --en --preview` (or `--tr`, optionally `--legacy`) lists intended file actions using platform preflight without payload/backup writes; direct Bash uses `--preview`, PowerShell `-Preview`. Review only after successful preflight. This does not prove later write capability, installation, or platform copy-set parity. `agent-os recover preview <run> <relative-file>` returns the SHA-256 of one existing `.agentos-backups/<run>/` file. `agent-os recover copy <run> <relative-file> <sha256> <new-relative-file>` copies bytes to an absent destination in an existing ordinary directory, preserving the backup and current files. 64 MiB limit; hard-link support and quiescent workspace required. No original metadata restoration or automatic full rollback. Full recovery needs the pre-install snapshot. Installed governance files alone are not the CLI package.

Yerel CLI mevcutsa `agent-os init --tr --preview` (veya `--en`, isteğe bağlı `--legacy`) platform ön kontrolünde planlanan dosya işlemlerini payload/yedek yazmadan listeler; doğrudan Bash `--preview`, PowerShell `-Preview` kullanır. Yalnız başarılı ön kontrol çıkışını değerlendir. Sonraki yazma yeteneği, kurulum veya platform kopya kümesi eşliği kanıtlanmaz. `agent-os recover preview <run> <relative-file>` mevcut `.agentos-backups/<run>/` içindeki tek dosyanın SHA-256 değerini verir. `agent-os recover copy <run> <relative-file> <sha256> <new-relative-file>` baytları mevcut normal üst dizindeki bulunmayan hedefe kopyalar; yedek ve güncel dosyalar korunur. 64 MiB sınırı; hard-link desteği ve eşzamanlı değişiklik yapılmayan çalışma alanı gerekir. Özgün metadata veya otomatik tam geri alma yoktur; tam kurtarma için kurulum öncesi snapshot gerekir. Yalnız kurulu yönetişim dosyaları CLI paketi değildir.


## Collision backup set recovery / Toplu çakışma yedeği kurtarma

Use `agent-os recover inventory <run>` to inspect a collision-backup run without writes. Review its sorted manifest and SHA-256; `agent-os recover export <run> <sha256> <new-relative-directory>` copies the enumerated files and directories to an absent destination with an existing ordinary parent. Existing files and backups are preserved. Limits: 1,024 entries, depth 32, 64 MiB per file, 128 MiB total; links and portable name collisions are rejected. Stop concurrent changes before recovery. A failed export can leave an incomplete new directory; inspect it and choose another absent destination. This is byte recovery only, not atomic whole-workspace rollback, metadata restoration or proof of a complete pre-install snapshot.

Bir çakışma yedek çalıştırmasını yazmadan incelemek için `agent-os recover inventory <run>` kullanın. Sıralı manifesti ve SHA-256 değerini inceleyin; `agent-os recover export <run> <sha256> <new-relative-directory>` listelenen dosya ve dizinleri normal üst dizini mevcut, bulunmayan bir hedefe kopyalar. Mevcut dosyalar ve yedekler korunur. Sınırlar: 1.024 girdi, 32 derinlik, dosya başına 64 MiB, toplam 128 MiB; bağlantılar ve taşınabilir ad çakışmaları reddedilir. Kurtarma öncesi eşzamanlı değişiklikleri durdurun. Başarısız aktarım eksik yeni dizin bırakabilir; inceleyin ve başka bulunmayan hedef seçin. Bu yalnız bayt kurtarmadır; atomik tam çalışma alanı geri alma, metadata geri yükleme veya eksiksiz kurulum öncesi snapshot kanıtı değildir.


## Opt-in pre-install workspace byte snapshot

From the workspace, run `agent-os init --en --snapshot uaos-before` (or `--tr`); preview runs first, then a verified snapshot in a new sibling before installation. Or use `agent-os snapshot create uaos-before` before manual changes. Record the SHA-256 receipt locally; `agent-os snapshot restore uaos-before <sha256> uaos-restored` restores into a new sibling, never over the current workspace. Stop concurrent writes. All ordinary files, including hidden files and potentially secrets, are copied; keep the sibling private and never commit or upload it. Limits: 4,096 entries, depth 32, 64 MiB/file, 128 MiB total and 8 MiB manifest. Unsupported links, special files, nonportable names or excess size are rejected. Default format 1: bytes and directory structure only, not permissions, timestamps, ACLs or atomic in-place rollback. Inspect incomplete output and choose a new name. For unsupported workspaces use an independent full backup. Standalone Bash/PowerShell and VS Code do not automatically invoke this option.


## İsteğe bağlı kurulum öncesi çalışma alanı bayt snapshot'ı

Çalışma alanında `agent-os init --tr --snapshot uaos-before` (veya `--en`) çalıştırın; önce önizleme, sonra kurulum öncesinde yeni kardeş dizinde doğrulanmış snapshot oluşturulur. Manuel değişikliklerden önce `agent-os snapshot create uaos-before` da kullanılabilir. SHA-256 makbuzunu yerelde saklayın; `agent-os snapshot restore uaos-before <sha256> uaos-restored` güncel çalışma alanının üzerine yazmadan yeni kardeş dizine geri yükler. Eşzamanlı yazmaları durdurun. Gizli dosyalar ve olası sırlar dahil tüm normal dosyalar kopyalanır; kardeş dizini özel tutun, commit etmeyin veya yüklemeyin. Sınırlar: 4.096 girdi, 32 derinlik, dosya başına 64 MiB, toplam 128 MiB ve 8 MiB manifest. Desteklenmeyen bağlantı, özel dosya, taşınamaz ad veya sınır aşımı reddedilir. Varsayılan format 1: yalnız bayt ve dizin yapısı; izin, zaman damgası, ACL veya atomik yerinde rollback yoktur. Eksik çıktıyı inceleyin ve yeni ad seçin. Desteklenmeyen çalışma alanlarında bağımsız tam yedek kullanın. Bağımsız Bash/PowerShell ve VS Code bu seçeneği otomatik çağırmaz.

## Optional POSIX metadata snapshot (format 2)

Default format 1 remains byte-only. On supported POSIX systems opt in with `agent-os init --en --snapshot uaos-before --snapshot-posix-metadata` (or `--tr`), or `agent-os snapshot create uaos-before --posix-metadata`. The SHA-256 manifest binds ordinary permission bits, mtime rounded to milliseconds, and local owner/group IDs for files, directories and the root; the backup payload stays private. Restore bytes as before, or explicitly run `agent-os snapshot restore uaos-before <sha256> uaos-restored --posix-metadata` to apply and read back those modes and times (within 1 ms of recorded mtime). Owner/group IDs must match the new output; ownership is never changed. Special permission bits and unsupported metadata are refused. Restoring original access modes may widen access: keep the parent private and stop concurrent writers. Format 1 remains readable but cannot restore uncaptured metadata; older clients may not understand format 2. Windows rejects this option; byte-only recovery remains available. No ACL, xattr, ownership change, atime, birthtime, full metadata or atomic in-place rollback claim. Failure may leave an incomplete new directory; inspect it and choose another absent sibling. Never upload snapshots or local IDs. Full source/package and native platform acceptance are separate.

## İsteğe bağlı POSIX metadata snapshot'ı (format 2)

Varsayılan format 1 yalnız bayt olarak kalır. Desteklenen POSIX sistemlerinde `agent-os init --tr --snapshot uaos-before --snapshot-posix-metadata` (veya `--en`) ya da `agent-os snapshot create uaos-before --posix-metadata` ile açıkça etkinleştirin. SHA-256 manifesti dosyalar, dizinler ve kök için normal izin bitleri, milisaniyeye yuvarlanmış mtime ve yerel sahip/grup kimliklerini bağlar; yedek payload'ı özel kalır. Baytları önceki gibi geri yükleyin veya bu izin ve zamanları uygulayıp geri okumak için açıkça `agent-os snapshot restore uaos-before <sha256> uaos-restored --posix-metadata` çalıştırın (kayıtlı mtime için 1 ms tolerans). Sahip/grup kimlikleri yeni çıktıyla eşleşmelidir; sahiplik değiştirilmez. Özel izin bitleri ve desteklenmeyen metadata reddedilir. Orijinal erişim izinleri erişimi genişletebilir: üst dizini özel tutun, eşzamanlı yazmaları durdurun. Format 1 okunur ancak kaydedilmemiş metadata geri yüklenemez; eski istemciler format 2'yi tanımayabilir. Windows bu seçeneği reddeder; yalnız bayt kurtarması kullanılabilir. ACL, xattr, sahiplik değişimi, atime, oluşturulma zamanı, tam metadata veya atomik yerinde rollback iddiası yoktur. Hata eksik yeni dizin bırakabilir; inceleyip bulunmayan başka kardeş hedef seçin. Snapshot'ları veya yerel kimlikleri yüklemeyin. Tam kaynak/paket ve native platform kabulü ayrıdır.

Candidate VSIX acceptance checks archive integrity and unique members, internal XML identity (name/publisher/version), JSON manifest identity and command declarations, and packaged JavaScript bytes against the exact source build. An included source map must also match; omission is allowed by the packaging policy and does not waive locked source/out/map build verification. A historical repository VSIX is not a current build or publication claim.

Aday VSIX kabulü arşiv bütünlüğünü ve benzersiz girdileri, iç XML kimliğini (ad/yayıncı/sürüm), JSON manifest kimliğini ve komut bildirimlerini, paketlenmiş JavaScript baytlarını kesin kaynak derlemesiyle karşılaştırır. Pakette bulunan source map de eşleşmelidir; paketleme politikası map'i hariç tutabilir ancak kilitli source/out/map derleme doğrulaması bundan muaf olmaz. Depodaki tarihsel VSIX güncel derleme veya yayın kanıtı değildir.

## Read-Only VS Code Plan Health & Safe Installer Architecture

- **Read-only Plan Health (`extensions/vscode/src/extension.ts`)**: `inspectPlanHealth` runs inside the extension without writing files, scanning `plans/` Markdown files using bounded synchronous inspection (`planScanMs` measured, `compileMs`/`testSuiteMs` left `null` unless executed), separating `REQUIRED` vs `N/A` gates, `origin` (`self_reported` / `fixture` / `command_output`) vs `verdict`, and `MACHINE_ENFORCED` vs `ADVISORY_ONLY` mechanisms, while respecting `vscode.workspace.isTrusted` for `SAFE_NOW` / `BLOCKED` / `ADVISORY_REVIEW` next actions.
- **Cross-platform Installer Parity (`init-agent-os.ps1` / `init-agent-os.sh` / `cli/init.js`)**: Both POSIX Bash and Windows PowerShell installers validate payload paths, enforce reparse-point/symlink refusal and staged file writes, verify strict full-source vs reduced fixture contracts, and produce matching EN/TR workspace structures without clobbering existing projects.

- **Salt Okunur Plan Sağlığı (`extensions/vscode/src/extension.ts`)**: `inspectPlanHealth` dosya yazmadan çalışır; `plans/` altındaki Markdown dosyalarını sınırlı tarama ile inceler (`planScanMs` ölçülür, çalıştırılmamışsa `compileMs`/`testSuiteMs` `null` kalır), `REQUIRED` / `N/A` kapılarını, `origin` / `verdict` ayrımını ve `MACHINE_ENFORCED` / `ADVISORY_ONLY` sınıflandırmasını ayırır, `vscode.workspace.isTrusted` durumuna göre `SAFE_NOW` / `BLOCKED` / `ADVISORY_REVIEW` önerir.
- **Platformlar Arası Kurulum Eşliği (`init-agent-os.ps1` / `init-agent-os.sh` / `cli/init.js`)**: Hem POSIX Bash hem Windows PowerShell kurucuları payload yollarını doğrular, reparse-point/sembolik bağ reddi ve aşamalı dosya yazımı uygular, tam kaynak / daraltılmış test sözleşmelerini denetler ve mevcut projeleri ezmeden eşleşen EN/TR çalışma alanı üretir.

## Source-independent distribution regression / Kaynaktan bağımsız dağıtım regresyonu

Product baseline tests can run without private development records. When private source plans are present, distribution tests check their filenames and distinctive content in the actual npm archive, candidate VSIX and fresh installed workspaces. Source-only checks and artifact/runtime acceptance remain separate.

Ürün temel regresyon testleri özel geliştirme kayıtları olmadan çalışabilir. Özel kaynak planları varsa dağıtım testleri gerçek npm arşivinde, aday VSIX'te ve yeni kurulum çalışma alanlarında dosya adlarını ve ayırt edici içeriklerini kontrol eder. Kaynak kontrolleri ile artifact/runtime kabulü ayrı kalır.

Handoff projections reject duplicate test IDs and flag an empty test ledger as `OPEN_TESTS`; declaration-only evidence never grants authority. / Devir projeksiyonu yinelenen test kimliklerini reddeder, boş test çizelgesini `OPEN_TESTS` olarak bildirir; beyana dayalı kanıt yetki vermez.

Receipt reconciliation rejects malformed or contradictory receipt fields even when the unkeyed digest has been recomputed; INVALID_RECEIPT_SHAPE is advisory rejection, not authentication. / Receipt uzlaştırması, anahtarsız hash yeniden hesaplanmış olsa bile bozuk veya çelişkili receipt alanlarını reddeder; INVALID_RECEIPT_SHAPE danışma amaçlı rettir, kimlik doğrulama değildir.

For a task claiming PASS or SELFTEST_PASS_AWAITING_QA, the adaptive auditor reports `FAILED_OR_BLOCKED_EVIDENCE` when a linked FAILED/BLOCKED record declares the same current source, even alongside a VERIFIED record. Like receipt projection, it is conservative, read-only and does not authenticate evidence or grant authority.

PASS veya SELFTEST_PASS_AWAITING_QA iddiasındaki bir görev için adaptive auditor, bağlı FAILED/BLOCKED kaydı aynı güncel kaynağı beyan ettiğinde, yanında VERIFIED kaydı olsa bile `FAILED_OR_BLOCKED_EVIDENCE` bildirir. Receipt projeksiyonu gibi ihtiyatlı ve salt-okunurdur; kanıtı doğrulamaz veya yetki vermez.

## Project license preservation / Proje lisansının korunması

The installers preserve existing owner `LICENSE` and `LICENSING.md` in place. Fresh greenfield workspaces receive the original root notice names; brownfield workspaces use `AGENT_OS_LICENSE` and `AGENT_OS_LICENSING.md` unless the respective root file already contains the exact product notice. Matching notices are reused without a write. A different or unsafe destination is rejected at preflight, not overwritten; inspect and resolve it explicitly before retrying. New notices are staged and published without replacement. Full installer and CLI post-install checks compare actual UAOS notice bytes; `verify --target` checks notice bytes for recognizable same-version full installs and retains the historical structural gate for reduced/older targets with explicit NOTICE_NOT_VERIFIED. An old overwrite is not silently restored: inspect the snapshot or collision backups, recover separately, and reconcile deliberately. No automatic project relicensing or transactional rollback is implied. Bash and VS Code also probe hard-link support when a new notice needs publication, even if both helper notes exist.

Kurucular mevcut kullanıcı `LICENSE` ve `LICENSING.md` dosyalarını yerinde korur. Yeni greenfield çalışma alanında özgün kök bildirim adları kullanılır; brownfield çalışma alanında ilgili kök dosyası ürün bildiriminin tam baytlarını içermiyorsa `AGENT_OS_LICENSE` ve `AGENT_OS_LICENSING.md` kullanılır. Eşleşen bildirimler yazmadan yeniden kullanılır. Farklı içerikli veya güvensiz hedef ön kontrolde reddedilir; üzerine yazılmaz, yeniden denemeden önce açıkça incelenip çözülür. Yeni bildirimler hazırlanır ve üzerine yazmadan yayımlanır. Tam kurucu ve CLI kurulum sonrası denetimleri gerçek UAOS bildirim baytlarını karşılaştırır; `verify --target` tanınabilir aynı sürüm tam kurulumlarda bildirim baytlarını denetler, azaltılmış/eski hedeflerin tarihsel yapısal kapısını açık NOTICE_NOT_VERIFIED teşhisiyle korur. Önceki üzerine yazma sessizce geri alınmaz: snapshot veya çakışma yedeklerini inceleyin, ayrı konuma kurtarın ve bilinçli uzlaştırın. Otomatik proje yeniden lisanslaması veya işlemsel geri alma anlamına gelmez. Bash ve VS Code iki yardımcı not mevcut olsa bile yeni bildirim yayımlanacaksa sabit bağlantı desteğini önceden sınar.


MCP distribution boundary: the npm package and Bash, PowerShell and VS Code workspace installers transfer only `mcp-server/index.js` and `mcp-server/package.json`. The shared MCP root is not recursively copied; generated dependency trees, lock/shrinkwrap files and caches are not transferred. Locale packs cannot override this shared root. Existing target-local dependencies and user files outside these two runtime paths are preserved. No automatic dependency installation, upgrade or removal is performed. Any future reviewed lock or notice file must be explicitly included in the distribution inventory. Optional MCP dependency security, stdio compatibility and rights acceptance are separate gates.

MCP dağıtım sınırı: npm paketi ile Bash, PowerShell ve VS Code çalışma alanı kurucuları yalnızca `mcp-server/index.js` ve `mcp-server/package.json` dosyalarını taşır. Ortak MCP kökü recursive kopyalanmaz; oluşturulan bağımlılık ağaçları, lock/shrinkwrap dosyaları ve önbellekler taşınmaz. Dil paketleri bu ortak kökü geçersiz kılamaz. Bu iki çalışma zamanı yolu dışındaki hedefe ait bağımlılıklar ve kullanıcı dosyaları korunur. Otomatik bağımlılık kurulumu, yükseltmesi veya kaldırılması yapılmaz. Gelecekte incelenmiş lock veya bildirim dosyası dağıtım envanterine açıkça eklenmelidir. İsteğe bağlı MCP bağımlılık güvenliği, stdio uyumluluğu ve hak kabulü ayrı kapılardır.


Optional MCP dependency maintenance: the SDK is pinned to 1.32.2, with Hono node-server 1.19.20 and Zod 4.6.7 pinned through overrides. The root CLI retains Node >=18.0.0; optional MCP's transitive engine requirements are separate (the locked candidate was actually exercised on Node 18.20.8; Hono requires at least 18.14.1 on the 18.x line). The reviewed source-only `mcp-server/package-lock.json` supports a reproducible `npm ci --ignore-scripts` in the repository; `DEPENDENCY_NOTICES.json` inventories installed package integrity and notice hashes. Neither source maintenance file nor dependency bytes is automatically copied to target workspaces or the root npm package. Preserve the target's existing lock and dependencies; a user choosing to enable MCP must deliberately reconcile their local dependencies with the new manifest. The server remains stdio-only. The upstream Hono maintainer lists 1.19.19 as patched for GHSA-rmxm-3fg6-px4f, but npm audit still reports a moderate finding at 1.19.20. Treat this discrepancy as unresolved; the upgrade reduces risk and restores compatibility, not a clean security or release verdict. No independent rights approval is implied.

İsteğe bağlı MCP bağımlılık bakımı: SDK 1.32.2, Hono node-server 1.19.20 ve Zod 4.6.7 (overrides) olarak sabitlenmiştir. Kök CLI Node >=18.0.0 desteğini korur; isteğe bağlı MCP'nin transitif engine koşulları ayrıdır (kilitli aday gerçekten Node 18.20.8 üzerinde çalıştırıldı; Hono 18.x dalında en az 18.14.1 gerektirir). İncelenmiş kaynakla sınırlı `mcp-server/package-lock.json` depoda yeniden üretilebilir `npm ci --ignore-scripts` sağlar; `DEPENDENCY_NOTICES.json` kurulu paketlerin integrity ve bildirim hash'lerini envanterler. Bu iki kaynak bakım dosyası ve bağımlılık baytları hedef çalışma alanlarına veya kök npm paketine otomatik taşınmaz. Hedefin mevcut lock ve bağımlılıklarını koruyun; MCP'yi etkinleştirmeyi seçen kullanıcı yerel bağımlılıklarını yeni manifest ile bilinçli biçimde uzlaştırmalıdır. Sunucu yalnız stdio kullanır. Hono'nun upstream bakımcısı GHSA-rmxm-3fg6-px4f için 1.19.19'u düzeltilmiş gösterir, ancak npm audit 1.19.20'de hâlâ orta önem dereceli bulgu raporlar. Bu uyuşmazlık çözülmemiştir; yükseltme risk azaltma ve uyumluluk onarımıdır, temiz güvenlik veya sürüm kabulü değildir. Bağımsız hak onayı anlamına gelmez.
