# GYS veri durum panosu

Bu dosya `node scripts/gys-durum.mjs` ile üretilir; elle düzenlemeyin. Diğer ajanlar işe başlamadan önce okuyun.

Son üretim: 2026-12-09
Son test koşusu: gys-eski-havuz 3/3 geçti; gys-cikmis-sorular 3 kırmızı (bkz. docs/gys-durum-kaynaklar.md bölüm 4)

## Özet

- Toplam kayıt (dosyalar arası kopya dahil): **33234**
- Aktif (`pasif` değil): **16113**
- Pasif (karantina/bekleyen dâhil): **17121**
- `durum: ajan_kuyruk` olan: **0**

## Pasif nedenlere göre

| pasifNeden | Adet |
|---|---|
| `ham-kaynak-resmi-dogrulama-bekliyor` | 12427 |
| `guven-esigi-altinda` | 1834 |
| `(belirtilmemiş)` | 1624 |
| `yeniden-inceleme-bekliyor` | 361 |
| `sistemde-tekrar` | 230 |
| `semantik-cevap-dogrulamasi-bekliyor` | 213 |
| `kapsam-disi` | 126 |
| `sistemde-tekrar: 127 sayılı Genelgenin aynı hükmünü temsil eden resmî kaynakla doğrulanmış soru mevcut` | 67 |
| `resmi-sayfa-cevap-kapsami-zayif` | 58 |
| `sistemde-tekrar: 168 sayılı Genelgenin aynı hükmü resmî kaynakla doğrulanmış aktif sorularda temsil ediliyor` | 46 |
| `mukerrer-soru` | 28 |
| `sistemde-tekrar: aynı hüküm resmî kaynakla doğrulanmış aktif çoklu seçim sorusunda temsil ediliyor` | 28 |
| `resmi-madde-eslesmesi-bekliyor` | 22 |
| `kaynak-cevap-anlam-denetimi-bekliyor` | 18 |
| `eksik-onerme-kalite-denetimi` | 16 |
| `konu-siniri-ve-kaynak-atfi-duzeltmesi-bekliyor` | 8 |
| `mukerrer-soru-koku-yeniden-yazim-bekliyor` | 6 |
| `gecici-madde-guncellik-denetimi-bekliyor` | 5 |
| `129-1-guncel-resmi-kaynak-bekliyor` | 4 |

## Dosyalara göre

| Dosya | Toplam | Aktif | Pasif | ajan_kuyruk |
|---|---|---|---|---|
| `gys-sorular-adalet-alan.json` | 38 | 7 | 31 | 0 |
| `gys-sorular-akdeniz-657-uyarlanmis.json` | 40 | 40 | 0 | 0 |
| `gys-sorular-cikmis-2023.json` | 438 | 264 | 174 | 0 |
| `gys-sorular-cikmis-2025.json` | 529 | 478 | 51 | 0 |
| `gys-sorular-cikmis-ortak.json` | 110 | 68 | 42 | 0 |
| `gys-sorular-cmk-yakalama.json` | 10 | 9 | 1 | 0 |
| `gys-sorular-eh-657.json` | 1213 | 1109 | 104 | 0 |
| `gys-sorular-eh-adalet-personel.json` | 776 | 733 | 43 | 0 |
| `gys-sorular-eh-anayasa.json` | 607 | 598 | 9 | 0 |
| `gys-sorular-eh-eksik-dersler.json` | 756 | 615 | 141 | 0 |
| `gys-sorular-eh-genelge.json` | 1759 | 902 | 857 | 0 |
| `gys-sorular-eh-magdur-aile.json` | 1902 | 1563 | 339 | 0 |
| `gys-sorular-eh-mali-ihale.json` | 476 | 468 | 8 | 0 |
| `gys-sorular-eh-ortak.json` | 1933 | 1622 | 311 | 0 |
| `gys-sorular-eh-tebligat.json` | 200 | 192 | 8 | 0 |
| `gys-sorular-eh-uyap-segbis.json` | 441 | 341 | 100 | 0 |
| `gys-sorular-eh-yargi.json` | 2497 | 2228 | 269 | 0 |
| `gys-sorular-eh-yazi-isleri.json` | 725 | 702 | 23 | 0 |
| `gys-sorular-eski-havuz-5271_sayili_ceza_muhakemesi_kanunu-01.json` | 37 | 37 | 0 | 0 |
| `gys-sorular-eski-havuz-denetlenen.json` | 395 | 395 | 0 | 0 |
| `gys-sorular-eski-havuz-imported.json` | 14199 | 1662 | 12537 | 0 |
| `gys-sorular-genelge-arsiv.json` | 25 | 17 | 8 | 0 |
| `gys-sorular-genelge-bigm.json` | 35 | 24 | 11 | 0 |
| `gys-sorular-genelgeler.json` | 8 | 3 | 5 | 0 |
| `gys-sorular-icra.json` | 15 | 13 | 2 | 0 |
| `gys-sorular-kamusinav-657-anayasa.json` | 50 | 50 | 0 | 0 |
| `gys-sorular-kamusinav-kanitli.json` | 9 | 2 | 7 | 0 |
| `gys-sorular-kamusinav-ozgun-parti-01.json` | 17 | 17 | 0 | 0 |
| `gys-sorular-kamusinav-parti2.json` | 40 | 40 | 0 | 0 |
| `gys-sorular-kamusinav-parti3.json` | 40 | 40 | 0 | 0 |
| `gys-sorular-kamusinav-resmi-eslesme.json` | 292 | 264 | 28 | 0 |
| `gys-sorular-kamusinav-semantik.json` | 585 | 0 | 585 | 0 |
| `gys-sorular-kamusinav-uyarlanmis.json` | 204 | 199 | 5 | 0 |
| `gys-sorular-kamusinav-verified.json` | 1 | 1 | 0 | 0 |
| `gys-sorular-kamusinav-yargi-tebligat.json` | 50 | 48 | 2 | 0 |
| `gys-sorular-kurum-cikmis-uyarlanmis.json` | 22 | 20 | 2 | 0 |
| `gys-sorular-mali-uds-derin.json` | 135 | 44 | 91 | 0 |
| `gys-sorular-meb8-inkilap-uyarlanmis.json` | 45 | 45 | 0 | 0 |
| `gys-sorular-mevzuat-detay.json` | 1306 | 249 | 1057 | 0 |
| `gys-sorular-mevzuat-ozgun.json` | 406 | 340 | 66 | 0 |
| `gys-sorular-ortak.json` | 41 | 11 | 30 | 0 |
| `gys-sorular-parti10.json` | 30 | 30 | 0 | 0 |
| `gys-sorular-parti11.json` | 24 | 24 | 0 | 0 |
| `gys-sorular-parti12.json` | 16 | 16 | 0 | 0 |
| `gys-sorular-parti13.json` | 24 | 24 | 0 | 0 |
| `gys-sorular-parti14.json` | 20 | 20 | 0 | 0 |
| `gys-sorular-parti15.json` | 24 | 24 | 0 | 0 |
| `gys-sorular-parti16.json` | 26 | 26 | 0 | 0 |
| `gys-sorular-parti17.json` | 30 | 30 | 0 | 0 |
| `gys-sorular-parti18.json` | 25 | 25 | 0 | 0 |
| `gys-sorular-parti4.json` | 20 | 20 | 0 | 0 |
| `gys-sorular-parti5.json` | 20 | 18 | 2 | 0 |
| `gys-sorular-parti6.json` | 20 | 20 | 0 | 0 |
| `gys-sorular-parti7.json` | 25 | 24 | 1 | 0 |
| `gys-sorular-parti8.json` | 25 | 24 | 1 | 0 |
| `gys-sorular-parti9.json` | 30 | 25 | 5 | 0 |
| `gys-sorular-sorutxt-657-pilot.json` | 21 | 21 | 0 | 0 |
| `gys-sorular-sorutxt-anayasa-pilot.json` | 17 | 17 | 0 | 0 |
| `gys-sorular-sorutxt-guvenlik.json` | 8 | 8 | 0 | 0 |
| `gys-sorular-sorutxt-iyuk-23.json` | 5 | 5 | 0 | 0 |
| `gys-sorular-sorutxt-mali-yargi.json` | 8 | 7 | 1 | 0 |
| `gys-sorular-sorutxt-mevzuat.json` | 50 | 50 | 0 | 0 |
| `gys-sorular-sorutxt-ortak.json` | 50 | 49 | 1 | 0 |
| `gys-sorular-sorutxt-parti2.json` | 40 | 40 | 0 | 0 |
| `gys-sorular-sorutxt-parti3.json` | 40 | 40 | 0 | 0 |
| `gys-sorular-uds-konu.json` | 42 | 19 | 23 | 0 |
| `gys-sorular-uds.json` | 20 | 12 | 8 | 0 |
| `gys-sorular-yargi-derin.json` | 110 | 5 | 105 | 0 |
| `gys-sorular.json` | 57 | 30 | 27 | 0 |

## Kaynak havuzlarında kalan iş (son ölçüm, elle girilir)

Bu sayılar `scripts/gys-durum.mjs` tarafından hesaplanmaz; ölçüm tarihi ve yöntemi docs/gys-durum-kaynaklar.md dosyasında tutulur.
Bir kaynak tamamlandıkça ilgili satırı güncelleyin.

| Kaynak | Kalan | Durum |
|---|---|---|
| D:Eski Soru Havuzu · kamusinav_sorular.txt | benzersiz soru sayısı ölçülmedi (≈48.199 benzersiz kayıt) | kamusinav-ozgun-parti-01 (17 soru) işlendi |
| ADALET_BAKANLIGI_MASTER (denetim bekleyen) | 1.243 | işlenmedi |
| Ajan kuyruğu | 14.937 | işlenmedi |
| D:Eski Soru Havuzu · sorular.txt | ≈122.675 satır | ≈%0,2 entegre (anayasa-pilot 17, 657-pilot 21) |
