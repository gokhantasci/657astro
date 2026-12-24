"""657 Başlat: adliye personeli arasında yazma düellosu.

Varsayılan olarak KAPALIDIR (ADLIYE_DUELLO=1 ile açılır). İstemcinin bildirdiği alan adı tek başına
güvenlik değildir; ADLIYE_AGLARI (virgüllü CIDR) tanımlanırsa ayrıca çıkış ağı doğrulanır.

Kişisel veri: sicil yalnız HMAC özeti ve son iki hanesiyle tutulur, açık hâli yazılmaz. Kayıt açık
rızayla açılır, kişi istediği an her şeyi siler, sonuçlar 400 gün sonra silinir. Metni ve süreyi
sunucu verir, puanı sunucu hesaplar; tuş kaydı alınmaz, yalnız yazılan metnin son hâli puanlanır.
"""
import hashlib
import hmac
import ipaddress
import os
import re
import secrets
import time
from datetime import datetime

from flask import abort, jsonify, request

from klavye_yaris import AZAMI_HIZ, GEC_PAY, TR, donem_baslangici, duz, puanla, takma_ad

KIMLIK_RE = re.compile(r'^[A-Za-z0-9-]{16,64}$')
ALAN_RE = re.compile(r'^(?:[a-z0-9-]+\.)*adalet\.gov\.tr$')
SURELER = (60, 120, 180)
HAZIRLIK = 8          # rakip gelince geri sayım
BEKLEME = 45          # açık düelloda başlatanın sessiz kalabileceği süre
SAKLAMA = 400 * 86400
KAYIT_OLMADI = 'Kayıt yapılamadı. Daha önce kaydolduysanız ilk kayıttaki bilgisayarda “Kaydımı sil” düğmesini kullanıp yeniden deneyin.'
ILLER = frozenset('''Adana Adıyaman Afyonkarahisar Ağrı Aksaray Amasya Ankara Antalya Ardahan Artvin Aydın Balıkesir Bartın Batman
Bayburt Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Düzce Edirne Elazığ Erzincan Erzurum
Eskişehir Gaziantep Giresun Gümüşhane Hakkâri Hatay Iğdır Isparta İstanbul İzmir Kahramanmaraş Karabük Karaman Kars Kastamonu
Kayseri Kırıkkale Kırklareli Kırşehir Kilis Kocaeli Konya Kütahya Malatya Manisa Mardin Mersin Muğla Muş Nevşehir Niğde Ordu
Osmaniye Rize Sakarya Samsun Siirt Sinop Sivas Şanlıurfa Şırnak Tekirdağ Tokat Trabzon Tunceli Uşak Van Yalova Yozgat Zonguldak'''.split())


def yil_basi(simdi):
    return datetime.fromtimestamp(simdi, TR).replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0).timestamp()


def register_adliye_duello(app, db, limited):
    app.config.setdefault('ADLIYE_DUELLO', os.getenv('ADLIYE_DUELLO') == '1')
    app.config.setdefault('ADLIYE_AGLARI', os.getenv('ADLIYE_AGLARI', ''))
    metinler = app.config.get('KLAVYE_METINLERI') or []

    with db() as conn:
        conn.executescript('''
            CREATE TABLE IF NOT EXISTS adliye_kisi (
              kimlik TEXT PRIMARY KEY, sicil TEXT NOT NULL UNIQUE, son TEXT NOT NULL, sehir TEXT NOT NULL, riza REAL NOT NULL, t REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS adliye_duello (
              id TEXT PRIMARY KEY, metin INTEGER NOT NULL, sure INTEGER NOT NULL, acan TEXT NOT NULL, rakip TEXT,
              created REAL NOT NULL, nabiz REAL NOT NULL, t0 REAL);
            CREATE TABLE IF NOT EXISTS adliye_sonuc (
              duello TEXT NOT NULL, kimlik TEXT NOT NULL, kelime INTEGER NOT NULL DEFAULT 0, dogru INTEGER, yanlis INTEGER, hiz REAL,
              t REAL NOT NULL, PRIMARY KEY (duello, kimlik));
            CREATE INDEX IF NOT EXISTS adliye_sonuc_t ON adliye_sonuc(t);
        ''')

    def ozet(tur, deger):
        return hmac.new(str(app.secret_key).encode(), f'adliye:{tur}:{deger}'.encode(), hashlib.sha256).hexdigest()

    def kapi():
        if not app.config['ADLIYE_DUELLO']:
            abort(404)
        if request.headers.get('Origin') is not None or request.headers.get('Sec-Fetch-Site') is not None:
            abort(403)
        veri = request.get_json(silent=True)
        if not isinstance(veri, dict) or not KIMLIK_RE.match(str(veri.get('kimlik', ''))):
            abort(400)
        if not ALAN_RE.match(str(veri.get('alan', '')).lower()):
            abort(403)
        # Alan adını istemci bildirir, erişim denetimi değildir. Asıl kapı kurumun ağ listesidir; liste boşsa bölüm kapalı kalır.
        try:
            adres = ipaddress.ip_address(request.remote_addr or '')
        except ValueError:
            abort(403)
        aglar = [a.strip() for a in app.config['ADLIYE_AGLARI'].split(',') if a.strip()]
        if not any(adres in ipaddress.ip_network(a, strict=False) for a in aglar):
            abort(403)
        return veri, ozet('kimlik', veri['kimlik'])

    def kisi(conn, ben):
        satir = conn.execute('SELECT * FROM adliye_kisi WHERE kimlik=?', (ben,)).fetchone()
        if not satir:
            abort(401)
        return satir

    def goster(satir):
        return {'ad': takma_ad(satir['sicil']), 'sicil': '••••' + satir['son'], 'sehir': satir['sehir']}

    def temizle(conn, simdi):
        conn.execute('DELETE FROM adliye_duello WHERE (rakip IS NULL AND nabiz<?) OR created<?', (simdi - BEKLEME, simdi - 86400))
        conn.execute('DELETE FROM adliye_sonuc WHERE t<?', (simdi - SAKLAMA,))
        conn.execute('DELETE FROM adliye_sonuc WHERE dogru IS NULL AND t<?', (simdi - 86400,))
        conn.execute('DELETE FROM adliye_kisi WHERE t<?', (simdi - SAKLAMA,))

    def liderler(conn, simdi):
        cikti = {}
        for donem in ('gun', 'hafta', 'ay', 'yil'):
            bas = yil_basi(simdi) if donem == 'yil' else donem_baslangici(donem, simdi)
            cikti[donem] = [{**goster(r), 'hiz': round(r['hiz'], 1), 'yanlis': r['yanlis']} for r in conn.execute('''
                SELECT k.*, s.hiz, s.yanlis FROM (SELECT kimlik, hiz, yanlis, ROW_NUMBER() OVER (PARTITION BY kimlik ORDER BY hiz DESC, yanlis) AS n
                FROM adliye_sonuc WHERE t>=? AND hiz IS NOT NULL) s JOIN adliye_kisi k ON k.kimlik=s.kimlik
                WHERE s.n=1 ORDER BY s.hiz DESC, s.yanlis LIMIT 20''', (bas,))]
        return cikti

    @app.post('/api/adliye/kayit')
    def adliye_kayit():
        veri, ben = kapi()
        limited(f'adliye-kayit:{ben}', 10, 3600)
        limited('adliye-kayit', 600, 3600)  # bütün adliyeler tek adresten çıkar; sınır yine de sicil denemesini durdurur
        sicil = str(veri.get('sicil', '')).strip()
        if veri.get('riza') is not True:
            return jsonify(hata='Kayıt için açık rıza gerekir.'), 400
        if not re.fullmatch(r'\d{4,8}', sicil) or veri.get('sehir') not in ILLER:
            return jsonify(hata='Sicil numarasını ve şehri kontrol edin.'), 400
        limited('adliye-kayit-cakisma', 60, 3600, kaydet=False)  # dolunca boş sicil de aynı yanıtı alır; deneyerek ayırt edilemez
        so, simdi = ozet('sicil', sicil), time.time()
        with db() as conn:
            conn.execute('BEGIN IMMEDIATE')
            temizle(conn, simdi)
            var = conn.execute('SELECT kimlik FROM adliye_kisi WHERE sicil=?', (so,)).fetchone()
            eski = conn.execute('SELECT sicil FROM adliye_kisi WHERE kimlik=?', (ben,)).fetchone()
            cakisma = bool(var and var['kimlik'] != ben) or bool(eski and eski['sicil'] != so)
            if not cakisma:
                conn.execute('''INSERT INTO adliye_kisi VALUES (?,?,?,?,?,?)
                    ON CONFLICT(kimlik) DO UPDATE SET sehir=excluded.sehir, t=excluded.t''', (ben, so, sicil[-2:], veri['sehir'], simdi, simdi))
        if cakisma:
            limited('adliye-kayit-cakisma', 60, 3600)
            return jsonify(hata=KAYIT_OLMADI), 409
        return jsonify(tamam=True)

    @app.post('/api/adliye/sil')
    def adliye_sil():
        _, ben = kapi()
        with db() as conn:
            conn.execute('DELETE FROM adliye_sonuc WHERE kimlik=?', (ben,))
            conn.execute('DELETE FROM adliye_duello WHERE acan=? OR rakip=?', (ben, ben))
            conn.execute('DELETE FROM adliye_kisi WHERE kimlik=?', (ben,))
        return jsonify(tamam=True)

    @app.post('/api/adliye/durum')
    def adliye_durum():
        _, ben = kapi()
        limited(f'adliye-durum:{ben}', 40, 60)
        limited('adliye-durum', 1500, 60)
        simdi = time.time()
        with db() as conn:
            temizle(conn, simdi)
            satir = conn.execute('SELECT * FROM adliye_kisi WHERE kimlik=?', (ben,)).fetchone()
            if not satir:  # kaydolmayana başka kişilerin kaydı verilmez
                return jsonify(kayit=None, iller=sorted(ILLER))
            conn.execute('UPDATE adliye_kisi SET t=? WHERE kimlik=?', (simdi, ben))
            acik = [{'id': r['id'], 'metin': r['metin'], 'sure': r['sure'], 'benim': r['acan'] == ben, **goster(r)} for r in conn.execute(
                'SELECT d.*, k.sicil, k.son, k.sehir FROM adliye_duello d JOIN adliye_kisi k ON k.kimlik=d.acan WHERE d.rakip IS NULL ORDER BY d.created LIMIT 50')]
            biten = [{'id': r['duello'], 'hiz': round(r['hiz'] or 0, 1), 'dogru': r['dogru'], 'yanlis': r['yanlis'], 't': int(r['t']), **goster(r)}
                     for r in conn.execute('''SELECT s.*, k.sicil, k.son, k.sehir FROM adliye_sonuc s JOIN adliye_kisi k ON k.kimlik=s.kimlik
                     WHERE s.dogru IS NOT NULL ORDER BY s.t DESC LIMIT 20''')]
            lider = liderler(conn, simdi)
        return jsonify(kayit=goster(satir), acik=acik, biten=biten, liderler=lider, sureler=SURELER, iller=sorted(ILLER),
                       metinler=[{'no': i, 'bas': m[:90], 'kelime': len(m.split())} for i, m in enumerate(metinler)])

    @app.get('/api/adliye/liderler')
    def adliye_liderler():
        """Site için: sicilin hiçbir hanesi verilmez."""
        if not app.config['ADLIYE_DUELLO']:
            abort(404)
        with db() as conn:
            veri = liderler(conn, time.time())
        return jsonify({d: [{k: v for k, v in s.items() if k != 'sicil'} for s in l] for d, l in veri.items()})

    @app.post('/api/adliye/ac')
    def adliye_ac():
        veri, ben = kapi()
        no, sure = veri.get('metin'), veri.get('sure')
        if type(no) is not int or not 0 <= no < len(metinler) or sure not in SURELER:
            abort(400)
        limited(f'adliye-ac:{ben}', 60, 3600)
        ident, simdi = secrets.token_urlsafe(12), time.time()
        with db() as conn:
            kisi(conn, ben)
            conn.execute('DELETE FROM adliye_duello WHERE acan=? AND rakip IS NULL', (ben,))
            conn.execute('INSERT INTO adliye_duello VALUES (?,?,?,?,NULL,?,?,NULL)', (ident, no, sure, ben, simdi, simdi))
        return jsonify(id=ident), 201

    @app.post('/api/adliye/katil')
    def adliye_katil():
        veri, ben = kapi()
        simdi = time.time()
        with db() as conn:
            conn.execute('BEGIN IMMEDIATE')
            kisi(conn, ben)
            temizle(conn, simdi)
            n = conn.execute('UPDATE adliye_duello SET rakip=?, t0=? WHERE id=? AND rakip IS NULL AND acan<>?',
                             (ben, simdi + HAZIRLIK, str(veri.get('id', '')), ben)).rowcount
            if not n:
                return jsonify(hata='Bu düello artık açık değil.'), 409
            conn.execute('DELETE FROM adliye_duello WHERE acan=? AND rakip IS NULL', (ben,))
        return jsonify(tamam=True)

    @app.post('/api/adliye/vazgec')
    def adliye_vazgec():
        veri, ben = kapi()
        with db() as conn:
            conn.execute('DELETE FROM adliye_duello WHERE id=? AND acan=? AND rakip IS NULL', (str(veri.get('id', '')), ben))
        return jsonify(tamam=True)

    def benimki(conn, veri, ben):
        d = conn.execute('SELECT * FROM adliye_duello WHERE id=? AND (acan=? OR rakip=?)', (str(veri.get('id', '')), ben, ben)).fetchone()
        if not d:
            abort(410)
        return d

    @app.post('/api/adliye/izle')
    def adliye_izle():
        veri, ben = kapi()
        simdi = time.time()
        with db() as conn:
            d = benimki(conn, veri, ben)
            if d['rakip'] is None:
                conn.execute('UPDATE adliye_duello SET nabiz=? WHERE id=?', (simdi, d['id']))
                return jsonify(durum='bekliyor')
            kelime = veri.get('kelime')
            if type(kelime) is int and 0 <= kelime <= 5000 and simdi >= d['t0']:
                conn.execute('''INSERT INTO adliye_sonuc(duello,kimlik,kelime,t) VALUES (?,?,?,?)
                    ON CONFLICT(duello,kimlik) DO UPDATE SET kelime=excluded.kelime WHERE dogru IS NULL''', (d['id'], ben, kelime, simdi))
            oyuncular = []
            for k in (d['acan'], d['rakip']):
                r = conn.execute('SELECT k.*, s.kelime, s.dogru, s.yanlis, s.hiz FROM adliye_kisi k LEFT JOIN adliye_sonuc s ON s.kimlik=k.kimlik AND s.duello=? WHERE k.kimlik=?',
                                 (d['id'], k)).fetchone()
                if r:
                    oyuncular.append({**goster(r), 'ben': k == ben, 'kelime': r['kelime'] or 0, 'dogru': r['dogru'], 'yanlis': r['yanlis'],
                                      'hiz': round(r['hiz'], 1) if r['hiz'] is not None else None})
        kalan = d['t0'] - simdi
        if kalan > 0:
            return jsonify(durum='basliyor', kalan=round(kalan, 2), sure=d['sure'], oyuncular=oyuncular)
        bitti = all(o['dogru'] is not None for o in oyuncular) or simdi > d['t0'] + d['sure'] + GEC_PAY
        return jsonify(durum='bitti' if bitti else 'yarista', gecen=round(-kalan, 2), sure=d['sure'], metin=metinler[d['metin']], oyuncular=oyuncular)

    @app.post('/api/adliye/bitir')
    def adliye_bitir():
        veri, ben = kapi()
        yazilan, simdi = veri.get('yazilan'), time.time()
        with db() as conn:
            conn.execute('BEGIN IMMEDIATE')
            d = benimki(conn, veri, ben)
            if d['t0'] is None or not isinstance(yazilan, str):
                abort(400)
            gecen = simdi - d['t0']
            if gecen < 5 or gecen > d['sure'] + GEC_PAY:
                return jsonify(hata='Düello süresi doğrulanamadı.'), 409
            eski = conn.execute('SELECT dogru FROM adliye_sonuc WHERE duello=? AND kimlik=?', (d['id'], ben)).fetchone()
            if eski and eski['dogru'] is not None:
                return jsonify(tamam=True)
            gecen = min(gecen, d['sure'])
            if len(yazilan) > AZAMI_HIZ * gecen:
                return jsonify(hata='Düello sonucu doğrulanamadı.'), 409
            hedef, yazilan = duz(metinler[d['metin']]), duz(yazilan)
            if len(yazilan.split()) < len(hedef.split()):
                gecen = d['sure']  # metin bitmeden bırakan, kısa süreyle yüksek hız alamaz
            dogru, yanlis = puanla(hedef, yazilan)
            # Onparmak yarışındaki ölçüt: en az 10 doğru ve yanlış oranı %25'i geçmeyen sonuç sıralamaya girer.
            hiz = dogru * 60 / gecen if dogru >= 10 and yanlis * 4 <= dogru + yanlis else None
            conn.execute('''INSERT INTO adliye_sonuc VALUES (?,?,?,?,?,?,?) ON CONFLICT(duello,kimlik)
                DO UPDATE SET kelime=excluded.kelime, dogru=excluded.dogru, yanlis=excluded.yanlis, hiz=excluded.hiz, t=excluded.t''',
                         (d['id'], ben, dogru + yanlis, dogru, yanlis, hiz, simdi))
        return jsonify(tamam=True, dogru=dogru, yanlis=yanlis, hiz=round(hiz, 1) if hiz is not None else None)
