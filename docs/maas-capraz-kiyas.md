# Maaş motoru çapraz kıyası: Memurlar.net ve Özkan Soft MAHEP (K-982)

Gözlem: Aralık 2026 (katsayı dönemi 2026-07-01). Memurlar.net ve MAHEP yalnız kıyas ve sağlama kaynağıdır; motorun dayanağı mevzuattır. Bir farkta kaynak mevzuata aykırıysa motor değişmez ve fark burada gerekçesiyle durur.

## Yöntem

- Hedefler: `scripts/kaynak/capraz-hedefler.ts` motordaki her unvanı, koşulu ve desteklenen dereceleri çıkarır (`artifacts/kaynak-onbellek/capraz/hedefler.json`, git dışı).
- Çekim: `scripts/kaynak/capraz-cek.py memurlar|mahep` her hedefi üç kişisel kriterle sorgular. Kaynağın geri döndürdüğü seçimler denetlenir; istenenle uyuşmayan sayfa kıyasa alınmaz. Memurlar.net koşul adını Windows-1254 bekler; koşullar boşluk normalize edilerek karşılaştırılır.
- Kıyas: `npx tsx scripts/kaynak/capraz-kiyas.ts` her kaynak sonucunu motorla kalem kalem karşılaştırır (gelir, iki prim, damga, sendika, GV matrahı, net öncesi).

| Kriter | Derece | Kademe | Hizmet yılı | Aile | Sendika | Sigorta |
|---|---|---|---|---|---|---|
| giriş | en alt | 1 | 0 | bekâr | yok | 5510 |
| aile | orta | 3 | 12 | eş çalışmıyor, 0–6 ve 6+ yaş birer çocuk | var | 5510 |
| kıdem | en üst | 3 | 25 | eş çalışıyor, iki büyük çocuk | yok | 5434 |

MAHEP'te Teknik Hizmetler süresi girdisi olmadığından kıyas MAHEP için `teknikBesYil:false` ile yapılır.

## Sonuç

| Kaynak | Aynı | Kuruş farkı | Fark | Motorda hesap yok |
|---|---|---|---|---|
| MAHEP | 1.116 | – | 28 | – |
| Memurlar.net | 424 | 15 | 658 | 16 |

Memurlar.net'te sonuç dönmeyen 66 sorgu kapsam sınırıdır (kaynak o koşul/derecede bordro üretmiyor).

## Motorda düzeltilenler

| Konu | Dayanak | Değişiklik |
|---|---|---|
| Teknik Hizmetler Sınıfı 5 yıl kuralı | Zam ve Tazminat Kararı I sayılı cetvel (B), NOT 1: temininde güçlük "5 yıla kadar" ve "5 yıl ve daha fazla" ayrı | 88 THS ailesinde yan ödeme hizmet süresine göre artar (sıra 2–5: +425, sıra 6: +325, sıra 7–8: +100). Formda "Teknik hizmetler sınıfındaki süre" seçimi; varsayılan hizmet yılı. `src/data/teknik-hizmet-bes-yil.json`, üretici `scripts/kaynak/teknik-bes-yil-uret.mjs` |
| Bölge Plancısı | I sayılı cetvel (B) sıra 3 (jeolog grubu, 1750/2175); ek gösterge 657 II-a ve ÖHT II (E)-1-b mühendis grubunda | Yan ödeme mühendisten ayrıldı (`teknik-bolge-plancisi`); ek gösterge ve ÖHT mühendisle aynı kaldı |
| İstidlalci | I sayılı cetvel (B) sıra 4 (700 + 975) | Taban 1675; kaynak 5 yıl üstü değeri (2100) veriyordu |
| Arşiv Memuru 1–4. derece | II sayılı cetvel (A) GRUP-17: 1–16. gruplarda sayılmayan GİH 1–4. derece kadrolarına %55 | ÖHT 59 → 65 (GRUP-17 55 + 2025/1 HK m.65/1 10; madde (A) bölümünün 7. ve alt gruplarını kapsar). MAHEP 65 ile uyumlu; Memurlar.net III-G oranı 49'u uyguluyor |
| Evlendirme ve Yoklama Memuru 1–4. derece | Aynı GRUP-17 | ÖHT 49 → 55; kaynak bordro farkı fikstürde `kaynakOzelHizmet` ile ayrıştırılır |
| 375 KHK ek 10 kadroları | 375 KHK ek 10, (II)/(III) cetvel, ek 38, 2025/1 Hakem Kurulu m.19 | 12 unvan "(375 KHK ek 10)" hâliyle eklendi; klasik hâl seçildiğinde form yönlendirir. Ayrıntı: `docs/unvan-eksikleri.md` |
| Hâkim ve Savcı, Hâkim ve Savcı Yardımcısı | 2802 m.103, m.106 | 11 koşullu hâkim rejimi; kıstas aylığın vergi ve prim bileşenleri doğrulanmadığından kaynak uyarısı |
| Kaldırılan müsteşar kadroları | 703 sayılı KHK | Kaynak koşuluyla, "kadro kaldırıldı" uyarısıyla |

Kaynak uyarılı unvan seçildiğinde form "Bu unvanın maaşı mevzuat ve erişilebilen kaynaklara göre bu şekilde hesaplanıyor. Bordronuzla farklılık varsa bildirmeniz hâlinde düzeltilebilecektir." notunu ve iletişim bağlantısını gösterir.

## Kaynağın hatalı olduğu farklar (motor değişmedi)

MAHEP:

- Teknik Hizmetler 5 yıl kuralını uygulamıyor; süre girdisi yok.
- Bölge Plancısı'nı ek gösterge ve ÖHT dahil tamamen jeolog grubuna koyuyor. 657 ek gösterge cetveli II-a ve ÖHT II (E)-1-b onu mühendis grubunda sayar.
- Programcı 2 yıllık 10/1: ÖHT 0 ve yan ödeme 1675. Doğrusu I sayılı cetvel (B) sıra 5 (1625) ve ilgili ÖHT.
- Tekniker/Programcı "Mesleki üst öğrenim (Teknik Öğretmen)": ek gösterge 0. 657 ek gösterge cetveli II-b gereği 1800/1700.
- Tabip grubu (13 profil): yalnız kalem adı farkı (209 sayılı Kanun ek 3 sabit ödeme), tutarlar aynı.

Memurlar.net:

- 2025/1 Hakem Kurulu Kararı m.65/1'in +10 tazminat puanını uygulamıyor. Madde, GİH ve yardımcı hizmetler kadrolarında (II) sayılı cetvel (A) bölümünün 7. ve alt grupları ile (III) sayılı cetvelin G bölümüne göre tazminat alanları kapsıyor; döner sermaye ve benzeri ilave alanlar hariç (ÇSGB görüşü). Bu, ÖHT farklarının büyük bölümünü açıklar.
- THS 5 yıl kuralını kısmen dereceden çıkarıyor (ör. İstidlalci 1–6. derece).
- Bölge Müdürü ek 10 "Bakanlık – Ankara, İstanbul, İzmir" tazminat göstergesi 3.395 yazılmış, doğrusu 33.950.
- Hâkim yardımcısının 2802 m.106/7 ek ödemesini vergi ve kesenek matrahına katıyor.

## Açık kalanlar

- **Cezaevi Müdürü** (MAHEP 4 koşul, 6 profil): üç ayrım cezaevinin tipine bağlı ve formda seçimi yok, bu yüzden tahmin üretilmedi.
  - Özel Tip ve E Tipi müdürlerine yan ödemede +200 puan (I sayılı cetvel, Adalet Bakanlığı NOT).
  - III sayılı cetvel G-4'te cezaevi türüne göre +13 veya +10 puan.
  - 657 ek gösterge cetvelinde dereceye göre satır.
- **Öğretmen 39112/39113 ek tazminat**: büyük olasılıkla kıyas eşlemesinde kariyer basamağı verilmedi; doğrulanmadı.
- **Sağlık unvanları** (hemşire, ebe, sağlık teknikeri vb.): Memurlar.net ile ek ödeme ve yan ödeme farkları, koşul adlarının eşlenmesine bağlı (375 KHK ek 9, 209 sayılı Kanun); kalem kalem çözümlenmedi.
- **Arama Kurtarma Teknisyeni**: AFAD ilavesi nedeniyle motor Memurlar.net'ten yüksek.
- **Arkeolog (Kültür ve Turizm Bakanlığı)**: kurumsal (H) bölümündeki yan ödeme (2025) ayrı aile, değiştirilmedi.
- **Ek 10 "Taban aylık ilave ödemesi"** (721 gösterge, Ocak 2026 katsayısıyla 1.000 TL): resmî dayanağı bulunamadı; değerler kaynak bordrosundan.
- Muhasebeci, Laborant gibi koşula bağlı yan ödeme farkları ayrıca incelenmeli.

## Kaynaklar

- [657 sayılı Devlet Memurları Kanunu](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.657.pdf)
- [2802 sayılı Hâkimler ve Savcılar Kanunu](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2802.pdf)
- [375 sayılı KHK (güncel)](https://www.mevzuat.gov.tr/MevzuatMetin/4.5.375.pdf)
- [HMB güncel Zam ve Tazminat Kararnamesi (Temmuz 2026)](https://ms.hmb.gov.tr/uploads/sites/23/2026/07/Guncel-Zam-ve-Tazminat-Kararnamesi-134cb8963529832e.pdf)
- [Kamu Görevlileri Hakem Kurulunun 2025/1 sayılı Kararı](https://www.lexpera.com.tr/resmi-gazete/metin/kamu-gorevlileri-hakem-kurulunun-26-8-2025-tarihli-ve-2025-1-sayili-karari-32999)
- [ÇSGB, ayniyat saymanı ilave tazminat ödemesi görüşü (65. madde, +10 puan)](https://www.csgb.gov.tr/Media/njndczc2/ayniyat-saymanı-ilave-tazminat-ödemesi.pdf)
