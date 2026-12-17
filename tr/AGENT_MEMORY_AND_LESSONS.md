# Ajan Kolektif Hafiza — Dersler ve Bilinen Sorunlar

> Bu dosya Ajan Governance OS Kolektif Hafiza sisteminin parcasidir.
> Ajanlar oturum basinda bu dosyayi okumali ve yeni dersler kesfedildikce guncellemelidir.
> Burada kayitli bir hatayi asla tekrarlama.

---

## Bilinen Sorunlar ve Cozumleri

<!-- Gelistirme sirasinda karsilasilan sorunlari ve dogrulanmis cozumlerini kaydet. -->
<!-- Format: ### Sorun Basligi -->
<!-- - **Baglan:** Ne zaman/nerede olusuyor -->
<!-- - **Kok Neden:** Neden oluyor -->
<!-- - **Cozum:** Dogrulanmis duzeltme -->
<!-- - **Kesfedilme Tarihi:** YYYY-MM-DD -->

_Henuz sorun kaydedilmedi._

---

## Kacinilmasi Gereken Anti-Kaliplar

<!-- Sorunlara neden olan ve tekrarlanmamasi gereken kaliplari kaydet. -->
<!-- Format: ### Anti-Kalip Adi -->
<!-- - **Tanim:** Nedir -->
<!-- - **Neden Basarisiz:** Gozlenen hata modu -->
<!-- - **Dogru Yaklasim:** Bunun yerine ne yapilmali -->

_Henuz anti-kalip kaydedilmedi._

---

## Kesfedilen Bagimliliklar

<!-- Calisma sirasinda kesfedilen runtime, build veya entegrasyon bagimliligini kaydet. -->
<!-- Format: ### Bagimlilik Adi -->
<!-- - **Tur:** Runtime / Build / Dev / Entegrasyon -->
<!-- - **Versiyon Kisiti:** ornegin >=2.0, ~3.1 -->
<!-- - **Neden Gerekli:** Bu bagimliligin var olma nedeni -->
<!-- - **Kesfedilme:** YYYY-MM-DD -->

_Henuz bagimlilik kaydedilmedi._


## Güven ve güncellik

Hafıza güveni: sahip kararlarını, kaynak destekli gözlemleri, dersleri ve güvenilmeyen ipuçlarını ayrı sınıflandır. Eski/çelişkili girdi inceleme ister; hafıza yetki vermez. Gizli bilgi veya doğrulanmamış icra iddiası saklama.

Ön kontrol listesi kurulum kanıtı değildir; çakışma yedekleri tam geri alma değildir. Kurtarmada güncel baytları koru.

Doğrulanmış çakışma yedeği manifesti ve bayt aktarımı tam çalışma alanı snapshot'ı oluşturmaz; yedeği koru ve eksik aktarımları incele.

Dosya envanteri bayt snapshot'ı değildir; eksik çıktı veya geri yüklenen baytları metadata ya da atomik rollback kanıtı sayma.

Kısmi POSIX izin/mtime geri yüklemesi tam metadata veya atomik rollback değildir; açık bayrak ve eşleşen sahip/grup kimliği kullan, kaynak veya yerel tarball test tanımını icra edilmiş kabul sayma.

Tarihsel VSIX dosya adı güncel artifact kanıtı değildir; gerçek arşiv kimliğini incele ve dağıtılan baytları doğrulanmış derlemeyle karşılaştır.

Eşleşen ağaçlar eşleşen commit kimliğini kanıtlamaz; entegrasyon öncesinde kaynak ve taban ref'lerini kesin kimliklerine bağla.

Boş devir test çizelgesini doğrulanmış sayma; çelişkili veya yinelenen test kimlikleri inceleme gerektirir.

Anahtarsız receipt hash'i yeniden hesaplanabilir; hash eşitliğini geçerli beyan veya doğrulanmış kanıt sanma.

VERIFIED beyanı, kapanış iddiasında aynı beyan edilen güncel kaynağa bağlı FAILED/BLOCKED kanıtını gizlememeli; çelişkiyi incele.

Çakışma yedekleri etkin kullanıcı lisansını korumaz. Farklı kullanıcı veya ürüne özgü lisans belgesini değiştirme; tam UAOS bildirim baytlarını karşılaştır.


Ders: isteğe bağlı bağımlılıkların recursive kopyalanması üretilmiş artifaktları sızdırabilir; gerçek kirli kaynak paketlerini test et ve hedefin yönettiği dosyaları koru.


Upstream düzeltilmiş sürüm açıklaması ile npm audit raporu çelişebilir. İkisini de koru, gerçek kilitli çalışma zamanını doğrula ve risk azaltmadan bağımsız güvenlik onayı çıkarma.
