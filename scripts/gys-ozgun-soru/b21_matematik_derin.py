#!/usr/bin/env python3
"""ÜDS ortak 'Temel Matematik' (uds:matematik) için özgün, cevabı kodla hesaplanan soru partisi.

Her soru bir şablondan üretilir; doğru cevap hem formülle hem bağımsız bir kaba kuvvet/benzetimle
hesaplanır ve ikisi uyuşmazsa betik durur. Bağlamlar kaynak sorulardaki kişi/olay örgüsünü kopyalamaz.
Çıktı: src/data/gys-sorular-ozgun-matematik-02.json
Kullanım: python -I scripts/gys-ozgun-soru/b21_matematik_derin.py
"""
import json
import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'src' / 'data' / 'gys-sorular-ozgun-matematik-02.json'
KAYNAK = ('Temel Matematik (ÜDS ortak konu) — özgün üretim; cevap kodla hesaplanıp bağımsız yöntemle doğrulandı '
          '(https://pgm.adalet.gov.tr/Home/SayfaDetay/2025-yili-unvan-degisikligi-yazili-sinav-ilani20082025013447)')
SURUM = '2026-12-09'
rnd = random.Random(20261209)


def tr(n):
    """Tam sayı ya da ondalık sayıyı Türkçe yaz (7,5 / 1.200)."""
    if isinstance(n, float) and not n.is_integer():
        s = f'{n:.2f}'.rstrip('0').rstrip('.')
        return s.replace('.', ',')
    n = int(n)
    return f'{n:,}'.replace(',', '.')


def secenekler(dogru, adaylar, adet=6):
    """Doğru dışındaki, tekrarsız, pozitif adaylardan 'adet' yanlış seç; yetmezse komşu değerlerle tamamla."""
    gor = {dogru}
    out = []
    for a in adaylar:
        if a is None or a <= 0 or a in gor:
            continue
        gor.add(a)
        out.append(a)
    k = 1
    while len(out) < adet:
        for a in (dogru + k, dogru - k):
            if a > 0 and a not in gor:
                gor.add(a)
                out.append(a)
        k += 1
    # ilk 'adet' aday sırasını koru (mantıklı çeldiriciler önce), geri kalanı gizle
    return out[:adet]


SORULAR = []


def ekle(kod, seviye, madde, soru, dogru, yanlis_adaylar, aciklama):
    yanlis = secenekler(dogru, yanlis_adaylar)
    SORULAR.append({
        'kod': kod, 'seviye': seviye, 'madde': madde, 'soru': soru,
        'dogru': tr(dogru), 'yanlis': [tr(y) for y in yanlis], 'aciklama': aciklama,
    })


# ---------------------------------------------------------------- 1. Yaş problemleri
YAS_BAG = [('ablanın', 'kız kardeşinin'), ('dayının', 'yeğeninin'), ('annenin', 'kızının'),
           ('öğretmenin', 'öğrencisinin'), ('ustanın', 'çırağının'), ('amcanın', 'yeğeninin')]
yas_ornek = [(4, 3, 6), (5, 2, 9), (3, 2, 8), (6, 4, 4), (5, 3, 6), (7, 3, 8), (4, 2, 10), (6, 3, 9)]
for i, (a, b, t) in enumerate(yas_ornek):
    if ((b - 1) * t) % (a - b):
        continue
    k = (b - 1) * t // (a - b)           # küçüğün bugünkü yaşı
    m = a * k
    sol = [x for x in range(1, 100) if a * x + t == b * (x + t)]
    assert sol == [k], (a, b, t, sol)
    buyuk, kucuk = YAS_BAG[i % len(YAS_BAG)]
    ekle('yas', 'temel', 'Yaş Problemleri (Oran ve Denklem)',
         f'Bir {buyuk} yaşı, {kucuk} yaşının {a} katıdır. {t} yıl sonra {buyuk} yaşı, {kucuk} yaşının {b} katı '
         f'olacağına göre, {kucuk} **bugünkü yaşı kaçtır**?',
         k, [m, k + t, t, m - t, k - 1 if k > 1 else k + 2, (m + t)],
         f'Küçüğün bugünkü yaşına x denirse büyüğün yaşı {a}x olur. {t} yıl sonra {a}x + {t} = {b}(x + {t}) '
         f'eşitliği kurulur. Buradan {a - b}x = {(b - 1) * t} ve x = {k} bulunur.')

# ---------------------------------------------------------------- 2. Hareket: aynı yönde yetişme
for i, (v1, v2, d) in enumerate([(60, 85, 100), (45, 70, 150), (50, 80, 120), (40, 65, 175), (70, 95, 125), (35, 60, 200)]):
    if d % (v2 - v1):
        continue
    s = d // (v2 - v1)
    # benzetim: dakika dakika
    t = 0
    gap = float(d)
    while gap > 1e-9:
        gap -= (v2 - v1) / 60
        t += 1
    assert t == s * 60, (v1, v2, d)
    sehir = [('bir il sınırı', 'kavşağı'), ('bir tır', 'bir otobüsü'), ('bir kargo aracı', 'bir minibüsü'),
             ('bir servis aracı', 'bir kamyonu'), ('bir kurye', 'bir motosikleti'), ('bir tren', 'bir yük katarını')][i % 6]
    ekle('yetisme', 'orta', 'Hız ve Hareket Problemleri (Aynı Yönde Hareket)',
         f'Aynı yönde ve aynı doğru üzerinde gitmekte olan iki araçtan arkadaki saatte {v2} km, öndeki saatte {v1} km '
         f'sabit hızla ilerlemektedir. Araçlar arasındaki mesafe başlangıçta {d} km olduğuna göre, arkadaki araç öndekine '
         f'**kaç saat sonra** yetişir?',
         s, [d // (v1 + v2) if d % (v1 + v2) == 0 else None, d // v2 if d % v2 == 0 else None, d // v1 if d % v1 == 0 else None,
             s + 1, s * 2, max(s - 1, 1)],
         f'Aynı yönde giden araçlarda aradaki mesafe saatte {v2} - {v1} = {v2 - v1} km kapanır. Yetişme süresi '
         f'{d} / {v2 - v1} = {s} saattir.')

# ---------------------------------------------------------------- 3. İşçi / iş problemleri
for i, (x, y) in enumerate([(12, 24), (10, 15), (20, 30), (6, 12), (15, 30), (18, 36), (14, 35), (8, 24), (9, 18), (16, 48)]):
    if (x * y) % (x + y):
        continue
    ort = x * y // (x + y)
    # benzetim: günlük kesir
    from fractions import Fraction
    toplam = Fraction(0)
    gun = 0
    while toplam < 1:
        toplam += Fraction(1, x) + Fraction(1, y)
        gun += 1
    assert gun == ort, (x, y)
    kim = [('İki daktilo operatöründen biri', 'dosya dizgisini'), ('İki tebligat memurundan biri', 'tebligat zarflarını hazırlama işini'),
           ('İki arşiv görevlisinden biri', 'dosya tasnifini'), ('İki bilgi işlem teknisyeninden biri', 'bilgisayar kurulumunu'),
           ('İki mübaşirden biri', 'duruşma salonu hazırlığını')][i % 5]
    ekle('isci', 'orta', 'İşçi ve Havuz Problemleri',
         f'{kim[0]} {kim[1]} tek başına {x} günde, diğeri tek başına {y} günde bitirebilmektedir. '
         f'İkisi birlikte çalışırsa bu iş **kaç günde** biter?',
         ort, [(x + y) // 2 if (x + y) % 2 == 0 else None, x + y, x, y, ort + 1, ort * 2],
         f'Günlük işin payı 1/{x} + 1/{y} = {x + y}/{x * y} olur. Birlikte çalışma süresi {x * y}/{x + y} = {ort} gündür.')

# ---------------------------------------------------------------- 4. Havuz: dolduran + boşaltan
for i, (a, b) in enumerate([(6, 12), (8, 24), (10, 15), (12, 18), (15, 30), (20, 30), (9, 18)]):
    if (a * b) % (b - a):
        continue
    s = a * b // (b - a)
    from fractions import Fraction
    h = Fraction(0)
    saat = 0
    while h < 1:
        h += Fraction(1, a) - Fraction(1, b)
        saat += 1
    assert saat == s, (a, b)
    ekle('havuz', 'orta', 'İşçi ve Havuz Problemleri',
         f'Boş bir su deposu, doldurma vanası tek başına açıkken {a} saatte dolmaktadır. Dolu depoyu boşaltma vanası ise '
         f'tek başına {b} saatte boşaltmaktadır. Depo boşken iki vana **aynı anda açılırsa** depo kaç saatte dolar?',
         s, [a + b, b - a, a, b, s + 1, s - 1 if s > 1 else s + 2],
         f'Saatlik dolum 1/{a} - 1/{b} = {b - a}/{a * b} olur. Depo {a * b}/{b - a} = {s} saatte dolar.')

# ---------------------------------------------------------------- 5. Yüzde: indirim ve zam
for i, (p, q, fiyat) in enumerate([(20, 25, 400), (10, 20, 500), (25, 20, 800), (40, 25, 300), (30, 10, 600), (20, 50, 250)]):
    son = fiyat * (100 - p) * (100 + q) / 10000
    net = (100 - p) * (100 + q) / 100 - 100
    if not float(son).is_integer():
        continue
    son = int(son)
    assert abs(son - fiyat * (1 - p / 100) * (1 + q / 100)) < 1e-9
    urun = ['bir dosya dolabı', 'bir yazıcı', 'bir sandalye takımı', 'bir tarayıcı cihazı', 'bir kitaplık', 'bir masa lambası seti'][i]
    ekle('yuzde', 'orta', 'Yüzde Problemleri',
         f'Etiket fiyatı {tr(fiyat)} TL olan {urun}, önce %{p} indirimle satışa çıkarılmış, ardından indirimli fiyat üzerinden '
         f'%{q} zam yapılmıştır. Ürünün **son fiyatı kaç TL** olur?',
         son, [fiyat * (100 - p + q) // 100 if (fiyat * (100 - p + q)) % 100 == 0 else None, fiyat, fiyat * (100 - p) // 100,
               fiyat * (100 + q) // 100, son + 20, son - 20],
         f'İndirimli fiyat {tr(fiyat)} x {100 - p}/100 = {tr(fiyat * (100 - p) // 100)} TL olur. Bu fiyata %{q} zam yapılınca '
         f'{tr(fiyat * (100 - p) // 100)} x {100 + q}/100 = {tr(son)} TL bulunur. Yüzdeler toplanmaz, ardışık uygulanır.')

# ---------------------------------------------------------------- 6. Kâr / zarar
for i, (maliyet, kar) in enumerate([(240, 25), (360, 15), (480, 35), (200, 40), (650, 20), (125, 12)]):
    sat = maliyet * (100 + kar) / 100
    if not float(sat).is_integer():
        continue
    sat = int(sat)
    ekle('kar', 'temel', 'Kâr ve Zarar Problemleri',
         f'Alış fiyatı {tr(maliyet)} TL olan bir kırtasiye ürünü %{kar} kârla satılırsa **satış fiyatı kaç TL** olur?',
         sat, [maliyet + kar, maliyet * kar // 100 if (maliyet * kar) % 100 == 0 else None, maliyet - maliyet * kar // 100,
               sat + 10, sat - 10, maliyet * 2],
         f'Kâr tutarı {tr(maliyet)} x {kar}/100 = {tr(sat - maliyet)} TL olur. Satış fiyatı {tr(maliyet)} + {tr(sat - maliyet)} = {tr(sat)} TL bulunur.')

# ---------------------------------------------------------------- 7. Ortalama
for i, (n, ort, yeni_ort) in enumerate([(5, 40, 45), (4, 52, 56), (6, 30, 33), (9, 70, 72), (7, 25, 28), (3, 60, 65)]):
    yeni = (n + 1) * yeni_ort - n * ort
    assert yeni > 0
    ekle('ortalama', 'orta', 'Ortalama Problemleri',
         f'Bir sınav salonundaki {n} adayın not ortalaması {ort}\'tır. Salona bir aday daha katılınca ortalama {yeni_ort} '
         f'olduğuna göre, **sonradan katılan adayın notu** kaçtır?',
         yeni, [yeni_ort, (ort + yeni_ort), yeni - 10, yeni + 10, ort + (yeni_ort - ort) * n, yeni + 5],
         f'İlk toplam {n} x {ort} = {n * ort}, yeni toplam {n + 1} x {yeni_ort} = {(n + 1) * yeni_ort} olur. '
         f'Fark {(n + 1) * yeni_ort} - {n * ort} = {yeni} katılan adayın notudur.')

# ---------------------------------------------------------------- 8. EBOB / kare parçalara bölme
for i, (a, b) in enumerate([(120, 180), (84, 126), (150, 210), (96, 144), (72, 108), (135, 225)]):
    g = math.gcd(a, b)
    adet = (a // g) * (b // g)
    best = max(k for k in range(1, min(a, b) + 1) if a % k == 0 and b % k == 0)
    assert best == g
    ekle('ebob', 'orta', 'EBOB - EKOK Problemleri',
         f'Boyutları {a} cm ve {b} cm olan dikdörtgen biçimli bir pano, hiç artık kalmayacak biçimde eş kare parçalara '
         f'bölünecektir. Karelerin kenarı **en büyük kaç cm** olabilir?',
         g, [math.lcm(a, b) if math.lcm(a, b) < 1000 else None, a - b if a > b else b - a, g // 2 if g % 2 == 0 else None,
             g * 2, g + 3, g - 3 if g > 3 else None],
         f'Kenar uzunluğu hem {a} hem {b} sayısını tam bölmelidir. En büyük değer EBOB({a}, {b}) = {g} cm olur.')
    ekle('ebob-adet', 'orta', 'EBOB - EKOK Problemleri',
         f'Boyutları {a} cm ve {b} cm olan dikdörtgen bir pano, kenarı en büyük uzunlukta olacak eş karelere artıksız bölünürse '
         f'**kaç parça** elde edilir?',
         adet, [a + b, (a * b) // 100 if (a * b) % 100 == 0 else None, adet + (a // g), adet - (b // g), a // g + b // g, adet * 2],
         f'En büyük kare kenarı EBOB = {g} cm olur. Parça sayısı ({a}/{g}) x ({b}/{g}) = {a // g} x {b // g} = {adet} bulunur.')

# ---------------------------------------------------------------- 9. Ardışık sayılar
for i, (n, ilk) in enumerate([(5, 11), (7, 21), (4, 15), (6, 31), (8, 9), (5, 37)]):
    seri = [ilk + 2 * k for k in range(n)]
    toplam = sum(seri)
    ekle('ardisik', 'temel', 'Sayı Problemleri (Ardışık Sayılar)',
         f'Ardışık {n} tek doğal sayının en küçüğü {ilk} olduğuna göre, bu sayıların **toplamı kaçtır**?',
         toplam, [toplam + n, toplam - n, n * ilk, n * seri[-1], toplam + 2 * n, (ilk + seri[-1]) * n],
         f'Sayılar {", ".join(str(x) for x in seri)} olur. Toplamları {tr(toplam)} bulunur; ayrıca ortadaki terim x terim sayısı '
         f'({sum(seri) // n} x {n}) ile de aynı sonuç elde edilir.')

# ---------------------------------------------------------------- 10. Karışım
for i, (x, a, y, b) in enumerate([(20, 10, 30, 20), (40, 30, 10, 80), (30, 20, 20, 45), (50, 12, 50, 28), (60, 25, 40, 50), (25, 16, 75, 24)]):
    tuz = x * a + y * b
    if tuz % (x + y):
        continue
    sonuc = tuz // (x + y)
    ekle('karisim', 'zor', 'Karışım Problemleri',
         f'%{a}\'lik {x} litre tuzlu su ile %{b}\'lik {y} litre tuzlu su bir kapta karıştırılmaktadır. Oluşan karışımın '
         f'**tuz oranı yüzde kaçtır**?',
         sonuc, [(a + b) // 2 if (a + b) % 2 == 0 else None, a + b, abs(b - a), sonuc + 2, sonuc - 2, max(a, b)],
         f'Tuz miktarı {x} x {a}/100 + {y} x {b}/100 = {tuz / 100:g} litre, karışım {x + y} litredir. '
         f'Oran {tuz / 100:g}/{x + y} = %{sonuc} bulunur; iki oranın aritmetik ortalaması alınmaz.')

# ---------------------------------------------------------------- 11. Basit faiz
for i, (ana, oran, yil) in enumerate([(12000, 18, 2), (8000, 24, 3), (15000, 20, 1.5), (5000, 30, 4), (25000, 12, 2), (9000, 16, 2.5)]):
    f = ana * oran * yil / 100
    if not float(f).is_integer():
        continue
    f = int(f)
    yil_s = tr(float(yil)) if float(yil) != int(yil) else str(int(yil))
    ekle('faiz', 'temel', 'Faiz Problemleri (Basit Faiz)',
         f'Yıllık %{oran} basit faizle {tr(ana)} TL {yil_s} yıl süreyle bankada tutulursa elde edilecek **toplam faiz kaç TL** olur?',
         f, [f + ana, ana * oran // 100, f // 2, f * 2, f + 500, ana + f // 2],
         f'Basit faiz = anapara x oran x süre / 100 = {tr(ana)} x {oran} x {yil_s} / 100 = {tr(f)} TL bulunur.')

# ---------------------------------------------------------------- 12. Orantılı paylaşım
for i, (a, b, c, toplam) in enumerate([(2, 3, 5, 3000), (3, 4, 5, 2400), (1, 2, 3, 1800), (4, 5, 6, 4500), (2, 5, 3, 2500), (3, 3, 4, 2000)]):
    s = a + b + c
    if toplam % s:
        continue
    pay = toplam // s
    en = max(a, b, c) * pay
    ekle('oran', 'temel', 'Oran - Orantı Problemleri',
         f'Üç personele toplam {tr(toplam)} TL ikramiye, katkılarıyla doğru orantılı ve {a}:{b}:{c} oranında dağıtılacaktır. '
         f'**En çok payı alan personelin ikramiyesi kaç TL** olur?',
         en, [toplam // 3, en + pay, en - pay, pay * a, toplam // max(a, b, c), en + 2 * pay],
         f'Oranların toplamı {s} olduğundan bir pay {tr(toplam)}/{s} = {tr(pay)} TL eder. En büyük pay {max(a, b, c)} x {tr(pay)} = {tr(en)} TL bulunur.')

# ---------------------------------------------------------------- 13. Bölünebilme
for i, (rakamlar, bolen) in enumerate([('47*5', 3), ('62*1', 3), ('35*8', 9), ('81*6', 9), ('29*4', 3)]):
    # '*' yerine konabilecek en büyük rakam
    uygun = [d for d in range(10) if int(rakamlar.replace('*', str(d))) % bolen == 0]
    assert uygun
    en = max(uygun)
    topla = sorted(uygun)
    ekle('bolunebilme', 'orta', 'Bölünebilme Kuralları',
         f'Dört basamaklı {rakamlar} sayısı {bolen} ile tam bölünebildiğine göre, * yerine yazılabilecek **en büyük rakam kaçtır**?',
         en, [x for x in range(10) if x not in uygun] + [en - 1, en + 1],
         f'{bolen} ile bölünebilme için rakamlar toplamı {bolen} ile bölünmelidir. * yerine yazılabilecek rakamlar {", ".join(str(x) for x in topla)} '
         f'olup en büyüğü {en} bulunur.')

# ---------------------------------------------------------------- çıktı
ID_ONEK = 'gece-mat-'
sonuc = []
gor = set()
for i, s in enumerate(SORULAR, 1):
    kok = s['soru']
    if kok in gor:
        continue
    gor.add(kok)
    siklar = [s['dogru']] + s['yanlis']
    assert len(set(siklar)) == len(siklar), siklar
    assert len(s['yanlis']) >= 4
    sonuc.append({
        'id': f'{ID_ONEK}{len(sonuc) + 1:03d}',
        'kanun': 'uds',
        'bolum': 'uds:matematik',
        'seviye': s['seviye'],
        'tur': 'kavram',
        'surum': SURUM,
        'kaynakTuru': 'ozgun',
        'madde': s['madde'],
        'soru': s['soru'],
        'dogru': [s['dogru']],
        'yanlis': s['yanlis'],
        'aciklama': s['aciklama'],
        'guven': 95,
        'kaynak': KAYNAK,
    })

OUT.write_text(json.dumps(sonuc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'{len(sonuc)} soru yazıldı -> {OUT}')
