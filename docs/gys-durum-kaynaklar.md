# GYS · devir notu (eklenenler, karantina, bekleyenler)

Bu dosya, bir ajanın yarım bıraktığı GYS işini başka bir ajanın kaldığı yerden sürdürebilmesi için tutulur.
Sayılar için önce `docs/gys-durum.md` (otomatik üretilir), ayrıntı ve karar için bu dosya okunur.
Son güncelleme: 2026-12-09

## 1. Eklendi (aktif, güven ≥ 85)

| Parti | Dosya | Kayıt | Kaynak | Güven | Durum |
|---|---|---|---|---|---|
| Anayasa pilot | `src/data/gys-sorular-sorutxt-anayasa-pilot.json` | 17 (anayasa-pilot-001..017) | sorular.txt, madde bazlı | 90 | commit 938cde23 |
| 657 DMK pilot | `src/data/gys-sorular-sorutxt-657-pilot.json` | 21 (657-pilot-001..021) | sorular.txt, madde bazlı | 90 | commit 938cde23 |
| Kamusınav özgün parti 01 | `src/data/gys-sorular-kamusinav-ozgun-parti-01.json` | 17 (kam-ozgun-01-001..017) | kamusinav, cevap anahtarı yok, şıklardan seçildi | 88 | **commit edilmedi**, `gys-dogrula` ve kapsam denetimi geçti |

## 2. Karantina (pasif tutuldu, yayına girmez)

| Ne | Dosya | Adet | pasifNeden | Neden karantinada |
|---|---|---|---|---|
| Semantik cevap eşleştirmeleri | `src/data/gys-sorular-kamusinav-semantik.json` | 361 | `yeniden-inceleme-bekliyor` | Doğru cevap ve madde bağlamı yeniden incelenecek. **Bu oturumda yerelde pasif yapıldı, commit edilmedi.** |
| Resmî kaynak doğrulaması olmayan ham kayıtlar | `src/data/gys-sorular-eski-havuz-imported.json` | 12.427 | `ham-kaynak-resmi-dogrulama-bekliyor` | Yayın paketine girmez. |
| Güven < 85 | çeşitli | 1.834 | `guven-esigi-altinda` | Ajan incelemesi bekliyor. |
| Kapsam dışı | çeşitli | 126 | `kapsam-disi` | `gys-kapsam.json` kuralına göre konu dışı (K17). Ajan onayı açamaz. |

Karantina kuralı: bir kayıt **yalnızca kaynağı doğrulandığında** aktif yapılır. Doğrulanamayan kayıt pasif kalır ve `pasifNeden` boş bırakılmaz.

## 3. Bekleyen (işlenmedi)

| Kaynak | Kalan | Not |
|---|---|---|
| kamusinav_sorular.txt | ≈48.199 benzersiz, 17 işlendi | Sıra: kamusinav → master → ajan kuyruğu → sorular.txt (kullanıcı talebi). |
| ADALET_BAKANLIGI_MASTER (denetim bekleyen) | 1.243 | Güven ve kaynak denetimi bekliyor. |
| Ajan kuyruğu | 14.937 | Veride `durum: 'ajan_kuyruk'` yok; sayı eski envanterden. |
| sorular.txt | ≈122.675 satır | Yalnızca ≈%0,2 entegre. 186 kategorinin 29'u mevcut müfredata eşleşiyor (`gys-mufredat.json`). |

## 4. Açık testler (son koşu: 6 geçti, 5 kaldı)

Koşu: `npx playwright test tests/gys-eski-havuz.spec.ts tests/gys-cikmis-sorular.spec.ts`

- `gys-cikmis-sorular.spec.ts:26` — çıkmış sorular şemaya uyar ve ağaçta konuya bağlanır. Eski beklenti (tek doğru) ile `cikmis-2023` çoklu doğru kayıtları çelişiyor.
- `gys-cikmis-sorular.spec.ts:53` — çıkmış uyarlamalar genel havuzlara katılır. Beklenti güncellenmedi.
- `gys-cikmis-sorular.spec.ts:80` — her son kategoride en az bir aktif soru. Bazı ÜDS kategorilerinde aktif soru yok; beklenti veri ile uyumsuz.
- `gys-eski-havuz.spec.ts:63` — ham eski havuz yayın paketine sızmaz. **Gerçek ihlal olabilir**; kontrol edilmeli.
- `gys-eski-havuz.spec.ts:79` — kanıtsız semantik cevap eşleştirmeleri karantinada kalır. Semantik dosyada 520 kayıt güven > 70 iken test ≤ 70 bekliyor; 361 kayıt pasif yapıldıktan sonra kalan aktiflerin kanıtı yok.

Kural: bir test beklentisini düzeltmeden önce veri neden değiştiğini bu dosyaya yazın. Testi zayıflatmak tek başına çözüm değildir.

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

1. `node scripts/gys-dogrula.mjs` ve `node scripts/gys-paketle.mjs` çalıştır.
2. Semantik karantinadaki 361 kaydı kaynakla yeniden incele; kanıt yoksa pasif kalsın.
3. Beş açık testi yukarıdaki maddeye göre düzelt ya da gerekçeli olarak güncelle.
4. Testler geçince yalnızca GYS dosyalarını ve `docs/gys-durum*` dosyalarını commit et.
5. `node scripts/gys-durum.mjs --test-notu "..."` ile panoyu yenile.
