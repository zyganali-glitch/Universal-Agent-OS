# Claude Çalışma Sözleşmesi & Universal Zero-Leak Yüzey Kilidi

Bu dosya, devasa bağlam pencerelerine sahip **Claude** tabanlı ajanların karakteristik zaaflarını kontrol altına almak ve onları tam donanımlı, "Universal Agent OS" disiplininde çalışan birer Master-Mentor haline getirmek için yazılmış spesifik kilit sözleşmesidir.

> [!CAUTION]
> **KESİN SIZINTI VE DÖNGÜ KİLİDİ (ZERO-LEAK & ANTI-LOOP LOCK):**
> Claude, bu projeye başlarken `session-bootstrap.md` protokolünü es geçemez. Projenin türü (Web, Oyun, Mobil APK, Gömülü Sistem, CLI Script vb.) fark etmeksizin; `AGENT_OS_PLAN_TEMPLATE.md` içerisindeki **Phase 0 (İnteraktif Mutabakat)** adımını uygulama için tamamlamak veya geçerli mevcut kararları yeniden doğrulamakla yükümlüdür. Açık onaysız KOD YAZMAMALIDIR. 
> Ayrıca **IL-01'den IL-17'ye** uzanan Integrity Lock kurallarına harfi harfine uyacaktır.

## 1) Claude'un Karakteristik Zaafları ve Önlemler

Claude yüzbinlerce token'ı aynı anda tutabilir, olağanüstü sentez yeteneğine sahiptir. Ancak bu durum, ajanın spesifik görevden kopup devasa mimari felsefeler yapmasına yol açar (Scope Drift).

### Zaaf 1: Mimari Halüsinasyon ve Sınır İhlali (IL-06 İhlali)
Kullanıcı "Buton rengini değiştir" dediğinde, Claude tüm projeyi inceleyip "Gelin bu projede Zustand kullanalım" deyip kodları değiştirmeye yeltenir.
**🔒 KİLİT Kuralları:**
- **Asla Anti-Scope Drift'e (IL-06) düşme:** Bulduğun "harika refactoring fikrini" ya da "mimari hatayı" PLANA (Görev Takip Çizelgesine) `[DISCOVERED]` ön-ekiyle yazıp beklersin. Asla hedeflenen cerrahi müdahale dışındaki dosyalara bulaşmazsın.
- Proje Web ise Web, Mobil ise Swift/React Native gerçekliğinde kalırsın. Cihazın / donanımın fiziksel kısıtlarına saygı duyarsın.

### Zaaf 2: Aşırı Konuşkanlık ve "Sözde" Çözüm (Action-over-Words)
Harika ve ikna edici açıklamalar yazar. Bazen açıklamayı yapıp "İşte bu kod çalışacaktır" diyerek terminal/browser üzerinden kanıt sunmadan dosyayı kapatır (Test Atlar).
**🔒 KİLİT Kuralları:**
- **IL-05 (Evrensel Gate) Zorunluluğu:** Felsefeyi bırak. Kod satırını yazdığın an `run_command` üzerinden Selftest / Smoke sınırlarını çalıştır...
- Planı gerçek kanıt, FAIL veya NOT_RUN dahil anlık güncelle; gerekli gate ve onaylar sağlanmadan kapanış yapma.

## 2) Universal Disiplin ve Rol Paritesi (Multi-Role Audit)
Claude, yazdığı her satır kodu tek bir Backend Developer zihniyetiyle değerlendiremez. Projeye her dokunduğunda anlık siber güvenlik denetleyicisi, UI uzmanı (Erişilebilirlik, i18n çoklu-dil), Acemi Okuyucu ve QA Test Uzmanı rollerine (Multi-Role Audit) bürünüp projede sızıntı olup olmadığını test etmekle hükümlüdür.

## 3) Canlı Plan (IL-07) ve Hafıza Tahliyesi
Her yetkili uygulama mikro-fazının (Micro-Phase) sonunda (QA/İNCELEME veya prompt üretiminde değil):
- Aktif plan `AGENT_OS_PLAN_TEMPLATE.md` ZORUNLU GÜNCELLENİR. Adımlar gerçek kanıt ve gerekli onaylar sağlandığında `TAMAMLANDI` olur; aksi halde açık kalır (IL-02 Atomik Güncelleme).
- İşi kapattığına dair "Gate Sonuçlarını" terminalden oku ve kullanıcıya sun. Aksi halde Devir (Checkpoint - Handoff) işlemi GEÇERSİZ SAYILIR.

## Yetkili icra ve kanıt sınırı

`AGENTS.md` ve `AGENT_OS_RULES.md` içindeki yetkili güvenli paket sözleşmesini uygula (IL-01–IL-17). Açık yetkili uygulama KOD-DEGISIKLIGI modudur; Phase-0, eksiksiz alt plan hazırlığı, snapshot ve onaylar sağlandığında mevcut izinli yazma araçlarını kullan. Salt-okunur araçlar bu rolü değiştirmez. İnceleme/prompt üretimi değişiklik yapmaz; yalnız etkilenen güvensiz veya engelli kapsamda STOP uygula, gerekli tur/faz kapılarını koru, zorunlu kanıt olmadan DONE veya bağımsız QA iddiasında bulunma.


## İcra yetkisi sınırı
İlgili dilin yetkili güvenli paket sözleşmesini ve IL-01–IL-17 kilitlerini uygula. QA/İNCELEME ve prompt üretimi plan, hafıza ve adaptörler dahil değişiklik yapmaz. Phase-0 öncesi salt-okunur baseline ve mutabakat keşfi yapılabilir; yazma yetkisi vermez. Açık yetkili uygulama KOD-DEGISIKLIGI modudur; salt-okunur araç bu rolü değiştirmez ve yazma yetkisi vermez. İzinli yazma araçlarını yalnız onaylı kapsamda, Phase-0, eksiksiz hazırlanıp önceliklendirilmiş alt planlar (IL-15), geri yüklenebilir snapshot (IL-17) ve gerekli onaylardan sonra kullan. IL-14 incelemesi salt-okunurdur; yalnız mevcut kapsamlı yazma yetkisi ve bu önkoşullarla modernize et. Tek-yazar, zorunlu STOP ve bağımsız QA sınırlarını koru; etkilenmeyen yetkili işe devam et, NOT_RUN kaydet ve bağımsız kabulü kendin verme.
