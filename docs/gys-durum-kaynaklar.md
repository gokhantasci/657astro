# GYS · devir notu (eklenenler, karantina, bekleyenler)

Bu dosya, bir ajanın yarım bıraktığı GYS işini başka bir ajanın kaldığı yerden sürdürebilmesi için tutulur.
Sayılar için önce `docs/gys-durum.md` (otomatik üretilir), ayrıntı ve karar için bu dosya okunur.
Son güncelleme: 2026-12-10 (ham havuz resmî madde üretimi ve mevzuat yenilemesi)

## 1. Eklendi (aktif, güven ≥ 85)

| Parti | Dosya | Kayıt | Kaynak | Güven | Durum |
|---|---|---|---|---|---|
| Anayasa pilot | `src/data/gys-sorular-sorutxt-anayasa-pilot.json` | 17 (anayasa-pilot-001..017) | sorular.txt, madde bazlı | 90 | commit 938cde23 |
| 657 DMK pilot | `src/data/gys-sorular-sorutxt-657-pilot.json` | 21 (657-pilot-001..021) | sorular.txt, madde bazlı | 90 | commit 938cde23 |
| Kamusınav özgün parti 01 | `src/data/gys-sorular-kamusinav-ozgun-parti-01.json` | 17 (kam-ozgun-01-001..017) | kamusinav, cevap anahtarı yok, şıklardan seçildi | 88 | **commit edilmedi**, `gys-dogrula` ve kapsam denetimi geçti |
| Kamusınav → master güvenli kimlik bağı | 7 mevcut GYS paketi | 25 kaynak kimliği | 4-5 şık örtüşmesi + soru kökü Jaccard ≥ 0,70 + doğrulanmış master cevabı | mevcut kayıtların güveni ≥ 85 | commit edilmedi; yeni soru çoğaltılmadı |
| sorular.txt → master güvenli kimlik bağı | 13 mevcut GYS paketi | 867 kaynak kimliği | kategori/mevzuat uyumu + soru kökü Jaccard ≥ 0,80 | mevcut kayıtların güveni ≥ 85 | commit edilmedi; ayrı `kaynakSorularTxtIds` alanı |
| sorular.txt → resmî madde ve aktif kök bağı | 42 mevcut GYS paketi | 2.202 kaynak kimliği | resmî madde kapsaması ≥ 0,72 + fark ≥ 0,12 + aktif kök Jaccard ≥ 0,45 | mevcut kayıtların güveni ≥ 85 | commit edilmedi; K17 doğrulaması geçti |
| Kamusınav resmî madde üretimi | `src/data/gys-sorular-kamusinav-resmi-uretim.json` | 81 aktif soru / 256 kaynak kimliği | güncel resmî madde metni, komşu madde çeldiricileri, otomatik K1–K17 denetimi | 87–92 | commit edilmedi; kural sorunu yok |
| sorular.txt resmî madde üretimi | `src/data/gys-sorular-sorutxt-resmi-uretim.json` | 893 aktif soru / 3.618 kaynak kimliği | açık madde veya yüksek kapsama eşleşmesi; güncel resmî madde metni | 85–92 | commit edilmedi; kural sorunu yok, 278 güvenli eş kök 18 kanonik pakete bağlandı |
| Gece özgün partiler (2026-12-09) | `gys-sorular-ozgun-matematik-02.json` (90), `gys-sorular-ozgun-mevzuat-a-02.json` (70), `-b-02` (100), `-c-02` (48), `-d-02` (92), `-e-02` (123), `-f-02` (124) | 739 (`gece-*`, g-02 dahil) | yerel `public/dosyalar/gys-mevzuat` metni, alıntı betikle birebir doğrulandı; İİK/TTK/TBK/Damga/KDV/6284/5302/BİGM genelgeleri yerelde yok ya da işlenmedi | 95 | **commit edilmedi**, `gys-dogrula` + kapsam denetimi geçti; betikler `scripts/gys-ozgun-soru/` |

## 2. Karantina (pasif tutuldu, yayına girmez)

| Ne | Dosya | Adet | pasifNeden | Neden karantinada |
|---|---|---|---|---|
| Semantik cevap eşleştirmeleri | `src/data/gys-sorular-kamusinav-semantik.json` | 361 | `yeniden-inceleme-bekliyor` | Doğru cevap ve madde bağlamı yeniden incelenecek. **Bu oturumda yerelde pasif yapıldı, commit edilmedi.** |
| Master arşivinde güncel mevzuatla çelişen | denetim raporunda kimlikli | 103 | `guncel-mevzuatla-celisiyor` | Eski cevap güncel hükümle çeliştiği için aktif yapılmadı. |
| Master arşivinde resmî sınav kapsamı dışı | çeşitli | 27 | `kapsam-disi` | Kimlik ve içerik korunur; K17 gereği yayına girmez. |
| Kamusınav resmî seçenek eşleşmesi | `src/data/gys-sorular-kamusinav-resmi-eslesme.json` | 292 → 222 aktif, 70 pasif (2026-12-10 turu) | 4 ajanlı madde doğrulaması (`scripts/gys-eslesme-dogrula/`, `uygula.mjs`) | Doğru cevabı yanlış çıkan ~25 kayıt düzeltildi; adı değişmiş/kaldırılmış kurum, yeniden değerlemeli tutar, tekrar ve kapsam dışı olanlar pasif. Güncellik yalnız yerel `gys-mevzuat` JSON'una göre yargılandı, mevzuat.gov.tr ile canlı karşılaştırılmadı. |

Karantina kuralı: bir kayıt **yalnızca kaynağı doğrulandığında** aktif yapılır. Doğrulanamayan kayıt pasif kalır ve `pasifNeden` boş bırakılmaz.

## 3. Bekleyen (işlenmedi)

| Kaynak | Kalan | Not |
|---|---|---|
| kamusinav_sorular.txt | 51.543 kaynak kimliği cevap doğrulaması bekliyor | 54.464 satır / 47.776 tekil; 2.921 kimlik aktif kayda bağlı. Düşük eşikli eşleşmeler uygulanmadı. |
| ADALET_BAKANLIGI_MASTER | 0 | 14.473 kimliğin envanteri tam: 13.553 aktif, 790 tekrar, 103 güncel mevzuatla çelişen, 27 kapsam dışı. |
| sorular.txt | 116.219 kaynak kimliği | 122.851 satır / 119.174 tekil; 6.632 kimlik aktif kayda bağlı. 186 kategorinin bir kısmı mevcut PGM 2025 kapsamından daha geniştir. |

## 4. Testler (son koşu: temel veri doğrulamaları geçti)

- 2026-12-10: `node scripts/gys-dogrula.mjs`: **geçti**, 79 paket / 35.115 tekil soru / 16.576 aktif soru.
- 2026-12-10: `node scripts/gys-kapsam-denetim.mjs`: **geçti**, 16.576 aktif soru / 0 kapsam ihlali.
- 2026-12-10: AYM'nin resmî güncel Anayasa metninden 177 ana + 21 geçici madde yeniden üretildi; 198/198 madde, yinelenen/eksik/bozuk karakter yok, anayasal kısım kapsamları K17 ile doğrulandı.
- 2026-12-10: hedefli Playwright veri turunda **9 test geçti**; arşiv karantinası, tekil kimlikler ve örnek cevap anahtarları doğrulandı. Bir veri testi ağaçtaki 10 boş ÜDS son kategorisini bildirdi; iki arayüz testi yerel Playwright tarayıcısı kurulu olmadığı için başlayamadı.
- 2026-12-10: iki resmî üretim paketinde `gys-paket-kural-denetle`: **geçti**, sorunlu kayıt 0.
- 2026-12-10: `gys-eski-havuz-tamlik-denetimi`: master **tamamlandı**; kamusinav ve sorular.txt **devam ediyor**.
- 2026-12-10: 28 mevzuat dosyası `mevzuat.gov.tr` üzerinden yenilendi. Anayasa ayrıştırması güvenlik eşiğine takıldığı için mevcut dosya korundu; 6284 yerel dosyası bulunamadı.
- 2026-12-10: `gys-sorular-eski-havuz-imported.json` içindeki 14.199 ham kayıt bütünüyle karantinaya alındı; yayın paketinde ham/doğrulanmamış master kaydı bırakılmadı.

- 2026-12-09: `node scripts/gys-paketle.mjs`: **geçti**, 69 paket / 16.632 aktif soru.
- 2026-12-09: `node scripts/gys-dogrula.mjs`: **geçti**, 33.402 tekil soru, 10 GYS + 12 ÜDS, 40 konu.
- 2026-12-09: `node scripts/gys-kapsam-denetim.mjs`: **geçti**, 16.632 aktif soru / 0 kapsam ihlali.
- 2026-12-09: `node scripts/gys-eski-havuz-denetle.mjs ...`: **geçti**, master bekleyen 0.
- 2026-12-09: `node scripts/gys-eski-havuz-tamlik-denetimi.mjs`: master **tamamlandı**; kamusinav ve sorular.txt **devam ediyor**.
- 2026-12-09: `git diff --check`: **geçti** (yalnız CRLF/LF uyarısı var).

- `gys-eski-havuz.spec.ts:63` (ham havuz sızmaz): **veri politikası uygulandı.** 14.199 ham kaydın tamamı `ham-kaynak-resmi-dogrulama-bekliyor` nedeniyle pasif; yalnız ayrı doğrulanmış/özgün paketler yayına girer.
- `gys-eski-havuz.spec.ts:79` (semantik karantina): **düzeltildi.** Güven ≤ 70 beklentisi kaldırıldı; semantik kayıtlar güven puanından bağımsız olarak karantinada kalır. `ks-sem-4590` için eski beklenti (`Kanuni hakim güvencesi`) yerine `pasif: true` denetleniyor; kaydın doğru cevabı zaten `Hak arama hürriyeti` olarak düzeltilmiş.
- `gys-cikmis-sorular.spec.ts:26`, `:53`: çoklu doğru alternatif havuzu, resmî RAYP kaynağı ve pasif uyarlama politikasıyla uyumlu güncellendi; hedefli veri testleri geçti.
- `gys-cikmis-sorular.spec.ts:80`: sekiz boş ÜDS son kategorisi nedeniyle kırmızı; bu ham havuz entegrasyonundan ayrı içerik açığıdır.

## 5. Bilinen veri sorunları

- `gys-sorular-eski-havuz-imported.json`: 1.508 kaydın `mevzuatAlinti` alanında açıklama metni var (alan hatası).
- Pasif kayıtlardan bazılarında `www.<birimadı>.adalet.gov.tr` gibi yer tutucu seçenekler var (yalnızca pasif).
- `src/data/gys-sorular-kamusinav.json` git'te izli ama çalışma ağacında silinmiş. Bu oturumda ben silmedim; geri yüklenmedi. Silme kasıtlı mı teyit edilmeli.
- `scripts/verified-kamusinav-answers.json` yalnızca 1 doğrulanmış kamusinav cevabı içeriyor (anahtar 105655).

## 6. Commit / deploy durumu

- Yerel `main` ile `origin/main` aynı GYS işlerini içerir (76ee17e8); yerelde GYS dışı ~37 değişiklik ve yukarıdaki 3 GYS dosyası commit edilmemiş.
- GYS dışı değişiklikler (`.github/workflows`, `scripts/instagram*`, `scripts/haberler.mjs`, `src/content/yazilar`, mülakat verisi, `global.css`) **kullanıcı onayı olmadan commit edilmez.** Workflow ve Instagram değişiklikleri otomasyon yan etkisi üretebilir.
- `wt-deploy` klasörü (geçici worktree) Windows uzun yol hatası nedeniyle silinemedi; yoksay veya elle sil.

## 7. Sıradaki adım (devralan ajan)

1. Anayasa için 2709 resmî HTML ayrıştırmasını düzelt; madde sayısı güvenlik eşiğini geçmeden kaynak dosyasını yenileme.
2. `kamusinav_sorular.txt` için pasif 292 resmî seçenek eşleşmesini tek tek/partiler hâlinde güncel hükümle doğrula; yalnız kanıtlı olanları özgünleştirip aktif yap.
3. `sorular.txt` içinde en büyük kategorileri kapsam ve resmî kaynak bulunabilirliğine göre partilere ayır; kaynak kimliği başına düzeltme/üretim kanıtı tut.
4. Semantik karantinadaki 361 kaydı kaynakla yeniden incele; kanıt yoksa pasif kalsın.
5. Açık testleri veri politikasıyla uyumlu düzelt; ardından `gys-paketle`, hedefli Vitest ve `git diff --check` çalıştır.

## 8. Mülakat yeniden yazımı (2026-12-09)

`src/data/mulakat.json` 2.167 kayıt için yeniden yazıldı: `soru` tek hedefli, `kisa` doğru şık(lar) (ad/sayı/terim), `cevap` açıklama; yanlış şıklar `mulakat-celdiriciler.json` içinde (5-7 kısa şık). 120 kayıt yanlış, zamana bağlı ya da belirsiz olduğu için eski hâliyle bırakıldı: `scripts/mulakat-yeniden/sorunlu.json`. Parçalar `scripts/mulakat-yeniden/parca-NN.json`, birleştirme `birlestir.mjs` (elle düzeltmeler `parca-99.json` içinde tutulur; en son uygulanır). `/soru/mul-…` sayfaları üretilmez; istemci bağlantı vermez. Commit edilmedi.
