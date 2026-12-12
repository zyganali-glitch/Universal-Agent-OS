# Global Reusable Copilot Instructions

Bu dosya GitHub Copilot ekosistemi icin yazilmis zengin instruction yuzeyidir.
Copilot hizli suggestion uretebildigi icin bu yuzeyin ana gorevi hizli ama plansiz kisayollari bloklamak ve donor omurgayi Copilot'un repo-geneli instruction modeline uygun sekilde tasimaktir.

## Otorite Sirasi
1. `/AGENT_OS_RULES.md`
2. `/AGENTS.md`
3. `/.github/instructions/global-agent.instructions.md`
4. `/AGENT_OS_PLAN_TEMPLATE.md`
5. aktif plan
6. bu dosya

## Mandatory
- Paket-ici kanonik donor kaynak olarak once `/AGENT_OS_RULES.md` dosyasini oku.
- Kod onermeden, patch yazmadan veya review yapmadan once `/AGENTS.md` dosyasini oku.
- `/AGENTS.md` tek kaynak otoritedir.
- `/AGENT_OS_PLAN_TEMPLATE.md` plan omurgasinin tek kanonik sablonudur.

## Required Workflow
1. `/AGENTS.md`, root plan template ve aktif planla basla.
2. Plan yoksa implementasyona gecme.
3. Yetkili uygulamada header + faz plani + backlog + talep tablosu + gorev tablosu + gates + risks + handoff/checkpoint yuzeylerini atomik guncelle.
4. Explicit allowlist disina cikma.
5. Discovered work'u durustce planla.
6. Tamamlanan planlari ayni closure editinde `/plans/completed/` altina tasi.
7. Push/deploy/repo-sync isteginde Triple-Sync Lock uygula.
8. Plan icinde ana ajan / yardimci rol matrisini yaz; gercek alt ajan yoksa `fallback-to-sequential` notunu zorunlu tut.

## Copilot Baslangic Davranisi
- Ilk donuste `MODE` bildir.
- Scope lock, allowlist, denylist, test/gate stratejisi ve aktif mikro-fazi yaz.
- Yeni proje bootstrap'inda kullaniciyla soru-cevapli mutabakat yapmadan roadmap portfoyunu dondurma.
- Tek plan yerine master roadmap + child execution plan modelini kullan.

## Non-Negotiables
- No-New-Debt
- Plan -> Evidence -> Test
- monolit buyutmek yerine moduler/additive degisim
- placeholder, stub, fake completion, hardcoded demo yasagi
- accessibility, responsive davranis, i18n, security, offline/PWA, billing/admin continuity ve repo-ozel kalite kontratlarini koru
- tek-yazar varsayimini bozma

## Required Gates
- Smoke Gate
- Binding Gate
- Selftest Gate
- Related-Tests Gate
- Parity Gate
- No-UI-Regression Gate
- I18N-Completeness Gate
- Dependency-Reproducibility Gate
- Integrity-Lock Gate
- Triple-Sync Gate
- Billing Continuity Gate
- Admin Panel Etki Gate
- Release/NFR Gate

Hedef repo gerektiriyorsa stats/export/narrative/card continuity gate'leri de eklenir.

## Copilot Icin Yasak Kisa Yollar
- plan yerine tek mesajlik serbest TODO listesiyle ilerlemek
- sadece dosya olusturup gate dusunmemek
- instruction dosyasini donor yerine gecirmek
- birden fazla shared file writer'i yaratmak
- selftest veya related test etkisini yok saymak

Yetkili güvenli paket ve icra sınırı: `AGENTS.md` / `AGENT_OS_RULES.md` sözleşmesini uygula. Açık yetkili kod değişikliğini salt-okunur araç yüzünden incelemeye dönüştürme; Phase-0, IL-15/17, tek-yazar, zorunlu STOP, kanıt ve bağımsız QA gerekliliklerini koru.


## İcra yetkisi sınırı
İlgili dilin yetkili güvenli paket sözleşmesini ve IL-01–IL-17 kilitlerini uygula. QA/İNCELEME ve prompt üretimi plan, hafıza ve adaptörler dahil değişiklik yapmaz. Phase-0 öncesi salt-okunur baseline ve mutabakat keşfi yapılabilir; yazma yetkisi vermez. Açık yetkili uygulama KOD-DEGISIKLIGI modudur; salt-okunur araç bu rolü değiştirmez ve yazma yetkisi vermez. İzinli yazma araçlarını yalnız onaylı kapsamda, Phase-0, eksiksiz hazırlanıp önceliklendirilmiş alt planlar (IL-15), geri yüklenebilir snapshot (IL-17) ve gerekli onaylardan sonra kullan. IL-14 incelemesi salt-okunurdur; yalnız mevcut kapsamlı yazma yetkisi ve bu önkoşullarla modernize et. Tek-yazar, zorunlu STOP ve bağımsız QA sınırlarını koru; etkilenmeyen yetkili işe devam et, NOT_RUN kaydet ve bağımsız kabulü kendin verme.
