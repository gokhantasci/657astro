# Onparmak ders incelemesi ve geliştirme · K-880

15 Aralık 2026 · İnceleme, M5’in herkese açık F, Q ve E klavye derslerini kapsar. Chrome’da üç ders dizini, 57 ders sayfası ve seçilebilir 680 seviye tek tek açıldı. Her seviyede seçili numaranın değiştiği, alıştırma alanının dolduğu, etkin karakter göstergesinin ve ekran klavyesinin bulunduğu denetlendi. 27 dersin ilk ve son alıştırması ayrıca karşılaştırıldı. Görünür alıştırma karakterleri sayaç ve açıklama öğelerinden ayrı ölçüldü. [F dizini](https://www.m5bilisim.com/tr/on-parmak/dersler/f-klavye/) · [Q dizini](https://www.m5bilisim.com/tr/on-parmak/dersler/q-klavye/) · [E dizini](https://www.m5bilisim.com/tr/on-parmak/dersler/e-klavye/)

## Ders dizisinin tamamı

| Ders | F | Q | E | Çalışılan beceri |
| ---: | ---: | ---: | ---: | --- |
| 1 | 12 | 12 | 12 | Temel sırada iki hedef tuştan genişleyen parmak yerleşimi |
| 2 | 14 | 14 | 14 | Üst sıraya uzanım ve orta sıraya geri dönüş |
| 3 | 13 | 13 | 13 | Alt sıraya uzanım, sağ ve sol el |
| 4 | 20 | 20 | 20 | Sıralar arasında geçiş ve önceki tuşları birleştirme |
| 5 | 11 | 11 | 11 | Kenar tuşlar ve seyrek kullanılan harfler |
| 6 | 12 | 11 | 11 | Orta sıra odaklı kolay kelimeler |
| 7 | 12 | 12 | 12 | Üst sıra odaklı kelimeler |
| 8 | 8 | 9 | 9 | Alt sıra odaklı kelimeler |
| 9 | 12 | 11 | 12 | Başlangıç repertuvarıyla karma tekrar |
| 10 | 17 | 17 | 17 | Alfabenin ilk bölümüyle daha çeşitli vuruşlar |
| 11 | 15 | 15 | 15 | Alfabenin ikinci bölümüyle daha çeşitli vuruşlar |
| 12 | 10 | 10 | 10 | Büyük harf ve karşı elin Shift tuşu |
| 13 | 16 | 16 | 16 | Büyük harfleri kelimelere taşıma |
| 14 | 7 | 7 | 7 | Temel noktalama, boşluk ve parmak dönüşü |
| 15 | 8 | 8 | 8 | Sık karşılaşılan gerçek kelimeler |
| 16 | 16 | 16 | 16 | Sayı sırasını harf ve kelimelerle birleştirme |
| 17 | 12 | 12 | 12 | Klavyenin uzak bölgeleri arasında geçiş |
| 18 | 4 | 4 | 4 | İleri noktalama ve sembol dizileri |
| 19 | 8 | 8 | 8 | Geniş tuş repertuvarıyla doğruluk ve akıcılık |
| **Toplam** | **227** | **226** | **227** | **680 görünür seviye** |

Dizin üç düzen için de aynı sayıları yayımlıyor. F’de 6, 8 ve 9. dersler, E’de 9. ders ekrandaki gerçek seçiciyle farklı. Bu nedenle tabloda açılabilen alıştırmalar sayıldı.

## İşleyiş ve tasarım karşılaştırması

- Başlangıçta ilk ve son seviye aynı uzunlukta kalırken repertuvar artabiliyor. Üç düzenin Ders 1 örneklerinde ilk seviyede 101 karakter ve boşluk dışı 2 farklı tuş, son seviyede 101 karakter ve 11 farklı tuş görüldü. Sayılar dersinde ilk örnek 203 karakterde 4 farklı tuşla, son örnek 101 karakterde 10 farklı tuşla çalışıyor. Uzunluk ve tuş çeşitliliğinin bağımsız ayarlanması yararlı.
- Orta seviye büyük harf, noktalama ve sayıyı ayrı çalıştırıyor. İleri aşama uzun mesafe ve hız dengesine odaklanıyor. Örnek 19. ders seviyeleri 203 karakter ve 26–27 farklı küçük harfe indirgenmiş karakter içeriyordu. Beceriyi önce küçük kapsamda, sonra kelime ve karma metinde çalıştırma düzeni Onparmak’a uyarlandı.
- Hedef karakter, ekran klavyesindeki hedef tuş ve ilgili parmak birlikte işaretleniyor. M5, şematik el ile fotoğrafa benzeyen gerçek el gösterimleri arasında geçiş sunuyor. Kullanım kılavuzu her seviyede beş tekrar öneriyor. Tek vuruş denemesinde yanlış ve doğru vuruşlarda hedefin ilerlediği gözlendi. Onparmak, yanlış karakteri düzelttirerek aynı konumda kalmayı sürdürüyor.
- M5 masaüstü uygulamasında alıştırma, seviye çubuğu ve klavye alt alta. Denenen yaklaşık 1000 piksel genişlikte yatay kaydırma görüldü. Kendi sayfamız, var olan ders ve ilerleme panellerini kullanırken parmak işaretini alıştırma ile giriş alanının arasına yerleştiriyor. El şeması temel CSS şekillerinden çizildi. Tuşun metni ve `Parmak` açıklaması görseli tamamlıyor.

## Onparmak değişiklikleri

- F, Q ve E için temel tuşlar kademeli açılıyor. İlk üç derste bir tur yalnızca o aşamaya kadar tanıtılmış tuşları kullanıyor. Yeni tuş çiftlerinden sonra uygun kısa kelimelere geçiliyor. Uzun metinler anlamlı sıra korunarak kısa bölümlere ayrılıyor. Tekrarlar, içerik uygunsa çalışılan pencereyi veya tuş çiftlerinin sırasını değiştiriyor.
- İlk uygulama F 33 ders ve 99 seviye, Q ve E ayrı ayrı 38 ders ve 114 seviye sunuyor. Q ve E’nin F’den türeyen el dengesi ile serçe/yüzük alıştırmaları kendi düzenlerine uyarlandı. Q ve E’ye sıralar arası uzanma, iki elin ritmi, büyük harf, işaretli yazışma ve karma metin üzerine beşer özgün ileri ders eklendi. Doğruluk hedefi %95 ve pekiştirme ölçütü iki başarılı tur. Önceki ders kimlikleri, eski yıldız ve hız kayıtları okunmaya devam ediyor. Özel zayıf tuş pratiği ders tamamlama sayacını değiştirmiyor.
- El şeması ve sanal klavye aynı tuş/parmak verisini kullanıyor. Türkçedeki `I` ve `İ` ayrımı korunuyor. Shift, hedef harfin karşısındaki elin serçesinde ayrıca işaretleniyor. Windows Türkçe F ve Q’da belgelenmiş noktalama eşlemeleri kullanılıyor. E’de doğrulanmış temel karakter gösteriliyor, yerleşimi değişebilen sembollerde uygulama belirsiz bir fiziksel tuş önermiyor. [Türkçe F Shift tablosu](https://kbdlayout.info/KBDTUF/shiftstates) · [Türkçe Q Shift tablosu](https://kbdlayout.info/KBDTUQ/shiftstates) · [Boğaziçi Üniversitesi E klavye açıklaması](https://bogazicindebilim.bogazici.edu.tr/node/139)

## Yerel kabul

| Kontrol | Sonuç |
| --- | --- |
| Edge Playwright | 10/10. F/Q/E’de 109 dersin 327 seviyesi açıldı. Yanlış vuruş, iki turlu pekiştirme, tekrar çeşitliliği, eski ilerleme, sayaç, etkin tuş, karşı Shift ve oyun regresyonları geçti. |
| Küçük ekran | 320, 375, 414 ve 768 piksel Chrome görünümünde yatay taşma 0. 1440 piksel de otomatik kontrolden geçti. |
| `npm.cmd run check` | 675 dosyada 0 hata, 0 uyarı, 13 bilgi iletisi. |
| Çalışma adresi | [Yerel F ders önizlemesi](http://127.0.0.1:4391/on-parmak-app/dersler/f-klavye/) |

Eski etkileşim testi üretime yönlenen adresi kullanıyordu. Yerelde geliştirilen akışı doğrulamak için test uygulamanın yerel ders rotasına taşındı. Yayın bu kabulün kapsamı dışında.
