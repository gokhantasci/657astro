"""657 Başlat "İstek ve Öneri" bölümü.

Kullanıcı metni ve yorumu operatör onayından sonra herkese görünür. Kurulum kimliği yalnız
HMAC özetiyle tutulur; IP, bilgisayar adı veya kullanıcı adı saklanmaz.
"""
import hashlib
import hmac
import json
import re
import sqlite3
import time
import uuid
from pathlib import Path

from flask import abort, jsonify, redirect, render_template, request, url_for

KIMLIK_RE = re.compile(r'^[A-Za-z0-9-]{16,64}$')
DURUMLAR = {'yeni': 'Yeni', 'planda': 'Plana alındı', 'yapildi': 'Yapıldı', 'kapandi': 'Kapatıldı'}
UYGULAMALAR = frozenset(json.loads(Path(__file__).with_name('dosya-kimlikleri.json').read_text(encoding='utf-8'))) | {'genel', 'site'}
TC_RE = re.compile(r'(?<!\d)[1-9]\d{10}(?!\d)')
DENETIM_RE = re.compile(r'[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]')


def temiz(deger, enaz, encok, satir=False):
    if not isinstance(deger, str):
        raise ValueError('Alanları kontrol edin.')
    deger = DENETIM_RE.sub('', deger.replace('\r\n', '\n')).strip()
    if not satir:
        deger = ' '.join(deger.split())
    if not enaz <= len(deger) <= encok:
        raise ValueError(f'Metin {enaz} ile {encok} karakter arasında olmalı.')
    if TC_RE.search(deger):
        raise ValueError('Metinde T.C. kimlik numarasına benzeyen bir sayı var. Kişisel veri yazmayın.')
    return deger


def register_istekler(app, db, limited, admin):
    with db() as conn:
        conn.executescript('''
            CREATE TABLE IF NOT EXISTS istek (
              id INTEGER PRIMARY KEY AUTOINCREMENT, anahtar TEXT NOT NULL UNIQUE, kimlik TEXT NOT NULL,
              uygulama TEXT NOT NULL, baslik TEXT NOT NULL, metin TEXT NOT NULL, ad TEXT NOT NULL,
              durum TEXT NOT NULL DEFAULT 'yeni', onay INTEGER NOT NULL DEFAULT 0, created REAL NOT NULL, updated REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS istek_yorum (
              id INTEGER PRIMARY KEY AUTOINCREMENT, istek INTEGER NOT NULL, anahtar TEXT NOT NULL UNIQUE, kimlik TEXT NOT NULL,
              metin TEXT NOT NULL, ad TEXT NOT NULL, operator INTEGER NOT NULL DEFAULT 0, onay INTEGER NOT NULL DEFAULT 0, created REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS istek_katilim (istek INTEGER NOT NULL, kimlik TEXT NOT NULL, PRIMARY KEY (istek, kimlik));
            CREATE INDEX IF NOT EXISTS istek_yorum_istek ON istek_yorum(istek);
        ''')

    def ozet(kimlik):
        return hmac.new(str(app.secret_key).encode(), f'istek:{kimlik}'.encode(), hashlib.sha256).hexdigest()

    def kisi():
        # Yalnız masaüstü istemcisi: tarayıcı istekleri bu başlıkları her zaman gönderir.
        if request.headers.get('Origin') is not None or request.headers.get('Sec-Fetch-Site') is not None:
            abort(403)
        kimlik = request.headers.get('X-657-Kimlik', '')
        if not KIMLIK_RE.match(kimlik):
            abort(400)
        return ozet(kimlik)

    def sinir(ben, ad, kisi_basi, sure):
        # Adliyeler internete ortak adresten çıkar: asıl sınır kişi başına, ağ sınırı yalnız toplu yüklemeye karşı.
        limited(f'{ad}:{ben}', kisi_basi, sure)
        limited(ad, kisi_basi * 40, sure)

    def govde():
        veri = request.get_json(silent=True)
        if not isinstance(veri, dict):
            abort(400)
        return veri

    def anahtar(veri):
        try:
            return str(uuid.UUID(veri.get('anahtar', '')))
        except (ValueError, TypeError, AttributeError):
            abort(400)

    def gorunur(conn, ident, ben):
        satir = conn.execute('SELECT * FROM istek WHERE id=? AND (onay=1 OR (onay=0 AND kimlik=?))', (ident, ben)).fetchone()
        if not satir:
            abort(404)
        return satir

    @app.get('/api/istekler')
    def istek_liste():
        ben = kisi()
        sinir(ben, 'istek-oku', 40, 60)
        with db() as conn:
            satirlar = conn.execute('''SELECT i.*, (SELECT COUNT(*) FROM istek_katilim k WHERE k.istek=i.id) AS katilan,
                EXISTS(SELECT 1 FROM istek_katilim k WHERE k.istek=i.id AND k.kimlik=?) AS katildim
                FROM istek i WHERE i.onay=1 OR (i.onay=0 AND i.kimlik=?)
                ORDER BY (i.durum IN ('yapildi','kapandi')), katilan DESC, i.created DESC LIMIT 300''', (ben, ben)).fetchall()
            yorumlar = {}
            for y in conn.execute('''SELECT * FROM istek_yorum WHERE onay=1 OR (onay=0 AND kimlik=?) ORDER BY created''', (ben,)):
                yorumlar.setdefault(y['istek'], []).append({
                    'metin': y['metin'], 'ad': y['ad'], 'operator': bool(y['operator']), 'bekliyor': y['onay'] == 0, 't': int(y['created'])})
        return jsonify(istekler=[{
            'id': s['id'], 'uygulama': s['uygulama'], 'baslik': s['baslik'], 'metin': s['metin'], 'ad': s['ad'],
            'durum': s['durum'], 'durumAdi': DURUMLAR[s['durum']], 'bekliyor': s['onay'] == 0, 'benim': s['kimlik'] == ben,
            'katilan': s['katilan'], 'katildim': bool(s['katildim']), 't': int(s['created']), 'yorumlar': yorumlar.get(s['id'], []),
        } for s in satirlar])

    @app.post('/api/istekler')
    def istek_ekle():
        ben, veri = kisi(), govde()
        key = anahtar(veri)
        try:
            baslik, metin = temiz(veri.get('baslik'), 5, 120), temiz(veri.get('metin'), 10, 1500, True)
            ad = temiz(veri.get('ad') or '', 0, 40)
        except ValueError as hata:
            return jsonify(hata=str(hata)), 400
        if veri.get('uygulama') not in UYGULAMALAR:
            abort(400)
        with db() as conn:
            eski = conn.execute('SELECT id FROM istek WHERE anahtar=? AND kimlik=?', (key, ben)).fetchone()
        if eski:
            return jsonify(id=eski['id'])
        sinir(ben, 'istek-ekle', 5, 3600)
        simdi = time.time()
        try:
            with db() as conn:
                ident = conn.execute('INSERT INTO istek(anahtar,kimlik,uygulama,baslik,metin,ad,created,updated) VALUES (?,?,?,?,?,?,?,?)',
                                     (key, ben, veri['uygulama'], baslik, metin, ad, simdi, simdi)).lastrowid
                conn.execute('INSERT INTO istek_katilim VALUES (?,?)', (ident, ben))
        except sqlite3.IntegrityError:
            abort(409)
        return jsonify(id=ident), 201

    @app.post('/api/istekler/<int:ident>/katil')
    def istek_katil(ident):
        ben, veri = kisi(), govde()
        sinir(ben, 'istek-katil', 60, 3600)
        with db() as conn:
            gorunur(conn, ident, ben)
            if veri.get('katil') is False:
                conn.execute('DELETE FROM istek_katilim WHERE istek=? AND kimlik=?', (ident, ben))
            else:
                conn.execute('INSERT OR IGNORE INTO istek_katilim VALUES (?,?)', (ident, ben))
            n = conn.execute('SELECT COUNT(*) FROM istek_katilim WHERE istek=?', (ident,)).fetchone()[0]
        return jsonify(katilan=n)

    @app.post('/api/istekler/<int:ident>/yorum')
    def istek_yorum(ident):
        ben, veri = kisi(), govde()
        key = anahtar(veri)
        try:
            metin, ad = temiz(veri.get('metin'), 3, 800, True), temiz(veri.get('ad') or '', 0, 40)
        except ValueError as hata:
            return jsonify(hata=str(hata)), 400
        with db() as conn:
            gorunur(conn, ident, ben)
            if conn.execute('SELECT 1 FROM istek_yorum WHERE anahtar=?', (key,)).fetchone():
                return jsonify(tamam=True)
        sinir(ben, 'istek-yorum', 10, 3600)
        with db() as conn:
            conn.execute('INSERT OR IGNORE INTO istek_yorum(istek,anahtar,kimlik,metin,ad,created) VALUES (?,?,?,?,?,?)',
                         (ident, key, ben, metin, ad, time.time()))
        return jsonify(tamam=True), 201

    @app.post('/api/istekler/<int:ident>/sil')
    def istek_sil(ident):
        """Kişi kendi kaydını, onaylanmış olsa da geri çekebilir."""
        ben = kisi()
        with db() as conn:
            if not conn.execute('SELECT 1 FROM istek WHERE id=? AND kimlik=?', (ident, ben)).fetchone():
                abort(404)
            sil(conn, ident)
        return jsonify(tamam=True)

    def sil(conn, ident):
        for tablo, alan in (('istek_yorum', 'istek'), ('istek_katilim', 'istek'), ('istek', 'id')):
            conn.execute(f'DELETE FROM {tablo} WHERE {alan}=?', (ident,))

    # ---- operatör ----
    @app.get('/istekler')
    @admin
    def istek_panel():
        with db() as conn:
            satirlar = [dict(r) for r in conn.execute('''SELECT i.*, (SELECT COUNT(*) FROM istek_katilim k WHERE k.istek=i.id) AS katilan,
                (SELECT COUNT(*) FROM istek_yorum y WHERE y.istek=i.id AND y.onay=0) AS yeni_yorum FROM istek i WHERE i.onay<2
                ORDER BY (i.onay=1 AND yeni_yorum=0), (i.durum IN ('yapildi','kapandi')), i.created DESC LIMIT 300''')]
            for s in satirlar:
                s['yorumlar'] = [dict(y) for y in conn.execute('SELECT * FROM istek_yorum WHERE istek=? AND onay<2 ORDER BY created', (s['id'],))]
                s['tarih'] = time.strftime('%d.%m.%Y %H:%M', time.gmtime(s['created'] + 10800))
        return render_template('istekler.html', satirlar=satirlar, durumlar=DURUMLAR)

    @app.post('/istekler/<int:ident>/<islem>')
    @admin
    def istek_islem(ident, islem):
        simdi = time.time()
        with db() as conn:
            if not conn.execute('SELECT 1 FROM istek WHERE id=?', (ident,)).fetchone():
                abort(404)
            if islem in ('onayla', 'reddet'):
                conn.execute('UPDATE istek SET onay=?, updated=? WHERE id=?', (1 if islem == 'onayla' else 2, simdi, ident))
            elif islem == 'durum':
                if request.form.get('durum') not in DURUMLAR:
                    abort(400)
                # Yayın yalnız "onayla" ile olur; durum değişikliği onaysız metni görünür yapmaz.
                if not conn.execute('UPDATE istek SET durum=?, updated=? WHERE id=? AND onay=1', (request.form['durum'], simdi, ident)).rowcount:
                    abort(409)
            elif islem == 'not':
                try:
                    metin = temiz(request.form.get('metin'), 2, 800, True)
                except ValueError:
                    abort(400)
                conn.execute('INSERT INTO istek_yorum(istek,anahtar,kimlik,metin,ad,operator,onay,created) VALUES (?,?,?,?,?,1,1,?)',
                             (ident, str(uuid.uuid4()), 'operator', metin, '657.com.tr', simdi))
            elif islem in ('yorum-onayla', 'yorum-reddet'):
                conn.execute('UPDATE istek_yorum SET onay=? WHERE id=? AND istek=?',
                             (1 if islem == 'yorum-onayla' else 2, request.form.get('yorum', type=int), ident))
            elif islem == 'sil':
                sil(conn, ident)
            else:
                abort(404)
        return redirect(url_for('istek_panel') + f'#i{ident}')
