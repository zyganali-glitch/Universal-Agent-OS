# Ajan Kolektif Hafiza — Ortam ve API

> Bu dosya Ajan Governance OS Kolektif Hafiza sisteminin parcasidir.
> Ajanlar oturum basinda bu dosyayi okumali ve projenin calisma ortamini anlamalidir.
> Yeni ortam degiskenleri, API'ler veya servisler eklendikce bu dosyayi guncelle.

---

## Ortam Degiskenleri

<!-- Proje icin gerekli tum ortam degiskenlerini belgele. -->
<!-- Format: ### DEGISKEN_ADI -->
<!-- - **Zorunlu:** Evet / Hayir -->
<!-- - **Varsayilan:** Varsa varsayilan deger -->
<!-- - **Aciklama:** Bu degiskenin ne kontrol ettigi -->
<!-- - **Ornek:** Ornek deger (gercek gizli bilgileri asla buraya yazma) -->

_Henuz ortam degiskeni belgelenmedi._

---

## API Endpoint'leri

<!-- Proje tarafindan kullanilan dahili ve harici API endpoint'lerini belgele. -->
<!-- Format: ### Endpoint Adi -->
<!-- - **Metot:** GET / POST / PUT / DELETE -->
<!-- - **Yol:** /api/v1/kaynak -->
<!-- - **Kimlik Dogrulama:** Gerekli auth yontemi -->
<!-- - **Istek Govdesi:** Beklenen payload -->
<!-- - **Yanit:** Beklenen yanit sekli -->
<!-- - **Notlar:** Rate limit'ler, onbellekleme vb. -->

_Henuz API endpoint'i belgelenmedi._

---

## Harici Servisler

<!-- Ucuncu parti servisleri ve entegrasyonlari belgele. -->
<!-- Format: ### Servis Adi -->
<!-- - **Amac:** Ne icin kullaniliyor -->
<!-- - **Dokumantasyon:** Resmi dokumanlara baglanti -->
<!-- - **Auth Yontemi:** API key / OAuth / vb. -->
<!-- - **Rate Limit'ler:** Bilinen kisitlamalar -->
<!-- - **Ortam:** Hangi ortam degiskenleri yapilandirir -->

_Henuz harici servis belgelenmedi._

---

## Veritabani Semasi

<!-- Veritabani semasini ve temel veri modellerini belgele. -->
<!-- Format: ### Tablo/Koleksiyon Adi -->
<!-- - **Amac:** Hangi verileri saklar -->
<!-- - **Anahtar Alanlar:** Onemli sutunlar/alanlar -->
<!-- - **Iliskiler:** Foreign key'ler veya referanslar -->
<!-- - **Indeksler:** Performans-kritik indeksler -->
<!-- - **Migrasyon Notlari:** Sema evrim detaylari -->

_Henuz veritabani semasi belgelenmedi._


## Güven ve güncellik

Gözlenen yerel/uzak ortam, kesin runner/kaynak/fingerprint ve NOT_RUN ayrımını koru; devirden temiz çalışma alanı, canlı servis veya yayımlanmış artifact çıkarma. Hafıza veya receipt'te gizli bilgi yoktur.

Önizleme ve kurtarma yerel CLI işlevleridir; dosya sistemi yazma yeteneği ve her native platform ayrı test ister. Kaynak checkout, CLI paketi ve kurulu yönetişim çalışma alanını ayır.

Toplu kurtarma aktarımı yerel CLI, normal yollar ve eşzamanlı değişiklik yapılmayan çalışma alanı gerektirir; native platform kabulü ayrıdır.

Snapshot yerel Node dosya sistemi G/Ç işlemidir; eşzamanlı değişiklik olmayan çalışma alanı ve özel hedef gerekir; desteklenmeyen girdiler reddedilir, native platform kabulü ayrıdır.

POSIX metadata yakalama/geri yükleme isteğe bağlıdır, desteklenmeyen Windows kullanımını ve özel izin bitlerini reddeder, sahipliği değiştirmeden kimliği kontrol eder. Native kaynak/paket/kurulum, platform ve IDE kanıtları ayrıdır.

Artifact kontrollerinde gerçek aday VSIX'i kullan; tarihsel arşiv veya üretilmiş fixture güncel host etkinleştirmesi ya da kaynak derlemesi kabulünü kanıtlamaz.

Kesin kaynak kimliği, native Git doğrulaması, arşiv içeriği, kurulu çalışma alanı ve harici host kanıtını ayır; çalıştırılmayan kontrol NOT_RUN kalır.

Devir teşhisi: yinelenen test kimlikleri `DUPLICATE_TEST_ID` ile `REVIEW_REQUIRED` döndürür; boş testler `OPEN_TESTS` uyarısını korur. Native ve bağımsız doğrulama ayrıdır.

Uzlaştırma, yeniden hash'lenmiş bozuk beyanlarda REVIEW_REQUIRED / INVALID_RECEIPT_SHAPE döndürür; bağımsız QA ve canlı kaynak kanıtı doğrulanmamış kalır.

Auditor context içindeki kaynak SHA'sı beyandır, doğrulanmış kimlik değildir. Kesin native fonksiyon/modül/CLI test kapsamlarını ayır, tam entegrasyon PASS'ı çıkarma.

Bash, PowerShell ve VS Code kullanıcı lisansı baytlarını korur; native tam payload, aynı sürüm CLI bildirim denetimi ve gerçek paket/lisans envanteri ayrı kanıttır. Azaltılmış veya eski hedef denetimleri NOTICE_NOT_VERIFIED bildirir.


MCP isteğe bağlı ve yereldir. Gerçek arşiv incelemesi, native kurucu testleri, SDK güvenlik bulguları, subprocess uyumluluğu ve hak envanterini ayrı değerlendir; birinden diğerini çıkarma.


İsteğe bağlı MCP bağımlılık bakımı: SDK 1.32.2, Hono node-server 1.19.20 ve Zod 4.6.7 (overrides) olarak sabitlenmiştir. Kök CLI Node >=18.0.0 desteğini korur; isteğe bağlı MCP'nin transitif engine koşulları ayrıdır (kilitli aday gerçekten Node 18.20.8 üzerinde çalıştırıldı; Hono 18.x dalında en az 18.14.1 gerektirir). İncelenmiş kaynakla sınırlı `mcp-server/package-lock.json` depoda yeniden üretilebilir `npm ci --ignore-scripts` sağlar; `DEPENDENCY_NOTICES.json` kurulu paketlerin integrity ve bildirim hash'lerini envanterler. Bu iki kaynak bakım dosyası ve bağımlılık baytları hedef çalışma alanlarına veya kök npm paketine otomatik taşınmaz. Hedefin mevcut lock ve bağımlılıklarını koruyun; MCP'yi etkinleştirmeyi seçen kullanıcı yerel bağımlılıklarını yeni manifest ile bilinçli biçimde uzlaştırmalıdır. Sunucu yalnız stdio kullanır. Hono'nun upstream bakımcısı GHSA-rmxm-3fg6-px4f için 1.19.19'u düzeltilmiş gösterir, ancak npm audit 1.19.20'de hâlâ orta önem dereceli bulgu raporlar. Bu uyuşmazlık çözülmemiştir; yükseltme risk azaltma ve uyumluluk onarımıdır, temiz güvenlik veya sürüm kabulü değildir. Bağımsız hak onayı anlamına gelmez.
