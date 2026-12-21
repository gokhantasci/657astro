# K-1147 · Memur ve 4/B fark dönemi

21 Aralık 2026 · 657astro · Yerel kabul

## Seçim

- Türkiye saatinde 15 Haziran 00.00 ile 18 Haziran 00.00 arası temmuz, aynı aralık günlerinde izleyen ocak için Maaş + 14 günlük fark seçilir. Bitiş anı hariçtir. Paylaşılan bağlantıda dönem, ay veya hesaplama tercihi verilmişse önceliklidir. İlgili dönem yoksa katsayı üretilmez.
- [11 Mayıs 2026 tarihli resmî görüş](https://webdosya.csb.gov.tr/v2/yerelyonetimler/2026/05/11-05-2026-Memur-maa-farklar-n-n-ayl-a-hak-kazan-lan-ay-n-g-n-say-s-zerinden-hesaplanmas-gerekti-i-hakk-nda-20260512153134.pdf#page=1) uyarınca memurun peşin maaşında ocakta 14/31, temmuzda 14/30 uygulanır. 15’inci gün sonraki aylığın ilk günüdür. Ana tutar aylık nettir, net fark ayrı satırda yer alır.
- [KBS 4/B Kılavuzu, s.36–39](https://ms.hmb.gov.tr/uploads/sites/3/2022/05/4B_Sozlesmeli_Personel_Uygulama_Kilavuzu_V4.pdf#page=36) peşin ücrette ocak/temmuz farkını ayrı hesaplama olarak ele alır. 4/B satırı, sözleşme ücretinin katsayı ile aynı oranda arttığı varsayımına dayalı **brüt tahmindir**. Memurdaki gün oranı varsayılmıştır. Tek seferlik ikramiye dışarıda tutulur, aylık nete eklenmez. Gerçek bordroyla bağımsız mali kontrol bekler.
- İşçi, emekli, muhtar ve diğer özel statülere memur farkı eklenmedi. Ortak memur tahmini kullanan sayfalar hedef yıl tarifesini alır.

## Gelir vergisi istisnası

[GİB ücret rehberi](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=DUYURU%2FUNIVERSAL%2F2026%2F2026_Ucret_Geliri.pdf#page=10) kapsamında ayın istisnası ve kullanılabilen tutar ayrıdır. Ocak önizlemesi aralık matrahını ve önceden kullanılan GV/DV istisnasını devralmaz. Memur farkına ikinci kez istisna tanınmaz. Aylık matrah birleşik hesapta farkın önceki matrahına eklenir.

2027 için doğrulanmış tarife ve asgari ücret veri dosyası yok. [ÇSGB komisyon duyurusu](https://www.csgb.gov.tr/tr/haberler/asgari-ucret-tespit-komisyonu-ikinci-kez-toplandi-1/) kesin tutar yerine müzakere bilgisidir. Form son bilinen vergi yılını açıkça gösterir. İsteğe bağlı brüt asgari ücret alanı yalnız eksik yıl tahmininde kullanılır. Hedef yıla ait doğrulanmış tarife veri setine eklendiğinde sonraki derlemede öncelik ona geçer.

## Kabul

- 725 dosya tip kontrolü, 0 hata ve 0 uyarı. Astro üretim derlemesi 41.523 sayfa, 12 dakika 12 saniye, çıkış 0.
- Edge ve hesap testlerinde 64/64 geçti. İstanbul saat sınırları, 14/31 ve 14/30, bağlantı önceliği, elle seçim, iki robotta aralıktan ocağa geçiş, varsayımsal tarife ve ayrı fark satırı sınandı. Yalnız testte kullanılan 20.000 TL brüt, %15 prim ve %16 sentetik dilimle 2.720 TL istisna doğrulandı. Bu değerler tahmin veya resmî ücret değildir.
- İlk kez boş bırakılan opsiyonel alan hesabı engelledi, düzeltildi. Yazı testindeki ikinci yazının bağlantısı ilk yazının seçicisine karışıyordu, test ilgili yazı ile sınırlandı. Statik sunucu sayaç POST isteklerini karşılamaz. Sayaç ve canlı yayın bu testin kapsamı dışındadır.
- Geri alma yalnız bu maaş değişikliklerini geri çevirmektir. Kaydedilmiş kullanıcı verisi veya canlı vergi cetveli değiştirilmedi.
