# Brownfield Adoption Playbook

## Purpose
How to adopt Universal Agent OS inside an existing messy repository without pretending the old code is clean.

## When To Use
- existing `src/` or app code already exists
- no previous Agent OS plan exists
- technical debt is unknown
- the user wants governance for new work without rewriting everything

## Principles
- quarantine old code honestly
- govern all new code strictly
- do not refactor legacy code unless explicitly requested
- record known risks in `TECH_DEBT_AND_SECURITY.md`
- create a first safe plan before touching code

## First 30 Minutes
1. Run repository scan.
2. Identify existing architecture.
3. Create or update `TECH_DEBT_AND_SECURITY.md`.
4. Initialize Collective Memory.
5. Create `plans/master-roadmap.md`.
6. Draft and prioritize all necessary child plans at sufficient depth; begin with the first safe child plan only after IL-15 readiness and required approvals.
7. Run `agent-os verify --target`.

## Evidence Requirements
- files inspected
- risks discovered
- commands run
- gate status
- Tech-Debt Delta

## Suggested First Agent Prompt

```
You are entering a brownfield repository. Do not rewrite existing code. First inspect the structure, create or update TECH_DEBT_AND_SECURITY.md, initialize memory files, then propose the smallest safe first plan. Do not code until the plan is accepted.
```

## Project license preservation / Proje lisansının korunması

The installers preserve existing owner `LICENSE` and `LICENSING.md` in place. Fresh greenfield workspaces receive the original root notice names; brownfield workspaces use `AGENT_OS_LICENSE` and `AGENT_OS_LICENSING.md` unless the respective root file already contains the exact product notice. Matching notices are reused without a write. A different or unsafe destination is rejected at preflight, not overwritten; inspect and resolve it explicitly before retrying. New notices are staged and published without replacement. Full installer and CLI post-install checks compare actual UAOS notice bytes; `verify --target` checks notice bytes for recognizable same-version full installs and retains the historical structural gate for reduced/older targets with explicit NOTICE_NOT_VERIFIED. An old overwrite is not silently restored: inspect the snapshot or collision backups, recover separately, and reconcile deliberately. No automatic project relicensing or transactional rollback is implied. Bash and VS Code also probe hard-link support when a new notice needs publication, even if both helper notes exist.

Kurucular mevcut kullanıcı `LICENSE` ve `LICENSING.md` dosyalarını yerinde korur. Yeni greenfield çalışma alanında özgün kök bildirim adları kullanılır; brownfield çalışma alanında ilgili kök dosyası ürün bildiriminin tam baytlarını içermiyorsa `AGENT_OS_LICENSE` ve `AGENT_OS_LICENSING.md` kullanılır. Eşleşen bildirimler yazmadan yeniden kullanılır. Farklı içerikli veya güvensiz hedef ön kontrolde reddedilir; üzerine yazılmaz, yeniden denemeden önce açıkça incelenip çözülür. Yeni bildirimler hazırlanır ve üzerine yazmadan yayımlanır. Tam kurucu ve CLI kurulum sonrası denetimleri gerçek UAOS bildirim baytlarını karşılaştırır; `verify --target` tanınabilir aynı sürüm tam kurulumlarda bildirim baytlarını denetler, azaltılmış/eski hedeflerin tarihsel yapısal kapısını açık NOTICE_NOT_VERIFIED teşhisiyle korur. Önceki üzerine yazma sessizce geri alınmaz: snapshot veya çakışma yedeklerini inceleyin, ayrı konuma kurtarın ve bilinçli uzlaştırın. Otomatik proje yeniden lisanslaması veya işlemsel geri alma anlamına gelmez. Bash ve VS Code iki yardımcı not mevcut olsa bile yeni bildirim yayımlanacaksa sabit bağlantı desteğini önceden sınar.
