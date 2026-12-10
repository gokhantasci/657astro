# Mülakat sorularını yeniden yazma yönergesi

Kaynak: src/data/mulakat.json (liste; sıra sabit). Her kayıt: slug, soru, cevap, mulakat(bool), aciklama?.
Hedef: her kaydı, GYS sitesindeki ÇOKTAN SEÇMELİ mülakat testinde ve ana sitedeki soru sayfasında anlamlı olacak biçime çevirmek.

## Çıktı (kendi parçan için scripts/mulakat-yeniden/parca-NN.json, UTF-8 JSON dizisi)
{ "slug": "<aynen>", "soru": "...", "kisa": ["..."], "cevap": "...", "y": ["...","...",...] }
- soru: açık, tek anlamlı, tam cümlelik soru. Hedefi tek bir ad/sayı/terim/kısa ifade olacak biçimde kur ("kimdir, hangisidir, kaçtır, hangi yıl, hangi kanundur" vb.). Gereksiz kalabalık (iki sorunun birleşimi, 've hangi başarıya imza atmıştır' gibi) varsa sadeleştir; soru çevresindeki bağlamı koru. Soru metninde ** yıldız süsü varsa kaldır. Kişi örneklerinde gerçek kişi adlarını (olay gerçekten o kişiye ait genel kültür bilgisiyse koru; hayali örnek vakadaki 'Ahmet' gibi adları değiştir).
- kisa: DOĞRU ŞIK(LAR). Yalnızca ad / sayı / terim / çok kısa ifade (genelde en çok 8 kelime). Cümle YOK. Soru "hangileridir/nelerdir" ise birden fazla doğru öğe olabilir (örn. ["Süleymaniye Camii","Selimiye Camii"] değil, tek öğe başına ayrı şık olacaksa ayrı kısa dizi; aynı soru hem kalfalık hem ustalık gibi çift cevap isterse soruyu tek hedefe böl: "Mimar Sinan'ın ustalık eseri hangisidir?"). Mevzuat sorularında kısa hüküm ifadesi (örn. "Üç ay", "Valilik", "Her zaman ileri sürebilir") yaz.
- cevap: eski tam cevabı AÇIKLAMA olarak koru; cümle tam, bilgi doğru ve yeni soruyla uyumlu olsun (gerekirse başa kısa cevabı koyup bağlamı ekle). Orijinalde olmayan yeni olgu EKLEME.
- y: 5 ila 7 YANLIŞ ŞIK. Hepsi kisa ile aynı türde ve benzer uzunlukta (kisa kişi adıysa hepsi kişi adı; yıl ise hepsi yıl; kanun adıysa hepsi kanun adı). Makul çeldirici olmalı ama KESİN OLARAK YANLIŞ olmalı: doğru cevapla çelişen ve herhangi bir kabul edilebilir okumada doğru sayılamayan şıklar. Başka şahısların gerçek başarılarını çeldirici yaparken sorulan bağlamda yanlış olduklarından emin ol. Emin olamıyorsan o çeldiriciyi yazma. kisa ile aynı anlamı taşıyan (parafraz) çeldirici koyma. Bir şık başka bir şıkkın içinde geçmesin.

## Kesin kurallar
- Doğru cevap YALNIZCA mevcut `cevap` metnindeki bilgiden çıkarılır; kendi hafızandan doğru cevap UYDURMA. Cevap metni yanlış/çelişkili/anlamsız görünüyorsa kaydı "sorunlu": "<neden>" alanıyla işaretle ve soru/kisa/y alanlarını boş bırak (ben ayrıca ele alırım).
- Zamana bağlı bilgilerde (şu anki görevli, güncel oran/tutar) çeldiriciye eski/gelecek geçerli değerleri KOYMA; belirsizse sorunlu işaretle.
- Soru kökü eski cevabın hangi bilgisini ima ediyorsa o bilgiyi hedef al; cevabı soru metnine sızdırma.
- Uzun tire (—) kullanma. Türkçe karakterleri doğru yaz. Kişi adı örnekli hayali vaka varsa anonim unvana çevir.
- Her kayıt için çıktı üret: sorunlu olanlar da dizide yer alsın (slug + sorunlu).
- Üretim: kendi aralığını Python ile (python -I, encoding utf8) oku, kayıtları gözden geçirip çıktıyı bir veya birkaç betik/doğrudan JSON olarak yaz. Kayıtları gerçekten tek tek düşünerek yaz (kalıp yer değiştirme ile toplu üretme). Bitince şu kontrolü çalıştır: node scripts/mulakat-yeniden/dogrula.mjs scripts/mulakat-yeniden/parca-NN.json
- Commit/push/deploy yapma; mulakat.json dahil başka dosyaya dokunma.
