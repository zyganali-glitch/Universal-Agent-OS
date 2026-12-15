# Adaptive planning: optional migration and verification / Uyarlanabilir planlama: isteğe bağlı geçiş ve doğrulama

## English

This document describes a **source candidate**, not a released npm/Marketplace version. Existing Markdown plans, project-specific rules, Phase-0 agreement, all required child plans and integrity locks remain authoritative. No automatic conversion, rewrite, command execution or new service is introduced by the structured-plan CLI.

### Try the candidate safely

1. Use a separate test copy of your project with a recoverable snapshot. In a verified source checkout, invoke the CLI by its absolute path using Node.js 18 or later; run it from the test project. Existing `agent-os verify --package` and `verify --target` workflows are unchanged.
2. Read [Adaptive plan specification](ADAPTIVE_PLAN_SPEC.md). Prepare a reviewed structured draft JSON based on your actual project decisions and requirements, not on copied fixture claims. All required plans must still be prepared before coding.
3. Run `node <source>/cli/index.js plan generate draft.json` to see the candidate on stdout. Inspect the returned plan before saving it as a separate JSON file yourself. Do not overwrite existing plans. For existing projects, use `plan preview input.json` with a reviewed inventory and draft; preview never writes and is not a full actual installer/rollback simulation.
4. Run `node <source>/cli/index.js verify --plan plans/example.json --report` and use `plan health input.json` for advisory diagnostics. Substitute your own relative file paths. REVIEW_REQUIRED means investigate the findings; NO_MECHANICAL_FINDINGS does not mean tests were executed, ownership verified, or a project independently approved.
5. Receipt and handoff commands retain explicit declared source identity, evidence gaps and NOT_RUN. They do not authenticate the caller, authorize work, or prove live/public outcomes. Keep all inputs free of secrets.

### Compatibility and rollback

The CLI candidate is additive. Legacy status, verification, install and upgrade paths remain; actual compatibility still needs native acceptance. The plan-health output is a reusable model, not a VS Code UI integration. Install-preview reports the fixed required structural contract, not a complete copy-set or actual restore. If you do not adopt the optional JSON workflow, retain existing Markdown. To abandon the trial, remove only new, explicitly created trial files after verifying they are not user data; restore your snapshot if needed. Do not assume a collision backup is a full workspace rollback.

### Before release

Require clean exact-source Node/Python checks, locked VS Code compilation and artifact/source parity, real installer/upgrade/restore tests, native agent-loading checks and independent acceptance. Inspect actual npm and VSIX contents and installed payloads for unintended development-only content. Source, candidate, published artifact and live/runtime evidence are different. No release or version bump is implied by this document.

## Türkçe

Bu belge yayımlanmış npm/Marketplace sürümünü değil, **kaynak adayını** anlatır. Mevcut Markdown planları, projeye özel kurallar, Phase-0 mutabakatı, tüm gerekli alt planlar ve bütünlük kilitleri bağlayıcı kalır. Yapılandırılmış plan CLI'sı otomatik dönüşüm, yeniden yazma, komut çalıştırma veya yeni servis getirmez.

### Adayı güvenli deneyin

1. Geri alınabilir anlık görüntüsü bulunan ayrı bir proje test kopyası kullanın. Doğrulanmış kaynak checkout'undaki CLI'yı Node.js 18 veya üzeriyle mutlak yolundan, test projesinin dizininde çalıştırın. Mevcut `agent-os verify --package` ve `verify --target` akışları değişmez.
2. [Uyarlanabilir plan belirtimini](ADAPTIVE_PLAN_SPEC_TR.md) okuyun. Fixture iddialarını kopyalamak yerine gerçek proje karar ve gereksinimlerinize dayalı, gözden geçirilmiş yapılandırılmış taslak JSON hazırlayın. Kodlamadan önce gerekli tüm planlar yine hazırlanmalıdır.
3. Adayı stdout'ta görmek için `node <source>/cli/index.js plan generate draft.json` çalıştırın. Dönen planı inceleyip ayrı bir JSON dosyası olarak kendiniz kaydedin; mevcut planların üzerine yazmayın. Mevcut projelerde incelenmiş envanter ve taslakla `plan preview input.json` kullanın. Önizleme hiçbir şey yazmaz; tam gerçek kurucu/geri alma simülasyonu değildir.
4. `node <source>/cli/index.js verify --plan plans/example.json --report` ve danışma amaçlı teşhis için `plan health input.json` kullanın. Kendi göreli dosya yollarınızı girin. REVIEW_REQUIRED bulguların incelenmesini gerektirir; NO_MECHANICAL_FINDINGS test icrası, sahiplik doğrulaması veya bağımsız proje kabulü değildir.
5. Receipt ve devir komutları açık beyan edilen kaynak kimliğini, kanıt boşluklarını ve NOT_RUN kayıtlarını korur. Çağıranı doğrulamaz, işe yetki vermez, canlı/yayımlanmış sonuçları kanıtlamaz. Girdilerde sır bulundurmayın.

### Uyumluluk ve geri alma

CLI adayı eklemelidir. Eski status, doğrulama, kurulum ve yükseltme yolları korunur; fiili uyumluluk native kabul gerektirir. Plan sağlığı çıktısı yeniden kullanılabilir modeldir, VS Code UI entegrasyonu değildir. Install-preview sabit zorunlu yapısal sözleşmeyi gösterir, tam kopya kümesini veya gerçek geri yüklemeyi değil. İsteğe bağlı JSON akışını benimsemezseniz mevcut Markdown'ı koruyun. Denemeyi bırakırken yalnız açıkça oluşturduğunuz deneme dosyalarını kullanıcı verisi olmadığını doğruladıktan sonra kaldırın; gerekirse anlık görüntünüzü geri yükleyin. Çakışma yedeğini tam çalışma alanı geri alma garantisi sanmayın.

### Sürümden önce

Temiz kesin kaynak Node/Python kontrolleri, kilitli VS Code derlemesi ve artifact/kaynak eşliği, gerçek kurulum/yükseltme/geri alma, native ajan yükleme kontrolleri ve bağımsız kabul gereklidir. Fiili npm ve VSIX içerikleri ile kurulan yükü istenmeyen geliştirme içeriği açısından inceleyin. Kaynak, aday, yayımlanmış artifact ve canlı/çalışma zamanı kanıtları ayrıdır. Bu belge sürüm artırımı veya yayın anlamına gelmez.


## Collision backup set recovery / Toplu çakışma yedeği kurtarma

Use `agent-os recover inventory <run>` to inspect a collision-backup run without writes. Review its sorted manifest and SHA-256; `agent-os recover export <run> <sha256> <new-relative-directory>` copies the enumerated files and directories to an absent destination with an existing ordinary parent. Existing files and backups are preserved. Limits: 1,024 entries, depth 32, 64 MiB per file, 128 MiB total; links and portable name collisions are rejected. Stop concurrent changes before recovery. A failed export can leave an incomplete new directory; inspect it and choose another absent destination. This is byte recovery only, not atomic whole-workspace rollback, metadata restoration or proof of a complete pre-install snapshot.

Bir çakışma yedek çalıştırmasını yazmadan incelemek için `agent-os recover inventory <run>` kullanın. Sıralı manifesti ve SHA-256 değerini inceleyin; `agent-os recover export <run> <sha256> <new-relative-directory>` listelenen dosya ve dizinleri normal üst dizini mevcut, bulunmayan bir hedefe kopyalar. Mevcut dosyalar ve yedekler korunur. Sınırlar: 1.024 girdi, 32 derinlik, dosya başına 64 MiB, toplam 128 MiB; bağlantılar ve taşınabilir ad çakışmaları reddedilir. Kurtarma öncesi eşzamanlı değişiklikleri durdurun. Başarısız aktarım eksik yeni dizin bırakabilir; inceleyin ve başka bulunmayan hedef seçin. Bu yalnız bayt kurtarmadır; atomik tam çalışma alanı geri alma, metadata geri yükleme veya eksiksiz kurulum öncesi snapshot kanıtı değildir.


## Opt-in pre-install workspace byte snapshot

From the workspace, run `agent-os init --en --snapshot uaos-before` (or `--tr`); preview runs first, then a verified snapshot in a new sibling before installation. Or use `agent-os snapshot create uaos-before` before manual changes. Record the SHA-256 receipt locally; `agent-os snapshot restore uaos-before <sha256> uaos-restored` restores into a new sibling, never over the current workspace. Stop concurrent writes. All ordinary files, including hidden files and potentially secrets, are copied; keep the sibling private and never commit or upload it. Limits: 4,096 entries, depth 32, 64 MiB/file, 128 MiB total and 8 MiB manifest. Unsupported links, special files, nonportable names or excess size are rejected. Default format 1: bytes and directory structure only, not permissions, timestamps, ACLs or atomic in-place rollback. Inspect incomplete output and choose a new name. For unsupported workspaces use an independent full backup. Standalone Bash/PowerShell and VS Code do not automatically invoke this option.


## İsteğe bağlı kurulum öncesi çalışma alanı bayt snapshot'ı

Çalışma alanında `agent-os init --tr --snapshot uaos-before` (veya `--en`) çalıştırın; önce önizleme, sonra kurulum öncesinde yeni kardeş dizinde doğrulanmış snapshot oluşturulur. Manuel değişikliklerden önce `agent-os snapshot create uaos-before` da kullanılabilir. SHA-256 makbuzunu yerelde saklayın; `agent-os snapshot restore uaos-before <sha256> uaos-restored` güncel çalışma alanının üzerine yazmadan yeni kardeş dizine geri yükler. Eşzamanlı yazmaları durdurun. Gizli dosyalar ve olası sırlar dahil tüm normal dosyalar kopyalanır; kardeş dizini özel tutun, commit etmeyin veya yüklemeyin. Sınırlar: 4.096 girdi, 32 derinlik, dosya başına 64 MiB, toplam 128 MiB ve 8 MiB manifest. Desteklenmeyen bağlantı, özel dosya, taşınamaz ad veya sınır aşımı reddedilir. Varsayılan format 1: yalnız bayt ve dizin yapısı; izin, zaman damgası, ACL veya atomik yerinde rollback yoktur. Eksik çıktıyı inceleyin ve yeni ad seçin. Desteklenmeyen çalışma alanlarında bağımsız tam yedek kullanın. Bağımsız Bash/PowerShell ve VS Code bu seçeneği otomatik çağırmaz.

## POSIX metadata compatibility / POSIX metadata uyumluluğu

Default format 1 remains readable and byte-only. On POSIX opt in with `agent-os init --en --snapshot uaos-before --snapshot-posix-metadata` or `agent-os snapshot create uaos-before --posix-metadata`; explicit `agent-os snapshot restore uaos-before <sha256> uaos-restored --posix-metadata` restores ordinary modes and millisecond mtime only if owner/group identities match. Format 2 receipts may not work on older clients; Windows rejects the POSIX flag. Keep backup and parent private; never upload local identities. Special bits are refused, no ACL/xattr/ownership/atime/birthtime or atomic in-place rollback. See installation manifest for limits and native acceptance boundaries.

Varsayılan format 1 okunabilir ve yalnız bayt olarak kalır. POSIX'te `agent-os init --tr --snapshot uaos-before --snapshot-posix-metadata` veya `agent-os snapshot create uaos-before --posix-metadata` ile açıkça etkinleştirin; açık `agent-os snapshot restore uaos-before <sha256> uaos-restored --posix-metadata` yalnız sahip/grup kimlikleri eşleşirse normal izinleri ve milisaniye mtime'ı geri yükler. Format 2 makbuzları eski istemcilerde çalışmayabilir; Windows POSIX bayrağını reddeder. Yedek ve üst dizini özel tutun, yerel kimlikleri yüklemeyin. Özel bitler reddedilir; ACL/xattr/sahiplik/atime/oluşturulma zamanı veya atomik yerinde rollback yoktur. Sınırlar ve native kabul için kurulum manifestine bakın.
