# Installation Manifest

This manifest defines what a first-time install must place in the user's workspace.

## VS Code Extension And Bootstrap Installs

`Agent OS: Init Workspace`, `init-agent-os.ps1`, and `init-agent-os.sh` install the same core runtime governance payload; the VS Code initializer additionally copies the two bootstrap scripts, while the direct bootstraps do not copy them:

- the selected locale pack (`en/` or `tr/`) into the workspace root
- root governance files such as `AGENTS.md`, `AGENT_OS_RULES.md`, `AGENT_OS_PLAN_TEMPLATE.md`
- Collective Memory files:
  - `AGENT_MEMORY_AND_LESSONS.md`
  - `AGENT_ARCHITECTURE_AND_PATTERNS.md`
  - `AGENT_ENVIRONMENT_AND_API.md`
  - `AGENT_USER_PREFERENCES.md`
- agent adapter files such as `CLAUDE.md`, `GEMINI.md`, `AIDER.md`, `.cursorrules`, `.github/copilot-instructions.md`, `.codex/AGENTS.md`
- shared Agent OS directories:
  - `.agent/`
  - `.github/`
  - `.gitlab/`
  - `agents/`
  - `docs/`
  - `examples/`
  - `mcp-server/`
  - `skills/`
- shared project files:
  - `CHANGELOG.md`
  - `LICENSE`
  - `LICENSING.md`
  - `VERSION`
  - `VERSIONING.md`
  - `agent_memory.json`
  - `init-agent-os.ps1` (VS Code only)
  - `init-agent-os.sh` (VS Code only)
  - `requirements-dev.txt`
  - `sweep.yaml`
  - `walkthrough.md`
- planning folders:
  - `plans/`
  - `plans/completed/`
- generated helper files:
  - `NEXT_STEPS.md`
  - Show Status opens an untitled Markdown report; no automatic `AGENT_OS_STATUS.md` write (istenirse kullanıcı raporu kaydeder).

The installed `docs/` directory includes the real-world adoption guides, including `REAL_WORLD_SCENARIOS.md`, `GOVERNANCE_PROFILES.md`, and the brownfield playbook.

## Existing Project Behavior

If the workspace already contains real project files, the VS Code extension and bootstrap scripts treat it as a legacy/brownfield project. The scripts also accept an explicit legacy flag for compatibility with automated workflows.

In that mode:

- `TECH_DEBT_AND_SECURITY.md` is created when missing.
- `TECH_DEBT_AND_SECURITY.md` includes an initial top-level folder summary and detected project markers.
- overwritten file collisions are backed up under a new, unique subdirectory of `.agentos-backups/` for each brownfield install. A locale file takes precedence over its shared counterpart without replacing the original backup with an intermediate payload.
- existing `NEXT_STEPS.md` and `TECH_DEBT_AND_SECURITY.md` entries are not truncated by helper generation; new helpers use exclusive creation.
- restore overwritten files from the selected run's backup using their relative paths. This is a collision backup, not an automatic transactional rollback or a complete workspace snapshot. Preserve a separate recoverable workspace snapshot before installation.
- an existing user `README.md` is preserved; the Agent OS readme is installed as `AGENT_OS_README.md`.
- old code is quarantined conceptually; new work must follow Agent OS governance.

## What Is Not Installed Into Target Projects

The installer does not copy source-package development surfaces that are only needed to maintain this repository:

- `extensions/vscode/`
- `tests/`
- local build caches
- `.git/`
- `node_modules/`

This keeps user workspaces usable while still installing the complete runtime governance system.

## Structural verification / Yapısal doğrulama

`agent-os verify --target [dir]` accepts `.agent/workflows/continue.md` or `.agent/workflows/devam.md`, matching CLI status and the IDE's accepted workflow names. It is not semantic plan validation or independent QA. Run `verify --package` from a full source checkout, not a normal npm installation. Artifact and actual installed-workspace checks are separate evidence.

`agent-os verify --target [dir]`, CLI status ve IDE'nin kabul ettiği akış adlarıyla uyumlu olarak `continue.md` veya `devam.md` dosyasını kabul eder. Bu, anlamsal plan doğrulaması veya bağımsız QA değildir. `verify --package` normal npm kurulumunda değil, tam kaynak deposunda çalıştırılır. Paket ve gerçek kurulu çalışma alanı kontrolleri ayrı kanıtlardır.

### Brownfield backup safety / Mevcut proje yedek güvenliği

Each installation uses an isolated backup directory. Original overwritten files are saved once per run; locale precedence does not replace them with shared intermediate content. Existing helper notes are preserved. Symbolic links at the backup parent are rejected. Verify a restore before relying on it; collision backups do not remove newly installed files or replace a full workspace snapshot.

Her kurulum ayrı bir yedek dizini kullanır. Üzerine yazılan özgün dosyalar her kurulumda bir kez saklanır; yerel dil önceliği bu yedekleri ortak ara içerikle değiştirmez. Mevcut yardımcı notlar korunur. Yedek ana dizinindeki sembolik bağlantılar reddedilir. Yedeğe güvenmeden önce geri yüklemeyi doğrulayın; çakışma yedekleri yeni kurulan dosyaları kaldırmaz ve tam çalışma alanı anlık görüntüsünün yerini tutmaz.

### Installer process safety / Kurulum işlem güvenliği

CLI bootstrap and VS Code Git clone pass arguments directly to the executable, without shell interpolation. The VS Code initializer clones into a unique OS temporary directory and cleans only its own directory on success or failure; existing workspace `.agentos-temp` entries are preserved. Default remote branch selection is unchanged. Cleanup failure is reported as a warning.

CLI bootstrap ve VS Code Git clone argümanları kabuk yorumlaması olmadan doğrudan çalıştırılabilir dosyaya iletir. VS Code benzersiz bir işletim sistemi geçici dizinine klonlar ve başarılı veya başarısız sonuçta yalnız kendi dizinini temizler; çalışma alanındaki mevcut `.agentos-temp` korunur. Varsayılan uzak dal seçimi değişmez. Temizleme başarısızlığı uyarı olarak bildirilir.

### Destination preflight / Hedef ön kontrolü

Before creating a backup or copying the runtime payload, installers check intended destination paths and ancestors, including `plans/completed`, for symbolic links and file/directory type conflicts (PowerShell also rejects reparse points/junctions). A conflict stops installation before payload writes. Existing helper notes remain untouched. This check is not a transactional rollback, nor a guarantee against concurrent path changes, hard links or I/O failures after preflight.

Kurulum araçları yedek oluşturmadan veya içerik kopyalamadan önce `plans/completed` dahil hedef yolları ve üst dizinleri sembolik bağlantı ve dosya/dizin türü çakışmalarına karşı kontrol eder (PowerShell reparse point/junction girdilerini de reddeder). Çakışma kurulumun içerik yazmadan durmasını sağlar. Mevcut yardımcı notlara dokunulmaz. Bu ön kontrol işlemsel geri alma değildir; eşzamanlı yol değişiklikleri, hard link veya ön kontrol sonrası G/Ç hataları için garanti vermez.

### Linked files / Bağlantılı dosyalar

Installer preflight rejects multiply linked destination files and symbolic links or non-regular entries in the copied source payload. Existing workspace and external files must remain unchanged when these conflicts are detected. PowerShell uses its file-provider link information and reparse-point metadata; platform-specific validation is required. These checks do not provide a full filesystem transaction or protect against concurrent mutation.

Kurulum ön kontrolü birden fazla hard link ile bağlı hedef dosyaları ve kopyalanan kaynak içerikteki sembolik bağlantıları veya normal dosya/dizin dışı girdileri reddeder. Bu çakışmalar saptandığında çalışma alanı ve dış dosyalar değişmemelidir. PowerShell dosya sağlayıcısının bağlantı bilgilerini ve reparse-point verilerini kullanır; platforma özel doğrulama gereklidir. Bu kontroller tam bir dosya sistemi işlemi veya eşzamanlı değişikliklere karşı garanti değildir.

### Partial I/O failure / Kısmi G/Ç hatası

Bash bootstrap checks directory scan failures before copying and stages each file in a private sibling directory before rename, including collision backups. An ordinary failed copy or rename does not publish partial bytes to that file's destination; temporary scan and staging entries are cleaned on ordinary exit. Earlier successful changes may remain, and the installer reports the retained backup directory on failure. Use a recoverable pre-install snapshot for full recovery. This is not a transaction, crash-durability or complete metadata guarantee. The VS Code payload installer also fails closed on workspace enumeration errors, stages backup and payload files before rename, preserves ordinary destination permission bits and reports retained backups on a payload failure. Bash and VS Code stage new onboarding and quarantine notes and publish complete bytes without replacing existing entries. VS Code reports retained collision backups on onboarding failure as well. A retry can create missing notes without changing an already completed note; it does not guarantee the original install classification or undo earlier changes. Bash and VS Code probe hard-link creation in a private workspace directory before payload or backup writes when a generated note is missing; an installation with all required notes already present skips this probe. Later publication can still fail. A late failure may leave a formerly greenfield workspace classified as brownfield on retry; restore the pre-install snapshot if original classification is required. PowerShell and native Windows/IDE behavior remain separate.

Bash kurulum aracı dizin tarama hatalarını kopyalamadan önce denetler ve çakışma yedekleri dahil her dosyayı yeniden adlandırmadan önce aynı üst dizindeki özel bir geçici dizinde hazırlar. Olağan kopyalama veya yeniden adlandırma hatasında ilgili hedefe kısmi baytlar yazılmaz; geçici tarama ve hazırlık girdileri olağan çıkışta temizlenir. Daha önce başarılı olan değişiklikler kalabilir ve hata durumunda korunan yedek dizini bildirilir. Tam kurtarma için geri yüklenebilir kurulum öncesi anlık görüntüyü kullanın. Bu bir işlem, çökme dayanıklılığı veya tüm üstverilerin korunması garantisi değildir. VS Code içerik kurucusu da çalışma alanı tarama hatasında kurulumu durdurur, yedek ve içerik dosyalarını yeniden adlandırmadan önce hazırlar, hedefin olağan izin bitlerini korur ve içerik kurulum hatasında korunan yedekleri bildirir. Bash ve VS Code yeni başlangıç ve karantina notlarını geçici dizinde hazırlar; tüm baytlar yazıldıktan sonra mevcut girdilerin üzerine yazmadan yayımlar. VS Code başlangıç notu hatasında da korunan çakışma yedeklerini bildirir. Yeniden deneme, tamamlanmış notu değiştirmeden eksik notu oluşturabilir; ilk kurulum sınıflandırmasını garanti etmez veya önceki değişiklikleri geri almaz. Bash ve VS Code eksik bir yardımcı not varsa içerik veya yedek yazmadan önce çalışma alanındaki özel geçici dizinde sabit bağlantı (hard link) oluşturmayı sınar; gerekli tüm notlar mevcutsa bu kontrol atlanır. Sonraki yayımlama yine başarısız olabilir. Geç bir hata, önceden boş olan çalışma alanının yeniden denemede brownfield olarak sınıflandırılmasına yol açabilir; ilk sınıflandırma gerekiyorsa kurulum öncesi anlık görüntüyü geri yükleyin. PowerShell ve yerel Windows/IDE davranışı ayrı değerlendirilir.

### Bash onboarding inventory / Bash başlangıç envanteri

Bash onboarding inventory now checks NUL-delimited directory enumeration before using results, compares ignored names exactly, excludes its owned temporary listing, does not descend into symbolic links, and separately counts other entries. It reports a 2,000-entry recursive inventory limit and a 30-name display limit; names are shell-escaped for single-line display. The inventory is descriptive, not a recoverable snapshot. A failed attempted scan aborts before payload or collision-backup writes; an existing quarantine entry is preserved without regenerating its inventory. Native macOS/BSD behavior and concurrent mutation are not certified.

Bash başlangıç envanteri artık NUL ayraçlı dizin taramasını sonuçları kullanmadan önce denetler, yok sayılan adları tam eşleştirir, kendi geçici liste dosyasını hariç tutar, sembolik bağlantıların içine girmez ve diğer girdileri ayrı sayar. Özyinelemeli envanterin 2.000 girdi ve gösterimin 30 ad sınırını bildirir; adlar tek satırda gösterilmek üzere kabuk biçiminde kaçışlanır. Envanter açıklayıcıdır, geri yüklenebilir anlık görüntü değildir. Denenen tarama başarısız olursa içerik veya çakışma yedeği yazılmadan kurulum durur; mevcut karantina girdisi envanteri yeniden oluşturulmadan korunur. Yerel macOS/BSD davranışı ve eşzamanlı değişiklikler doğrulanmış değildir.

### CLI structural entry types / CLI yapısal girdi türleri

CLI `verify` and `status` now check the expected regular file or directory at each required path, rejecting symbolic links below the selected workspace root. Missing, wrong-type and unavailable entries are distinguished; either valid locale continuation workflow is accepted. Status counts immediate regular Markdown files only and reports unavailable plan counts as UNKNOWN. Package verification handles invalid JSON and content read failures after CLI startup. These are structural/limited content checks, not semantic plan or independent QA evidence; concurrent mutation and native Windows junction behavior are not certified. The IDE now uses equivalent structural inspection, including ordinary file/directory types and link rejection below the selected root. Either locale workflow is accepted. Status reports distinguish missing, invalid and unavailable surfaces, count only immediate regular Markdown plans, and never certify Phase-0, IL-15 or independent QA. Show Status opens an untitled Markdown report without writing to the workspace; save it explicitly if wanted. Brownfield inventory does not follow links, counts other entries separately, reports its 2,000-entry traversal and 30-name display limits, and stops on attempted scan errors before installer writes. Existing quarantine entries are preserved without rescanning for regeneration. The inventory is descriptive, not a recoverable backup; a single directory enumeration and concurrent mutation are not bounded by the traversal cap.

CLI `verify` ve `status` artık gerekli her yolda beklenen normal dosya veya dizin türünü denetler; seçilen çalışma alanı kökünün altındaki sembolik bağlantıları reddeder. Eksik, yanlış türde ve erişilemeyen girdiler ayırt edilir; iki dilin geçerli devam akışlarından biri yeterlidir. Status yalnız doğrudan alt dizindeki normal Markdown dosyalarını sayar, erişilemeyen plan sayılarını UNKNOWN olarak bildirir. Paket doğrulaması CLI başladıktan sonra geçersiz JSON ve içerik okuma hatalarını yönetir. Bunlar yapısal/sınırlı içerik kontrolleridir; anlamsal plan veya bağımsız QA kanıtı değildir. Eşzamanlı değişiklik ve yerel Windows junction davranışı doğrulanmış değildir. IDE artık seçilen kökün altında bağlantıları reddeden, normal dosya/dizin türlerini doğrulayan eşdeğer yapısal denetimi kullanır. İki dildeki geçerli devam akışlarından biri yeterlidir. Status eksik, geçersiz ve erişilemeyen girdileri ayırır, yalnız doğrudan normal Markdown plan dosyalarını sayar; Phase-0, IL-15 veya bağımsız QA kabulü vermez. Show Status çalışma alanına yazmadan kaydedilmemiş bir Markdown raporu açar; istenirse kullanıcı kendisi kaydeder. Brownfield envanteri bağlantıları izlemez, diğer girdileri ayrı sayar, 2.000 girdilik tarama ve 30 isimlik gösterim sınırlarını bildirir; denenen taramalarda hata olursa kurulum yazmalarından önce durur. Mevcut karantina girdileri yeniden taranıp oluşturulmaz. Envanter açıklayıcıdır, geri yüklenebilir yedek değildir; tek dizinin listelenmesi ve eşzamanlı değişiklik tarama sınırıyla güvence altına alınmaz.

### IDE Phase-0 launch / IDE Phase-0 başlatma

`Agent OS: Start Phase-0 Interview` requires a trusted workspace and a Python 3 interpreter visible to VS Code. It probes `python`, then `python3`, then Windows `py -3` without running the interview. It starts the installed reference script once via a folder-scoped VS Code `ProcessExecution`, not shell text. The task terminal shows the current question and stays open on completion; use a normal terminal rooted in the same workspace for subsequent `answer --value` or `status` commands (for example, `python examples/phase0-interview/phase0_interview.py status`, using the available Python 3 executable). Script and existing state path type/link conflicts are rejected before launch; the Python reference script independently checks persistence paths and state. No claim of transactional state protection, concurrent mutation safety, or live VS Code/Windows acceptance. Shell-only interpreter aliases are not a supported substitute for an executable; the extension host's interpreter probe and the task host's actual execution environment can differ.

`Agent OS: Start Phase-0 Interview` güvenilen bir çalışma alanı ve VS Code tarafından erişilebilen Python 3 gerektirir. Mülakatı başlatmadan sırasıyla `python`, `python3`, Windows'ta `py -3` denetlenir. Kurulu referans betiği kabuk metni yerine klasör kapsamlı VS Code `ProcessExecution` ile bir kez başlatılır. Görev terminali mevcut soruyu gösterir ve işlem sonunda açık kalır; sonraki `answer --value` veya `status` komutları için aynı çalışma alanı kökündeki normal terminal kullanılır (örneğin, erişilebilen Python 3 çalıştırıcısıyla `python examples/phase0-interview/phase0_interview.py status`). Betik ve mevcut durum dosyası/dizinindeki tür ve bağlantı çakışmaları başlatma öncesinde reddedilir; Python referans betiği kayıt yollarını ve durum verisini bağımsız olarak denetler. İşlemsel kayıt koruması, eşzamanlı değişiklik güvenliği veya canlı VS Code/Windows kabulü iddia edilmez. Yalnız kabukta tanımlı çalıştırıcı takma adları desteklenen yürütülebilir dosya yerine geçmez; eklenti ve görev süreçlerinin ortamları farklı olabilir.


The direct Python reference CLI also rejects linked or wrong-type state paths, multiply linked files and invalid state data. It stages complete UTF-8 JSON bytes in a private sibling directory, flushes and syncs them before publication; initial creation requires a non-replacing hard link and updates use same-filesystem replacement. Ordinary pre-publication failures preserve the existing state; filesystems without hard-link support cannot create a new contract. No automatic rollback, concurrent mutation or crash-durability/metadata guarantee.

Doğrudan Python referans CLI da bağlantılı veya yanlış türde durum yollarını, birden fazla hardlink içeren dosyaları ve geçersiz durum verisini reddeder. Tam UTF-8 JSON baytlarını aynı üst dizindeki özel bir geçici dizinde hazırlayıp yayımlamadan önce flush ve sync uygular; ilk kayıt mevcut girdiyi değiştirmeyen hardlink gerektirir, güncellemeler aynı dosya sisteminde replace kullanır. Olağan yayımlama öncesi hatalarda mevcut durum korunur; hardlink desteği olmayan dosya sistemlerinde yeni sözleşme oluşturulamaz. Otomatik geri alma, eşzamanlı değişiklik veya çökme dayanıklılığı/metadata garantisi verilmez.


CLI argument safety: `agent-os --help` and the sole `--help`/`-h` option after a known command display usage without installing or verifying. Unknown commands and extra status arguments exit nonzero. `init` validates the complete option list before invoking any installer; unknown options, invalid/missing locale values and conflicting locale choices fail without installation. Default English, explicit EN/TR, consistent repeated locale choices and `--legacy` remain supported. `verify` accepts no options (auto-detection), `--package` alone, or `--target` with at most one nonempty path; conflicting, unknown or extra arguments fail before selecting a verification scope. For paths starting with a hyphen, use an absolute path or `./` prefix. Valid verification and status retain their existing structural-only semantics.

CLI argüman güvenliği: `agent-os --help` ve bilinen bir komuttan sonra tek başına verilen `--help`/`-h`, kurulum veya doğrulama yapmadan kullanım bilgisini gösterir. Bilinmeyen komutlar ve status komutunun fazla argümanları sıfırdan farklı çıkış kodu verir. `init`, kurucuyu çağırmadan tüm seçenekleri denetler; bilinmeyen seçenekler, geçersiz/eksik dil değerleri ve çelişen dil seçimleri kurulum yapmadan reddedilir. Varsayılan İngilizce, açık EN/TR seçimi, aynı dili belirten tekrarlar ve `--legacy` korunur. `verify`, seçeneksiz otomatik algılama, tek başına `--package` veya en fazla bir boş olmayan yol ile `--target` kabul eder; çelişkili, bilinmeyen ve fazla argümanlar doğrulama kapsamı seçilmeden reddedilir. Tire ile başlayan yollar için mutlak yol veya `./` öneki kullanılır. Geçerli doğrulama ve status komutlarının mevcut yapısal kontrol anlamı korunur.

Package manifest checks: `agent-os verify --package` reads both manifests as JSON objects. Core `VERSION` must match the parsed `version`, and the top-level `license` must be the string `MIT`, independent of JSON formatting. The three existing required VS Code commands (Fast-Track, Status and Closure Check) must each have exactly one matching entry in `contributes.commands` with a nonempty string title. Text elsewhere is not a declaration. These checks do not validate the complete manifest schema, actual command registration, localized title resolution, package contents or legal rights; native/package acceptance is separate.

Paket manifesti kontrolleri: `agent-os verify --package` iki manifesti de JSON nesnesi olarak okur. Core `VERSION` değeri ayrıştırılmış `version` ile eşleşmeli, üst düzey `license` alanı JSON biçiminden bağımsız olarak `MIT` dizgesi olmalıdır. Mevcut üç zorunlu VS Code komutunun (Fast-Track, Status ve Closure Check) her biri `contributes.commands` içinde boş olmayan dizge başlığına sahip tam bir eşleşmeyle bir kez tanımlanmalıdır. Başka alanlardaki metin komut bildirimi değildir. Bu kontroller manifestin tüm şemasını, gerçek komut kaydını, yerelleştirilmiş başlık çözümlemesini, paket içeriğini veya hukuki hakları doğrulamaz; native/paket kabulü ayrıdır.

Bash entry safety: direct bootstrap rejects unknown nonempty legacy flags and excess arguments before installation; existing omitted/empty optional arguments, EN/TR and `--legacy` remain compatible. Source and target roots are resolved physically with CDPATH disabled and relative paths treated literally (including `-`). The source locale must contain an ordinary non-linked `AGENTS.md`; selecting the filesystem root, the installer source root, either locale payload or a shared payload subtree as the target is rejected. A local npm payload under the workspace remains supported. Literal trailing newlines in source/target roots and copied path components are preserved during destination resolution, staging and backup selection; collision bytes and similarly named neighboring entries are kept distinct. These are focused Linux Bash checks, not full PowerShell, macOS/BSD, native IDE, concurrent mutation or package acceptance.

Bash giriş güvenliği: doğrudan kurulum, bilinmeyen boş olmayan legacy seçeneklerini ve fazla argümanları kurulum öncesinde reddeder; mevcut belirtilmemiş/boş isteğe bağlı argümanlar, EN/TR ve `--legacy` uyumludur. Kaynak ve hedef kökleri CDPATH devre dışıyken fiziksel olarak çözülür, göreli yollar (`-` dahil) literal işlenir. Kaynak locale bağlantı olmayan normal bir `AGENTS.md` içermelidir; dosya sistemi kökünün, kurucu kaynak kökünün, iki locale payload'ından birinin veya ortak payload alt ağacının hedef seçilmesi reddedilir. Çalışma alanı içindeki yerel npm payload'ı desteklenir. Kaynak/hedef köklerinde ve kopyalanan yol bileşenlerinde sondaki satır sonları hedef çözümleme, hazırlama ve yedek seçiminde korunur; çakışan dosyanın baytları ve benzer adlı komşu girdiler ayrı tutulur. Bunlar odaklı Linux Bash kontrolleridir; tam PowerShell, macOS/BSD, native IDE, eşzamanlı değişiklik veya paket kabulü değildir.

Bash payload mapping safety: present shared roots must match their declared file or directory kind; shared/locale entries with conflicting kinds fail before workspace mutation. A mapped output subtree must not contain the installer source, while a disjoint local npm package remains supported. The selected locale cannot supply reserved top-level development, backup or generated-note destinations (`plans`, `.git`, `node_modules`, `extensions`, `tests`, `.agentos-backups`, `NEXT_STEPS.md`, `TECH_DEBT_AND_SECURITY.md`, `AGENT_OS_README.md`). Existing user files at those destinations are not deleted. Same-kind locale overrides and merging ordinary directories remain supported. These checks preserve reduced payload compatibility (absent optional shared roots are still skipped); they do not certify complete payload identity or integrity, concurrent filesystem safety or PowerShell/VS Code parity.

Bash payload eşleme güvenliği: mevcut ortak kök girdiler tanımlanan dosya/dizin türüyle eşleşmelidir; ortak ve locale girdilerinin türleri çakışırsa çalışma alanı değiştirilmeden işlem durur. Eşlenen hedef alt ağacı kurucu kaynağını içeremez; ayrık yerel npm paketi desteklenmeye devam eder. Seçili locale, ayrılmış üst düzey geliştirme, yedek veya üretilen not hedeflerini (`plans`, `.git`, `node_modules`, `extensions`, `tests`, `.agentos-backups`, `NEXT_STEPS.md`, `TECH_DEBT_AND_SECURITY.md`, `AGENT_OS_README.md`) sağlayamaz. Bu hedeflerdeki mevcut kullanıcı dosyaları silinmez. Aynı türde locale önceliği ve normal dizinlerin birleştirilmesi desteklenir. Kontroller azaltılmış payload uyumluluğunu korur (eksik isteğe bağlı ortak kökler atlanır); tam payload kimliği veya bütünlüğünü, eşzamanlı dosya sistemi güvenliğini ya da PowerShell/VS Code eşliğini doğrulamaz.

Installer file-set note / Kurucu dosya kümesi notu: VS Code also copies both bootstrap scripts; Bash and PowerShell do not. The current source behavior is documented, not changed or certified as complete cross-installer parity. / VS Code iki bootstrap betiğini de kopyalar; Bash ve PowerShell kopyalamaz. Mevcut kaynak davranışı belgelenmiştir; değiştirilmemiş ve tam kurulum eşliği olarak onaylanmamıştır.

VS Code installer payload mapping: before any workspace write, the installer accepts only `en` or `tr`, physically resolves source and target directories, requires an ordinary selected locale `AGENTS.md`, rejects filesystem-root targets and targets inside the installer source, checks present shared roots against their declared types, rejects shared/locale file-directory conflicts and mapped output subtrees containing the installer source, and rejects reserved locale top-level development, backup and generated-note names (including case variants). Normal same-kind overrides, reduced fixtures with absent optional shared roots, existing user helper notes and disjoint local packages remain compatible. This is a read-only mapping preflight, not full payload authentication, a concurrent-mutation guard, native VS Code activation, or PowerShell/Windows acceptance.

VS Code kurulum payload eşlemesi: çalışma alanına yazmadan önce kurucu yalnızca `en` veya `tr` kabul eder, kaynak ve hedef dizinleri fiziksel olarak çözer, seçili locale için normal bir `AGENTS.md` gerektirir, dosya sistemi kökü ve kurucu kaynağı içindeki hedefleri reddeder, mevcut ortak kökleri tanımlı türleriyle denetler, shared/locale dosya-dizin çakışmalarını ve kurucu kaynağını içeren eşlenmiş hedef alt ağaçlarını reddeder; ayrılmış üst düzey locale geliştirme, yedek ve üretilen not adlarını (harf büyüklüğü varyantları dahil) kabul etmez. Aynı türde locale önceliği, eksik isteğe bağlı ortak köklere sahip azaltılmış fixture'lar, mevcut kullanıcı notları ve ayrık yerel paketler uyumludur. Bu salt okunur eşleme ön kontrolüdür; tam payload kimlik doğrulaması, eşzamanlı değişiklik güvenliği, native VS Code etkinleştirmesi veya PowerShell/Windows kabulü değildir.

### CLI runtime payload contract / CLI çalışma zamanı payload sözleşmesi

`agent-os init` checks the selected locale's governance files, adapters, skills and exact continuation workflow, eight shared runtime directories, required shared files/entrypoints and the platform bootstrap before invoking the installer. Missing, linked or wrong-type mandatory paths fail before invocation. After a zero exit, CLI checks the corresponding installed paths plus `plans/` and `plans/completed/` before reporting completion; failure reports that earlier writes may remain. README and generated helper notes are excluded from the postcheck to retain brownfield preservation/rename behavior. Pre-existing complete structures can satisfy the check: this is not byte provenance, semantic validity, complete recursive inventory, rollback or independent acceptance. `verify --package` uses the same inventory for both EN and TR, retaining earlier gates; `verify --target` and status retain their 11-surface structural contract. No new dependency, network call or version change. Standalone Bash, PowerShell and IDE reduced-payload behavior and file-set differences remain unchanged; native and packaged acceptance is separate.

`agent-os init`, kurucuyu çağırmadan seçili dilin governance dosyalarını, adaptörlerini, skill'lerini ve tam devam akışını, sekiz ortak çalışma zamanı dizinini, zorunlu ortak dosya/giriş noktalarını ve platform bootstrap betiğini denetler. Eksik, bağlantılı veya yanlış türde zorunlu yollar çağrı öncesinde reddedilir. Sıfır çıkıştan sonra CLI, ilgili kurulu yolları ve `plans/` ile `plans/completed/` dizinlerini kontrol etmeden tamamlanma bildirmez; başarısızlıkta önceki yazımların kalmış olabileceğini bildirir. Brownfield koruma/yeniden adlandırma davranışı için README ve üretilen yardımcı notlar son kontrol dışında tutulur. Önceden eksiksiz yapılar kontrolü sağlayabilir: bu, bayt kökeni, anlamsal geçerlilik, tam özyinelemeli envanter, geri alma veya bağımsız kabul değildir. `verify --package`, önceki kapıları koruyarak EN ve TR için aynı envanteri kullanır; `verify --target` ve status 11 yüzeyli yapısal sözleşmeyi korur. Yeni bağımlılık, ağ çağrısı veya sürüm değişikliği yoktur. Doğrudan Bash, PowerShell ve IDE kurucularının azaltılmış payload davranışı ve dosya kümesi farkı değişmemiştir; native ve paket kabulü ayrıdır.
