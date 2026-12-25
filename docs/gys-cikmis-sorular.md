# GYS · Resmî olarak yayımlanmış geçmiş sınav soruları

> **Güncel kurallar: [GYS-KURALLAR.md](GYS-KURALLAR.md).** Bu belge ayrıntı, örnek ve geçmiş için durur. Çelişkide GYS-KURALLAR.md geçerlidir.

Tarih: 02.12.2026. Kaynak yalnızca resmî alan adlarıdır (ÖDSGM/MEB, `cdn.eba.gov.tr`, Adalet Bakanlığı, mevzuat.gov.tr).
Sorular, şıklar ve doğru cevap PDF'lerden olduğu gibi aktarıldı; şık metinleri değiştirilmedi. Motor şıkları her gösterimde
karıştırdığı için kitapçıktaki harf (A–E) yalnız `kaynak` alanında, grup bazında tutulur.

## Dosyalar

3 Aralık 2026 denetiminde 43 A kitapçığından 967 sorunun doğru şıkkı ve bu sorulara ilişkin 2.747 grup/soru/harf eşleşmesi doğrulandı. 104 kayda mevzuat açıklaması ve madde bağlantısı işlendi. Bunların 91’i yeniden etkinleştirildi. Güncel kapsamın dışında kalan, yinelenen, kökü yanıltıcı bulunan veya cevabı mevzuat değişikliğiyle farklılaşan kayıtlar inceleme durumunda kaldı.

| Dosya | Sınav | Kayıt | Açıklama türü |
| --- | --- | --- | --- |
| `src/data/gys-sorular-cikmis-2025.json` | 30.11.2025 GYS (10 grup) + ÜDS (12 grup) | 529 (GYS 158, ÜDS 371) | 186 kayıtta mevzuat dayanaklı açıklama (+ çoğunda `mevzuatAlinti`); 343 ÜDS alan sorusunda yalnız resmî cevap |
| `src/data/gys-sorular-cikmis-2023.json` | 19.08.2023 GYS (15 grup) + ÜDS (6 grup) | 438 (GYS 214, ÜDS 224) | Tamamında yalnız resmî cevap + "sınav tarihindeki mevzuata göre" uyarısı |
| `tests/gys-cikmis-sorular.spec.ts` | Veri testi | 4 test | Şema, ağaç bağlantısı, tekil kimlik, cevap anahtarı örnekleri |

Kayıtlar `import.meta.glob('../data/gys-sorular*.json')` ile otomatik yüklenir; arayüz dosyalarına dokunulmadı.
`gys-agac.json` değiştirilmedi: her soru mevcut bir `bolum` kimliğine bağlandı.

Kimlik biçimi: `c25-gys<grup>-<soru>` / `c25-uds<grup>-<soru>` (2023 için `c23-…`). Grup ve soru numarası, sorunun **ilk
göründüğü** A kitapçığıdır; aynı soru başka gruplarda da sorulduysa `kaynak` alanında hepsi harfleriyle listelenir
(ör. `1. Grup Şube Müdürü S.1 (E); 2. Grup Bilgi İşlem Müdürü S.1 (E) …`). `tur` her kayıtta `cikmis`, `surum` sınav tarihidir.

## Kaynaklar

### 30.11.2025

ÖDSGM duyurusu: https://odsgm.meb.gov.tr/www/30-kasim-2025-tarihinde-gerceklestirilen-adalet-bakanligi-personeli-gorevde-yukselme-ve-unvan-degisikligi-yazili-sinavi-soru-ve-cevap-anahtarlari-yayimlandi/icerik/1513/tr

Kitapçıklar: `https://cdn.eba.gov.tr/yardimcikaynaklar/2025/11/adalet/gorev/<dosya>` ve `…/adalet/unvan/<dosya>`. B kitapçığı
aynı soruların farklı sırasıdır, ayrıca alınmadı. "Alınan", o grubun sorularından içe aktarılanlardır (ortak sorular her grupta
sayılır, dosyada bir kez durur).

| Grup | Kitapçık | Soru | Alınan | Alınmayan |
| --- | --- | --- | --- | --- |
| GYS 1 Şube Müdürü | gorev/1_GRUP_SUBE_MUDURU_A.pdf | 80 | 80 | 0 |
| GYS 2 Bilgi İşlem Müdürü | gorev/2_GRUP_BILGI_ISLEM_MUDURU_A.pdf | 80 | 80 | 0 |
| GYS 3 Adli Destek ve Mağdur Hiz. Müdürü | gorev/3_GRUP_ADLI_DESTEKveMAGDUR_HIZMETLERI_MUDURU_A.pdf | 80 | 80 | 0 |
| GYS 4 Yazı İşleri Müdürü | gorev/4_GRUP_YAZI_ISLERI_MUDURU_A.pdf | 80 | 80 | 0 |
| GYS 5 Adli Destek ve Mağdur Hiz. Müdür Yrd. | gorev/5_GRUP_ADLI_DESTEKveMAGDUR_HIZMETLERI_MUDUR_YRD_A.pdf | 80 | 80 | 0 |
| GYS 6 Şef | gorev/6_GRUP_SEF_A.pdf | 80 | 80 | 0 |
| GYS 7 Koruma ve Güvenlik Şefi | gorev/7_GRUP_KORUMAveGUVENLIK_SEFI_A.pdf | 80 | 80 | 0 |
| GYS 8 Zabıt Kâtibi | gorev/8_GRUP_ZABIT_KATIBI_A.pdf | 80 | 79 | 1 (S.25) |
| GYS 9 Mübaşir | gorev/9_GRUP_MUBASIR_A.pdf | 80 | 79 | 1 (S.25) |
| GYS 10 Memur | gorev/10_GRUP_MEMUR_A.pdf | 80 | 79 | 1 (S.25) |
| ÜDS 1 Mühendis (Elektrik-Elektronik) | unvan/1_MUHENDIS_ELEKTRIK_ELEKTRONIK_A.pdf | 60 | 19 | 41 |
| ÜDS 2 Mühendis (İnşaat) | unvan/2_MUHENDIS_INSAAT_A.pdf | 60 | 33 | 27 |
| ÜDS 3 Mühendis (Makine) | unvan/3_MUHENDIS_MAKINE_A.pdf | 60 | 40 | 20 |
| ÜDS 4 Mühendis (Gıda) | unvan/4_MUHENDIS_GIDA_A.pdf | 60 | 57 | 3 |
| ÜDS 5 Mimar | unvan/5_MIMAR_A.pdf | 60 | 53 | 7 |
| ÜDS 6 Sosyal Çalışmacı | unvan/6_SOSYAL_CALISMACI_A.pdf | 60 | 56 | 4 |
| ÜDS 7 Psikolog | unvan/7_PSIKOLOG_A.pdf | 60 | 56 | 4 |
| ÜDS 8 Pedagog | unvan/8_PEDAGOG_A.pdf | 60 | 59 | 1 |
| ÜDS 9 Tekniker (Elektrik-Elektronik) | unvan/9_TEKNIKER_ELEKTRIK_ELEKTRONIK_A.pdf | 60 | 33 | 27 |
| ÜDS 10 Tekniker (İnşaat) | unvan/10_TEKNIKER_INSAAT_A.pdf | 60 | 34 | 26 |
| ÜDS 11 Tekniker (Makine) | unvan/11_TEKNIKER_MAKINE_A.pdf | 60 | 44 | 16 |
| ÜDS 12 Tekniker (Bilgisayar) | unvan/12_TEKNIKER_BILGISAYAR_A.pdf | 60 | 41 | 19 |

### 19.08.2023

ÖDSGM duyurusu: https://odsgm.meb.gov.tr/www/19-agustos-2023-tarihinde-yapilan-adalet-bakanligi-gorevde-yukselme-ve-unvan-degisikligi-sinavlarinin-soru-kitapciklari-ve-cevap-anahtarlari/icerik/999/tr

Kitapçıklar `https://odsgm.meb.gov.tr/meb_iys_dosyalar/2023_08/24135634_<N>_GRUP_<AD>_A.pdf` (GYS, 100 soru) ve
`…/2023_08/24140849_<N>_<AD>_A.pdf` (ÜDS, 80 soru).

| Grup | Soru | Alınan | Not |
| --- | --- | --- | --- |
| GYS 1 Yazı İşleri Müdürü | 100 | 74 | |
| GYS 2 İdari İşler Müdürü | 100 | 73 | |
| GYS 3 Adli Destek ve Mağdur Hiz. Müdürü (Taşra) | 100 | 68 | |
| GYS 4 Adli Destek ve Mağdur Hiz. Müdür Yrd. (Taşra) | 100 | 68 | |
| GYS 5 Bilgi İşlem Müdürü (Merkez) | 100 | 76 | |
| GYS 6 Bilgi İşlem Müdürü (Taşra) | 100 | 77 | |
| GYS 7 Şube Müdürü (Merkez) | 100 | 73 | |
| GYS 8 Şube Müdürü (Adli Sicil) | 100 | 66 | Adli sicil mevzuatı ağaçta yok |
| GYS 9 Şef (Merkez) | 100 | 67 | PDF'den yalnız 88 soru ayrıştırılabildi |
| GYS 10 Şef (Taşra) | 100 | 79 | |
| GYS 11 Memur | 100 | 78 | |
| GYS 12 Zabıt Kâtibi | 100 | 80 | |
| GYS 13 Koruma ve Güvenlik Şefi | 100 | 84 | |
| GYS 14 Şoför | 100 | 39 | Trafik soruları resimli; yalnız ortak sorular alındı |
| GYS 15 Mübaşir | 100 | 81 | |
| ÜDS 1 Avukat | 80 | 44 | S.9 cevap anahtarında İPTAL |
| ÜDS 2 Bilgisayar Teknikeri | 80 | 66 | |
| ÜDS 3 Elektrik Teknikeri | 80 | 50 | |
| ÜDS 4 İklimlendirme-Soğutma Teknikeri | 80 | 59 | |
| ÜDS 5 Bilgisayar Teknisyeni | 80 | 61 | S.37 şıkları ayrıştırılamadı |
| ÜDS 6 Elektrik Teknisyeni | 80 | 62 | S.67 şıkları ayrıştırılamadı |

2023'te 2025'le birebir aynı olan bir soru (aynı kök, aynı doğru cevap: 2023 GYS 3 S.98 = 2025 ÜDS 6 S.58) tekrar eklenmedi.
Kökü aynı ama şıkları ve cevabı farklı 5 soru ayrı soru olarak tutuldu (bkz. "Bilinen durumlar").

### Bulunan diğer resmî yayınlar (henüz içe aktarılmadı)

ÖDSGM duyuru listesi (`/www/icerik_listele_ajax.php`, 2.414 kayıt tarandı) ve meb.gov.tr'de Adalet Bakanlığına ait şu
soru/cevap yayınları var:

| Sınav tarihi | Sınav | Resmî sayfa | Durum |
| --- | --- | --- | --- |
| 28.06.2015 | Adalet Bakanlığı Personelinin Görevde Yükselme Sınavı | https://odsgm.meb.gov.tr/www/28062015-adalet-bakanligi-personelinin-gorevde-yukselme-sinavinin-soru-ve-cevap-anahtarlari/icerik/67/tr (`/meb_iys_dosyalar/2015_06/30010420_adaletbakanligi.zip`) | TODO |
| 09.10.2016 | Adalet Bakanlığı Görevde Yükselme Sınavı | https://odsgm.meb.gov.tr/www/genel-mudurlugumuzce-09102016-tarihinde-yapilan-adalet-bakanligi-gorevde-yukselme-sinavinin-soru-kitapciklari-ve-cevap-anahtarlari/icerik/180/tr (`/meb_iys_dosyalar/2016_10/11114016_adaletbakanligi.zip`) | TODO |
| 20.05.2017 | Ceza ve Tevkifevleri GM GYS ve ÜDS | https://odsgm.meb.gov.tr/www/genel-mudurlugumuzce-20-mayis-2017-tarihinde-yapilan-adalet-bakanligi-ceza-ve-tevkifevleri-genel-mudurlugunun-gorevde-yukselme-ve-unvan-degisikligi-sinavinin-soru-ve-cevap-anahtarlari/icerik/243/tr | TODO (CTE dalı ağaçta yok) |
| 07.10.2017 | Adalet Bakanlığı GYS ve ÜDS + İcra Müdür Yardımcılığına Geçiş | https://odsgm.meb.gov.tr/www/genel-mudurlugumuzce-07102017-tarihinde-yapilan-adalet-bakanligi-gorevde-yukselme-ve-unvan-degisikligi-sinavi-ile-icra-mudur-yardimciligina-gecis-sinavinin-soru-kitapciklari-ve-cevap-anahtarlari/icerik/280/tr (10 GYS + 20 ÜDS + icra grubu, A/B) | TODO |
| 23.03.2019 | Ceza ve Tevkifevleri GM GYS ve ÜDS (8 grup) | https://www.meb.gov.tr/adalet-bakanligi-ceza-ve-tevkifevleri-genel-mudurlugu-gorevde-yukselme-ve-unvan-degisikligi-sinavinin-soru-kitapciklari-ve-cevap-anahtari/duyuru/18297/tr | TODO (CTE dalı ağaçta yok) |
| 04.05.2019 | İcra Müdür Yardımcılığı Sınavı | https://odsgm.meb.gov.tr/www/4-mayis-2019-tarihinde-yapilan-adalet-bakanligi-icra-mudur-yardimciligi-sinavinin-soru-kitapciklari-ve-cevap-anahtarlari/icerik/458/tr | TODO (icra konuları ağaçta yok) |
| 08.12.2024 | GYS suretiyle İcra Müdür ve Müdür Yardımcısı Seçme Sınavı | https://odsgm.meb.gov.tr/www/08-aralik-2024-tarihinde-yapilan-adalet-bakanligi-gorevde-yukselme-suretiyle-icra-mudur-ve-mudur-yardimcilarini-secme-sinavinin-soru-kitapciklari-ve-cevap-anahtarlari/icerik/1361/tr | TODO (icra konuları ağaçta yok) |
| 05.09.2020 | Adalet Bakanlığı Merkez ve Taşra GYS ve ÜDS | Uygulama duyurusu: https://www.meb.gov.tr/meb_iys_dosyalar/2020_07/03170016_adalet_bakanlyyy_synav_uygulama_duyurusu_2020.pdf ("soru ve cevap anahtarları 08.09.2020'den itibaren meb.gov.tr ve adalet.gov.tr'de") | Kitapçıklar bu oturumda resmî sitelerde bulunamadı |

2018, 2021 ve 2022 için ÖDSGM/MEB listesinde Adalet Bakanlığı GYS soru yayını yok. ÖSYM'nin 2020 "Adalet Bakanlığı" ve
"İcra" sınavları (osym.gov.tr) görevde yükselme değil, açıktan alım sınavlarıdır; kapsam dışı bırakıldı.

## Eşleme kuralları

- **Ortak sorular** gruplar arasında soru kökü + şık kümesi (normalize edilmiş) ile birleştirildi; tek kayıt, `kaynak`ta bütün
  gruplar. Aynı kök + aynı doğru cevaplı farklı şık setleri birleştirildi, fazla çeldirici `yanlis`a eklendi
  (ör. `c25-uds6-59` ← ÜDS 7/8 S.59).
- **2025 GYS ve ÜDS mevzuat soruları elle eşlendi:** `kanun` = o `bolum`un depodaki mevcut kanun kimliği. Anayasa m. 1-11 →
  `anayasa:genel-esaslar`, temel haklar → `anayasa:temel`, organlar → `anayasa:organlar`; 1 sayılı CBK'de Adalet Bakanlığı
  birimleri → `1cbk:adalet-merkez`, Cumhurbaşkanlığı teşkilatı → `ortak:1-cbk-devlet`; HMK 445 / CMK 38/A / yazı işleri
  yönetmeliği m. 5 → `uyap:ortak`; 123, 124/1, 125, 145, 150 sayılı genelgeler → `bigm:genelgeler`; ŞÖNİM ve teknik takip
  yönetmelikleri → `6284:kadina-siddet`; Sivil Savunma Tüzüğü → `7126:sivil-savunma`; BİM adalet komisyonu → `yargi:komisyon-orgut`.
- **Açıklama ve alıntı:** 2025 mevzuat sorularında açıklama, depodaki metinden (`public/dosyalar/gys-mevzuat/*.json`) ilgili
  fıkra okunarak yazıldı; o fıkra `mevzuatAlinti` alanına birebir kopyalandı. Depoda olmayan metinler resmî kaynaktan doğrulandı:
  ŞÖNİM, 6284 Uygulama ve Teknik Takip yönetmelikleri (Adalet Bakanlığı Adli Destek ve Mağdur Hizmetleri Dairesi mevzuat
  kitapçığı, magdur.adalet.gov.tr), Sivil Savunma Tüzüğü 6/3150 (mevzuat.gov.tr), 124/1, 125 ve 145 sayılı genelgelerin taranmış
  asılları (rayp.adalet.gov.tr), 123 sayılı genelge (depodaki `adalet-genelgeleri.json`). İnkılap tarihi, Türkçe, halkla
  ilişkiler ve etik sorularında kısa konu açıklaması yazıldı.
- **ÜDS alan soruları ve 2023'ün tamamı:** `bolum`, unvanın ağaçtaki alan konusundan (Psikolog → `uds:psikolog`, İnşaat
  Mühendisi/Teknikeri ortak → `uds:insaat-ortak`, İSG → `uds:isg` vb.) ya da sorudaki kanun/yönetmelik adına göre kural tabanlı
  seçildi (`Türkçe`, `inkılap`, `etik`, `halkla ilişkiler` kuralları yalnız ortak bölüm sorularına uygulandı). Açıklama yalnız
  resmî cevabı söyler; uydurma gerekçe yazılmadı.
- **Alınmayanlar:** şekil/grafik/tablo/devre içeren, formül ya da üst simgesi metne bozuk geçen, sayısal teknik sorular; şıkları
  ayrıştırılamayan; cevap anahtarında İPTAL olan; konusu ağaçta bulunmayan (TMK, TCK, 2802, 5352, 1136, 2935, 6098, İİK,
  659 KHK, arşiv/taşıt/yol gideri genelgeleri vb.) sorular.

## Alınmayan sorular

Kimlik biçimi: sorunun ilk göründüğü grup ve A kitapçığı soru numarası (ör. `c25-uds1-13` = 2025 ÜDS 1. Grup S.13).

### 2025

- **Numaralanmış sözcük düzeni metne aktarılamadı** (1): c25-gys8-25 (8, 9, 10. gruplarda S.25)
- **sayısal/formüllü teknik soru (üst simge, kesir veya denklem metne güvenilir aktarılamadı)** (71): c25-uds1-13, c25-uds1-14, c25-uds1-17, c25-uds1-19, c25-uds1-20, c25-uds1-21, c25-uds1-22, c25-uds1-24, c25-uds1-25, c25-uds1-27, c25-uds1-30, c25-uds1-31, c25-uds1-32, c25-uds1-33, c25-uds1-35, c25-uds1-36, c25-uds1-37, c25-uds1-38, c25-uds1-39, c25-uds1-40, c25-uds1-46, c25-uds1-47, c25-uds1-50, c25-uds1-54, c25-uds1-58, c25-uds2-31, c25-uds2-43, c25-uds2-47, c25-uds2-49, c25-uds2-51, c25-uds2-54, c25-uds2-55, c25-uds3-23, c25-uds3-26, c25-uds3-29, c25-uds3-30, c25-uds3-53, c25-uds9-14, c25-uds9-15, c25-uds9-16, c25-uds9-17, c25-uds9-25, c25-uds9-26, c25-uds9-33, c25-uds9-43, c25-uds9-50, c25-uds9-60, c25-uds10-13, c25-uds10-18, c25-uds10-25, c25-uds10-33, c25-uds10-35, c25-uds10-36, c25-uds10-47, c25-uds10-49, c25-uds10-54, c25-uds10-55, c25-uds11-16, c25-uds11-17, c25-uds11-18, c25-uds11-35, c25-uds11-41, c25-uds11-45, c25-uds11-46, c25-uds11-47, c25-uds12-15, c25-uds12-17, c25-uds12-20, c25-uds12-34, c25-uds12-37, c25-uds12-42
- **şekil, grafik, tablo veya devre içeriyor** (57): c25-uds1-15, c25-uds1-16, c25-uds1-18, c25-uds1-34, c25-uds1-45, c25-uds1-55, c25-uds2-15, c25-uds2-17, c25-uds2-19, c25-uds2-20, c25-uds2-22, c25-uds2-24, c25-uds2-30, c25-uds2-41, c25-uds2-48, c25-uds2-50, c25-uds3-25, c25-uds3-27, c25-uds3-35, c25-uds3-36, c25-uds3-48, c25-uds4-49, c25-uds5-18, c25-uds5-28, c25-uds5-29, c25-uds5-30, c25-uds5-31, c25-uds5-45, c25-uds6-15, c25-uds6-47, c25-uds6-48, c25-uds7-17, c25-uds7-18, c25-uds7-31, c25-uds8-20, c25-uds9-18, c25-uds9-19, c25-uds9-20, c25-uds9-21, c25-uds9-22, c25-uds9-41, c25-uds9-42, c25-uds9-46, c25-uds9-55, c25-uds10-16, c25-uds10-19, c25-uds10-20, c25-uds10-22, c25-uds10-23, c25-uds10-38, c25-uds10-42, c25-uds10-46, c25-uds10-48, c25-uds10-51, c25-uds11-34, c25-uds11-40, c25-uds12-48
- **formül/sembol bozulması** (31): c25-uds1-43, c25-uds1-44, c25-uds1-48, c25-uds1-49, c25-uds1-51, c25-uds1-52, c25-uds1-56, c25-uds1-57, c25-uds1-59, c25-uds1-60, c25-uds2-16, c25-uds2-23, c25-uds3-13, c25-uds3-22, c25-uds3-24, c25-uds3-52, c25-uds3-54, c25-uds4-55, c25-uds5-24, c25-uds6-16, c25-uds9-24, c25-uds9-48, c25-uds9-49, c25-uds9-51, c25-uds9-56, c25-uds9-57, c25-uds9-58, c25-uds12-26, c25-uds2-29, c25-uds4-24, c25-uds10-29
- **görsel (resim) içeriyor** (8): c25-uds2-18, c25-uds2-44, c25-uds12-21, c25-uds12-24, c25-uds12-27, c25-uds12-28, c25-uds12-33, c25-uds12-36
- **şıklar ayrıştırılamadı** (6): c25-uds7-38, c25-uds9-59, c25-uds10-59, c25-uds11-14, c25-uds11-59, c25-uds12-59

### 2023

- **şekil, grafik, tablo veya devre içeriyor** (58): c23-gys1-4, c23-gys1-6, c23-gys1-22, c23-gys1-37, c23-gys1-55, c23-gys1-62, c23-gys1-69, c23-gys1-70, c23-gys1-99, c23-gys2-88, c23-gys3-41, c23-gys3-42, c23-gys3-71, c23-gys3-73, c23-gys3-90, c23-gys3-91, c23-gys3-93, c23-gys5-48, c23-gys8-53, c23-gys8-100, c23-gys9-22, c23-gys9-29, c23-gys9-88, c23-gys11-14, c23-gys11-36, c23-gys12-95, c23-uds1-22, c23-uds1-27, c23-uds2-38, c23-uds2-74, c23-uds3-33, c23-uds3-34, c23-uds3-37, c23-uds3-38, c23-uds3-42, c23-uds3-62, c23-uds3-63, c23-uds3-64, c23-uds3-68, c23-uds3-80, c23-uds4-37, c23-uds4-43, c23-uds4-46, c23-uds4-47, c23-uds4-56, c23-uds4-76, c23-uds5-28, c23-uds5-49, c23-uds5-55, c23-uds5-56, c23-uds5-57, c23-uds5-58, c23-uds5-67, c23-uds5-72, c23-uds5-73, c23-uds6-38, c23-uds6-57, c23-uds6-58
- **ağaçta karşılığı olan konu yok (TMK, TCK, 2802, 5352 Adli Sicil, 1136, 2935, 6098, İİK, 659 KHK, bazı genelgeler vb.) veya konu otomatik belirlenemedi** (67): c23-gys1-11, c23-gys1-13, c23-gys1-14, c23-gys1-28, c23-gys1-30, c23-gys1-35, c23-gys1-46, c23-gys1-47, c23-gys1-54, c23-gys1-72, c23-gys1-73, c23-gys1-74, c23-gys1-75, c23-gys2-48, c23-gys2-49, c23-gys2-50, c23-gys2-80, c23-gys2-100, c23-gys3-57, c23-gys3-58, c23-gys3-59, c23-gys3-60, c23-gys3-66, c23-gys3-80, c23-gys3-82, c23-gys5-94, c23-gys8-51, c23-gys8-52, c23-gys8-54, c23-gys8-94, c23-gys8-95, c23-gys8-96, c23-gys8-97, c23-gys8-98, c23-gys8-99, c23-gys9-12, c23-gys9-14, c23-gys9-54, c23-uds1-11, c23-uds1-33, c23-uds1-34, c23-uds1-35, c23-uds1-36, c23-uds1-37, c23-uds1-38, c23-uds1-42, c23-uds1-43, c23-uds1-44, c23-uds1-47, c23-uds1-48, c23-uds1-49, c23-uds1-50, c23-uds1-60, c23-uds1-61, c23-uds1-62, c23-uds1-66, c23-uds1-67, c23-uds1-68, c23-uds1-70, c23-uds1-71, c23-uds1-72, c23-uds1-73, c23-uds1-76, c23-uds1-77, c23-uds1-78, c23-uds1-79, c23-uds1-80
- **formül/sembol bozulması** (30): c23-gys1-71, c23-gys1-85, c23-gys1-93, c23-gys1-98, c23-gys2-53, c23-gys3-67, c23-gys3-81, c23-gys3-84, c23-gys3-92, c23-gys7-77, c23-gys13-67, c23-gys13-89, c23-uds1-18, c23-uds1-21, c23-uds1-69, c23-uds1-75, c23-uds3-40, c23-uds3-50, c23-uds3-55, c23-uds3-56, c23-uds3-61, c23-uds3-65, c23-uds3-66, c23-uds3-71, c23-uds3-77, c23-uds4-40, c23-uds4-42, c23-uds5-78, c23-uds6-44, c23-uds6-63
- **görsel (resim) içeriyor** (1): c23-gys14-46
- **cevap anahtarında İPTAL veya şık ayrıştırılamadı** (3): c23-uds1-9, c23-uds5-37, c23-uds6-67
- **sayısal/formüllü teknik soru (üst simge, kesir veya denklem metne güvenilir aktarılamadı)** (35): c23-uds2-33, c23-uds2-36, c23-uds2-40, c23-uds2-44, c23-uds2-47, c23-uds2-60, c23-uds2-61, c23-uds2-67, c23-uds3-36, c23-uds3-43, c23-uds3-45, c23-uds3-47, c23-uds3-49, c23-uds3-54, c23-uds3-69, c23-uds4-33, c23-uds4-35, c23-uds4-36, c23-uds4-38, c23-uds4-41, c23-uds4-44, c23-uds4-60, c23-uds4-66, c23-uds4-70, c23-uds5-33, c23-uds5-38, c23-uds5-61, c23-uds5-68, c23-uds6-36, c23-uds6-43, c23-uds6-45, c23-uds6-62, c23-uds6-65, c23-uds6-66, c23-uds6-68

## Bilinen durumlar

- `scripts/gys-dogrula.mjs` içindeki `GECERLI_TURLER` listesinde `cikmis` yok. Betik derlemeye bağlı değil, ama elle
  çalıştırılırsa yeni kayıtlar için "invalid tur" verir. Kökü aynı ama şıkları ve cevabı farklı resmî sorular da
  (ör. `c25-gys1-33` / `c25-uds1-9`; 2023 ile 2025 arasında 5 soru; 2023 içinde 2 soru) "duplicate question stem" uyarısı üretir.
  Betik bu görevin düzenleme kapsamı dışında olduğu için değiştirilmedi.
- 2023 kayıtları sınav tarihindeki mevzuata göredir; her açıklamada bu uyarı var.
- Depodaki 5393 metni bakanlığı eski adıyla ("Çevre ve Şehircilik") anar; 2025 GYS S.12 açıklaması bugünkü adı belirtir.
- 2025 GYS S.51 (Resmî Yazışma Kılavuzunu hazırlayan birim), GYS S.65 (yönetim hizmetleri grubu; depodaki Yönetmelik m. 5
  koruma ve güvenlik şefini bu grupta sayar), Dağıtım sıralaması (GYS 3 S.49) ve ÜDS S.54 (Çocuk Hizmetleri GM) açıklamaları
  depoda tam metni bulunmayan kılavuz/yönetmeliğe dayanır; açıklama "resmî cevap anahtarına göre" diye yazıldı.
- `c25-gys7-66` (Özel Güvenlik Yönetmeliği m. 28): bulunan resmî metinler maddenin eski hâlidir; "rengi, şekli … İçişleri
  Bakanlığınca belirlenir" ibaresi doğrudan doğrulanamadı, açıklama Kanun m. 26 ve resmî cevaba dayanır.

## TODO

1. 2015, 2016 ve 2017 (Ekim) PGM sınavlarını aynı hatla içe aktar; 2018 öncesi mevzuat (2992 sayılı Kanun, KHK'ler,
   Başbakanlık) nedeniyle soru soru güncellik kontrolü gerekir.
2. CTE (2017, 2019) ve icra (2017, 2019, 2024) sınavları için ağaca dal açılırsa içe aktar.
3. Eylül 2020 sınavının kitapçıkları için Adalet Bakanlığı EDB/PGM arşivini kontrol et.
4. Yalnız resmî cevabı içeren 343 (2025) + 438 (2023) kayda alan uzmanı açıklama ve gerektiğinde `mevzuatAlinti` eklemeli.
5. Formüllü/şekilli teknik sorular için soru görseli desteği gelirse bu sorular da eklenebilir.
6. `scripts/gys-dogrula.mjs`: `GECERLI_TURLER`'e `cikmis` eklenmeli; yinelenen kök denetimi resmî sorularda şık kümesine de bakmalı.
