"""On Parmak: canlı çalışan sayısı ve sunucuda puanlanan 3 dakikalık yarış.

Metni ve süreyi sunucu verir, puanı sunucu hesaplar; istemciden puan kabul edilmez.
Takma adı sistem üretir (serbest metin yok). Bu önlemler otomatik yazan bir botu
tamamen engelleyemez; hız sınırı ve tek kullanımlık yarış kimliği işi zorlaştırır.
"""
import hashlib
import hmac
import json
import os
import random
import re
import secrets
import sqlite3
import time
import unicodedata
from datetime import datetime, timedelta, timezone
from collections import Counter
from difflib import SequenceMatcher
from pathlib import Path

from flask import abort, jsonify, request

SURE = 180
# Her süre kendi sıralama kategorisidir.
SURELER = (30, 60, 120, 180, 240, 300, 600)
ERKEN_PAY = 3
GEC_PAY = 30
AZAMI_HIZ = 15  # saniyedeki karakter; dünya düzeyi yazım bunun altında kalır
NABIZ_SURESI = 90
TR = timezone(timedelta(hours=3))
KIMLIK_RE = re.compile(r'^[A-Za-z0-9-]{16,64}$')

SIFATLAR = ('Çevik', 'Sakin', 'Dikkatli', 'Kararlı', 'Hızlı', 'Usta', 'Azimli', 'Titiz',
            'Neşeli', 'Sabırlı', 'Keskin', 'Parlak', 'Güçlü', 'Zarif', 'Atak', 'Bilge')
ADLAR = ('Turna', 'Atmaca', 'Sincap', 'Kartal', 'Ceylan', 'Yunus', 'Martı', 'Leylek',
         'Kirpi', 'Tay', 'Kumru', 'Vaşak', 'Serçe', 'Baykuş', 'Karaca', 'Şahin')

# Kişinin seçebileceği sözcükler. İlk 16'şar sözcük otomatik adları da üretir, sıraları değişmez;
# yenileri sona eklenir. Her sıfat her adla yan yana gelebildiğinden yalnız olumlu ya da nötr sözcükler.
# Gerçek ad soyada benzeyen (Özgür, Coşkun, Doğan) ve birden çok sözcüklü sıfatlar alınmaz.
SECILEN_SIFATLAR = SIFATLAR + (
    'Afacan', 'Akıcı', 'Akıllı', 'Anlayışlı', 'Atılgan', 'Aydınlık', 'Başarılı', 'Becerikli', 'Bilgili',
    'Canlı', 'Cesur', 'Cömert', 'Çalışkan', 'Çözümcü', 'Dakik', 'Dalgın', 'Dayanıklı', 'Destansı', 'Dinamik',
    'Dingin', 'Disiplinli', 'Düzenli', 'Efsane', 'Enerjik', 'Esprili', 'Esrarengiz', 'Fedakâr', 'Ferah',
    'Gayretli', 'Gezgin', 'Girişken', 'Görkemli', 'Gözüpek', 'Güleç', 'Güvenilir', 'Hayalperest', 'Hevesli',
    'Heybetli', 'Hoşgörülü', 'Işıltılı', 'İçten', 'İddialı', 'İnatçı', 'İyimser', 'Kaygısız', 'Kıvrak', 'Kibar',
    'Konuşkan', 'Korkusuz', 'Maceracı', 'Marifetli', 'Meraklı', 'Minik', 'Muzip', 'Mütevazı', 'Nazik',
    'Olağanüstü', 'Onurlu', 'Ölçülü', 'Örnek', 'Özenli', 'Planlı', 'Pratik', 'Renkli', 'Saygın', 'Sebatkâr',
    'Sempatik', 'Sessiz', 'Sevecen', 'Sevimli', 'Soğukkanlı', 'Süratli', 'Şakacı', 'Şanslı', 'Şaşkın',
    'Tecrübeli', 'Tedbirli', 'Temkinli', 'Tutkulu', 'Umutlu', 'Uyanık', 'Uyumlu', 'Uzman', 'Vakur', 'Vefalı',
    'Yaratıcı', 'Yetenekli', 'Yorulmaz', 'Zinde')
SECILEN_ADLAR = ADLAR + (
    'Ahtapot', 'Alabalık', 'Alageyik', 'Albatros', 'Ardıç Kuşu', 'Arı', 'Aslan', 'Ateş Böceği', 'Balıkçıl',
    'Balina', 'Bıldırcın', 'Bukalemun', 'Bülbül', 'Caretta', 'Çalıkuşu', 'Çita', 'Deniz Atı', 'Deniz Yıldızı',
    'Ebabil', 'Ejderha', 'Fil', 'Flamingo', 'Fok', 'Gelincik', 'Gergedan', 'Geyik', 'Gökdoğan', 'Güvercin',
    'Hüthüt', 'İpek Böceği', 'İskete', 'Kanarya', 'Kanguru', 'Kaplan', 'Kaplumbağa', 'Karabatak', 'Karakulak',
    'Karınca', 'Kelaynak', 'Kelebek', 'Kırlangıç', 'Kızılgerdan', 'Koala', 'Koç', 'Kuğu', 'Kunduz', 'Kurt',
    'Lemur', 'Leopar', 'Levrek', 'Mirket', 'Mors', 'Muhabbet Kuşu', 'Orkinos', 'Ördek', 'Panda', 'Papağan',
    'Pars', 'Pelikan', 'Penguen', 'Porsuk', 'Puma', 'Rakun', 'Saka Kuşu', 'Saksağan', 'Samur', 'Sığırcık',
    'Somon', 'Su Samuru', 'Sülün', 'Tarla Kuşu', 'Tavşan', 'Tavus Kuşu', 'Tırtıl', 'Tilki', 'Tukan',
    'Uğur Böceği', 'Uskumru', 'Üveyik', 'Vatoz', 'Yalıçapkını', 'Yusufçuk', 'Zebra', 'Zümrüdüanka', 'Zürafa')
# Karar ve kolluk makamları (hâkim, savcı, vali, polis) alaya ya da yanıltmaya açık olduğundan yoktur.
SECILEN_UNVANLAR = (
    'Akademisyen', 'Araştırmacı', 'Arkeolog', 'Arşivci', 'Aşçı', 'Avukat', 'Bilgisayar İşletmeni', 'Bilirkişi',
    'Biyolog', 'Çözümleyici', 'Daktilograf', 'Denetçi', 'Diyetisyen', 'Eczacı', 'Ekonomist', 'Fizyoterapist',
    'Grafiker', 'Gümrükçü', 'Haritacı', 'İcra Memuru', 'İnfaz Koruma Memuru', 'İstatistikçi', 'İtfaiyeci',
    'Kaptan', 'Kâtip', 'Kimyager', 'Kütüphaneci', 'Laborant', 'Memur', 'Mimar', 'Muhasebeci', 'Mübaşir',
    'Müfettiş', 'Mühendis', 'Müşavir', 'Mütercim', 'Ormancı', 'Öğretmen', 'Pedagog', 'Postacı', 'Programcı',
    'Psikolog', 'Raportör', 'Sağlık Memuru', 'Santralci', 'Sosyal Çalışmacı', 'Sosyolog', 'Stenograf', 'Şef',
    'Şoför', 'Teknisyen', 'Tekniker', 'Tercüman', 'Uzlaştırmacı', 'Veri Hazırlama Memuru', 'Veteriner',
    'Veznedar', 'Zabıt Kâtibi')
NUMARA_RE = re.compile(r'[0-9]{0,6}', re.ASCII)


# Seçilebilir ada il sıfatları (81 il). Otomatik adlarda kullanılmaz; eski adlar değişmez.
SECILEN_SIFATLAR += (
    'Adanalı', 'Adıyamanlı', 'Afyonlu', 'Ağrılı', 'Aksaraylı', 'Amasyalı', 'Ankaralı', 'Antalyalı', 'Ardahanlı',
    'Artvinli', 'Aydınlı', 'Balıkesirli', 'Bartınlı', 'Batmanlı', 'Bayburtlu', 'Bilecikli', 'Bingöllü',
    'Bitlisli', 'Bolulu', 'Burdurlu', 'Bursalı', 'Çanakkaleli', 'Çankırılı', 'Çorumlu', 'Denizlili',
    'Diyarbakırlı', 'Düzceli', 'Edirneli', 'Elazığlı', 'Erzincanlı', 'Erzurumlu', 'Eskişehirli', 'Gaziantepli',
    'Giresunlu', 'Gümüşhaneli', 'Hakkârili', 'Hataylı', 'Iğdırlı', 'Ispartalı', 'İstanbullu', 'İzmirli',
    'Kahramanmaraşlı', 'Karabüklü', 'Karamanlı', 'Karslı', 'Kastamonulu', 'Kayserili', 'Kırıkkaleli',
    'Kırklarelili', 'Kırşehirli', 'Kilisli', 'Kocaelili', 'Konyalı', 'Kütahyalı', 'Malatyalı', 'Manisalı',
    'Mardinli', 'Mersinli', 'Muğlalı', 'Muşlu', 'Nevşehirli', 'Niğdeli', 'Ordulu', 'Osmaniyeli', 'Rizeli',
    'Sakaryalı', 'Samsunlu', 'Siirtli', 'Sinoplu', 'Sivaslı', 'Şanlıurfalı', 'Şırnaklı', 'Tekirdağlı',
    'Tokatlı', 'Trabzonlu', 'Tuncelili', 'Uşaklı', 'Vanlı', 'Yalovalı', 'Yozgatlı', 'Zonguldaklı',
)


def takma_ad(ozet):
    b = bytes.fromhex(ozet[:8])
    return f'{SIFATLAR[b[0] % len(SIFATLAR)]} {ADLAR[b[1] % len(ADLAR)]} {(b[2] * 256 + b[3]) % 90 + 10}'


BANT = 60


def tekrarli_puanla(hedef, kelimeler):
    """Süre bitmeden metin bitince metin baştan yazılır. Aynı bölümler tekrarlandığından en uzun
    ortak parça aranamaz; en çok doğru kelimeyi veren sıralı eşleşme hesaplanır."""
    hedef = (hedef * (len(kelimeler) // len(hedef) + 2))[:len(kelimeler) + 60]
    onceki = [0] * (len(kelimeler) + 1)
    for i, h in enumerate(hedef):
        # Yazı hedefin en çok BANT kelime önünde ya da gerisinde aranır; süre uzunlukla doğru orantılı kalır.
        bas, son = max(0, i - BANT), min(len(kelimeler), i + BANT + 1)
        satir = onceki[:]
        for j in range(bas, son):
            satir[j + 1] = onceki[j] + 1 if h == kelimeler[j] else max(onceki[j + 1], satir[j])
        for j in range(son, len(kelimeler)):
            if satir[j + 1] >= satir[son]:
                break
            satir[j + 1] = satir[son]
        onceki = satir
    return onceki[-1], len(kelimeler) - onceki[-1]


def puanla(metin, yazilan):
    """Sırayı koruyarak doğru kelimeleri sayar; atlanan kelime sonrasını bozmaz."""
    kelimeler = yazilan.split()
    hedef = metin.split()
    if hedef and len(kelimeler) > len(hedef):
        return tekrarli_puanla(hedef, kelimeler)
    hedef = hedef[:len(kelimeler) + 60]
    dogru = sum(b.size for b in SequenceMatcher(None, hedef, kelimeler, autojunk=False).get_matching_blocks())
    return dogru, len(kelimeler) - dogru


NOKTALAMA = re.compile(r'[\'’‘"“”.,;:!?()\[\]{}\-–—/\\…*+]')


def duz(metin):
    """Resmî sınav biçimi (küçük harf, noktalamasız, şapkasız); sitedeki `metinHazirla` ile aynıdır."""
    kucuk = metin.replace('I', 'ı').replace('İ', 'i').lower()
    sade = kucuk.translate(str.maketrans('âîû', 'aiu'))
    return ' '.join(NOKTALAMA.sub(' ', sade).split())


def donem_baslangici(donem, simdi):
    if donem == 'tum':
        return 0
    if donem == 'gun':
        return simdi - 86400  # "Günlük" sıralama gece yarısında sıfırlanmaz; son 24 saat.
    gun = datetime.fromtimestamp(simdi, TR).replace(hour=0, minute=0, second=0, microsecond=0)
    if donem == 'hafta':
        gun -= timedelta(days=gun.weekday())
    elif donem == 'ay':
        gun = gun.replace(day=1)
    return gun.timestamp()


AZAMI_TUS = 12000


def tekrar_kur(veri, hedef):
    """Tuş akışını doğrular. Yanlış basılan harf saklanmaz, yerine '·' konur: herkese açık kayda serbest yazı giremez."""
    if not isinstance(veri, dict) or veri.get('duzen') not in ('f', 'q', 'e'):
        return None
    tuslar, sureler = veri.get('k'), veri.get('d')
    if not isinstance(tuslar, str) or not isinstance(sureler, str) or not 10 <= len(tuslar) <= AZAMI_TUS:
        return None
    parcalar = sureler.split(',')
    if len(parcalar) != len(tuslar) or not all(re.fullmatch(r'[0-9a-z]{1,4}', p) for p in parcalar):
        return None
    if sum(int(p, 36) for p in parcalar) > (max(SURELER) + GEC_PAY) * 1000:
        return None
    temiz, yazilan, ham = [], [], []
    for harf in tuslar:
        if harf == '\b':
            if yazilan:
                yazilan.pop()
                ham.pop()
        else:
            i = len(yazilan)
            ham.append(harf)
            harf = harf if i < len(hedef) and hedef[i] == harf else '·'
            yazilan.append(harf)
        temiz.append(harf)
    # Ham metin yalnız doğrulamada kullanılır; saklanan akış maskelidir.
    return {'k': ''.join(temiz), 'd': sureler, 'duzen': veri['duzen']}, ''.join(yazilan), ''.join(ham)


def akis_tutarli(tekrar, yazilan, gecen):
    """Akış puanlanan yazıyı üretmeli ve sunucunun ölçtüğü süreye, hız sınırına uymalı."""
    akis, ham = tekrar
    sure = sum(int(p, 36) for p in akis['d'].split(',')) / 1000
    if not len(akis['k']) / AZAMI_HIZ <= sure <= gecen + 5:
        return False
    a, b = ' '.join(ham.split()), ' '.join(yazilan.split())
    # Maskesiz metin, doğrusal karşılaştırma. İlk turdan sonrası ve son anda basılan tuşlar akışta olmayabilir.
    return abs(len(a) - len(b)) <= 20 and sum(x != y for x, y in zip(a, b)) <= min(len(a), len(b)) * 0.03


def akis_cozumle(veri):
    """Tuş akışından ham yazı ve vuruş aralıkları (ms); biçim bozuksa None."""
    if not isinstance(veri, dict) or veri.get('duzen') not in ('f', 'q', 'e'):
        return None
    tuslar, sureler = veri.get('k'), veri.get('d')
    if not isinstance(tuslar, str) or not isinstance(sureler, str) or not 10 <= len(tuslar) <= AZAMI_TUS:
        return None
    parcalar = sureler.split(',')
    if len(parcalar) != len(tuslar) or not all(re.fullmatch(r'[0-9a-z]{1,4}', p) for p in parcalar):
        return None
    ham = []
    for harf in tuslar:
        if harf != '\b':
            ham.append(harf)
        elif ham:
            ham.pop()
    return ''.join(ham), [int(p, 36) for p in parcalar]


def insan_yazimi(veri, yazilan, gecen):
    """Sonuç elle yazılmış gibi mi? Yapıştırma, toplu ekleme ve düzenli aralıklı bot yazımı listeye girmez.

    Kesin kanıt değildir: insanı taklit eden bir yazılım bu eşikleri aşabilir.
    """
    cozum = akis_cozumle(veri)
    if not cozum:
        return False
    ham, araliklar = cozum
    a, b = ' '.join(ham.split()), ' '.join(yazilan.split())
    if abs(len(a) - len(b)) > 20 or sum(x != y for x, y in zip(a, b)) > min(len(a), len(b)) * 0.03:
        return False
    ara = [min(x, 2000) for x in araliklar[1:]]
    toplam = sum(araliklar) / 1000
    # Akış sunucunun ölçtüğü süreye sığmalı; saniyede 18 vuruş dünya rekoru düzeyinin üstüdür.
    if not len(araliklar) / 18 <= toplam <= gecen + 5:
        return False
    if sum(x < 20 for x in ara) > len(ara) * 0.3:
        return False
    # Yirmi vuruş 0,6 saniyeden kısa sürede basılamaz.
    if any(sum(araliklar[i:i + 20]) < 600 for i in range(1, len(araliklar) - 19)):
        return False
    ortalama = sum(ara) / len(ara)
    sapma = (sum((x - ortalama) ** 2 for x in ara) / len(ara)) ** 0.5
    # Elle yazımda aralıklar sağa çarpıktır (ortalama ortancanın üstünde) ve geniş yayılır. Çan eğrisi ya da
    # eşit dağılımlı rastgele bekleme bunu taklit etmez. 101 gerçek kayıtta en düşük oran 1,10, yayılma 0,47.
    ortanca = sorted(ara)[len(ara) // 2]
    return (len(set(ara)) >= min(10, len(ara) // 3) and sapma >= ortalama * 0.38
            and (len(ara) < 40 or ortalama >= ortanca * 1.04))


KOPYA_KORELASYON = 0.75  # farklı yazımlar arasında ölçülen en yüksek değer 0,49
KOPYA_KAYMA = 8


def _korelasyon(a, b):
    n = min(len(a), len(b))
    if n < 40:
        return 0.0
    a, b = a[:n], b[:n]
    ma, mb = sum(a) / n, sum(b) / n
    payda = (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** 0.5
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / payda if payda else 0.0


def kopya_kayit(araliklar, eskiler):
    """Vuruş zamanlaması daha önce gönderilmiş bir denemeden mi türetilmiş?

    Aynen, küçük oynamalarla ya da kaydırarak yeniden oynatma korelasyonla; sırası karıştırılmış kopya
    aynı süre değerlerinin neredeyse tamamının yinelenmesiyle yakalanır.
    """
    yeni = [min(x, 1000) for x in araliklar[1:]]
    sayim = Counter(yeni)
    for eski in eskiler:
        eski = [min(x, 1000) for x in eski[1:]]
        if any(_korelasyon(yeni[max(k, 0):], eski[max(-k, 0):]) > KOPYA_KORELASYON
               for k in range(-KOPYA_KAYMA, KOPYA_KAYMA + 1)):
            return True
        # Kaba saatli tarayıcıda (az sayıda farklı değer) bu ölçüt kullanılmaz.
        if (len(sayim) >= 60 and abs(len(eski) - len(yeni)) <= len(yeni) * 0.1
                and sum((sayim & Counter(eski)).values()) > len(yeni) * 0.9):
            return True
    return False


def register_klavye_yaris(app, db, limited):
    burasi = Path(__file__).resolve()
    adaylar = [os.getenv('ONERI_KLAVYE_METINLERI'), burasi.parent / 'klavye-metinleri.json']
    if len(burasi.parents) > 2:
        adaylar.append(burasi.parents[2] / 'public' / 'veri' / 'klavye-metinleri.json')
    metinler = []
    for aday in adaylar:
        if aday and Path(aday).is_file():
            metinler = json.loads(Path(aday).read_text(encoding='utf-8'))['metinler']
            break
    app.config['KLAVYE_METINLERI'] = metinler
    # Grup sırası ve yinelenen katalog satırları puanın kimliğini değiştirmez.
    def metin_kodu(metin):
        normal = ' '.join(unicodedata.normalize('NFC', metin).split())
        return hashlib.sha256(normal.encode()).hexdigest()

    def secili_metin(idx):
        if type(idx) is not int or not 0 <= idx < len(metinler):
            abort(400)
        return metinler[idx]

    donemler = ('gun', 'hafta', 'ay', 'tum')

    def istenen_sure(deger):
        if deger is None:
            return SURE
        if type(deger) is not int or deger not in SURELER:
            abort(400)
        return deger

    app.config.setdefault('KLAVYE_AKIS_ZORUNLU', True)

    @app.before_request
    def tus_akisi_siniri():
        # Uzun denemenin tuş akışı genel istek sınırından büyüktür.
        if request.path == '/api/klavye/yaris/bitir':
            request.max_content_length = 128 * 1024

    with db() as conn:
        conn.executescript('''
            CREATE TABLE IF NOT EXISTS klavye_duzen (kimlik TEXT PRIMARY KEY, duzen TEXT NOT NULL, t REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS klavye_nabiz (kimlik TEXT PRIMARY KEY, ag TEXT NOT NULL, t REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS klavye_yaris (id TEXT PRIMARY KEY, kimlik TEXT NOT NULL, t0 REAL NOT NULL, metin TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS klavye_skor (kimlik TEXT NOT NULL, dogru INTEGER NOT NULL, yanlis INTEGER NOT NULL, t REAL NOT NULL);
            CREATE INDEX IF NOT EXISTS klavye_skor_zaman ON klavye_skor(t);
            CREATE TABLE IF NOT EXISTS klavye_metin_oturum (id TEXT PRIMARY KEY, kod TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS klavye_metin_skor (kod TEXT NOT NULL, kimlik TEXT NOT NULL,
                dogru INTEGER NOT NULL, yanlis INTEGER NOT NULL, t REAL NOT NULL);
            CREATE INDEX IF NOT EXISTS klavye_metin_skor_kod ON klavye_metin_skor(kod, t, kimlik);
            CREATE TABLE IF NOT EXISTS klavye_tekrar (id TEXT PRIMARY KEY, kod TEXT NOT NULL, kimlik TEXT NOT NULL,
                dogru INTEGER NOT NULL, yanlis INTEGER NOT NULL, veri TEXT NOT NULL);
            CREATE INDEX IF NOT EXISTS klavye_tekrar_kisi ON klavye_tekrar(kod, kimlik, dogru, yanlis);
            CREATE TABLE IF NOT EXISTS klavye_iz (t REAL NOT NULL, d TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS klavye_ad (kimlik TEXT PRIMARY KEY, sifat TEXT NOT NULL, isim TEXT NOT NULL,
                numara TEXT NOT NULL, t REAL NOT NULL, UNIQUE (sifat, isim, numara));''')
        # Süre sütunundan önceki kayıtların tümü 3 dakikalıktır.
        for tablo in ('klavye_yaris', 'klavye_skor', 'klavye_metin_skor', 'klavye_tekrar'):
            if 'sure' not in [r[1] for r in conn.execute(f'PRAGMA table_info({tablo})')]:
                conn.execute(f'ALTER TABLE {tablo} ADD COLUMN sure INTEGER NOT NULL DEFAULT 180')
        for tablo in ('klavye_skor', 'klavye_metin_skor'):
            if 'duzen' not in [r[1] for r in conn.execute(f'PRAGMA table_info({tablo})')]:
                conn.execute(f"ALTER TABLE {tablo} ADD COLUMN duzen TEXT NOT NULL DEFAULT ''")

    def gorunen_adlar(conn, kimlikler):
        """Seçilmiş ad varsa o, yoksa kimlikten türetilen otomatik ad."""
        kimlikler = list(set(kimlikler))
        secilen = {r['kimlik']: f"{r['sifat']} {r['isim']} {r['numara']}".strip() for r in conn.execute(
            f"SELECT * FROM klavye_ad WHERE kimlik IN ({','.join('?' * len(kimlikler))})", kimlikler)}
        return {k: secilen.get(k) or takma_ad(k) for k in kimlikler}

    def metin_liderleri(conn, kod, donem, simdi, sure):
        return conn.execute('''
            SELECT kimlik, MAX(dogru * 1000000 - yanlis) AS puan, duzen
            FROM klavye_metin_skor WHERE kod = ? AND sure = ? AND t >= ?
            GROUP BY kimlik ORDER BY puan DESC, kimlik LIMIT 10
        ''', (kod, sure, donem_baslangici(donem, simdi))).fetchall()

    def ozet(deger):
        return hmac.new(app.secret_key.encode(), deger.encode(), hashlib.sha256).hexdigest()

    def govde():
        if request.headers.get('Origin') not in app.config['ORIGINS']:
            abort(403)
        veri = request.get_json(silent=True)
        if not isinstance(veri, dict) or not KIMLIK_RE.match(str(veri.get('kimlik', ''))):
            abort(400)
        return veri, ozet('klavye:' + veri['kimlik'])

    @app.route('/api/klavye/nabiz', methods=['GET', 'POST', 'OPTIONS'])
    def klavye_nabiz():
        if request.method == 'OPTIONS':
            return '', 204
        simdi = time.time()
        if request.method == 'POST':
            _, kimlik = govde()
            limited('klavye-nabiz', 600, 60)
        with db() as conn:
            conn.execute('DELETE FROM klavye_nabiz WHERE t < ?', (simdi - NABIZ_SURESI,))
            if request.method == 'POST':
                conn.execute('INSERT OR REPLACE INTO klavye_nabiz VALUES (?, ?, ?)',
                             (kimlik, ozet('ag:' + str(request.remote_addr)), simdi))
            # Aynı ağdan en çok 50 kişi sayılır (kurum ağları paylaşımlıdır).
            aktif = conn.execute('SELECT COALESCE(SUM(MIN(n, 50)), 0) FROM '
                                 '(SELECT COUNT(*) n FROM klavye_nabiz GROUP BY ag)').fetchone()[0]
        return jsonify(aktif=aktif)

    @app.route('/api/klavye/yaris/basla', methods=['POST', 'OPTIONS'])
    def klavye_basla():
        if request.method == 'OPTIONS':
            return '', 204
        veri, kimlik = govde()
        limited('klavye-basla', 120, 600)
        if not metinler:
            abort(503)
        sure = istenen_sure(veri.get('sure'))
        kod = None
        if 'metinIdx' in veri:
            metin = secili_metin(veri['metinIdx'])
            kod = metin_kodu(metin)
        else:
            metin = ''
            for parca in random.sample(metinler, len(metinler)):
                metin = f'{metin} {parca}'.strip()
                if len(metin) >= AZAMI_HIZ * sure:
                    break
        yaris = secrets.token_urlsafe(24)
        simdi = time.time()
        with db() as conn:
            conn.execute('DELETE FROM klavye_yaris WHERE t0 < ? OR kimlik = ?', (simdi - max(SURELER) - GEC_PAY, kimlik))
            conn.execute('DELETE FROM klavye_metin_oturum WHERE id NOT IN (SELECT id FROM klavye_yaris)')
            conn.execute('INSERT INTO klavye_yaris VALUES (?, ?, ?, ?, ?)', (yaris, kimlik, simdi, metin, sure))
            if kod:
                conn.execute('INSERT INTO klavye_metin_oturum VALUES (?, ?)', (yaris, kod))
            ad = gorunen_adlar(conn, [kimlik])[kimlik]
        return jsonify(id=yaris, metin=metin, sure=sure, ad=ad, tekrar=True)

    @app.route('/api/klavye/yaris/bitir', methods=['POST', 'OPTIONS'])
    def klavye_bitir():
        if request.method == 'OPTIONS':
            return '', 204
        veri, kimlik = govde()
        limited('klavye-bitir', 120, 600)
        yazilan = veri.get('yazilan')
        if not isinstance(yazilan, str) or len(yazilan) > AZAMI_HIZ * max(SURELER):
            abort(400)
        simdi = time.time()
        with db() as conn:
            conn.execute('BEGIN IMMEDIATE')
            satir = conn.execute('SELECT t0, metin, sure FROM klavye_yaris WHERE id = ? AND kimlik = ?',
                                 (str(veri.get('id', '')), kimlik)).fetchone()
            sure = satir['sure'] if satir else SURE
            if not satir or simdi - satir['t0'] > sure + GEC_PAY or len(yazilan) > AZAMI_HIZ * sure:
                return jsonify(hata='Yarış süresi doğrulanamadı.'), 409
            kayit = conn.execute('SELECT kod FROM klavye_metin_oturum WHERE id = ?', (veri['id'],)).fetchone()
            gecen = simdi - satir['t0']
            hedef = satir['metin']
            if kayit:
                # Metin sıralaması resmî biçimde karşılaştırılır; yazım modu sonucu bozmaz.
                hedef, yazilan = duz(hedef), duz(yazilan)
            erken = gecen < sure - ERKEN_PAY
            if erken:
                # Metnin tamamı süre dolmadan bittiyse kabul edilir. İstemcinin bildirdiği süre
                # yalnız uzatmak için kullanılır; puanı hiçbir zaman yükseltemez.
                bildirilen = veri.get('sure')
                if type(bildirilen) in (int, float):
                    gecen = max(gecen, min(bildirilen, sure))
                if (not kayit or gecen < 5 or len(yazilan.split()) < len(hedef.split())
                        or len(yazilan) > AZAMI_HIZ * gecen):
                    return jsonify(hata='Yarış süresi doğrulanamadı.'), 409
            conn.execute('DELETE FROM klavye_yaris WHERE id = ?', (veri['id'],))
            conn.execute('DELETE FROM klavye_metin_oturum WHERE id = ?', (veri['id'],))
            dogru, yanlis = puanla(hedef, yazilan)
            # Kâtiplik ölçütündeki gibi yanlış oranı %25'i geçen sonuç listeye girmez.
            listede = dogru >= min(10, max(3, round(sure / 18))) and yanlis * 4 <= dogru + yanlis
            akis = veri.get('tekrar')
            duzen = akis.get('duzen') if isinstance(akis, dict) and akis.get('duzen') in ('f', 'q', 'e') else ''
            neden = None
            if listede and app.config['KLAVYE_AKIS_ZORUNLU'] and (
                    veri.get('otomasyon') is True or not insan_yazimi(akis, veri['yazilan'], simdi - satir['t0'])):
                listede, neden = False, 'dogrulanmadi'
            if listede and app.config['KLAVYE_AKIS_ZORUNLU']:
                araliklar = akis_cozumle(akis)[1]
                # Herkese açık tekrar kayıtları ve listeye giren son denemelerle karşılaştırılır.
                acik = conn.execute('SELECT veri FROM klavye_tekrar WHERE kod = ? ORDER BY rowid DESC LIMIT 100',
                                    (kayit['kod'] if kayit else '',)).fetchall()
                acik += conn.execute('SELECT veri FROM klavye_tekrar ORDER BY rowid DESC LIMIT 100').fetchall()
                eskiler = [[int(x, 36) for x in json.loads(r['veri'])['d'].split(',')] for r in acik]
                eskiler += [[int(x, 36) for x in r['d'].split(',')] for r in conn.execute(
                    'SELECT d FROM klavye_iz ORDER BY rowid DESC LIMIT 100')]
                if kopya_kayit(araliklar, eskiler):
                    listede, neden = False, 'dogrulanmadi'
                else:
                    conn.execute('DELETE FROM klavye_iz WHERE t < ?', (simdi - 62 * 86400,))
                    conn.execute('INSERT INTO klavye_iz VALUES (?, ?)', (simdi, akis['d']))
            if duzen and not neden:
                conn.execute('INSERT OR REPLACE INTO klavye_duzen VALUES (?, ?, ?)', (kimlik, duzen, simdi))
            if erken:
                # Erken biten metin kendi süre kategorisinin eşdeğerine çevrilir.
                dogru, yanlis = round(dogru * sure / gecen), round(yanlis * sure / gecen)
            conn.execute('DELETE FROM klavye_skor WHERE t < ?', (simdi - 62 * 86400,))
            ilk10 = []
            if listede and kayit:
                kod = kayit['kod']
                puan = dogru * 1000000 - yanlis
                conn.execute('INSERT INTO klavye_metin_skor (kod, kimlik, dogru, yanlis, t, sure, duzen) VALUES (?, ?, ?, ?, ?, ?, ?)',
                             (kod, kimlik, dogru, yanlis, simdi, sure, duzen))
                for donem in donemler:
                    for sira, kisi in enumerate(metin_liderleri(conn, kod, donem, simdi, sure), 1):
                        if kisi['kimlik'] == kimlik and kisi['puan'] == puan:
                            ilk10.append({'donem': donem, 'sira': sira})
            # Süre içinde metin baştan yazıldıysa akış da birden çok turu kapsar.
            tekrar = tekrar_kur(veri.get('tekrar'), ' '.join([satir['metin']] * 5)) if ilk10 else None
            # Akış, puanlanan yazıyla tutarlı olmalı; uydurma ya da yarım kayıt izletilmez.
            if tekrar and akis_tutarli((tekrar[0], tekrar[2]), veri['yazilan'], simdi - satir['t0']):
                paket = dict(tekrar[0], hedef=' '.join([satir['metin']] * 5)[:len(tekrar[1]) + 120])
                conn.execute('INSERT OR REPLACE INTO klavye_tekrar VALUES (?, ?, ?, ?, ?, ?, ?)',
                             (secrets.token_urlsafe(12), kayit['kod'], kimlik, dogru, yanlis,
                              json.dumps(paket, ensure_ascii=False), sure))
            if listede and not kayit:
                conn.execute('INSERT INTO klavye_skor (kimlik, dogru, yanlis, t, sure, duzen) VALUES (?, ?, ?, ?, ?, ?)',
                             (kimlik, dogru, yanlis, simdi, sure, duzen))
            ad = gorunen_adlar(conn, [kimlik])[kimlik]
            # Bu denemenin son 24 saatteki yeri; ilk 10 dışında kalan da görür.
            gun_sira = None
            if listede:
                tablo, kosul, degerler = (('klavye_metin_skor', 'kod = ? AND ', [kayit['kod']]) if kayit
                                          else ('klavye_skor', '', []))
                en_iyiler = (f'SELECT MAX(dogru * 1000000 - yanlis) AS puan FROM {tablo} '
                             f'WHERE {kosul}sure = ? AND t >= ? AND kimlik != ? GROUP BY kimlik')
                once, digerleri = conn.execute(
                    f'SELECT COALESCE(SUM(puan > ?), 0), COUNT(*) FROM ({en_iyiler})',
                    [dogru * 1000000 - yanlis, *degerler, sure, donem_baslangici('gun', simdi), kimlik]).fetchone()
                gun_sira = {'sira': once + 1, 'toplam': digerleri + 1}
            # Aynı süreyi son 24 saatte deneyen herkes (hangi metin olursa olsun): sıra ve ortalama.
            genel = None
            if kayit:
                en_iyiler = ('SELECT MAX(dogru * 1000000 - yanlis) AS puan, MAX(dogru) AS d FROM klavye_metin_skor '
                             'WHERE sure = ? AND t >= ? AND kimlik != ? GROUP BY kimlik')
                once, digerleri, toplam = conn.execute(
                    f'SELECT COALESCE(SUM(puan > ?), 0), COUNT(*), COALESCE(SUM(d), 0) FROM ({en_iyiler})',
                    [dogru * 1000000 - yanlis, sure, donem_baslangici('gun', simdi), kimlik]).fetchone()
                kisi = digerleri + (1 if listede else 0)
                genel = {'sira': once + 1 if listede else None, 'toplam': kisi,
                         'ortalama': round((toplam + (dogru if listede else 0)) * 60 / sure / kisi) if kisi else 0}
        return jsonify(dogru=dogru, yanlis=yanlis, listede=listede, neden=neden, ad=ad, ilk10=ilk10, gunSira=gun_sira, sure=sure, genel=genel)

    @app.route('/api/klavye/metin-liderlik', methods=['GET'])
    def klavye_metin_liderlik():
        limited('klavye-metin-liderlik', 120, 60)
        kod = metin_kodu(secili_metin(request.args.get('metinIdx', type=int)))
        sure = istenen_sure(request.args.get('sure', SURE, type=int))
        simdi = time.time()
        with db() as conn:
            liderler = {donem: metin_liderleri(conn, kod, donem, simdi, sure)[:3] for donem in donemler}
            adlar = gorunen_adlar(conn, [r['kimlik'] for liste in liderler.values() for r in liste])

            def satir(r):
                dogru = (r['puan'] + 999999) // 1000000
                kayit = conn.execute(
                    'SELECT id FROM klavye_tekrar WHERE kod = ? AND kimlik = ? AND dogru = ? AND yanlis = ? AND sure = ?',
                    (kod, r['kimlik'], dogru, dogru * 1000000 - r['puan'], sure)).fetchone()
                return {'ad': adlar[r['kimlik']], 'dogru': dogru, 'klavye': r['duzen'], **({'tekrar': kayit['id']} if kayit else {})}
            donem_listeleri = {donem: [satir(r) for r in liste] for donem, liste in liderler.items()}
        return jsonify(donemler=donem_listeleri)

    @app.route('/api/klavye/genel-liderlik', methods=['GET'])
    def klavye_genel_liderlik():
        """Metin ayırmadan, seçilen sürenin en iyileri ve çalışanların klavye dağılımı. Herkese açık."""
        limited('klavye-genel-liderlik', 120, 60)
        sure = istenen_sure(request.args.get('sure', SURE, type=int))
        simdi = time.time()
        with db() as conn:
            liderler = {donem: conn.execute('''
                SELECT kimlik, MAX(dogru * 1000000 - yanlis) AS puan, duzen FROM (
                    SELECT kimlik, dogru, yanlis, duzen FROM klavye_skor WHERE sure = ? AND t >= ?
                    UNION ALL
                    SELECT kimlik, dogru, yanlis, duzen FROM klavye_metin_skor WHERE sure = ? AND t >= ?)
                GROUP BY kimlik ORDER BY puan DESC, kimlik LIMIT 25
            ''', (sure, donem_baslangici(donem, simdi)) * 2).fetchall() for donem in donemler}
            adlar = gorunen_adlar(conn, [r['kimlik'] for liste in liderler.values() for r in liste])
            sayilar = dict(conn.execute('SELECT duzen, COUNT(*) FROM klavye_duzen WHERE t >= ? GROUP BY duzen',
                                        (simdi - 30 * 86400,)).fetchall())
        return jsonify(sure=sure, donemler={donem: [
            {'ad': adlar[r['kimlik']], 'dogru': (r['puan'] + 999999) // 1000000, 'klavye': r['duzen']} for r in liste
        ] for donem, liste in liderler.items()}, klavye={d: sayilar.get(d, 0) for d in ('f', 'q', 'e')})

    @app.route('/api/klavye/tekrar', methods=['GET'])
    def klavye_tekrar():
        limited('klavye-tekrar', 120, 60)
        with db() as conn:
            kayit = conn.execute('SELECT dogru, yanlis, veri FROM klavye_tekrar WHERE id = ?',
                                 (request.args.get('id', ''),)).fetchone()
        if not kayit:
            abort(404)
        return jsonify(dogru=kayit['dogru'], yanlis=kayit['yanlis'], **json.loads(kayit['veri']))

    @app.route('/api/klavye/metin-liderlik/ben', methods=['POST'])
    def klavye_metin_siram():
        veri, kimlik = govde()
        limited('klavye-metin-siram', 120, 60)
        kod = metin_kodu(secili_metin(veri.get('metinIdx')))
        sure = istenen_sure(veri.get('sure'))
        simdi = time.time()
        siralar = {}
        with db() as conn:
            for donem in donemler:
                t0 = donem_baslangici(donem, simdi)
                puan = conn.execute('''
                    SELECT MAX(dogru * 1000000 - yanlis) FROM klavye_metin_skor
                    WHERE kod = ? AND sure = ? AND t >= ? AND kimlik = ?
                ''', (kod, sure, t0, kimlik)).fetchone()[0]
                if puan is None:
                    siralar[donem] = None
                    continue
                onceki = conn.execute('''
                    SELECT COUNT(*) FROM (
                        SELECT kimlik, MAX(dogru * 1000000 - yanlis) AS puan
                        FROM klavye_metin_skor WHERE kod = ? AND sure = ? AND t >= ?
                        GROUP BY kimlik HAVING puan > ? OR (puan = ? AND kimlik < ?)
                    )
                ''', (kod, sure, t0, puan, puan, kimlik)).fetchone()[0]
                siralar[donem] = {'sira': onceki + 1, 'dogru': (puan + 999999) // 1000000}
            ad = gorunen_adlar(conn, [kimlik])[kimlik]
        yanit = jsonify(ad=ad, siralar=siralar, adSecilir=True)
        yanit.headers['Cache-Control'] = 'private, no-store'
        return yanit

    @app.route('/api/klavye/ad', methods=['POST', 'OPTIONS'])
    def klavye_adi():
        """Sözcükler listeden, numara en çok 6 rakam; serbest metin kabul edilmez."""
        if request.method == 'OPTIONS':
            return '', 204
        veri, kimlik = govde()
        limited('klavye-ad-oku', 120, 600)
        if 'sifat' in veri:
            sifat, isim, numara = veri['sifat'], veri.get('isim'), veri.get('numara', '')
            if (sifat not in SECILEN_SIFATLAR or isim not in SECILEN_ADLAR + SECILEN_UNVANLAR
                    or not isinstance(numara, str) or not NUMARA_RE.fullmatch(numara)):
                abort(400)
            limited('klavye-ad-yaz', 30, 600)
            dolu = jsonify(hata='Bu adı başka biri kullanıyor. Numarayı ya da sözcüklerden birini değiştirin.'), 409
            istenen = f'{sifat} {isim} {numara}'
            try:
                with db() as conn:
                    # Sıralamada otomatik adıyla duran birinin adı da alınamaz.
                    if any(takma_ad(r['kimlik']) == istenen for r in conn.execute(
                            'SELECT kimlik FROM klavye_metin_skor UNION SELECT kimlik FROM klavye_skor') if r['kimlik'] != kimlik):
                        return dolu
                    conn.execute('INSERT INTO klavye_ad VALUES (?, ?, ?, ?, ?) ON CONFLICT(kimlik) DO UPDATE SET '
                                 'sifat = excluded.sifat, isim = excluded.isim, numara = excluded.numara, t = excluded.t',
                                 (kimlik, sifat, isim, numara, time.time()))
            except sqlite3.IntegrityError:
                return dolu
        with db() as conn:
            ad = gorunen_adlar(conn, [kimlik])[kimlik]
        # Tarayıcı kimliği ve sıralama anahtarı düello servisine gönderilmez.
        ek = {}
        anahtar = os.getenv('DUELLO_AD_ANAHTARI', '')
        if len(anahtar) >= 32:
            oyuncu = hmac.new(anahtar.encode(), ('oyuncu:' + kimlik).encode(), hashlib.sha256).hexdigest()
            bilet = json.dumps([oyuncu, ad, int(time.time()) + 900], separators=(',', ':'))
            ek['duello'] = bilet + '.' + hmac.new(anahtar.encode(), bilet.encode(), hashlib.sha256).hexdigest()
        yanit = jsonify(ad=ad, sifatlar=SECILEN_SIFATLAR, isimler=SECILEN_ADLAR, unvanlar=SECILEN_UNVANLAR, **ek)
        yanit.headers['Cache-Control'] = 'private, no-store'
        return yanit

    @app.route('/api/klavye/liderlik', methods=['GET', 'OPTIONS'])
    def klavye_liderlik():
        donem = request.args.get('donem', 'gun')
        if donem not in ('gun', 'hafta', 'ay'):
            abort(400)
        sure = istenen_sure(request.args.get('sure', SURE, type=int))
        with db() as conn:
            # MAX(dogru * 1000000 - yanlis): kişinin en iyi denemesi (çok doğru, sonra az yanlış).
            satirlar = conn.execute(
                'SELECT kimlik, MAX(dogru * 1000000 - yanlis) AS s, dogru, yanlis FROM klavye_skor '
                'WHERE sure = ? AND t >= ? GROUP BY kimlik ORDER BY s DESC LIMIT 20',
                (sure, donem_baslangici(donem, time.time()))).fetchall()
            adlar = gorunen_adlar(conn, [r['kimlik'] for r in satirlar])
        return jsonify(donem=donem, liste=[
            {'ad': adlar[r['kimlik']], 'dogru': r['dogru'], 'yanlis': r['yanlis']} for r in satirlar])
