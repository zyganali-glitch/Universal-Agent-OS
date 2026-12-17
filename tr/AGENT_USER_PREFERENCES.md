# Ajan Kolektif Hafiza — Kullanici Tercihleri

> Bu dosya Ajan Governance OS Kolektif Hafiza sisteminin parcasidir.
> Ajanlar oturum basinda bu dosyayi okumali ve kullanicinin calisma tarziyla uyum saglamalidir.
> Kullanici yeni tercihler ifade ettiginde veya ajan davranisini duzelttiginde bu dosyayi guncelle.

---

## Iletisim Tarzi

<!-- Kullanicinin ajandan nasil iletisim kurmasi tercih ettigini belgele. -->
<!-- Ornekler: -->
<!-- - Ton: resmi / samimi / mentor -->
<!-- - Ayrintilandirma: oz / ayrintili / dengeli -->
<!-- - Dil: Ingilizce / Turkce / vb. -->
<!-- - Aciklamalar: her zaman acikla / sadece sorulunca / minimal -->

_Henuz iletisim tercihi kaydedilmedi._

---

## Kod Tarzi Tercihleri

<!-- Kullanicinin kod tarzi tercihlerini belgele. -->
<!-- Ornekler: -->
<!-- - Adlandirma: camelCase / snake_case / PascalCase -->
<!-- - Yorumlar: kapsamli / minimal / sadece docstring -->
<!-- - Dosya organizasyonu: ozellik-bazli / katman-bazli -->
<!-- - Bicimlendirme: belirli linter/formatter yaplandirmalari -->
<!-- - Tercih edilen kutuphane veya framework'ler -->

_Henuz kod tarzi tercihi kaydedilmedi._

---

## Inceleme Tercihleri

<!-- Kullanicinin kod inceleme ve degisiklik onerisi tercihlerini belgele. -->
<!-- Ornekler: -->
<!-- - Inceleme kapsami: tam diff / sadece ozet / dosya-dosya -->
<!-- - Degisiklik boyutu: kucuk PR'lar / buyuk toplu isler -->
<!-- - Test beklentileri: her degisiklikte test / kilometre tasinlarinda test -->
<!-- - Dokumantasyon: her degisiklikte guncelle / toplu guncelleme -->

_Henuz inceleme tercihi kaydedilmedi._

---

## Oncelik Kurallari

<!-- Kullanicinin oncelik kurallari ve karar alma tercihlerini belgele. -->
<!-- Ornekler: -->
<!-- - Hiz vs. kalite odunu -->
<!-- - Ozellik onceliklendirme -->
<!-- - Teknik borc toleransi -->
<!-- - Risk istahi: tutucu / ilimli / agresif -->
<!-- - Tercih edilen calisma saatleri veya yanit sureleri -->

_Henuz oncelik kurali kaydedilmedi._


## Güven ve güncellik

Yalnız güncel, sahibine atfedilebilir karar kapsam yetkisi verir; tercihler, önerilen varsayılanlar ve eski kararlar güncel yetki değildir. Çelişkili/süresi dolmuş kararı yeniden doğrula; önemli çözümlenmemiş soruyu tek tek sor.

Kurtarmada açık hedef ve incelenmiş yedek hash'i iste; önizleme sonraki yazma yetkisi vermez.

Aktarımdan önce bütün yedek manifestini incele ve açıkça yeni hedef seç; eksik aktarımı başarı sayma.

Açık snapshot hedefi seç ve yerel hash'i sakla; snapshot'ı yükleme veya yerinde değiştirme yetkisi varsayma.

Orijinal POSIX erişim izinlerini geri yüklemeden açık rıza iste; üst dizini ve yedeği özel tut, yerel kimlik metadata'sını yükleme, canlı çalışma alanını değiştirme rızası varsayma.

Çevrimdışı kullanıcıyı yalnız en yeni depo dosya adına değil, istediği sürümün doğrulanmış yayın dosyasına yönlendir; kaynak veya arşiv incelemesinden yayın sonucu çıkarma.

Özel proje plan kayıtlarını dağıtılan ürünlerden ve üretim geçmişinden uzak tut; kaynak entegrasyonu ve yayın kendi ayrı onaylarını gerektirir.

Ajan devirlerinde benzersiz test kimliklerini ve görünür eksik kanıtı koru; projeksiyondan kabul veya yetki çıkarma.

Receipt uzlaştırmasını ihtiyatlı tut: bozuk veya çelişkili beyanlar inceleme gerektirir, icra veya yayın izni vermez.

Çelişkili kapanış kanıtını görünür tut; başarılı beyanı sessizce seçme veya bağımsız kabul verme.

Proje sahibinin lisans seçimini koru. Yeniden lisanslama, çakışan ürün bildiriminin üzerine yazma veya eski yedeği yerinde geri yükleme rızası çıkarma; ayrı konuma kurtar.


Hedefe ait MCP bağımlılıkları ve özel dosyaları koru; açıkça listelenen çalışma zamanı dosyaları dışında otomatik silme veya değiştirme yapma.


Yükseltmelerde kullanıcının yönettiği MCP lock dosyalarını ve kurulu bağımlılıkları olduğu gibi koru; engine koşullarını ve çözülmemiş güvenlik bulgularını açıkla.
