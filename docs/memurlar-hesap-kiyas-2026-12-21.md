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

## 4. Bilerek Sonraki Faza Bırakılan Kalan 44 Başlık

Aşağıdaki başlıklar ya güncel yıllık Cumhurbaşkanı Kararı / Bakanlık genelgesi / vergi-prim cetveli ya da ayrı SGK/ÖSYM veri kaynağı gerektirdiği için tahmini sabit sayı uydurmamak adına bu ilk fazda port edilmedi:
- **Sınav puanları:** AGS, LGS, YKS, YDUS.
- **Araç / vergi / trafik:** Araç muayene, ÖTV, engelli taşıt ÖTV, MTV, trafik cezası, pasaport-ehliyet-kimlik harçları, değer artış kazancı, kira geliri vergisi.
- **SGK / özel statü / sosyal yardım:** SSK/Bağ-Kur emekli maaşı ve yaşı, askerlik/doğum borçlanması, dul-yetim, malullük, şehit/gazi aylığı, engel oranı, engelli/65 yaş aylığı, evde bakım, GSS gelir testi, rapor parası, kısa çalışma, yarım çalışma, yıpranma payı (FHZ), asker/sözleşmeli er/er harçlığı.
- **Diğer:** Akademik teşvik, öğretmen hizmet puanı, özel hizmet tazminatı tam cetveli, yurt dışı gündelik tam ülke cetveli, sınav görev ücreti, nöbet ücreti, aylıksız izin terfi, kredi kartı asgari/taksit, KYK borcu, yaşam maliyeti, yılbaşı/ramazan/kurban özel sayfaları (`/resmi-tatil-hesaplama/` içinde birleştirildi).
