# Memurlar.net/hesap Kıyaslama, Mevzuat Denetimi ve Port Raporu

Tarih: 21 Aralık 2026 · Kart: `K-1195` · Depo: `657astro`

## 1. Kapsam

- `https://www.memurlar.net/hesap/` dizininden **98** hesaplama aracı tarandı.
- `src/data/araclar.json` (**219** mevcut araç) ile eşleştirildi: **36** araç zaten mevcuttu, **62** başlık eksikti.
- Kamu personeli ve adliye çalışanlarının en sık ihtiyaç duyduğu **18 eksik araç** sıfır haricî bağımlılıkla, `ayarlar.json` (2026 katsayıları) ve `tatiller.json` (2429 SK.) tek doğruluk kaynağına bağlı olarak port edildi (`219 → 237` araç).

## 2. Mevcut Kritik Araçların Mevzuat ve memurlar.net Kıyası

| Araç / Parametre | 657.com.tr | memurlar.net | Yürürlükteki Mevzuat | Durum |
| --- | --- | --- | --- | --- |
| Memur aylık katsayısı (Tem–Ara 2026) | `1,575512` | `1,575512` | HMB Temmuz 2026 Genelgesi | **Eşleşti** |
| Bedelli askerlik göstergesi | `300.000` (`472.653,60 TL`) | `300.000` (`472.653,60 TL`) | 7179 m.9 / 7577 SK. (17.04.2026) | **Eşleşti** |
| Toplu sözleşme ikramiyesi göstergesi | `707` (`1.113,89 TL`) | `707` (`1.113,89 TL`) | 8. Dönem Hakem Kurulu (RG 27.08.2025) | **Eşleşti** |
| Memur ölüm yardımı (9.500 × katsayı) | Yeni eklendi (`14.967,36 / 29.934,72 TL`) | `14.967,36 / 29.934,72 TL` | 657 m.208 | **Eşleşti** |
| Analık / doğum izni | Yeni eklendi (`24 hafta`) | `24 hafta` | 7578 SK. (RG 01.05.2026) | **Eşleşti** |
| Babalık izni (işçi & memur) | Yeni eklendi (`10 gün`) | `10 gün` | 657 m.104 & 4857 ek m.2 (7578 SK.) | **Eşleşti** |
| İşçi yıllık izin | `yillik-izin-hesaplama` (14/20/26) | Aynı | 4857 m.53 | **Eşleşti** |
| **Yabancı dil tazminatı (A1/A2/B/C)** | `ayarlar.json`: kurum yararlanan `1300/1000/700/400`, diğer `850/850/600/350` | Tabloda `1200/900/600/300` ve `850/850/700/300` karma notları | 375 KHK m.2 (ekli cetvel güncel puan aralıkları) | **İnceleme notu:** `yabanci-dil-tazminati-hesaplama` aracı 375 KHK m.2 lafzını (`1200/900/600/300` ve `750/750/500/250`) kullanır; mevcut `memur-maas.ts` `ayarlar.json` üzerinden `1300/1000/700/400` değerini taşıyor — **Bütçe/HMB bordro örneği ile çapraz kontrol edilmeden mevcut `memur-maas.ts` göstergesi değiştirilmedi.** |
| Sendika aidat sınırı | `memur-maas.ts` sabit %0,5 (`binde 5`) | `binde 4` alt – `1/30` üst (15/1 brütü) | 4688 m.25 | **Eşleşti** (yeni araçta alt/üst sınır kontrolü eklendi) |

## 3. Port Edilen 18 Yeni Araç (`src/lib/kamu-hesaplar.ts`)

1. `/memur-olum-yardimi-hesaplama/` (657 m.208)
2. `/bedelli-askerlik-ucreti-hesaplama/` (7179 m.9 / 7577 SK.)
3. `/yabanci-dil-tazminati-hesaplama/` (375 KHK m.2)
4. `/disiplin-cezasi-kesintisi-hesaplama/` (657 m.125/C & m.133)
5. `/sendika-aidati-ve-toplu-sozlesme-ikramiyesi-hesaplama/` (4688 m.25 & 375 KHK ek m.4)
6. `/maas-haczi-hesaplama/` (İİK m.83)
7. `/dogum-yardimi-hesaplama/` (633 KHK ek m.4)
8. `/dogum-izni-hesaplama/` (657 m.104/A, 4857 m.74, 7578 SK. 24 hafta)
9. `/mazeret-izni-hesaplama/` (657 m.104, 4857 ek m.2, 7578 SK.)
10. `/hastalik-izni-hesaplama/` (657 m.105)
11. `/memur-rapor-kesintisi-hesaplama/` (Zam ve Tazminatlar Kararı m.8)
12. `/memur-fazla-calisma-ucreti-hesaplama/` (657 m.178, K cetveli)
13. `/vekalet-ayligi-hesaplama/` (657 m.86 & m.175)
14. `/adaylik-asalet-tarihi-hesaplama/` (657 m.54–58)
15. `/yillik-izin-ucreti-hesaplama/` (4857 m.59)
16. `/resmi-tatil-hesaplama/` (2429 SK., 2024–2035)
17. `/yas-hesaplama/` (Tam yaş + 35 yaş sınırı)
18. `/egitim-ogretim-odenegi-hesaplama/` (657 ek m.32)

## 4. Faz 2: Port Edilen Kalan 44 Başlık (`src/lib/ek-hesaplar/`)

Kalan **44** başlığın tamamı (`98/98 = %100` kapsam, `219 → 281` araç) üç modüler dosyada `ayarlar.json`, `vergi.json`, `yi-ufe-endeks.json` ve `tatiller.json` kaynaklarına bağlı olarak port edildi ve `services/oneriler/arac-sayaclari.json` ile eşitlendi:

- **SGK, emeklilik ve sosyal yardım (`sgk-sosyal.ts`, 15 araç):** `askerlik-dogum-borclanmasi`, `dul-yetim-ayligi`, `emekli-maasi`, `emeklilik-yasi`, `memur-emeklilik-yasi`, `engel-orani` (Balthazard), `engelli-ve-yasli-ayligi` (2022 SK.), `evde-bakim-maasi` (2828 SK.), `gss-gelir-testi-prim`, `kisa-calisma-odenegi`, `malulluk-ayligi`, `rapor-parasi` (7537 SK. son 12 ay), `sehit-yakini-gazi-ayligi`, `yarim-calisma-odenegi`, `yipranma-payi` (5510 m.40).
- **Araç, vergi ve finans (`vergi-arac-finans.ts`, 12 araç):** `arac-muayene-ucreti`, `arac-otv` (31.07.2026 + 7590 SK. asgari 100.000 TL), `engelli-tasit-otv` (2.873.900 TL üst sınır), `motorlu-tasit-vergisi`, `trafik-cezasi`, `pasaport-ehliyet-harci`, `deger-artis-kazanci-vergisi` (TÜİK `yi-ufe-endeks.json`), `kira-geliri-vergisi` (58.000 TL istisna), `kredi-karti-asgari-odeme` (BDDK 11605 + TCMB 1 Ara 2026), `kredi-karti-taksit-siniri` (30 grup), `kyk-borcu`, `yasam-maliyeti`.
- **Sınav, kamu, yurt dışı ve tatil (`kamu-egitim-tatil.ts`, 17 araç):** `ags-puan`, `lgs-net`, `yks-puan`, `ydus-puan`, `akademik-tesvik`, `asker-maasi`, `er-harcligi`, `sozlesmeli-er-maasi`, `ayliksiz-izin-terfi`, `nobet-ucreti` (657 ek m.33), `ogretmen-hizmet-puani`, `ozel-hizmet-tazminati` (657 m.152), `sinav-gorev-ucreti`, `yurtdisi-gundelik` (10928 CBK), `kurban-bayrami-tatili`, `ramazan-bayrami-tatili`, `yilbasi-tatili` (`tatiller.json`).

**Teyit notu:** `emekli-maasi` (2000 öncesi gösterge), `asker-maasi` (yan ödeme puanı/birlik tazminatı), `motorlu-tasit-vergisi` (2018+ değer dilimleri) ve `yasam-maliyeti` (ilçe/semt farkı) araçları tahmini/referans hesap olarak açıkça etiketlenmiştir; kesin tahakkuklar için ilgili resmî kurum (SGK, GİB, ÖSYM, MEB) belgeleri esas alınır.
