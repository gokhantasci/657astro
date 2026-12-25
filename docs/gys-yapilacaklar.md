# GYS · ileride yapılacaklar

> **Güncel kurallar: [GYS-KURALLAR.md](GYS-KURALLAR.md).** Bu belge ayrıntı, örnek ve geçmiş için durur. Çelişkide GYS-KURALLAR.md geçerlidir.

Son güncelleme: 02.12.2026

## Çıkmış sorular

- 30.11.2025 Adalet Bakanlığı GYS ve unvan değişikliği sınavının soruları ilgili derslerin alt kategorilerine ekleniyor. Kaynak: ÖDSGM duyurusu (A ve B kitapçıkları, cevap anahtarı her kitapçığın son sayfasında). İçe aktarma kuralları ve kaynak tablosu: `docs/gys-cikmis-sorular.md`.
- Daha önceki yılların resmî olarak yayımlanmış bütün GYS ve unvan değişikliği sorularını (ÖDSGM/MEB, ÖSYM, Adalet Bakanlığı PGM/CTE) bulup aynı biçimde eklemek. Her sınav ayrı dosyada durur: `src/data/gys-sorular-cikmis-<yıl>*.json`, `tur: "cikmis"`. Yayımlanmamış yıllar belgede ayrıca belirtilir.
- İptal edilen ya da cevabı tartışmalı sorular eklenmez, belgede listelenir.

## Bilinen açıklar

- Yaprak alt kategori bağlantıları (`/sinav/<…>/<yaprak>/`) için statik sayfa üretilmiyor; `gysSinavSayfalari` yalnız alt düğümü olan kategorilere sayfa açıyor. Bağlantı ya yaprağa sayfa üretmeli ya da çalışma ekranına (`/?secim=<id>`) gitmeli.
- Kitapçık ve rastgele soru araçları `public/dosyalar/gys-sorular-havuz.json` dosyasını kullanır. Dosya yalnız `predev` ve `prebuild` adımında üretilir; geliştirme sunucusu açıkken soru eklenirse `node scripts/gys-paketle.mjs` yeniden çalıştırılmalı.
- `tests/gys-v6.spec.ts`, `tests/gys.spec.ts`, `tests/gys-pgm-2025.spec.ts`, `tests/subdomain-apps.spec.ts` içinde bu çalışmadan önce de var olan beş hata: `/sinavlar/` sayfasında "Ek-2/D · Yazı İşleri Müdürü" metni, `data-gys-st-hata-2` öğesi, sınav sayfasındaki `/?secim=…&baslat=1` bağlantı biçimi, `elektronikBag` bağlantı biçimi ve on parmak "VURUŞ HIZI ANALİZİ" metni.
