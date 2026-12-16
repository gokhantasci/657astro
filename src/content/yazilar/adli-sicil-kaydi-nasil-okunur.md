---
title: "Adli Sicil Kaydı Nasıl Okunur? Esas, Karar No, Kesinleşme ve Yerine Getirme Tarihi"
description: "Sabıka kaydındaki C, Y ve T satırları, mahkeme, esas ve karar numarası, suç, karar, kesinleşme ve infaz tarihleri kurgusal örnek üzerinde anlatıldı."
date: "2026-12-16"
kategori: ["Araç Rehberleri", "Hukuk"]
odakAnahtar: "adli sicil kaydı nasıl okunur"
hedefAnahtarlar: ["adli sicil kaydı nasıl okunur", "sabıka kaydı esas karar numarası", "kesinleşme tarihi"]
etiketler: ["adli sicil", "sabıka kaydı", "tekerrür", "uygulama rehberi"]
---

Adli sicil kaydı ilk bakışta tek satıra sıkıştırılmış bir kod yığını gibi görünür. Satırı parçalarına ayırınca her bilginin yeri bellidir. Aşağıdaki örnekler **tamamen kurgusaldır**; kendi belgenizde sütunların sırası ve yazımı biraz farklı olabilir.

## Önce satırın türüne bakın: C, Y, T

| Harf | Anlamı | Ne için okunur |
|---|---|---|
| C | Ceza fişi | Mahkûmiyetin kendisi |
| Y | Yerine getirme fişi | Cezanın infaz edildiği tarih |
| T | Tâli karar fişi | Sonradan verilen kararlar (örneğin erteleme, HAGB, ek karar) |

Aynı ilama ait C ve Y satırları çoğu zaman alt alta ya da kayıtta ayrı yerlerde durur. Mahkeme, esas ve karar numarası aynıysa aynı ilamdan söz ediliyordur.

## Örnek bir ceza fişi

```
1 C : KURGU00001 10.03.2019 5237SK 141/1 62/1 ÖRNEK 1. ASLİYE CEZA 1Y8A H. 01.09.2019 2019/120 2019/250 01.10.2019
```

| Parça | Bilgi |
|---|---|
| `1 C` | Kayıtta 1. sıra, ceza fişi |
| `10.03.2019` | **Suç tarihi** |
| `5237SK 141/1 62/1` | Kanun ve maddeler: 5237 sayılı TCK m.141/1 (hırsızlık), m.62/1 (takdiri indirim) |
| `ÖRNEK 1. ASLİYE CEZA` | Kararı veren **mahkeme** |
| `1Y8A H.` | 1 yıl 8 ay hapis |
| `01.09.2019` | **Karar tarihi** |
| `2019/120` | **Esas numarası** |
| `2019/250` | **Karar numarası** |
| `01.10.2019` (sondaki) | **Kesinleşme tarihi** |

## Yerine getirme fişi

```
2 Y : KURGU00002 10.03.2019 5237SK 141/1 62/1 ÖRNEK 1. ASLİYE CEZA 1Y8A H. 01.09.2019 2019/120 2019/250 15.06.2023
```

Mahkeme, esas (2019/120) ve karar (2019/250) numarası 1. sıradaki fişle aynıdır. Bu satırın sonundaki `15.06.2023` kesinleşme değil, **yerine getirme (infaz) tarihidir**.

## Dört tarihi karıştırmayın

- **Suç tarihi:** Fiilin işlendiği gün.
- **Karar tarihi:** Mahkemenin hükmü verdiği gün.
- **Kesinleşme tarihi:** Kararın kanun yollarından geçerek kesinleştiği gün.
- **İnfaz tarihi:** Cezanın yerine getirildiği gün (Y fişi).

## Erteleme ve HAGB nasıl görünür?

Hapis cezasının ertelenmesi (TCK 51) bir mahkûmiyettir; belirlenen denetim süresi vardır. Hükmün açıklanmasının geri bırakılması (CMK 231, HAGB) ise kurulan hükmün sanık hakkında hukuki sonuç doğurmamasıdır. HAGB kararları adli sicilden ayrı bir sisteme kaydedilir. Kayıtta `HÜKMÜN AÇIKLANMASININ GERİ BIRAKILMASI` ya da `CMK 231` ibaresi gördüğünüzde bunu mahkûmiyet gibi okumayın; denetim süresi içinde yeni kasıtlı suç işlenmişse ilgili mahkemeye ihbar yönünden inceleyin.

## Tekerrür için neye bakılır?

[TCK 58](/mevzuat/5237/#m58) bakımından temel sorular şunlardır:

1. Yeni suç, önceki hükmün **kesinleşmesinden sonra** mı işlendi?
2. Önceki ceza infaz edildiyse kanundaki süre geçti mi? Beş yıldan fazla hapis cezasında infazdan itibaren beş yıl, beş yıl veya daha az hapis ya da adli para cezasında üç yıl.
3. İki suç da kasıtlı mı? Kasıtlı suçlarla taksirli suçlar arasında tekerrür uygulanmaz.
4. Önceki suç işlendiğinde fail on sekiz yaşını doldurmuş muydu?

Kesin nitelikte adli para cezaları ve sonradan yapılan kanun değişiklikleri gibi durumlar ayrıca kontrol edilmelidir. Sonuca ilamın kendisinden bakarak karar verilir; kayıt satırı tek başına yeterli olmayabilir.

Satırları elle ayırmak yerine [adli sicil tekerrür ve ihbar aracını](/adli-sicil-tekerrur/) kullanabilirsiniz; [kullanımı burada anlatılıyor](/adli-sicil-tekerrur-ihbar-araci-nasil-kullanilir/).
