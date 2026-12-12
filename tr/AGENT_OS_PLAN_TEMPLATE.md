# UNIVERSAL AGENT OS - GLOBAL PLAN VE GOREV TAKIP CIZELGESI (SABLON)

Bu şablon self-contained'dir.
Her yeni platformda (Web, Mobil, Oyun, Gömülü vb.) ve her yeni özellik talebinde is-özel (task-specific) plan dosyası üretmek için mecburi olarak kullanılır. Ajanların plan dışında kod üretmesi kesinlikle kilitlenmiştir (Zero-Leak Lock).

---

## 0) Belge Kimliği (Phase 0 Sonucu)

- Plan dosya adı: `{{PLAN_FILENAME}}`
- Aktif plan yolu: `plans/{{PLAN_FILENAME}}`
- Tamamlanan plan arşiv yolu: `plans/completed/{{PLAN_FILENAME}}`
- Plan ID: `{{PLAN_ID}}`
- Proje Hedef Platformu: `{{WEB | MOBILE (IOS/ANDROID) | GAME (UNITY/UNREAL) | API | DATA }}`
- Son güncelleme: `{{YYYY-MM-DD HH:mm TZ}}`
- Plan sahibi (owner): `{{OWNER_AGENT_OR_TEAM}}`
- Aktif durum: `{{PLANNING|IN_PROGRESS|HARDENING|CLOSURE|DONE|BLOCKED}}`
- **Ajan Başlangıç Hafızaları (BU DOSYALARLA CONTEXT YÜKLEMEDEN KODA BAŞLAMAK YASAKTIR!):**
  1. Hata/Ders Mayın Tarlası: `AGENT_MEMORY_AND_LESSONS.md`
  2. Mimari Karakter: `AGENT_ARCHITECTURE_AND_PATTERNS.md`
  3. Dış API ve Env Bağlantıları: `AGENT_ENVIRONMENT_AND_API.md`
  4. Kullanıcı Tarzı (Preferences): `AGENT_USER_PREFERENCES.md` (Kullanıcının sana emrettiği ve alıştığı iletişim/kod üslubunu ASLA bozma!)

### 0.1) Master Integrity Lock (IL) Registry — Pazarlık Edilemez

Bu bölüm, Ajanların sonsuz döngüye düşmesini ve plan içi tutarsızlıkları ("leak") engellemek için evrensel zorunlu kuralları tanımlar. Kural ihlali etkilenen kapsamı `BLOCKED` yapar; ortak veya faz düzeyindeki ihlal etkilenen kapsamın tamamını durdurur.

- **IL-01** Tek Gerçek Kaynağı (Görev Tablosu)
- **IL-02** Atomik güncellemeler
- **IL-03** Kademeli kapatma kilidi
- **IL-04** Tarih bütünlüğü
- **IL-05** Gate kapatma kilidi
- **IL-06** Header/görev senkronizasyonu
- **IL-07** Keşfedilen iş bloklama
- **IL-08** Canlı görev tablosu işlemi
- **IL-09** Durum geri alma protokolü
- **IL-10** Çapraz tablo tutarlılık denetimi
- **IL-11** Otomatik doğrulama ve sonraki aşama bildirimi
- **IL-12** Triple-Sync Lock
- **IL-13** Canlı Dokümantasyon Kilidi (Live-Docs Sync)
- **IL-14** Adaptör Güncellik Kilidi
- **IL-15** Ana Yol Haritası ve Kodlama Kilidi
- **IL-16** Sürekli Senkronizasyon ve Kolektif Hafıza Kilidi
- **IL-17** Anlık Görüntü Kilidi (Snapshot Lock)

### Yetkili güvenli paket sözleşmesi
- **Paket kapsamı:** Sahibin ve aktif planın açıkça yetkilendirdiği en büyük güvenli ardışık paketi kullan: normalde aynı fazda 4-5 uyumlu görev, paket başına en fazla 5; ardışık tur sayısını sahibi ve aktif plan belirler (varsayılan iki, tur başına en fazla 3 görev). Gerekçeli küçük paket veya tek tur geçerlidir; yapay görev, kapsam genişletme, ek tur veya faz kapısı atlama yoktur. Düzenlemeden önce görev ID'lerini, bağımlılıkları, allowlist'i, tur sınırlarını ve gerekli onayları kaydet. Paket büyüklüğü eşzamanlı çalışma izni değildir.
- **İcra yetkisi:** Uygulama niyeti yoksa veya belirsizse varsayılan incelemedir. Açık yetkili uygulama KOD-DEGISIKLIGI modunu seçer; Phase-0, IL-15, IL-17 ve gerekli onaylar sağlandığında kapsam içinde gerçek kod/yapılandırma/test/belge değişikliği yap. Mevcut kararları ve onayları yeniden kullan; yeni mülakat veya mikro-onay dayatma. QA/inceleme ve prompt üretimi ayrıca yetkilendirilmedikçe değişiklik yapmaz. Salt-okunur araç veya destekçi, yürütücüyü salt-okunur yapmaz ve yazma yetkisi veremez.
- **Güvenli duruş:** Eksik izin/onay, güvensiz veya geri döndürülemez iş, eski/çelişkili durum, başarısız zorunlu gate, çözülmemiş bağımlılık veya kapsam ihlalinde etkilenen işlem için STOP uygula. Yalnızca önkoşulları ve güvenliği etkilenmeyen, açıkça yetkili bağımsız işlere devam et; engeli ve NOT_RUN kanıtını kaydet. Ortak veya faz düzeyindeki engel etkilenen kapsamın tamamını durdurur. Gerçek gate'leri veya sahibin zorunlu tur sınırlarını atlama.
- **Kanıt ve sahiplik:** Paylaşılan durum için tek sorumlu yazar; ayrı yazma kapsamı açıkça atanmadıkça destekçi roller salt-okunurdur ve fallback-to-sequential geçerlidir. Bağımlılık sırasıyla ilerle; görev başına kanıt, test, canlı çizelge/belge güncellemelerini kaydet; mutabık kalınan her turda checkpoint oluştur. Aday teslim bağımsız kabul değildir. Bağımsız QA gerektiğinde yürütücü olmayan ayrı denetçi tüm paketi inceler veya duruma göre bütün fazı değerlendirir; öz-onay, uydurma alt ajan, gerekli gate veya onaylar açıkken DONE/PASS yoktur. NOT_RUN, PASS değildir. Her yetkili turda uygulama, odaklı testler, mimari/regresyon incelemesi ve kapsam içi onarımları birlikte yürüt. Bağımsız QA normalde bütünsel faz kapanışında yapılır; gerçek güvenlik, yetki, kritik mimari, engelleyici bağımlılık veya açıkça zorunlu onay kapılarında daha erken uygulanır. Her görev veya turdan sonra ayrı bağımsız QA duruşu dayatma. Bekleyen bağımsız kabul, bağımlı veya güvensiz işi engeller; etkilenmeyen yetkili görevleri engellemez. NOT_RUN nedenini kaydet; önkoşul değişmedikçe aynı ortam engelli kontrolleri tekrarlama.
- **IL-15 plan hazırlığı:** Phase-0 sonrasında projeye özel global plan şablonunu ve Plan Oluşturma Planını (Master Roadmap) oluştur. Gerekli TÜM alt planlar kodlamadan önce hazırlanıp önceliklendirilmelidir: her taslak orantılı ama yeterli derinlikte gereksinimleri, kapsamı, bağımlılıkları, riskleri, onayları, görevleri, kabul ölçütlerini ve test/kanıt stratejisini kapsar. Yalnız başlık listesi veya yer tutucu taslak değildir. Sonraki ayrıntılandırma zaten yeterli olan planları icra öncesinde güçlendirir; keşfedilen yeni iş icradan önce ana yol haritasına ve etkilenen plana geri bağlanır. Fast-Track, IL-15, IL-16 veya IL-17'yi kaldıramaz.
- **IL-17 snapshot:** Her yeni faz veya alt yürütme planı öncesinde mevcut durumun geri yüklenebilir snapshot'ını veya commit'ini al; kaydedilmemiş/yayımlanmamış kullanıcı değişikliklerini koru, başlangıç durumunu tanımla ve güvenli geri dönüş yolunu doğrula. Yıkıcı reset veya üzerine yazmayı bunun yerine kullanma. Snapshot kanıtı yoksa etkilenen icra bekler.

İcra öncesinde kaydet: `{{BATCH_ID / TASK_IDS / ROUND_BOUNDARIES / ALLOWLIST / APPROVALS / SNAPSHOT_REF / QA_REQUIREMENTS}}`.

## 1) Universal Mutabakat Çıktısı (Phase 0)

Ajan, proje başında Mentor olarak kullanıcıyla mülakat yapar ve aldığı sonuçları buraya kaydeder.
- **İletişim Tonu:** `{{Resmi / Mentor / Rehber}}`
- **Nihai Platform:** `{{Browser / App Store / Desktop / Embedded}}`
- **Mimari Strateji:** `{{Monolith / Microservices / Native / PWA / Engine-Specific}}`
- **Auth/Billing İhtiyacı:** `{{Erken Aşama Dahiliyeti / Yok}}`
- **QA Katılığı (Gates):** `{{Saf Askeri QA / Prototip Esnekliği}}`

---

## 2) Sifir-Kod-Kaybi ve Evrensel Güvenlik Protokolü (Zero-Leak Protocol)
1. **Additive-First (Önce Ekleme) ve Ayırt Edici İsimlendirme:** Eski sistemleri silip atmak yerine modüler yeni sistemlerle delegasyon kur. Dosyalar büyüyorsa monolith'i şişirme, yeni dosya yarat. Yeni açılan dosyalar spesifik ve benzersiz isimlere sahip olmalıdır (Örn: `auth_token_validator.ts` — `utils.js` veya `helpers.ts` gibi tembel isimlendirmeler yasaktır).
4. **Zombi Kod Yasağı (Zero-Zombie-Code):** Refactoring (yeniden yazım) işlemleri tertemiz olmalıdır. Yeni fonksiyon yazıldığında, eski ölü kodlar ve kullanılmayan importlar aynı commit içinde MUTLAKA silinmelidir. Arkada yetim/zombi kod bırakılamaz.
5. **Kesinti-Korumalı Düzenleme (Truncation-Safe):** Büyük dosyalarda çalışırken, çıktı limitine takılıp dosyanın yarısının silinmesine (truncation) sebep olunursa, işlem anında geri alınmalı (revert) ve bölgesel (chunked) değişiklik araçları kullanılmalıdır.
2. **Kör İşlem Yasağı:** Projenin dosya yapısını `ls` veya `view_file` gibi okuma toolları ile fiziken görmeden "Böyle bir dosya olmalı" felsefesiyle kod önermek ajana yasaklanmıştır.
3. **Dinamik Rol Paritesi (Multi-Role Audit):** Her kod önerisi sadece bir Back-End geliştirici gözüyle değil; Siber Güvenlikçi, Evrensel QA ve Ajanın projenin doğasına göre (Phase-0'da) *bizzat kendi zekasıyla ürettiği* **Sektör-Özel 5 Farklı Profil** penceresinden geçirilmek ZORUNDADIR (Örn: Proje Medikal Uygulama ise Sağlık Verisi Uzmanı; Oyun ise 10 Yaş Çocuk rolü şablona Ajan tarafından eklenir).

---

## 3) Scope Lock, Allowlist, Denylist

### 3.1 Scope Lock (Kapsam Kilidi)
- Kapsam içi: `{{tanım}}`
- Kapsam dışı: `{{tanım - ajan bu sınıra dokunamaz}}`

### 3.2 Allowlist (Gözetimli Dosyalar)
- `{{izole_modul_1.ts}}`
- `{{spesifik_ui_component_2.js}}`

---

## 4) Evrensel Selftest Topolojisi

Her özellik, bulunduğu platforma uygun olarak self-teste tabidir.
| Platform Modülü | Test Paketi / Alanı | Zorunlu Minimum (Smoke) | Durum |
|---|---|---|---|
| `{{Web Frontend}}` | Component/DOM Test | i18n, responsive, a11y | `{{READY/NA}}` |
| `{{Platform Hedefi Kontrolü}}` | Phase-0 Kararı | Hedeflenen platformlarda kusursuzluk (Örn: Mobil oyunda taşma testi). Değilse N/A | `{{READY/NA}}` |
| `{{Game Engine}}` | Collision/Entity | Memory Leak, Physics | `{{READY/NA}}` |
| `{{Backend/API}}` | Route/Controller | Auth/Token, Payload | `{{READY/NA}}` |

---

## 5) Mikro-Faz İş Backlogu (Universal Registry)

| İş ID | Görev (Cerrahi) | Durum | Ajan | Tarih | Kanıt/Not |
|---|---|---|---|---|---|
| `{{W-01}}` | `{{kod hedefi}}` | `{{PENDING|IN_PROGRESS|DONE}}` | `{{name}}`| `{{date}}` | `{{...}}` |
| `{{W-D1}}` | `[DISCOVERED] {{yeni sorun}}` | `{{PENDING|...}}` | `{{name}}`| `{{date}}` | `{{...}}` |

---

## 6) Görev Takip Çizelgesi (TEK RESMİ KAYNAK)

> [!CAUTION]
> **IL-08/13 CANLI ÇİZELGE VE README KİLİDİ:** Görev takip tablosundaki hiçbir adım, anlık olarak ajan tarafından `IN_PROGRESS` (Devam Ediyor) veya `DONE` (Bitti) durumuna getirilmeden (ve yanındaki kanıtlar yazılmadan) kod COMMIT edilemez veya diğer mikro faza geçilemez! Ajanın sadece kod üretmesi yetmez; her ufak değişikliği anlık (Live-State) olarak bu tabloya ve yaşattığı şablon belgelerine İŞLEMESİ ZORUNLUDUR!
> **DİKKAT:** Görev kapatırken "Bu yaptığım mimari, kurulum veya özellik değişikliği projenin ana vitrini olan **`README.md`** dosyasını etkiliyor mu?" diye KONTROL EDİLECEK. Etkiliyorsa `README.md` de o an güncellenmeden o görev asla KAPANAMAZ!

| Adım | Açıklama | Durum | Üst ID | Ajan | Başlangıç | Tamamlanma | Notlar(Kanıt) |
|---|---|---|---|---|---|---|---|
| `1.1` | `{{Adım adımı detay}}` | `{{BEKLEMEDE/DEVAM/TAMAMLANDI/BLOKE}}` | `-` | `{{Bot}}` | `-` | `-` | `{{Kanıt}}` |
| `1.D1`| `[DISCOVERED] {{Sorun Fix}}` | `{{BEKLEMEDE}}` | `1.1` | `{{Bot}}` | `-` | `-` | `{{...}}` |

---

## 7) Evrensel Gate (Kapı) Doğrulama Matrisi

| Gate Tipi | Kapsam | Komut / Manuel Denetim | Beklenen | Sonuç | Kanıt (Log) |
|---|---|---|---|---|---|
| **Platform Smoke**| Uygulamanın veya Oyunun çökmeden açılması | `{{run_command / build vb}}` | PASS | `{{...}}` | `{{...}}` |
| **No-UI-Regression**| Karanlık/Aydınlık mod, Mobil ekran taşması, i18n dilleri | `{{Görsel test veya lint}}` | PASS | `{{...}}` | `{{...}}` |
| **Integrity-Lock**| IL-01..11 İçi Plan Tutarlılığı ve Tarih doğruluğu | Plan Parity Check | PASS | `{{...}}` | `{{...}}` |
| **Triple-Sync** | Local, Repo (GitHub vb.) ve Live Platform Deployment paritesi | `git/deploy logları` | PASS | `{{...}}` | `{{...}}` |
| **[{{Ajanın Projeye Göre Üreteceği Dinamik Gate 1}}]**| `{{Sektöre Özel Gate Amacı}}` | `{{Sektöre Özel Denetim Komutu}}` | PASS | `{{...}}` | `{{...}}` |
| **[{{Ajanın Projeye Göre Üreteceği Dinamik Gate 2}}]**| `{{Sektöre Özel Gate Amacı}}` | `{{Sektöre Özel Denetim Komutu}}` | PASS | `{{...}}` | `{{...}}` |

> **AJAN İNİSİYATİFİ:** Yukarıdaki köşeli parantezli boş Gate'ler, Ajan tarafından projenin doğasına (Oyun mu, Fintek mi?) tam uyumlu olacak şekilde, şablon ilk projeye kurulurken baştan yaratılır. Hiçbir ekstra güvenlik Gate'i atlanamaz.

---

## 8) Token Limiti ve Checkpoint Devir (Handoff)
Eğer Ajan token sınırına yaklaşırsa veya görevi başkasına/yarına bırakacaksa şu bloğu yazar:

```markdown
## CHECKPOINT - DEVİR
- Son Tamamlanan Mikro-Adım: {{phase.step}}
- Durum: {{TAMAMLANDI|DEVAM|BLOKE}}
- Sonraki Mikro-Adım: {{phase.step}}
- Kritik Kanıt/Gate Sonucu: {{PASS/FAIL/NOT_RUN}}
```
