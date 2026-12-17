# Universal Agent OS (VS Code Extension)

This is the official Enterprise IDE extension for the **Universal Agent OS**, a consultation-first governance framework for AI coding agents.

## What's New in v1.4.7 (Repository Sync)
- **Marketplace & NPM Sync**: Synchronized README versions and release history across GitHub, VS Code Marketplace, and NPM packages to ensure 100% accuracy.

## What's New in v1.4.5 (Status Intelligence)
- **Conditional Status Bar**: Status bar now shows `Agent OS: Active`, `Not Initialized`, or `No Workspace` based on your project's governance state, and updates dynamically via file watchers.
- **Git Error Guidance**: Improved error messaging when Git is not installed or network fails during initialization — now suggests Git install link and ZIP fallback.
- **Changelog Cleanup**: Fixed changelog ordering and added NPM publishing badges to main README.

## What's New in v1.4.4 (Guided Workflows)
- **Next Steps File**: Init now creates and opens `NEXT_STEPS.md` so beginners immediately know what to do after installation.
- **Brownfield Snapshot**: When the quarantine note is missing, existing projects receive a typed, non-link-following inventory with explicit 2,000-entry traversal and 30-name display limits. Scan errors stop initialization before writes; existing quarantine entries are preserved. This is not a recoverable backup.
- **Command Palette Shortcuts**: Added Fast-Track, Status, and Closure Check commands for common governance workflows.

## What's New in v1.4.3 (Install Integrity)
- **Full Runtime Payload**: `Agent OS: Init Workspace` now installs the selected locale pack plus shared docs, skills, registries, workflows, examples, MCP server, and CI templates.
- **Clean vs Existing Project Detection**: Existing project detection now runs before files are copied, so empty folders are not mistakenly marked as legacy projects.
- **Brownfield Safety**: Existing projects receive `TECH_DEBT_AND_SECURITY.md`, collision backups under `.agentos-backups/`, and user `README.md` preservation via `AGENT_OS_README.md`.
- **Local Verification**: `Agent OS: Verify Governance Gate` now checks required workspace files inside VS Code instead of relying on a public npm CLI.

## What's New in v1.4.2 (True IDE Parity) 🚀
- **Target Project Adapters**: Fixed an architectural issue where root IDE adapters (`.cursorrules`, `.windsurfrules`, etc.) were copied directly instead of utilizing the target-specific adapters inside the `en/` and `tr/` locale packs. All major IDEs (Cursor, Devin, Windsurf, Roo, Cline, OpenHands) now successfully receive their localized, zero-config Agent OS adapters out of the box.

## What's New in v1.4.1 (The Adapter Fix) 🚀
- **Unified Cloud Fetch**: `Agent OS: Init Workspace` now perfectly mirrors the CLI installer behavior. It asks for your preferred language pack (English/Turkish), securely fetches the latest architecture from GitHub, and installs it directly into your root folder ensuring 100% "Zero-Config Auto-Discovery" compatibility with all AI agents.
- **Legacy Quarantine Auto-Detect**: The extension automatically scans your folder. If it detects an existing codebase, it drops a strict `TECH_DEBT_AND_SECURITY.md` file to prevent AI from blindly rewriting your old spaghetti code.
- **Persistent Status Bar**: A dedicated `🛡️ Agent OS` indicator lives in your VS Code status bar, showing `Active`, `Not Initialized`, or `No Workspace` based on your project state.

## Features

- **Init Workspace**: Use `Agent OS: Init Workspace` to download the runtime Agent OS architecture into your project.
- **Start Phase-0 Interview**: Run the installed Python 3 reference script in a folder-scoped process task; no shell command is assembled from the workspace path.
- **Verify Governance Gate**: Click the Status Bar icon or use the Command Palette to run verification checks inside VS Code.
- **Fast-Track Prompt**: Copy the Fast-Track chat prompt from the Command Palette.
- **Show Status**: Open an untitled Markdown report with structural checks, plan counts, a Plan Health Summary, and explicit diagnostics. No workspace file is written; use Save As if needed.
- **Plan Health & Next Safe Action**: Run `Agent OS: Plan Health & Next Safe Action` (`agent-os.planHealth`) for a read-only untitled Markdown assessment of plan files, clickable `file://` links, `REQUIRED` vs `N/A` gates, `origin` vs `verdict` evidence separation, `MACHINE_ENFORCED` vs `ADVISORY_ONLY` classification, measured `planScanMs`, and explicit `SAFE_NOW` / `BLOCKED` / `ADVISORY_REVIEW` next actions without modifying workspace files.
- **Closure Check Prompt**: Copy the closure checklist prompt before calling work done.
- **Anti-Monolith Warning**: Monitors file sizes and warns you if your files exceed the configured line limit.
- **Zero-Zombie-Code Policy**: Highlights `// TODO` and `// FIXME` comments to ensure they are tracked.

## Usage

1. **Install & Init**: Open an empty project (or legacy project) and run `Agent OS: Init Workspace` from the Command Palette (`Ctrl+Shift+P`).
2. **Phase 0**: Run `Agent OS: Start Phase-0 Interview` to align your AI.
3. **Payload**: For the exact file payload, see `docs/INSTALLATION_MANIFEST.md` in the main repository.
4. **Verify**: Use `Agent OS: Verify Governance Gate` from the Command Palette or the status bar before committing code.

## Phase-0 execution / Phase-0 çalıştırma

`Agent OS: Start Phase-0 Interview` requires a trusted workspace and a Python 3 interpreter visible to VS Code. It probes `python`, then `python3`, then Windows `py -3` without running the interview. It starts the installed reference script once via a folder-scoped VS Code `ProcessExecution`, not shell text. The task terminal shows the current question and stays open on completion; use a normal terminal rooted in the same workspace for subsequent `answer --value` or `status` commands (for example, `python examples/phase0-interview/phase0_interview.py status`, using the available Python 3 executable). Script and existing state path type/link conflicts are rejected before launch; the Python reference script independently checks persistence paths and state. No claim of transactional state protection, concurrent mutation safety, or live VS Code/Windows acceptance. Shell-only interpreter aliases are not a supported substitute for an executable; the extension host's interpreter probe and the task host's actual execution environment can differ.

`Agent OS: Start Phase-0 Interview` güvenilen bir çalışma alanı ve VS Code tarafından erişilebilen Python 3 gerektirir. Mülakatı başlatmadan sırasıyla `python`, `python3`, Windows'ta `py -3` denetlenir. Kurulu referans betiği kabuk metni yerine klasör kapsamlı VS Code `ProcessExecution` ile bir kez başlatılır. Görev terminali mevcut soruyu gösterir ve işlem sonunda açık kalır; sonraki `answer --value` veya `status` komutları için aynı çalışma alanı kökündeki normal terminal kullanılır (örneğin, erişilebilen Python 3 çalıştırıcısıyla `python examples/phase0-interview/phase0_interview.py status`). Betik ve mevcut durum dosyası/dizinindeki tür ve bağlantı çakışmaları başlatma öncesinde reddedilir; Python referans betiği kayıt yollarını ve durum verisini bağımsız olarak denetler. İşlemsel kayıt koruması, eşzamanlı değişiklik güvenliği veya canlı VS Code/Windows kabulü iddia edilmez. Yalnız kabukta tanımlı çalıştırıcı takma adları desteklenen yürütülebilir dosya yerine geçmez; eklenti ve görev süreçlerinin ortamları farklı olabilir.

## License

MIT License.


The direct Python reference CLI also rejects linked or wrong-type state paths, multiply linked files and invalid state data. It stages complete UTF-8 JSON bytes in a private sibling directory, flushes and syncs them before publication; initial creation requires a non-replacing hard link and updates use same-filesystem replacement. Ordinary pre-publication failures preserve the existing state; filesystems without hard-link support cannot create a new contract. No automatic rollback, concurrent mutation or crash-durability/metadata guarantee.

Doğrudan Python referans CLI da bağlantılı veya yanlış türde durum yollarını, birden fazla hardlink içeren dosyaları ve geçersiz durum verisini reddeder. Tam UTF-8 JSON baytlarını aynı üst dizindeki özel bir geçici dizinde hazırlayıp yayımlamadan önce flush ve sync uygular; ilk kayıt mevcut girdiyi değiştirmeyen hardlink gerektirir, güncellemeler aynı dosya sisteminde replace kullanır. Olağan yayımlama öncesi hatalarda mevcut durum korunur; hardlink desteği olmayan dosya sistemlerinde yeni sözleşme oluşturulamaz. Otomatik geri alma, eşzamanlı değişiklik veya çökme dayanıklılığı/metadata garantisi verilmez.

VS Code installer payload mapping: before any workspace write, the installer accepts only `en` or `tr`, physically resolves source and target directories, requires an ordinary selected locale `AGENTS.md`, rejects filesystem-root targets and targets inside the installer source, checks present shared roots against their declared types, rejects shared/locale file-directory conflicts and mapped output subtrees containing the installer source, and rejects reserved locale top-level development, backup and generated-note names (including case variants). Normal same-kind overrides, reduced fixtures with absent optional shared roots, existing user helper notes and disjoint local packages remain compatible. This is a read-only mapping preflight, not full payload authentication, a concurrent-mutation guard, native VS Code activation, or PowerShell/Windows acceptance.

VS Code kurulum payload eşlemesi: çalışma alanına yazmadan önce kurucu yalnızca `en` veya `tr` kabul eder, kaynak ve hedef dizinleri fiziksel olarak çözer, seçili locale için normal bir `AGENTS.md` gerektirir, dosya sistemi kökü ve kurucu kaynağı içindeki hedefleri reddeder, mevcut ortak kökleri tanımlı türleriyle denetler, shared/locale dosya-dizin çakışmalarını ve kurucu kaynağını içeren eşlenmiş hedef alt ağaçlarını reddeder; ayrılmış üst düzey locale geliştirme, yedek ve üretilen not adlarını (harf büyüklüğü varyantları dahil) kabul etmez. Aynı türde locale önceliği, eksik isteğe bağlı ortak köklere sahip azaltılmış fixture'lar, mevcut kullanıcı notları ve ayrık yerel paketler uyumludur. Bu salt okunur eşleme ön kontrolüdür; tam payload kimlik doğrulaması, eşzamanlı değişiklik güvenliği, native VS Code etkinleştirmesi veya PowerShell/Windows kabulü değildir.

### Direct VS Code runtime payload contract / Doğrudan VS Code çalışma zamanı payload sözleşmesi

The direct VS Code payload installer now uses the CLI fixed selected-locale and shared runtime inventory, plus both bootstrap scripts already in its copy set. A source marked by `package.json`, `cli` or `.git` cannot fall back to reduced installation when a required path is missing; invalid kinds, links or unavailable required paths fail before workspace mutation even in unmarked sources. Unmarked reduced sources retain their earlier copy set and explicitly report that full installation was not verified, including new EN/TR onboarding notes and the command notification. Before full structural success, the IDE checks the corresponding installed paths, both scripts, the pre-resolved README destination and `plans/` plus `plans/completed/`, before new onboarding notes. Existing notes and owner README bytes remain preserved; failures report possible earlier writes and retained collision backups. Both scripts are required for a full IDE payload because the IDE's existing copy set includes both; Bash still requires its own and copies the other when present. No new dependency, network call or version change. These are structural checks, not content authentication, complete recursive inventory, byte provenance, transaction/rollback, native IDE/PowerShell or installed-artifact acceptance. Pre-existing valid target paths can satisfy the postcheck.

Doğrudan VS Code payload kurucusu artık CLI'nın seçili dil ve ortak zorunlu çalışma zamanı envanterini ve mevcut kopya kümesindeki iki bootstrap betiğini kullanır. `package.json`, `cli` veya `.git` işaretli kaynak, zorunlu yol eksikse azaltılmış kuruluma düşemez; yanlış türler, bağlantılar veya erişilemeyen zorunlu yollar işaretsiz kaynaklarda da çalışma alanı değiştirilmeden reddedilir. İşaretsiz azaltılmış kaynaklar önceki kopya kümesini korur ve tam kurulumun doğrulanmadığını yeni EN/TR başlangıç notları ve komut bildiriminde açıkça belirtir. IDE, tam yapısal başarı ve yeni başlangıç notlarından önce ilgili kurulu yolları, iki betiği, önceden çözümlenmiş README hedefini, `plans/` ve `plans/completed/` dizinlerini denetler. Mevcut notlar ve kullanıcı README baytları korunur; başarısızlıkta önceki yazımların kalabileceği ve korunan çakışma yedekleri bildirilir. IDE'nin mevcut kopya kümesi iki betiği de içerdiği için tam IDE payload'ında ikisi zorunludur; Bash kendi betiğini gerektirir, diğerini mevcutsa kopyalar. Yeni bağımlılık, ağ çağrısı veya sürüm değişikliği yoktur. Bunlar yapısal kontrollerdir; içerik kimliği, tam özyinelemeli envanter, bayt kökeni, işlem/geri alma, native IDE/PowerShell veya kurulu paket kabulü değildir. Önceden geçerli hedef yolları son kontrolü sağlayabilir.

### Source-package entry contract / Kaynak paket giriş sözleşmesi

Source-package verification now checks the fixed public npm identity (`universal-agent-os`), `main` and `bin.agent-os` entry (`cli/index.js`), the VS Code `main` entry (`out/extension.js`), ordinary compiled JavaScript and source-map files, and all six existing operational command declarations with unique IDs and nonempty titles. An optional leading `./` is accepted for the fixed entry paths. Manifest-provided paths are not resolved or executed. Existing license, version, selected locale inventory and target/status 11-surface checks remain unchanged. This is a source-tree structural gate, not compilation, map accuracy, extension activation, actual npm/VSIX contents or independent QA; a present but stale/invalid compiled file still requires the separate build and artifact gates.

Kaynak paket doğrulaması artık sabit npm kimliğini (`universal-agent-os`), `main` ve `bin.agent-os` girişini (`cli/index.js`), VS Code `main` girişini (`out/extension.js`), normal derlenmiş JavaScript ve source map dosyalarını ve mevcut altı operasyonel komutun benzersiz kimlik ve boş olmayan başlık bildirimlerini denetler. Sabit giriş yollarında isteğe bağlı `./` öneki kabul edilir. Manifestte verilen yollar çözümlenmez veya çalıştırılmaz. Mevcut lisans, sürüm, dil envanteri ve hedef/status 11 yüzeyli kontrolleri değişmez. Bu kaynak ağacı yapısal kapısıdır; derleme, harita doğruluğu, eklenti etkinleştirme, gerçek npm/VSIX içeriği veya bağımsız QA değildir; mevcut fakat eski/geçersiz derlenmiş dosya ayrı derleme ve paket kapılarında denetlenmelidir.

Candidate VSIX acceptance checks archive integrity and unique members, internal XML identity (name/publisher/version), JSON manifest identity and command declarations, and packaged JavaScript bytes against the exact source build. An included source map must also match; omission is allowed by the packaging policy and does not waive locked source/out/map build verification. A historical repository VSIX is not a current build or publication claim. When compiled from source with the locked toolchain (`TypeScript 5.9.3`), the `1.4.7` candidate package reflects the read-only `agent-os.planHealth` command and embedded status summary locally without implying Marketplace publication.

Aday VSIX kabulü arşiv bütünlüğünü ve benzersiz girdileri, iç XML kimliğini (ad/yayıncı/sürüm), JSON manifest kimliğini ve komut bildirimlerini, paketlenmiş JavaScript baytlarını kesin kaynak derlemesiyle karşılaştırır. Pakette bulunan source map de eşleşmelidir; paketleme politikası map'i hariç tutabilir ancak kilitli source/out/map derleme doğrulaması bundan muaf olmaz. Depodaki tarihsel VSIX güncel derleme veya yayın kanıtı değildir. Kilitli araç zinciri (`TypeScript 5.9.3`) ile kaynaktan derlendiğinde `1.4.7` adayı salt okunur `agent-os.planHealth` komutunu ve gömülü durum özetini yerelde içerir; bu durum Marketplace yayın iddiası değildir.


MCP distribution boundary: the npm package and Bash, PowerShell and VS Code workspace installers transfer only `mcp-server/index.js` and `mcp-server/package.json`. The shared MCP root is not recursively copied; generated dependency trees, lock/shrinkwrap files and caches are not transferred. Locale packs cannot override this shared root. Existing target-local dependencies and user files outside these two runtime paths are preserved. No automatic dependency installation, upgrade or removal is performed. Any future reviewed lock or notice file must be explicitly included in the distribution inventory. Optional MCP dependency security, stdio compatibility and rights acceptance are separate gates.

MCP dağıtım sınırı: npm paketi ile Bash, PowerShell ve VS Code çalışma alanı kurucuları yalnızca `mcp-server/index.js` ve `mcp-server/package.json` dosyalarını taşır. Ortak MCP kökü recursive kopyalanmaz; oluşturulan bağımlılık ağaçları, lock/shrinkwrap dosyaları ve önbellekler taşınmaz. Dil paketleri bu ortak kökü geçersiz kılamaz. Bu iki çalışma zamanı yolu dışındaki hedefe ait bağımlılıklar ve kullanıcı dosyaları korunur. Otomatik bağımlılık kurulumu, yükseltmesi veya kaldırılması yapılmaz. Gelecekte incelenmiş lock veya bildirim dosyası dağıtım envanterine açıkça eklenmelidir. İsteğe bağlı MCP bağımlılık güvenliği, stdio uyumluluğu ve hak kabulü ayrı kapılardır.
