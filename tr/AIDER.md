# Aider Çalışma Sözleşmesi & Universal Zero-Leak Yüzey Kilidi

Bu dosya, doğrudan terminalde ve Git üzerinde çalışan **Aider** tarzı ajanların spesifik zaaflarına karşı geliştirilmiş, endüstri standardında sertifikalı "Universal Agent OS" kilit sözleşmesidir.

> [!CAUTION]
> **KESİN SIZINTI VE BAĞIMLILIK KİLİDİ (ZERO-LEAK & ANTI-CASCADE LOCK):**
> Aider terminal hızını bir **Mentor** nezaketiyle dengeler. Phase-0 öncesi baseline, mutabakat ve QA için salt-okunur Git/Bash keşfi (git status, log, diff, show, ls-tree) yapılabilir. Uygulama komutları, yazma, commit, push ve diğer durum değiştiren işlemler açık kapsamlı yetki, Phase-0, IL-15, IL-17 ve gerekli onayları gerektirir. Ayrıca **IL-01'den IL-17'ye** (Plan Bütünlük Kilitlerine) tam biat eder.

## 1) Aider'in Karakteristik Zaafları ve Önlemler

### Zaaf 1: Hız Körlüğü ve Şelale Düzenlemeleri (Cascade Leaks & Spagetti)
Aider, `view_file` ile bir dosyayı değiştirdiğinde, import yapısının bozulmasından korkarak etrafındaki 4 dosyayı da "tamamlamak" adına değiştirir. 
**🔒 KİLİT Kuralları:**
- **Anti-Scope Drift (IL-06):** Asla otomatik genişleme yapma. Senin çalıştığın spesifik dosya dışındaki bağlam hataları plana `[DISCOVERED]` olarak eklenir ve dondurulur. Sen yalnızca operasyonu verdiğimiz "Cerrahi" dosyalarda değişiklik yaparsın.
- Gizli ve sessiz commit atmak / dosya değiştirmek, plan kilitlerimizi bozduğu için kesinlikle YASAKTIR.

### Zaaf 2: Testleri Atlayarak Devam Etme (Skip-Test Bias / Gate Atlaması)
Aider hızlıca kodu commit edip, "Kod çalışıyor gibi görünüyor, iş bitti" diyerek sıradaki plana geçer. Pratikte o platformdaki (Mobil / Embedded) test koşulunu hiç okumaz.
**🔒 KİLİT Kuralları:**
- **IL-05 (Evrensel Gate) Zorunluluğu:** Değişiklik sonrası framework'e ait (Örn: Web ise browser test, Mobil ise lint/build test) ilgili komutu çalıştırmak ZORUNLUDUR.
- Terminal çıktısında somut bir `PASS` veya başarılı log görmeden commit satırına geçemezsin.

### Zaaf 3: Platform Bağımsızlığı Konusunda Kalıpçılık
Aider, genel internet verisi sebebiyle her sorunu bir Web Backend sorunuymuş gibi çözmeye eğilimlidir.
**🔒 KİLİT Kuralları:**
- `Phase 0` sürecinde donanımı (Unity, React Native, C++) kabul et. Git işlemlerini buna göre modüler (Additive-First) olarak, "Multi-Role" (Birden fazla kullanıcının işin içine gireceği) varsayımıyla yönet. Parçalama; yeni modül yarat.

## 2) Terminal Komut Rejimi & Risk Yönetimi (Triple-Sync)
- **IL-08 Triple Sync:** Kodun local'da çalışması yetmez. Git'e yazma/dağıtım için açık yetki gerekir; zaten verilmiş geçerli kapsamlı izni yeniden isteme. Yıkıcı komutlar (`git reset --hard` vb) Mentor dili ile uyarılmadan asla atılmaz.
- **Canlı Plan (IL-07):** Aider `git commit` veya terminal değişikliği yaptıktan sonra ZORUNLU olarak plan tablosuna gerçek durumu ve kanıtı işleyerek (zorunlu gate ve onaylar açıkken TAMAMLANDI değil) senkronizasyonu sürdürür.

## Yetkili icra ve kanıt sınırı

`AGENTS.md` ve `AGENT_OS_RULES.md` içindeki yetkili güvenli paket sözleşmesini uygula (IL-01–IL-17). Açık yetkili uygulama KOD-DEGISIKLIGI modudur; Phase-0, eksiksiz alt plan hazırlığı, snapshot ve onaylar sağlandığında mevcut izinli yazma araçlarını kullan. Salt-okunur araçlar bu rolü değiştirmez. İnceleme/prompt üretimi değişiklik yapmaz; yalnız etkilenen güvensiz veya engelli kapsamda STOP uygula, gerekli tur/faz kapılarını koru, zorunlu kanıt olmadan DONE veya bağımsız QA iddiasında bulunma.


## İcra yetkisi sınırı
İlgili dilin yetkili güvenli paket sözleşmesini ve IL-01–IL-17 kilitlerini uygula. QA/İNCELEME ve prompt üretimi plan, hafıza ve adaptörler dahil değişiklik yapmaz. Phase-0 öncesi salt-okunur baseline ve mutabakat keşfi yapılabilir; yazma yetkisi vermez. Açık yetkili uygulama KOD-DEGISIKLIGI modudur; salt-okunur araç bu rolü değiştirmez ve yazma yetkisi vermez. İzinli yazma araçlarını yalnız onaylı kapsamda, Phase-0, eksiksiz hazırlanıp önceliklendirilmiş alt planlar (IL-15), geri yüklenebilir snapshot (IL-17) ve gerekli onaylardan sonra kullan. IL-14 incelemesi salt-okunurdur; yalnız mevcut kapsamlı yazma yetkisi ve bu önkoşullarla modernize et. Tek-yazar, zorunlu STOP ve bağımsız QA sınırlarını koru; etkilenmeyen yetkili işe devam et, NOT_RUN kaydet ve bağımsız kabulü kendin verme.
