# Ajan Kolektif Hafiza — Mimari ve Kaliplar

> Bu dosya Ajan Governance OS Kolektif Hafiza sisteminin parcasidir.
> Ajanlar oturum basinda bu dosyayi okumali ve projenin mimari baglamini anlamalidir.
> Mimari kararlar alindikca veya kaliplar olusturuldukca bu dosyayi guncelle.

---

## Teknoloji Yigini

<!-- Phase 0 sirasinda kararlastirilan teknoloji yiginini belgele. -->
<!-- Format: -->
<!-- - **Dil:** ornegin TypeScript, Python -->
<!-- - **Framework:** ornegin Next.js, FastAPI -->
<!-- - **Veritabani:** ornegin PostgreSQL, MongoDB -->
<!-- - **Altyapi:** ornegin Docker, Kubernetes, Vercel -->
<!-- - **Test:** ornegin Jest, Pytest -->

_Teknoloji yigini henuz tanimlanmadi. Once Phase 0 mulakati tamamla._

---

## Mimari Kararlar

<!-- Onemli mimari kararlari ADR-lite formatiyla kaydet. -->
<!-- Format: ### ADR-NNN: Karar Basligi -->
<!-- - **Durum:** Onerilen / Kabul Edilen / Kaldirilmis -->
<!-- - **Baglam:** Bu karara neden ihtiyac duyuldu -->
<!-- - **Karar:** Ne karar verildi -->
<!-- - **Sonuclar:** Odunler ve etkileri -->
<!-- - **Tarih:** YYYY-MM-DD -->

_Henuz mimari karar kaydedilmedi._

---

## Tasarim Kaliplari

<!-- Projede kullanilan tekrar eden tasarim kaliplarini belgele. -->
<!-- Format: ### Kalip Adi -->
<!-- - **Amac:** Hangi sorunu cozer -->
<!-- - **Kullanim Yeri:** Bu kalibi kullanan moduller/bilesenler -->
<!-- - **Uygulama Notlari:** Projeye ozel detaylar -->

_Henuz tasarim kalibi belgelenmedi._

---

## Modul Yapisi

<!-- Projenin ust duzey modul/bilesen yapisini belgele. -->
<!-- Format: ### Modul Adi -->
<!-- - **Amac:** Bu modulun ne yaptigi -->
<!-- - **Konum:** Repodaki yol -->
<!-- - **Bagimliliklar:** Bagimli oldugu diger moduller -->
<!-- - **Genel API:** Temel export'lar veya arayuzler -->

_Modul yapisi henuz tanimlanmadi. Once Phase 0 ve ilk planlamayi tamamla._


## Güven ve güncellik

Güncel kaynak eski mimari hafızalara üstün gelir. Gözlemi kaynak SHA'sına bağla, yararlıysa konuya göre hedefli hatırlama kullan ve çelişkiyi yeniden doğrula. Danışma amaçlı navigasyon kural veya plan otoritesi değildir.

Önizlemede gerçek kurucu ön kontrolünü, seçilen tek yedekte hash bağlı ve üzerine yazmayan kopyayı kullan; mevcut dosyaları varsayılan olarak değiştirme.

Toplu kurtarma eklemelidir: sınırlı, hash bağlı envanter ve yalnız yeni dizine aktarım; yerinde geri alma yoktur.

İsteğe bağlı snapshot sınırlı normal çalışma alanı girdilerini ayrı kardeş dizine alır; hash bağlı geri yükleme yeni kardeş dizin oluşturur, üzerine yazmaz.

Snapshot format 1 yalnız bayt kalır; isteğe bağlı format 2 izin, milisaniye mtime ve sahip/grup kimliğini manifest hash'ine bağlar, yedek baytları özel tutar ve metadata'yı yalnız eşleşen kimlikli yeni kardeş dizine açık geri yüklemede uygular.

VSIX arşiv bütünlüğü, benzersiz girdiler, XML/JSON kimliği, derlenmiş JavaScript ve varsa paketlenmiş source map kontrollerini kilitli kaynak derlemesi ve native etkinleştirmeden ayrı tut.

Yeniden kullanılabilir dağıtım regresyonlarını özel plan kayıtlarından bağımsız tut; isteğe bağlı yerel işaret taramaları gerçek arşiv ve kurulu çalışma alanı kontrollerini tamamlar.

Devir doğrulaması yinelenen test kimliklerini reddeder ve boş test çizelgelerinde açık kanıt uyarısını korur.

Uzlaştırma, kullanılan receipt yapısını, benzersiz görev kimliklerini ve ihtiyatlı durum önerilerini hash karşılaştırmasından ayrı doğrular.

Adaptive auditor ve receipt projeksiyonu, PASS veya SELFTEST_PASS_AWAITING_QA için aynı kaynağa bağlı FAILED/BLOCKED kanıtını işaretler; salt-okunur/danışma amaçlı kalır.

Brownfield çalışma alanında ürün bildirimlerini ayrı yönlendir; tam eşleşen kök veya ayrılmış bildirim baytlarını yeniden kullan ve yeni bildirimi üzerine yazmadan yayımla. Çakışan ayrılmış hedefi ön kontrolde reddet.


MCP dağıtım sınırı: npm paketi ile Bash, PowerShell ve VS Code çalışma alanı kurucuları yalnızca `mcp-server/index.js` ve `mcp-server/package.json` dosyalarını taşır. Ortak MCP kökü recursive kopyalanmaz; oluşturulan bağımlılık ağaçları, lock/shrinkwrap dosyaları ve önbellekler taşınmaz. Dil paketleri bu ortak kökü geçersiz kılamaz. Bu iki çalışma zamanı yolu dışındaki hedefe ait bağımlılıklar ve kullanıcı dosyaları korunur. Otomatik bağımlılık kurulumu, yükseltmesi veya kaldırılması yapılmaz. Gelecekte incelenmiş lock veya bildirim dosyası dağıtım envanterine açıkça eklenmelidir. İsteğe bağlı MCP bağımlılık güvenliği, stdio uyumluluğu ve hak kabulü ayrı kapılardır.


İsteğe bağlı MCP kaynak lock ve bildirim envanteri yalnız bakım içindir; runtime dağıtımı açık iki dosyalık izin listesi olarak kalır, hedef bağımlılıklar otomatik değiştirilmez.
