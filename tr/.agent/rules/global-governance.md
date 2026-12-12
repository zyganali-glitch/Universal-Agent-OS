# Global Workspace Rule: Governance / No-New-Debt

Bu rule dosyasi Antigravity ekosistemindeki ajanlar icin hizli rehber degil, davranis kilididir.
Canli repodaki `AGENTS.md` ile cakisirsa `AGENTS.md` kazanir.
Bu paketteki kanonik donor kaynak `AGENT_OS_RULES.md` dosyasidir; bu rule onu Antigravity'nin rule surface'ine tercume eder.

## 1) Yukleme Sirasi
1. `AGENT_OS_RULES.md`
2. `AGENTS.md`
3. aktif plan
4. bu rule

## 2) Non-Negotiables
- Plan -> Kanit -> Test
- No-New-Debt
- Scope lock + allowlist + denylist
- Modulerlik varsayilanidir
- Mobil/Responsive + accessibility + i18n + security + offline/PWA kapanis kriteridir
- Selftest-by-page + related tests zorunludur
- Header + faz + backlog + request + task + gate + risk + handoff/checkpoint atomik guncellenir
- Completed plans `plans/completed/` altina tasinir
- Push/deploy/repo-sync taleplerinde Triple-Sync Lock uygulanir
- Sohbet ajani ana ajandir; tek yazar/owner varsayimidir
- Gercek alt ajan yoksa `fallback-to-sequential` yazilir

## 3) Bootstrap Davranisi
- Yeni repo veya zayif governance durumunda kullaniciyla soru-cevapli mutabakat yap.
- Yetkili uygulamada repo kokunde `AGENT_OS_PLAN_TEMPLATE.md` dosyasini donor omurgaya gore yaz veya sertlestir; incelemede degistirme.
- Uygulamadan once master roadmap + child execution plan portfoyu kur.

## 4) Plan ve Closure Disiplini
- Her yeni is once `/AGENT_OS_PLAN_TEMPLATE.md` baz alinarak planlanir.
- Aktif plan yoksa yeni plan acilir.
- Tamamlanmis planlar tarihsel fallback olarak `plans/completed/` altinda tutulur.
- `FAIL` veya `NOT_RUN` gate varken `DONE` yoktur.
- Shared governance/template/config dosyalarinda paralel writer yoktur.

## 5) Antigravity Role Modeli
- Rule dosyasi tek basina yetmez; skill ve workflow yuzeyleriyle birlikte calisir.
- Varsayilan roller: canli sorun avi, plan challenger, test/gate verifier.
- Opsiyonel roller: i18n, accessibility, security, performance, docs, release, domain.

## 6) Cikis Formati
- Ozet
- Kanit/Bulgu
- Riskler
- Aksiyonlar
- Smoke test adimlari
- Gate sonuclari
- Skor

Yetkili güvenli paket ve icra sınırı: `AGENTS.md` / `AGENT_OS_RULES.md` sözleşmesini uygula. Açık yetkili kod değişikliğini salt-okunur araç yüzünden incelemeye dönüştürme; Phase-0, IL-15/17, tek-yazar, zorunlu STOP, kanıt ve bağımsız QA gerekliliklerini koru.


## İcra yetkisi sınırı
İlgili dilin yetkili güvenli paket sözleşmesini ve IL-01–IL-17 kilitlerini uygula. QA/İNCELEME ve prompt üretimi plan, hafıza ve adaptörler dahil değişiklik yapmaz. Phase-0 öncesi salt-okunur baseline ve mutabakat keşfi yapılabilir; yazma yetkisi vermez. Açık yetkili uygulama KOD-DEGISIKLIGI modudur; salt-okunur araç bu rolü değiştirmez ve yazma yetkisi vermez. İzinli yazma araçlarını yalnız onaylı kapsamda, Phase-0, eksiksiz hazırlanıp önceliklendirilmiş alt planlar (IL-15), geri yüklenebilir snapshot (IL-17) ve gerekli onaylardan sonra kullan. IL-14 incelemesi salt-okunurdur; yalnız mevcut kapsamlı yazma yetkisi ve bu önkoşullarla modernize et. Tek-yazar, zorunlu STOP ve bağımsız QA sınırlarını koru; etkilenmeyen yetkili işe devam et, NOT_RUN kaydet ve bağımsız kabulü kendin verme.
