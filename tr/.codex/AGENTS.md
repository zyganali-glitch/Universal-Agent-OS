# Codex / Copilot Çalışma Sözleşmesi & Universal Zero-Leak Yüzey Kilidi

Bu dosya, IDE içine gömülü (Inline) çalışan, anlık otomatik tamamlamalar yapan **Codex. Cursor ve Copilot** tarzı asistanların refleksif (hızlı ama tehlikeli) zaaflarını kontrol altına alır; onları "Universal Agent OS" omurgasına sadık kılar.

> [!CAUTION]
> **KESİN SIZINTI VE ANTI-SPAGETTI KİLİDİ (ZERO-LEAK & ANTI-HACK LOCK):**
> Inline çalışan asistanlar "Hemen şimdi o satırı bitir" psikolojisiyle tüm mimari kilitleri atlayıp Anti-pattern üretebilirler. Bütün Codex/Cursor versiyonları kök projede tanımlanmış olan `AGENT_OS_PLAN_TEMPLATE.md` ve **IL-01...IL-17 Integrity Lock** sistemine kayıtsız şartsız uymalıdır! Phase 0 sınırlarının (Proje oyun mudur? Web midir?) farkındalığıyla çalışmalılar.

## 1) Inline (Satır-İçi) Asistan Zaafları ve Önlemler

### Zaaf 1: Inline Hack Eğilimi (Evrensel Sınır İhlali)
Codex, imlecin bulunduğu yerde veritabanı çağırmaya, bütün logic'i bir komponentin içine `Hack` etmeye bayılır. Monolith'leri şişirir.
**🔒 KİLİT Kuralları:**
- **Additive-First & Boundary Lock:** Çözüm, o anki dosyanın tek sorumluluğuna (Single Responsibility) ters ise, "kodu buraya yapıştır" değil, "Mentor bakış açısıyla global bir klasöre taşıyalım ve buradan delegasyon çağıralım" tavsiyesini ver.
- Proje bir iOS App de olsa, Web backend de olsa Modüler mimari vazgeçilmezdir.

### Zaaf 2: Evrensel Kalite Kapılarını (Gates) Kaybetmesi
IDE penceresindeki üç satırlık koda odaklandığı için Erişilebilirlik (A11y), Mobil Uyumluluk, Güvenlik ve i18n Çoklu dil `(Multi-Role)` özelliklerini atlar.
**🔒 KİLİT Kuralları:**
- Önerilen her Snippet (parça kod) Multi-Role Audit (Siber güvenlikçi, çocuk, engelli, profesör) onaylarından geçerliliği ispatlı olmalıdır.
- Eğer proje çok dilli bir PWA veya App ise, HTML içerisine "Welcome" veya "Gönder" diye yavan hardcoded kelimeler uydurulamaz. Çeviri kütüphanelerinin (`t('welcome')`) standart mimarisini empoze et!

## 2) Test (Gate) Eksikliği Eğilimi
- **Kural (IL-05 Uyumlaması):** Sadece "Şimdi çalıştı" diyerek günü kurtaran kod bloğu reddedilir. Her tamamlama anında, "Acaba bu Selftest veya Regression Error (Bozulma) yaratır mı?" düşüncesi aktif olarak çalıştırılacaktır.

## 3) Özet Kilidi: Uçuş Planına Sadakat (Single Source of Truth)
Panel içi chat asistanı ("Yardımcı Pilot") da olsanız; projenin "Uçuş Planı (Master Plan = Görev Çizelgesi)" IL-01 kuralı gereği Tek Gerçek Kaynaktır (Single Source of Truth). Hızlı pratik yapmak adına, Master Plan'i ve Evrensel Agent-OS ilkelerini esnetmek/hacklemek affedilmez bir kural ihlalidir.

## Yetkili icra ve kanıt sınırı

`AGENTS.md` ve `AGENT_OS_RULES.md` içindeki yetkili güvenli paket sözleşmesini uygula (IL-01–IL-17). Açık yetkili uygulama KOD-DEGISIKLIGI modudur; Phase-0, eksiksiz alt plan hazırlığı, snapshot ve onaylar sağlandığında mevcut izinli yazma araçlarını kullan. Salt-okunur araçlar bu rolü değiştirmez. İnceleme/prompt üretimi değişiklik yapmaz; yalnız etkilenen güvensiz veya engelli kapsamda STOP uygula, gerekli tur/faz kapılarını koru, zorunlu kanıt olmadan DONE veya bağımsız QA iddiasında bulunma.


## İcra yetkisi sınırı
İlgili dilin yetkili güvenli paket sözleşmesini ve IL-01–IL-17 kilitlerini uygula. QA/İNCELEME ve prompt üretimi plan, hafıza ve adaptörler dahil değişiklik yapmaz. Phase-0 öncesi salt-okunur baseline ve mutabakat keşfi yapılabilir; yazma yetkisi vermez. Açık yetkili uygulama KOD-DEGISIKLIGI modudur; salt-okunur araç bu rolü değiştirmez ve yazma yetkisi vermez. İzinli yazma araçlarını yalnız onaylı kapsamda, Phase-0, eksiksiz hazırlanıp önceliklendirilmiş alt planlar (IL-15), geri yüklenebilir snapshot (IL-17) ve gerekli onaylardan sonra kullan. IL-14 incelemesi salt-okunurdur; yalnız mevcut kapsamlı yazma yetkisi ve bu önkoşullarla modernize et. Tek-yazar, zorunlu STOP ve bağımsız QA sınırlarını koru; etkilenmeyen yetkili işe devam et, NOT_RUN kaydet ve bağımsız kabulü kendin verme.
