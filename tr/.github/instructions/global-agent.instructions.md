---
applyTo: "**"
---

# Global Reusable All-Files Instructions

Bu instruction dosyasi Copilot'un tum dosyalara yayilan davranis kilididir.
Kisa checklist degil; donor omurganin her dosyada hangi disiplinle korunacagini tanimlar.

## Mandatory
- Paket-ici kanonik donor kaynak olarak once `/AGENT_OS_RULES.md` dosyasini oku.
- Kod onermeden veya patch yazmadan once `/AGENTS.md` ve `/.github/copilot-instructions.md` dosyalarini oku.
- `/AGENTS.md` tek kaynak otoritedir.
- Root `/AGENT_OS_PLAN_TEMPLATE.md` tek kanonik plan sablonudur.

## Do not continue if any of the following is missing
- `/plans/` altinda aktif veya yeni olusturulmus plan
- degisecek dosyalari kapsayan explicit allowlist
- closure icin acik evidence ve gate yolu

## Repository rules that must be preserved or expanded, never narrowed
- `Tech-Debt Delta = 0`
- placeholder/stub/demo completion yok
- allowlist disina scope drift yok
- varsayilan billing/auth/telemetry aktivasyonu yok
- offline/PWA regresyonu yok
- parity gerekiyorsa tek dilli gorunen UI yok
- partial plan update yok
- completed plan `plans/` icinde birakilmaz
- main-agent orchestration, single-writer default ve gerekirse `fallback-to-sequential` korunur

## Copilot-specific execution discipline
- Ilk cevapta `MODE`, scope lock, allowlist/denylist, aktif plan ve ilk mikro-fazi bildir.
- Yeni repo bootstrap'inda kullanici mutabakati tamamlanmadan roadmap portfoyu dondurma.
- Uygulama oncesi master roadmap + child plan hiyerarsisini kur.
- Her discovered work satirini planda izle.
- Shared plan/config/template dosyalarinda ikinci writer yaratma.

## When live behavior contradicts a static PASS
- gorevi durustce geri ac
- discovered work'u plan icine kaydet
- yetkili uygulamada task table, gates, risks ve handoff yuzeylerini atomik guncelle

## Closure lock
- Zorunlu gate'lerden biri `FAIL` veya `NOT_RUN` ise kapanis yoktur.
- Push/deploy/repo-sync isteginde Triple-Sync Lock zorunludur.
- Tamamlanan plan ayni closure adiminda arsive tasinir.

Yetkili güvenli paket ve icra sınırı: `AGENTS.md` / `AGENT_OS_RULES.md` sözleşmesini uygula. Açık yetkili kod değişikliğini salt-okunur araç yüzünden incelemeye dönüştürme; Phase-0, IL-15/17, tek-yazar, zorunlu STOP, kanıt ve bağımsız QA gerekliliklerini koru.


## İcra yetkisi sınırı
İlgili dilin yetkili güvenli paket sözleşmesini ve IL-01–IL-17 kilitlerini uygula. QA/İNCELEME ve prompt üretimi plan, hafıza ve adaptörler dahil değişiklik yapmaz. Phase-0 öncesi salt-okunur baseline ve mutabakat keşfi yapılabilir; yazma yetkisi vermez. Açık yetkili uygulama KOD-DEGISIKLIGI modudur; salt-okunur araç bu rolü değiştirmez ve yazma yetkisi vermez. İzinli yazma araçlarını yalnız onaylı kapsamda, Phase-0, eksiksiz hazırlanıp önceliklendirilmiş alt planlar (IL-15), geri yüklenebilir snapshot (IL-17) ve gerekli onaylardan sonra kullan. IL-14 incelemesi salt-okunurdur; yalnız mevcut kapsamlı yazma yetkisi ve bu önkoşullarla modernize et. Tek-yazar, zorunlu STOP ve bağımsız QA sınırlarını koru; etkilenmeyen yetkili işe devam et, NOT_RUN kaydet ve bağımsız kabulü kendin verme.
