# GYS 657 — Soru Üretim, Biçimlendirme ve İnceleme Rehberi (30 Kasım 2025 ÖDSGM Standardı)

> **Güncel kurallar: [GYS-KURALLAR.md](GYS-KURALLAR.md).** Bu belge ayrıntı, örnek ve geçmiş için durur. Çelişkide GYS-KURALLAR.md geçerlidir.

> **Kapsam:** Bu rehber; `gys.657.com.tr` soru bankasına sıfırdan soru üreten, bir kanun maddesinden çıkabilecek **tüm** soruları çıkaran, birden fazla maddeyi birleştirerek çapraz soru kuran ve yerel inceleme stüdyosundan (`local-inceleme/`) gönderilen soruları denetleyen tüm yapay zekâ ajanları için bağlayıcı standarttır.

---

## Soru kökü ve seçenekler

Dayanağı bir kez yazın. Kurumu, işlemi veya ölçülen koşulu soru cümlesinin içine yerleştirin. Madde başlığını parantezde tekrarlamayın ve listeyi açan “görevleri şunlardır” gibi ifadeleri tırnak içinde köke taşımayın.

> 1 sayılı Cumhurbaşkanlığı Teşkilatı Hakkında Cumhurbaşkanlığı Kararnamesi m.8 hükmüne göre, aşağıdakilerden hangisi **Personel ve Prensipler Genel Müdürlüğünün görevleri** arasında yer alır?

Olumsuz kökte aynı seçenek türünü koruyun ve “yer almaz” ifadesini görünür kılın. Önermeli sorularda açıklamayı öncül öncül yazın. Süre sorularında süreyi başlatan olayı, boşluklu sorularda eksik ifadenin bağlamını verin.

Soru Stüdyosu, depodaki 2023 ve 2025 çıkmış sorularından otomatik olarak saptanan kök kalıplarının sayılarını ve özgün yazım örneklerini gösterir. Kalıplar örtüşebilir. Kamuya açık stüdyoda taslak, testteki soru biçiminde önizlenebilir. Yerel inceleme ekranı aynı yazım denetimlerini kullanır.

## 1. Mutlak Kaynak Kuralı: Yalnızca `mevzuat.gov.tr`

1. **Tek geçerli mevzuat kaynağı:** Kanun, Cumhurbaşkanlığı Kararnamesi, Tüzük ve Yönetmeliklere dayanan her soru, şık, açıklama ve alıntıda **yalnızca `https://www.mevzuat.gov.tr/`** üzerindeki yürürlükteki resmî metin esas alınır. *(Yalnız Adalet Bakanlığı genelgeleri gibi mevzuat.gov.tr'de yer almayan idari düzenlemelerde resmî `*.adalet.gov.tr` metinleri kullanılır.)*
2. **Yasaklı kaynaklar:** Dershane notları, forumlar, bloglar, ikinci el özetler, güncelliği doğrulanmamış eski çıkmış soru anahtarları ve modelin ezberindeki eski bilgiler **asla kaynak sayılamaz**.
3. **Canlı doğrulama zorunluluğu:** Her soru yazılmadan veya onaylanmadan önce ilgili mevzuat maddesi `mevzuat.gov.tr` (`MevzuatNo` + `MevzuatTur` + `MevzuatTertip`) üzerinden çekilip okunur; yürürlükten kalkmış (*mülga*), Anayasa Mahkemesince iptal edilmiş veya sonradan değiştirilmiş hükümler **kesinlikle doğru cevap yapılmaz**.
4. **İzlenebilir alanlar:** Her mevzuat sorusunda şu dört alan eksiksiz doldurulur:
   - `madde`: İnsan okur dayanak (ör. `"657 s.K. m. 125/E"`)
   - `maddeler`: Yapılandırılmış değişiklik tarama dizisi (`[{ "kanun": "657", "madde": "125", "fikra": "E" }]`) — çok maddeli sorularda atıf yapılan **her madde** ayrı nesne olarak yazılır (`scripts/gys-madde-etki.mjs` ile uyumludur).
   - `kaynak`: Doğrudan `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=...` adresi.
   - `mevzuatAlinti`: İlgili fıkranın `mevzuat.gov.tr` üzerindeki değiştirilmemiş yürürlükteki metni (kelime kelimesine alıntı).

---

## 2. 30 Kasım 2025 ÖDSGM Sınav Kitapçıkları Analizi (Ampirik Taban)

ÖDSGM tarafından yayımlanan **30 Kasım 2025 Adalet Bakanlığı Personeli Görevde Yükselme ve Unvan Değişikliği Yazılı Sınavı** kitapçıkları (`10 GYS + 12 ÜDS` grubundan tekilleştirilmiş **529 soru**, bunların **158'i GYS ortak/alan sorusu** ve `4_GRUP_YAZI_ISLERI_MUDURU_A.pdf` tipografi incelemesi) incelenerek 10 temel resmî soru kalıbı tespit edilmiştir:

| # | ÖDSGM Soru Kalıbı | 2025 Verisi (GYS/Genel) | Temel İşlev ve Ölçme Hedefi |
| --- | --- | --- | --- |
| 1 | **Olumsuz Hüküm ("... ile ilgili aşağıdakilerden hangisi __yanlıştır__?")** | 35 / 48 | Bir maddenin/kurumun 4 doğru hükmünü sunup **1 bozulmuş hükmü** yakalatma (en baskın GYS kalıbı). |
| 2 | **Kapsam Dışı / Olumsuz Sayma ("... arasında __sayılmamıştır__?", "... biri __değildir__?", "... __yer almaz__?")** | 23+ | Kanundaki tahdidi (sınırlı) liste veya görevlerden **listede olmayan** unsuru ayırt etme. |
| 3 | **Kapsam İçi / Olumlu Sayma ve Birim Eşleştirme ("... arasında sayılmıştır?", "... hangi hizmet birimine aittir?")** | 12+ | Bir görev/yetkiyi veya kuralı doğru madde, kurul ya da birime bağlama. |
| 4 | **Doğru Hüküm Seçimi ("... ile ilgili aşağıdakilerden hangisi doğrudur?")** | 5 / 9 | 4 simetrik bozulmuş şık arasından kanun lafzına birebir uyan tek doğru hükmü seçtirme. |
| 5 | **Roman Rakamlı Kombinasyon ("I–II–III–IV ... hangisi/hangileri doğrudur?" veya "__yanlıştır__?")** | 21 | Birden fazla yargı veya kurumu tek soruda birleştirip (`I ve III`, `II ve IV`) ezberi kırma. |
| 6 | **Doğru / Yanlış Sıralama ("I–II–III yargıları (D)/(Y) sıralaması hangisidir?")** | 2025 GYS örn. `c25-gys7-72` | Üç ayrı fıkra veya hükmü aynı anda D/Y değerlendirtme (`Y D Y`). |
| 7 | **Birden Fazla Boşluklu Hüküm Tamamlama (`- - - -` ... `- - - -` / `__sırasıyla__`)** | 5 (`c25-gys1-44`, `gys3-66`, `gys4-80`...) | Aynı cümledeki 2 (veya 3) kritik kavram/süre/sayıyı birlikte bilmeyi ölçme (ör. `içerir - 15 gün`). |
| 8 | **Tek Boşluklu Hüküm Tamamlama (`- - - -` / "boş bırakılan yere")** | 5 (`c25-gys1-19`, `gys1-52`, `gys2-54`...) | Kesir, ceza alt-üst sınırı, raporlama periyodu veya tarife numarası ölçme. |
| 9 | **Süre, Oran, Sayı ve Alt/Üst Sınır ("__en az__ kaç...", "__en çok__...", "__azami__...", "__en geç__...")** | 14 / 24 | Kesin rakamsal eşikleri, gün/ay/yıl sürelerini ve nisapları ölçme. |
| 10 | **Tanım / Kavram ve Çok Maddeli Çapraz Karşılaştırma** | 6+ | Yasal tanımı kavrama bağlama veya aynı/ilgili kanunun **birden fazla maddesini** tek soruda karşılaştırma. |

---

## 3. Resmî ÖDSGM Tipografi ve Stillendirme Kuralları

`4_GRUP_YAZI_ISLERI_MUDURU_A.pdf` üzerinde yapılan font ve çizgi katmanı (*47 altı çizili vurgu*) incelemesine göre sorularımız **resmiyeti bozmadan** şu üç katmanlı biçimlendirmeyi kullanır (`src/lib/gys-soru-bicim.ts`):

1. **Öncül / Kanun Alıntısı / Roman Rakamlı Satırlar (Normal ağırlık — `400`):**
   - Çok satırlı sorularda soru kökünden önceki tüm satırlar (kanun alıntısı, olay özeti veya `I. / II. / III. / IV.` maddeleri) **normal yazı ağırlığında** gösterilir; altı gereksiz çizilmez.
   - Boşluk doldurma sorularında boşluk işareti resmî ÖDSGM biçimi olan **`- - - -`** (aralıklı 4 kısa çizgi) ile yazılır; `...` veya `_____` kullanılmaz.
   - Madde numarası dayanağı belirtir. Adayın hükmü bağlamına oturtabilmesi için öncülde veya soru kökünde maddenin konusu ve sorulan işlemin ne olduğu yazılır. “Bu karar” gibi ifadeler kullanıldığında hangi karardan söz edildiği öncülde açıkça belirtilir. Konu açıklaması ölçülen cevabı ele vermez.
2. **Soru Kökü (Koyu — `**...**` veya son satır otomatik koyu):**
   - Soruyu soran son cümle koyu (`700`) gösterilir (ör. `**657 sayılı Devlet Memurları Kanunu’na göre, ...**`).
   - Soru kökü içinde kanunun bölüm/konu başlığı tırnak içinde anılıyorsa (`“milletlerarası antlaşmaları uygun bulma”`), bu alıntı öbeği resmî kitapçıktaki gibi normal ağırlıkta bırakılabilir.
3. **Dikkat Çekici / Olumsuz / Sınırlandırıcı İfadeler (Koyu + Altı Çizili — `__...__`):**
   - Adayın okurken gözden kaçırabileceği **olumsuzluk** ve **sınır/sıra** bildiren kritik sözcükler hem veri içine açıkça `__sözcük__` biçiminde yazılabilir hem de `soruMetniHtml()` tarafından soru kökünde otomatik altı çizili (`<u class="gys-vurgu">`) olarak işlenir:
     - Olumsuz soru sonları: `__değildir?__`, `__yanlıştır?__`, `__sayılmamıştır?__`, `__yer almaz?__`, `__verilmemiştir?__`, `__bulunmaz?__`, `__olamaz?__`, `__yoktur?__`, `__söylenemez?__`, `__ilişkilendirilemez?__`, `__kurulamaz?__`, `__verilemez?__`, `__edilemez?__`, `__yapılamaz?__`
     - Sıfat/zarf sınır belirteçleri: `__en az__`, `__en çok__`, `__en fazla__`, `__en geç__`, `__azami__`, `__asgari__`, `__sırasıyla__`, `__yalnızca__`, `__hariç__`
4. **Resmîyet Yasakları (Asla Kullanılmaz):**
   - Emoji, ünlem (`!`), renkli/neon işaretleme, TÜMÜ BÜYÜK HARF bağırması (`YANLIŞTIR`), gayriresmî sohbet dili, **"Hepsi" / "Hiçbiri" / "Yukarıdakilerin hepsi"** şıkları, sonu `:` ile biten yarım kalmış soru cümleleri **kesinlikle yasaktır**.
5. **Madde Numarası / Geçici Madde Ezberine Dayalı Bağlamsız Soru Yasağı:**
   - Hiçbir soru, adayı **madde veya geçici madde numarasını ezbere bilmeye** zorlayamaz. *"X sayılı Kanun m. Geçici Madde 2 hükmüne göre aşağıdaki ifadede boş bırakılan yere hangisi gelmelidir?"* deyip devamında konusu belirsiz kırpılmış bir alıntı (`“Kararın Resmî Gazete’de yayımlanmasından başlayarak [___] sonra”`) vermek **kesinlikle yasaktır**; çünkü aday *"hangi karar, hangi geçiş hükmü, hangi yargılama/işlem?"* sorularının cevabını Geçici Madde 2'nin başlığını ezbere bilmeden anlayamaz.
   - Her soruda **hukuki konu, işlem, merci ve bağlam** soru metninin içinde (cevabı ele vermeden) açıkça yazmalıdır. Tarihî geçiş hükümleri (`Geçici Madde`) yürürlükteki kalıcı kurallar yerine kör boşluk doldurma sorusu yapılamaz; sınav kapsamıyla doğrudan ilgili ve güncel bir geçici madde sorulacaksa dahi hükmün ne hakkında olduğu soru kökünde/öncülünde eksiksiz anlatılır.

---

## 4. Kanun Maddesinden Tüm Soruları Çıkarma ve Çok Maddeli Üretim Metodolojisi

Kullanıcı aksini belirtmedikçe bir kanundan veya bölümden soru üretilirken yüzeysel birkaç soru değil, **kanundan çıkarılabilecek tüm soruların tüketilmesi** hedeflenir:

### A. Tek Madde Tam Tarama Matrisi (Exhaustive Extraction)
Her kanun maddesi okunduğunda şu 7 boyutun her biri için ayrı soru potansiyeli denetlenir:
1. **Tanım ve İlke:** Madde yeni bir hukuki kavram tanımlıyorsa → *"şeklinde tanımlanmıştır?"*
2. **Sayılar / Süreler / Nisaplar:** Madde içinde geçen her gün, ay, yıl, saat, oran (`2/3`, `3/4`), yaş veya miktar → *Süre/sayı sorusu* veya *tek/çoklu boşluklu soru*.
3. **Yetkili Merci / Makam / Görev Dağılımı:** *"Kim karar verir / onaylar / atar / denetler?"* → Tekil merci veya *"hangisinin görevlerindendir?"*.
4. **Sayılanlar / Tahdidi Bent Listeleri `(a), (b), (c)...`:**
   - Bent sayısı $\ge 5$ ise: **`__sayılmamıştır?__` / `biri __değildir?__`** (komşu maddeden gerçekçi çeldirici ile) VE **`sayılmıştır?`** (çoklu `dogru[]` havuzu ile) ayrı ayrı üretilir.
   - Bentler karmaşık şartlar içeriyorsa: **`I, II, III, IV ... hangisi/hangileri doğrudur?`** veya **`__yanlıştır?__`** üretilir.
5. **İstisnalar, Şartlar ve Sınırlar (*"ancak", "hariç", "müstesna", "şartıyla"*):** Çoğu sınav tuzağı buradadır; istisna ters çevrilerek **`hangisi __yanlıştır?__`** şıkkı veya **`__hariç__`** vurgulu kök kurulur.
6. **Usul ve Şekil Şartı (*yazılılık, imzalı dilekçe, tebliğ biçimi, süre başlangıcı*):** Sürenin nereden başladığı (*tebliğden / öğrenmeden / ilandan itibaren*) özellikle çeldirici yapılır.
7. **Birden Fazla Boşluk Taşıyan Kilit Cümleler:** Aynı cümlede iki kritik veri varsa (ör. bir fiil + bir süre: *`içerir - 15 gün`* ya da iki süre: *`bir - iki`*) → **`- - - -` … `- - - -` `__sırasıyla__ getirilmelidir?`** sorusu çıkarılır.

### B. Çok Maddeli Çapraz Karşılaştırma Soruları
Aynı kanunun veya ilişkili mevzuatın birden fazla maddesini birleştirerek şu 3 yüksek kaliteli çapraz soru türü üretilir:
1. **Aynı Konunun Farklı Mercileri / Süreleri Karşılaştırması:** Örneğin *2577 İYUK m. 7* (genel dava açma süreleri: 60 / 30 gün) ile *m. 20/A–20/B* (ivedi yargılama: 15 / 10 gün) veya *657 DMK m. 125–127–135* (ceza + zamanaşımı + itiraz).
2. **Farklı Birim / Kurulların Görevlerinin Ayrıştırılması:** Örneğin *1 sayılı CBK m. 45, 46, 52* (bir genel müdürlüğün görevleri içine başka genel müdürlüğün gerçek görevini çeldirici olarak koyma — ÖDSGM 2025 `c25-gys1-36` modeli).
3. **Karma D/Y veya Roman Rakamlı Birleşik Yargılar:** `I.` madde X hükmünden, `II.` madde Y hükmünden, `III.` yönetmelik Z maddesinden alınır ve `maddeler` dizisine üçü birden işlenir.

---

## 5. Gerçekçi Örnekler ve "Neden Böyle Hazırlandı?" Kılavuzu

Aşağıdaki örnekler ajanların soru kalitesini, vurgu yerleştirmesini ve çeldirici simetrisini birebir kavrayabilmesi için hazırlanmıştır. Tüm hukuki veriler `mevzuat.gov.tr` yürürlükteki kanun metinlerine dayanır.

---

### Örnek 1 — Birden Fazla Boşluklu (`- - - -` / kavram + süre) Soru (`__sırasıyla__`)

**JSON Kaydı:**
```json
{
  "id": "ornek-7201-bosluk-01",
  "kanun": "7201",
  "bolum": "7201:tebligat-esaslari",
  "seviye": "orta",
  "madde": "7201 s.K. m. 7/a",
  "maddeler": [{ "kanun": "7201", "madde": "7/a" }],
  "kaynak": "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=7201&MevzuatTur=1&MevzuatTertip=3",
  "mevzuatAlinti": "Elektronik yolla tebligat, muhatabın elektronik adresine ulaştığı tarihi izleyen beşinci günün sonunda yapılmış sayılır.",
  "soru": "Tebligat Kanunu’na göre, elektronik yolla tebligat muhatabın elektronik adresine ulaştığı tarihi izleyen - - - - günün sonunda - - - - sayılır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**",
  "dogru": ["beşinci - yapılmış"],
  "yanlis": [
    "üçüncü - yapılmış",
    "yedinci - yapılmış",
    "beşinci - tebliğ edilmiş",
    "on beşinci - kesinleşmiş"
  ],
  "aciklama": "7201 sayılı Tebligat Kanunu’nun 7/a maddesi gereğince elektronik yolla tebligat, muhatabın elektronik adresine ulaştığı tarihi izleyen beşinci günün sonunda yapılmış sayılır."
}
```

> **Çoklu boşluklu alternatif (kavram + süre çifti örneği, 2577 İYUK m. 20/A):**
> *"2577 sayılı İdari Yargılama Usulü Kanunu’na göre, ivedi yargılama usulünde dava açma süresi - - - - gündür; savunma verme süresi ise - - - - olup bir defaya mahsus en fazla on beş gün uzatılabilir."*
> (`dogru: ["otuz - on beş gün"]`, `yanlis: ["altmış - otuz gün", "otuz - otuz gün", "on beş - on beş gün", "kırk beş - yirmi gün"]`)

**Neden böyle hazırlandı?**
- **Permütasyon mantığı:** İki boşlukta hem gün/sıra (`beşinci`, `üçüncü`, `yedinci`) hem yasal sonuç terimi (`yapılmış`, `tebliğ edilmiş`, `kesinleşmiş`) çaprazlanmıştır. Aday yalnızca "beşinci" kısmını bilse bile doğru terimi seçmek zorundadır.
- **Resmî biçim:** Kanun alıntısı ilk satırda normal ağırlıkta bırakılmış, boşluklar `- - - -` şeklinde verilmiş, soru kökünde `**...**` ve `__sırasıyla__` vurgusu yapılmıştır.
- **Tek doğru zorunluluğu:** Boşluk tamamlama sorularında `dogru` dizisi mutlaka tek elemanlı tutulur; farklı doğru alternatifleri şık anlamını bozacağından eklenmez.

---

### Örnek 2 — Roman Rakamlı "Hangisi / Hangileri Doğrudur?" (Çok Maddeli Çapraz Soru)

**JSON Kaydı:**
```json
{
  "id": "ornek-657-roman-dogru-01",
  "kanun": "657",
  "bolum": "657:disiplin",
  "seviye": "zor",
  "madde": "657 s.K. m. 125, m. 127, m. 135",
  "maddeler": [
    { "kanun": "657", "madde": "125" },
    { "kanun": "657", "madde": "127" },
    { "kanun": "657", "madde": "135" }
  ],
  "kaynak": "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5",
  "mevzuatAlinti": "657 s.K. m. 127: Uyarma, kınama, aylıktan kesme ve kademe ilerlemesinin durdurulması cezalarında bir ay içinde disiplin soruşturmasına başlanmadığı takdirde disiplin cezası verme yetkisi zamanaşımına uğrar. m. 135: İtiraz süresi, kararın ilgiliye tebliği tarihinden itibaren yedi gündür.",
  "soru": "657 sayılı Devlet Memurları Kanunu’na göre disiplin hükümleri ile ilgili;\nI. Uyarma ve kınama cezalarında disiplin soruşturmasına 1 ay içinde başlanmalıdır.\nII. Disiplin cezalarına karşı itiraz süresi kararın tebliğinden itibaren 15 gündür.\nIII. Devlet memurluğundan çıkarma cezası disiplin amirlerinin teklifi üzerine yüksek disiplin kurulunca verilir.\nIV. Tekerrür hâlinde aylıktan kesme cezasının bir üstü kademe ilerlemesinin durdurulmasıdır.\n**numaralanmış ifadelerden hangileri doğrudur?**",
  "dogru": ["I, III ve IV"],
  "yanlis": [
    "I ve II",
    "I ve III",
    "II ve IV",
    "I, II, III ve IV"
  ],
  "aciklama": "657 s.K. m. 127 gereği uyarma ve kınamada soruşturmaya başlama süresi 1 aydır (I doğru). m. 135’e göre itiraz süresi 15 değil 7 gündür (II yanlış). m. 126 gereği memurluktan çıkarma yüksek disiplin kurulunca verilir (III doğru), tekerrürde bir derece ağır ceza uygulanır (IV doğru)."
}
```

**Neden böyle hazırlandı?**
- **Çok maddeli birleşim:** Tek bir maddede kalan yüzeysel bilgi yerine **m. 125, m. 127 ve m. 135** tek soruda karşılaştırılmış ve üç madde de `maddeler` dizisine işlenmiştir. İleride m. 135'teki 7 günlük süre değişirse `gys-madde-etki.mjs` bu soruyu doğrudan yakalar.
- **Güçlü çeldirici (`II`):** Adayların idari başvuru süreleriyle (15 / 30 gün) sık karıştırdığı **7 günlük** itiraz süresi `15 gün` yapılarak bozulmuştur.
- **Okunabilirlik:** Ön maddeler (`I..IV`) normal ağırlıkta alt alta dizilirken, yalnız son soru kökü koyu (`**...**`) gösterilmiştir.

---

### Örnek 3 — Roman Rakamlı "Hangisi / Hangileri __yanlıştır__?"

**JSON Kaydı:**
```json
{
  "id": "ornek-anayasa-roman-yanlis-01",
  "kanun": "anayasa",
  "bolum": "anayasa:temel",
  "seviye": "orta",
  "madde": "Anayasa m. 19, m. 20, m. 21",
  "maddeler": [
    { "kanun": "anayasa", "madde": "19" },
    { "kanun": "anayasa", "madde": "20" },
    { "kanun": "anayasa", "madde": "21" }
  ],
  "kaynak": "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2709&MevzuatTur=1&MevzuatTertip=5",
  "mevzuatAlinti": "Anayasa m. 19: Yakalanan veya tutuklanan kişi, tutulma yerine en yakın mahkemeye gönderilmesi için gerekli süre hariç en geç kırk sekiz saat ve toplu olarak işlenen suçlarda en çok dört gün içinde hâkim önüne çıkarılır. m. 20–21: Gecikmesinde sakınca bulunan hâllerde yetkili merciin yazılı emri yirmidört saat içinde görevli hâkimin onayına sunulur; hâkim kararını kırk sekiz saat içinde açıklar.",
  "soru": "T.C. Anayasası’na göre temel hakların sınırlanması ve güvenceleri ile ilgili;\nI. Toplu olarak işlenen suçlarda hâkim önüne çıkarma süresi en çok dört gündür.\nII. Konut aramasında yetkili merciin yazılı emri yirmi dört saat içinde hâkimin onayına sunulur.\nIII. Hâkim, el koyma veya konut araması onayına ilişkin kararını en geç yirmi dört saat içinde açıklar; aksi hâlde karar kendiliğinden kalkar.\n**numaralanmış yargılardan hangisi veya hangileri __yanlıştır__?**",
  "dogru": ["Yalnız III"],
  "yanlis": [
    "Yalnız I",
    "Yalnız II",
    "I ve III",
    "II ve III"
  ],
  "aciklama": "Anayasa m. 19 ve m. 21 uyarınca I ve II doğrudur. III. öncül yanlıştır: Anayasa m. 20 ve 21’e göre yetkili merciin kararı 24 saat içinde hâkimin onayına sunulur, ancak hâkim kararını **kırk sekiz saat** içinde açıklar; 24 saat değil."
}
```

**Neden böyle hazırlandı?**
- **Altı çizili kritik vurgu:** Aday aceleyle *"Hangileri doğrudur?"* sanıp `I ve II`'yi aramasın diye resmî ÖDSGM kuralı gereği `__yanlıştır__` kelimesi altı çizili + koyu yapılır.
- **Hukuki tuzak:** Hukuk metinlerinde çok sık yan yana geçen **24 saat (onaya sunma)** ve **48 saat (hâkim kararı açıklaması)** süreleri bilinçli olarak çaprazlanmıştır.

---

### Örnek 4 — "`__sayılmamıştır__` / Sayılmıştır" + Çoklu `dogru[]` Havuzu ile Ezber Kırma

**JSON Kaydı:**
```json
{
  "id": "ornek-anayasa-sayilmamistir-01",
  "kanun": "anayasa",
  "bolum": "anayasa:organlar",
  "seviye": "orta",
  "madde": "Anayasa m. 87",
  "maddeler": [{ "kanun": "anayasa", "madde": "87" }],
  "kaynak": "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2709&MevzuatTur=1&MevzuatTertip=5",
  "mevzuatAlinti": "Türkiye Büyük Millet Meclisinin görev ve yetkileri, kanun koymak, değiştirmek ve kaldırmak; bütçe ve kesinhesap kanun tekliflerini görüşmek ve kabul etmek; para basılmasına ve savaş ilânına karar vermek; milletlerarası antlaşmaların onaylanmasını uygun bulmak, Türkiye Büyük Millet Meclisi üye tamsayısının beşte üç çoğunluğunun kararı ile genel ve özel af ilânına karar vermek ve Anayasanın diğer maddelerinde öngörülen yetkileri kullanmak ve görevleri yerine getirmektir.",
  "soru": "**T.C. Anayasası’na göre, aşağıdakilerden hangisi Türkiye Büyük Millet Meclisinin görev ve yetkileri arasında __sayılmamıştır__?**",
  "dogru": [
    "Milletlerarası antlaşmaları onaylamak ve yayımlamak",
    "Yönetmeliklerin uygulanmasını sağlamak üzere Cumhurbaşkanlığı kararnamesi çıkarmak",
    "Bakanlıkların kurulması ve kaldırılmasına ilişkin kararname çıkarmak"
  ],
  "yanlis": [
    "Para basılmasına karar vermek",
    "Savaş ilânına karar vermek",
    "Milletlerarası antlaşmaların onaylanmasını uygun bulmak",
    "Bütçe ve kesinhesap kanun tekliflerini görüşmek ve kabul etmek",
    "Üye tam sayısının beşte üç çoğunluğu ile genel ve özel af ilânına karar vermek"
  ],
  "aciklama": "Anayasa m. 87’ye göre TBMM antlaşmaların onaylanmasını yalnızca kanunla **uygun bulur**; antlaşmaları onaylama ve yayımlama yetkisi m. 104 uyarınca Cumhurbaşkanına aittir."
}
```

**Neden böyle hazırlandı?**
- **657 Havuz Motoruna Tam Uyum (`dogru[3]` + `yanlis[5]`):** Bu soruda her bir `dogru` elemanı m. 87 listesinde *yer almayan* (ve m. 104 / m. 106 gibi komşu maddelerden gelen) gerçek hukuki yetkidir. Böylece motor her açılışta farklı bir doğru cevap ve farklı 4 doğru yetki çekerek tek kayıttan `3 × C(5,4) = 15` farklı soru varyasyonu üretir.
- **Klasik ÖDSGM çeldirici tekniği:** *"Milletlerarası antlaşmaların onaylanmasını uygun bulmak"* (TBMM yetkisi) ile *"Milletlerarası antlaşmaları onaylamak ve yayımlamak"* (Cumhurbaşkanı yetkisi) arasındaki ince fark hedeflenmiştir.

---

### Örnek 5 — Doğru / Yanlış (D / Y) Sıralama Kalıbı

**JSON Kaydı:**
```json
{
  "id": "ornek-7201-dy-01",
  "kanun": "7201",
  "bolum": "7201:tebligat-esaslari",
  "seviye": "zor",
  "madde": "7201 s.K. m. 11, m. 16, m. 20",
  "maddeler": [
    { "kanun": "7201", "madde": "11" },
    { "kanun": "7201", "madde": "16" },
    { "kanun": "7201", "madde": "20" }
  ],
  "kaynak": "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=7201&MevzuatTur=1&MevzuatTertip=3",
  "mevzuatAlinti": "7201 s.K. m. 11: Vekil vasıtasıyla takip edilen işlerde tebligat vekile yapılır. m. 16: Kendisine tebliğ yapılacak şahıs adresinde bulunmazsa tebliğ kendisi ile aynı konutta oturan kişilere veya hizmetçilerinden birine yapılır. m. 20: Muhatap muvakkaten başka yere gittiğini bildirirse keyfiyet ve beyanda bulunanın adı tebliğ mazbatasına şerh edilip tebliğ evrakı beyanda bulunana verilir.",
  "soru": "7201 sayılı Tebligat Kanunu’na göre;\nI. Vekil vasıtasıyla takip edilen işlerde tebligat, asil ile vekilin ikisine birlikte yapılır.\nII. Muhatap adresinde bulunmazsa tebligat aynı konutta oturan kişilere veya hizmetçilerinden birine yapılabilir.\nIII. Geçici olarak başka yere gitme hâlinde tebliğ evrakını alan muhatap adına tebligat mazbatasına şerh düşülüp imza alınır.\n**numaralanmış yargılar doğru (D) / yanlış (Y) olarak değerlendirildiğinde sıralama (I, II, III) aşağıdakilerden hangisidir?**",
  "dogru": ["Y D D"],
  "yanlis": ["D Y D", "Y D Y", "D D Y", "Y Y D"],
  "aciklama": "m. 11 uyarınca vekil vasıtasıyla takip edilen işlerde tebligat yalnız vekile yapılır (I yanlış). m. 16 ve m. 20 uyarınca II ve III doğrudur."
}
```

**Neden böyle hazırlandı?**
- 2025 ÖDSGM sınavındaki `c25-gys7-72` sorusunun birebir kalıbıdır. Üç bağımsız maddeyi tek soruda sınayarak adayın tek maddede takılı kalmasını önler ve 4 olası permütasyonla (`D/Y`) şans başarısını %20'ye düşürür.

---

### Örnek 6 — "Tek Maddeden Tüm Soruları Çıkarma" Gösterimi (`657 s.K. m. 104` Mazeret İzni)

Tek bir madde okunduğunda ajanın çıkardığı **tam soru seti**:
1. **Süre Sorusu:** *"657 sayılı DMK’ya göre memura eşinin doğum yapması hâlinde isteği üzerine kaç gün babalık izni verilir?"* → `10 gün` (`dogru`).
2. **Süre + Yakınlık Farkı (`__sırasıyla__` / Çift Boşluk):** *"Memura kendisinin veya çocuğunun evlenmesi hâlinde - - - - gün; eşinin, çocuğunun, kendisinin veya eşinin ana, baba ve kardeşinin ölümü hâllerinde isteği üzerine - - - - gün izin verilir."* → `yedi - yedi` (veya ölümde 7 / babalıkta 10 karşılaştırması).
3. **Olumsuz Hüküm (`hangisi __yanlıştır__?`):** m. 104'teki evlilik, ölüm, doğum, süt izni ve refakatçi izinlerini 4 doğru şıkka koyup birinin süresini/koşulunu (ör. süt izni ilk 6 ay `3 saat`, ikinci 6 ay `1,5 saat` yerine *"ilk 6 ay 2 saat"*) bozma.
4. **Kapsam Dışı (`__sayılmamıştır__?`):** *"657 sayılı DMK m. 104’e göre ölüm hâlinde 7 günlük mazeret izni verilecek yakınlar arasında aşağıdakilerden hangisi __sayılmamıştır__?"* → `dogru: ["Amcası", "Halası", "Kuzeni", "Yeğeni"]`, `yanlis: ["Eşinin kardeşi", "Eşinin annesi", "Kendi babası", "Çocuğu", "Kendi kardeşi"]`.

**Neden böyle hazırlandı?**
- Tek bir `m. 104` fıkrasını 1 soruyla geçmek yerine içindeki **her süre, her akrabalık derecesi, her izin türü ve her istisna** ayrı soru tiplerine dağıtılır. Böylece kullanıcı aynı maddeyi hem testte, hem boşlukta hem istisnada görerek tamamen öğrenir.

---

### Örnek 7 — Hatalı (Kötü) Soru vs. ÖDSGM Standardında Düzeltilmiş Soru (İnceleme Kılavuzu)

**İncelemeye Düşen Kötü Soru:**
> *Soru:* Yetkili merciin kararı yirmidört saat içinde görevli hâkimin onayına sunulur. Bu süre nedir?
> *Sorunlar:* (1) Kanun adı yok (`Anayasa mı, CMK mı?`), hangi karar belli değil (bağlam kopuk), (2) Çeldiriciler alakasız, (3) Mevzuat dayanağı eksik.

**Ajan Tarafından `mevzuat.gov.tr` Doğrulamasıyla Düzeltilmiş Hâli:**
> *Soru:* **T.C. Anayasası’na göre, gecikmesinde sakınca bulunan hâllerde özel hayatın gizliliğine müdahale edilmesine ilişkin yetkili merciin yazılı emri en geç ne kadar süre içinde görevli hâkimin onayına sunulur?**
> - `madde`: `"Anayasa m. 20/2"`
> - `maddeler`: `[{"kanun": "anayasa", "madde": "20", "fikra": "2"}]`
> - `dogru`: `["Yirmi dört saat"]`
> - `yanlis`: `["On iki saat", "Otuz altı saat", "Kırk sekiz saat", "Yedi gün"]`

---

### Örnek 8 — Bağlamsız Madde / Geçici Madde Ezberi Yasağı (`HATALI` vs. `DOĞRU`)

**HATALI ÖRNEK (YASAK):**
> *Soru:* `2577 sayılı İdari Yargılama Usulü Kanunu m.Geçici Madde 2 hükmüne göre aşağıdaki ifadede boş bırakılan yere hangisi gelmelidir?`
> `“Kararın Resmî Gazete’de yayımlanmasından başlayarak [___] sonra”`

**Neden kesinlikle hatalıdır?**
1. **Madde numarası ezberi dayatır:** Aday bu cümleden *"hangi karar, hangi geçiş süreci, idari yargıdaki hangi işlem?"* sorularının cevabını göremez. Doğru yanıtlayabilmek için `2577 s.K. Geçici Madde 2`'nin konusunu madde numarasından ezbere hatırlamak zorunda kalır.
2. **Kırpılmış ve kopuk cümledir:** Tek başına `"Kararın Resmî Gazete'de yayımlanmasından başlayarak ... sonra"` ibaresi cümle bütünlüğü ve hukuki anlam taşımaz; neyin kararından söz edildiği gizlenmiştir.
3. **Eski biçim ve tarihî geçiş hükmüdür:** Kalıcı ve sınava esas yürürlük hükümleri yerine işlevini tamamlamış geçiş maddelerinden kör boşluk üretilmemelidir; ayrıca `[___]` ve sonda kökü koyulmamış yapı ÖDSGM standardına aykırıdır.

**DOĞRU ÖRNEK (Konusu ve Hukuki İşlemi Açık Soru):**
> 2577 sayılı İdari Yargılama Usulü Kanunu’na göre, idari yargıda genel dava açma süresi özel kanunlarda ayrı süre gösterilmeyen hâllerde Danıştay ve idare mahkemelerinde - - - - gün, vergi mahkemelerinde ise - - - - gündür.
> **Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**
> *(Not: Eğer bir geçici maddenin yürürlükte kalan önemli bir kuralı gerçekten sorulacaksa dahi, o geçici maddenin hangi konuya ilişkin olduğu ve kararın hangi merciin/işlemin kararı olduğu soru öncülünde eksiksiz yazılır.)*

---

## 6. Ajan İnceleme Stüdyosu (`local-inceleme/`) İçin Doğrulama Kontrol Listesi

Yerel kuyruktan (`local-inceleme/ajan-kuyruk.json`) bir **soru**, **süre/kısa not**, **hatırlatma kartı** veya **ceza** kaydı geldiğinde ajan şu 8 adımı uygular:
1. Kaydın `mevzuatUrl` adresinden (`mevzuat.gov.tr`) ilgili maddeyi **canlı çekip** kelime kelime karşılaştır.
2. Soru bağlamı açık mı? ("Yetkili merci", "bu süre", "kararın..." gibi ifadeler veya yalnız madde / `Geçici Madde` numarasına yaslanan bağlamsız alıntılar kesinlikle düzeltilir; hangi kanun, hangi hukuki işlem, hangi konu ve hangi merci olduğu cevabı ele vermeden soru metnine yazılır.)
3. `dogru[]` içindeki **her** şık güncel kanuna göre kesin doğru mu? `yanlis[]` içindeki **hiçbir** şık kazara doğru olabilecek muğlaklık taşıyor mu?
4. Şıklar birbirine **tür, uzunluk, kip ve üslup** bakımından simetrik mi? ("Hepsi / Hiçbiri" yok mu?)
5. Soru kökü 30.11.2025 ÖDSGM standardındaki **resmî üslup ve koyu/altı çizili (`**...**`, `__...__`)** vurgulara uygun mu?
6. `maddeler` dizisi soruda atıf yapılan **tüm** kanun ve madde numaralarını içeriyor mu?
7. `mevzuatAlinti` birebir yürürlükteki fıkra metnini ve `aciklama` neden doğru/yanlış olduğunu açıkça yazıyor mu?
8. Eğer aynı maddeden henüz çıkarılmamış önemli hükümler (ör. süre, istisna, sayma, çoklu boşluk) varsa aynı kalıplarla ek sorular türet.
9. **Önceki Notları Oku ve Üstünü Çiz (`notGecmisi`):** İncelemeye giren kayıtta önceki kullanıcı veya ajan notları varsa tamamını oku. Değerlendirme ve düzeltmeni yaparken çözdüğün her eski notu `cozuldu: true` (ve `~~eski not~~`) biçiminde üstünü çizerek çözüm ajanı, tarih ve kısa çözüm özetiyle kaydet; böylece soruyu yeniden denetleyen sonraki ajanlar zinciri eksiksiz görür.

---

## 7. Psikometrik, AÖF, ÖSYM (İcra Müdürlüğü) ve MEB (GYS) Soru Kalite ve Skorlama Standardı

1. **Akademik ve Sınav Kurumu Temeli:**
   - **Akademik İlke (Haladyna, Downing & Rodriguez 2002/2013 & Bloom Taksonomisi):** Soru kökü kendi başına tam bir problem sunmalı (öncül okumadan anlaşılabilmeli); çift olumsuz (*"olmayan ... değildir"*), sözcük/ek ipucu (tüm şıklarda yinelenen ön ek veya kökteki nadir kelimelerin yalnız doğru şıkta tekrarı) ve uzunluk/kesinlik (`yalnızca`, `hiçbir`) ipuçları temizlenmeli; sorular yalnızca saf `hatırlama` değil `kavrama` ve `uygulama/vaka` düzeylerini de ölçmelidir.
   - **Açıköğretim (AÖF) Ölçütleri:** Net kavramsal sınır, tür/dilbilgisi/uzunluk bakımından homojen 4 çeldirici, gereksiz dolgu metninden arınmış öz kök.
   - **ÖSYM (İcra Müdürlüğü) Ölçütleri:** Kısa kalem/adliye/icra olay örgüsü (`vaka-yorum`), çok maddeli çapraz karşılaştırma (`capraz-madde`), sıralı gerçekçi sayı/süre çeldiricileri (`15 gün / 30 gün / 1 ay`) ve `I–II–III` öncül kombinasyonları.
   - **MEB (ÖDSGM Görevde Yükselme) Ölçütleri:** Resmî `- - - -` boşluk, `**koyu**` soru kökü ve `__altı çizili__` olumsuz/sınır (`__yanlıştır__`, `__sayılmamıştır__`, `__en az__`, `__sırasıyla__`) tipografisi.

2. **100 Puanlık Ağırlıklı Güven Rubriği (`rubrik`):**
   - **Mevzuat Doğruluğu ve Güncellik (35 puan):** `mevzuat.gov.tr` yürürlük metnine birebir uyum, mülga/iptal hüküm olmaması.
   - **Kök, Bağlam ve Bilişsel Düzey (25 puan):** Bağlamsız madde/`Geçici Madde` ezberi olmaması, kanun/işlem/merci netliği, çift olumsuzsuz Türkçe.
   - **Çeldirici Kalitesi ve İpucu Yokluğu (25 puan):** En az 4 homojen, inandırıcı ama kesin yanlış çeldirici; uzunluk, biçim ve sözcük ipucunun olmaması.
   - **ÖDSGM Tipografi ve İzlenebilirlik (15 puan):** `- - - -`, `**...**`, `__...__`, `madde`, `maddeler[]`, `mevzuatAlinti` ve açıklayıcı `aciklama`.

3. **%85 Güven Eşiği, Otomatik Ajan Kuyruğu ve Pasifleştirme Kuralı:**
   - Güven puanı **`< 85`** olan her kayıt **otomatik olarak ajan inceleme kuyruğuna** (`durum: 'ajan_kuyruk'`) gönderilir.
   - Güven puanı **`85` ve üzerine çıkmayan** GYS soruları veri havuzunda **`pasif: true`** olarak işaretlenir; derleme/paketleme ve sınav motoru bu soruları süzerek **kullanıcıya göstermez** (`guven >= 85` sağlanıp onaylanana dek yayına alınmaz).
4. **Mevzuat Dışı Ortak / Ders Kitabı Soruları (`dogrulama: "mevzuat-disi"`):**
   - **Atatürk İlkeleri ve İnkılap Tarihi** (`ortak:inkilap-guvenlik`), **Türkçe / Dil Bilgisi** (`ortak:turkce-yazisma` içinde yazışma yönetmeliğine dayanmayan dil soruları), **Halkla İlişkiler** (`ortak:halkla-iliskiler`) ve **ÜDS mesleki/akademik dersler** (`uds:*`) mevzuata değil MEB/AÖF/TDK/akademik ders kitaplarına dayanır.
   - Bu sorular `mevzuat.gov.tr` bağlantısı, `maddeler[]`, `mevzuatAlinti` veya soruda kanun adı geçmemesi nedeniyle **asla puan kırılmaz (`K7`/`K10`/`K12` uygulanmaz)**; doğrulukları ders kitabı ve Haladyna/AÖF/ÖSYM/MEB kök-çeldirici kalitesine göre puanlanır.
5. **%85 ve Üzerindeki Sorularda da Doğru/Yanlış Şık Önerisi ve Gerekçe Kuralı:**
   - Güven puanı **`85` ve üzerinde** olup aktif kalan sorularda dahi ajan incelemesini yalnız "kusursuz" diyerek geçiştirmez; kombinatoryal havuzu zenginleştirmek ve çeldirici gücünü artırmak için uygun olan sorularda **`oneri.sikOnerileri`** (`hedef: "dogru:yeni"`, `"yanlis:yeni"` veya mevcut şık) üzerinden **yeni doğru veya yanlış şık önerileri sunup hukuki/ders kitabı gerekçesini** açıkça yazar.

---

## 8. Kartlar, Şifreler, Süreler / Kısa Notlar ve Cezalar Standardı (%85 Pasifleştirme Dâhil)

Adayların ayrıca kanun metnine bakmasına gerek kalmadan tek başına öğrenmesini sağlamak için yardımcı çalışma havuzları şu zorunlu açıklayıcılık kurallarına tabidir:

1. **Süreler ve Kısa Notlar (`gys-sureler.json` — `sure`):**
   - `konu` alanı kanunu, hukuki işlemi ve ilgili mercii açıkça ifade etmelidir (en az `30` karakter; bağlamsız `Geçici Madde` veya kırpılmış ibare yasaktır).
   - `sure` ve `birim` canlı `mevzuat.gov.tr` metniyle birebir uyumlu olmalıdır (`7499 s.K.` gibi değişiklikler dâhil).
   - `baslangic` sürenin tam olarak hangi andan (*tebliğ, öğrenme, karar, tefhim*) başladığını açıkça belirtmelidir.
   - `istisna` varsa özel istisna/uzatma hükmünü, yoksa *"Özel istisna öngörülmemiştir"* şeklinde durumu açıklamalıdır.
   - `madde` ve doğrudan `mevzuat.gov.tr/mevzuat?...` bağlantısı zorunludur.
2. **Hatırlatma Kartları ve Şifreler (`gys-kartlar.json` — `kart`):**
   - `baslik` ve `ipucu` açık, resmî ve akılda kalıcı olmalıdır.
   - `acilim` yalnızca kuru kısaltma listesi değil, her harfin veya maddenin anlamını/işlevini açıklayan anlaşılır bir özet olmalıdır (en az `45` karakter).
   - `sinir` kartın hangi durumda geçerli olduğunu, istisnalarını ve sınavda karıştırılan noktaları/tuzakları açıklamalıdır (en az `25` karakter).
   - Mevzuat kartlarında `kaynak` + doğrudan `mevzuat.gov.tr` bağlantısı zorunludur; İnkılap Tarihi, Halkla İlişkiler ve dil bilgisi kartları `mevzuat-disi` ders kitabı kaynağına göre değerlendirilir.
3. **Cezalar ve Yaptırımlar (`gys-cezalar.json` — `ceza`):**
   - `fiil` (en az `30` karakter) ve `kosul` (en az `20` karakter) suç/kabahat/disiplin eylemini net açıklamalıdır.
   - `yaptirimTuru`, `altUstSinir`, `birlikteAlternatif`, `madde` ve doğrudan `mevzuat.gov.tr` bağlantısı yürürlükteki metinle birebir tutarlı olmalıdır.
4. **%85 Güven Eşiği ile Otomatik Pasifleştirme:**
   - Sorularda olduğu gibi **kartlar, şifreler, süreler/kısa notlar ve cezalar** da `kurallar.mjs` + denetim ajanlarınca `100` üzerinden puanlanır. Puanı **`< 85`** kalan kayıtlar otomatik olarak `ajan_kuyruk` kuyruğuna alınır, kaynak JSON dosyasında **`pasif: true`** işaretlenir ve kullanıcı arayüzlerinden (`GysSayfa.astro`, `GysKategoriAraclari.astro`) gizlenir.

## Konu sınırı (K17)

- Her soru bağlı olduğu `bolum` ile aynı mevzuattan ve o bölümün kapsamından (Kitap/Kısım/Bölüm ya da madde aralığı) hazırlanır. Kapsam `src/data/gys-kapsam.json` içindedir; `bolum` bölümün genel sınırını, `unite` ise ortak bölümü kullanan bir sınav başlığının (ör. "CMK 1. Kitap 4. Kısım 1. ve 4. Bölüm") daha dar sınırını tanımlar.
- Aynı kanunun farklı unvanlarda farklı kısım/bölümleri isteniyorsa bunlar ayrı `bolum` olarak tutulur (örn. `5271:koruma-arama` tüm 4. Kısım, `5271:yakalama-arama` yalnız 1. ve 4. Bölüm; `2577:birinci-bolum` ile `2577:ikinci-ucuncu-bolum`). Dar kapsamlı unvan yalnız kendi bölümünü kullanır, geniş kapsamlı unvan ikisini birlikte kullanabilir.
- `maddeler[].kanun` gerçek mevzuat kodu olmalıdır (6245 sorusu 4734 olarak etiketlenemez). Denetim: `local-inceleme/kapsam.mjs`; kural motorunda K17 (hata, soru pasif olur). Toplu düzeltme: `node scripts/gys-kapsam-duzelt.mjs`.
- Yeni unvan başlığı bir kısım/bölüm sınırı belirtiyorsa önce `gys-kapsam.json` içine yazılır.

### Konu sınırı kaynağı (PGM 2025 Ek-2 ilanları)

`src/data/gys-kapsam.json` kuralları 20.08.2025 tarihli PGM GYS (Ek-2/A-K) ve ÜDS (Ek-2/A-M) ilanlarındaki Kitap/Kısım/Bölüm ve madde sınırlarından türetilmiştir (örn. CMK m.22–32, 5. Kitap 1. Kısım, 6. Kitap 3. Kısım ve m.331 kapsam dışı; HMK İspat ve Deliller, Hâkimin Yasaklılığı, Yargılamanın İadesi, Tahkim ve Son Hükümler dışı; 5275 yalnız m.1–22 ve 92–101; 492 yalnız 1. ve 3. Kısım; UYAP başlığı yalnız HMK m.445, CMK m.38/A ve yazı işleri yönetmelikleri m.5). Rapor: `node local-inceleme/kapsam-rapor.mjs`. Kapsam dışı kayıtlar `pasifNeden: "kapsam-disi"` ile pasif tutulur; `havuz-esitle` bunları ajan onayı olsa da açmaz.

## 9. Devir ve durum kuralı (zorunlu)

Bir ajan GYS verisine dokunduğunda, işini bitirmeden önce şunları yapar. Böylece başka bir ajan yarım kalan işi okuyup devam edebilir.

1. **Eklediklerini yaz.** Her yeni dosya için `docs/gys-durum-kaynaklar.md` bölüm 1'e bir satır ekle: dosya, kayıt sayısı, id aralığı, kaynak, güven, commit durumu.
2. **Karantinayı yaz.** Pasif bıraktığın her grup için bölüm 2'ye satır ekle: adet, `pasifNeden`, neden kaynağı doğrulanmadığı. Anlamsız `pasifNeden` (boş, `(belirtilmemiş)`) yazma.
3. **Bekleyenleri yaz.** İşlenmemiş kaynağı bölüm 3'te kalan sayıyla belirt. Yarım kalan partiyi "işlendi" sayma.
4. **Testleri yaz.** Koşulan testleri ve sonucunu bölüm 4'e yaz. Kırmızı test varsa nedenini ve beklentinin neden değiştirilmediğini yaz.
5. **Panoyu yenile.** `node scripts/gys-durum.mjs --test-notu "..."` çalıştır. `docs/gys-durum.md` elle düzenlenmez.
6. **Commit yalnızca GYS dosyaları ve `docs/gys-durum*` için.** GYS dışı değişiklikler ancak kullanıcı onayıyla commit edilir.

Bir kaynak (örneğin sorular.txt) için tek bir parti bitirildiğinde de yukarıdaki adımlar tekrarlanır. Yarım kalan iş için devralan ajan `docs/gys-durum-kaynaklar.md` bölüm 7'deki sıradan başlar.

## 10. GYS emaneti ek kuralları (25.12.2026, kullanıcı talimatı)

Bu bölüm üreten, puanlayan ve arşivden aktaran bütün ajanlar için geçerlidir. Önceki bölümlerle birlikte uygulanır; çelişirse sıkı olan uygulanır.

1. **Hedef.** Sitede çalışan aday sınavda daha önce görmediği bir soru biçimiyle karşılaşmamalı. ÖSYM, MEB, ÖDSGM, AÖF ve üniversite çoktan seçmeli sınavlarının biçimleri izlenir. Telifli kök birebir kopyalanmaz.
2. **Şık havuzu.** En az 1 doğru (mümkünse daha fazla) ve en az 4 yanlış. Her yanlışın neden yanlış olduğu kaynaktan gösterilebilmeli.
3. **Atıf zorunlu.** Soru bir kanuna veya başka mevzuata dayanıyorsa `madde` ve `maddeler[]` doldurulur, açıklama metni de dayanağı (kanun ve madde) adıyla anar.
4. **Açıklama doyurucu olmalı.** Yalnız doğru şıkkı yinelemez: kuralı, koşulunu ve en güçlü çeldiriciden farkını anlatır.
5. **Ortak soru, ayrı kapsam.** Aynı kanun farklı unvanlarda farklı bölümlerle sorulabilir (örnek: HMK, Zabıt Kâtibi ve Yazı İşleri Müdürü). Soru kopyalanmaz; tek kayıt, kapsamı o maddeyi içeren bütün unvanlarda görünür, içermeyende görünmez. Yeni soru eklenirken hangi unvanlara ulaştığı kontrol edilir.
6. **Sıra.** Önce kapsam eşlemesi doğru olur, sonra arşivden aktarım ve yeni üretim yapılır.
