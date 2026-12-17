"""Bulunamayan (404) adreslerin günlük sayımı ve yönetim ekranı.

Yalnız yol, gelinen yer ve sayı tutulur; IP, tarayıcı bilgisi ve sorgu dizesi saklanmaz.
Bildirimi 404 sayfasındaki betik gönderir, bu yüzden betik çalıştırmayan botlar sayılmaz.
"""
import re
import time
from datetime import datetime, timedelta, timezone
from urllib.parse import unquote, urlsplit

from flask import abort, render_template, request

TR = timezone(timedelta(hours=3))
SAKLAMA_GUNU = 90
GUNLUK_SATIR_SINIRI = 2000


def sade_yol(deger):
    """Sorgu ve çapa atılmış, okunur, en çok 300 karakterlik site yolu; uygun değilse boş."""
    if not isinstance(deger, str) or not deger.startswith('/'):
        return ''
    yol = unquote(deger.split('?', 1)[0].split('#', 1)[0])
    yol = re.sub(r'[\x00-\x1f\x7f]', '', yol)
    # Adrese karışmış e-posta ya da uzun numara (kimlik, telefon) saklanmaz.
    yol = re.sub(r'[^/\s]+@[^/\s]+', '…', yol)
    return re.sub(r'\d{10,}', '…', yol)[:300]


def sade_kaynak(deger, site):
    """Site içinden gelindiyse yol, dışarıdan gelindiyse yalnız alan adı."""
    if not isinstance(deger, str) or not deger:
        return ''
    parca = urlsplit(deger)
    if parca.scheme not in ('http', 'https') or not parca.hostname:
        return ''
    if parca.hostname == urlsplit(site).hostname:
        return sade_yol(parca.path or '/')
    return parca.hostname[:200]


def register_kayip_sayfa(app, db, limited, admin):
    with db() as conn:
        conn.execute('CREATE TABLE IF NOT EXISTS kayip_sayfa (gun TEXT NOT NULL, yol TEXT NOT NULL, '
                     'kaynak TEXT NOT NULL, sayi INTEGER NOT NULL, PRIMARY KEY (gun, yol, kaynak))')

    def bugun():
        return datetime.fromtimestamp(time.time(), TR).date()

    @app.route('/api/kayip-sayfa', methods=['POST', 'OPTIONS'])
    def kayip_bildir():
        origin = request.headers.get('Origin')
        if origin not in app.config['ORIGINS']:
            abort(403)
        if request.method == 'OPTIONS':
            return '', 204
        veri = request.get_json(silent=True)
        yol = sade_yol(veri.get('yol')) if isinstance(veri, dict) else ''
        if not yol:
            abort(400)
        kaynak = sade_kaynak(veri.get('kaynak'), origin)
        limited('kayip-sayfa', 30, 60)
        gun = bugun()
        anahtar = (gun.isoformat(), yol, kaynak)
        with db() as conn:
            conn.execute('BEGIN IMMEDIATE')
            conn.execute('DELETE FROM kayip_sayfa WHERE gun < ?', ((gun - timedelta(days=SAKLAMA_GUNU)).isoformat(),))
            var = conn.execute('SELECT 1 FROM kayip_sayfa WHERE gun=? AND yol=? AND kaynak=?', anahtar).fetchone()
            # Uydurma adres yağmuru veritabanını şişirmesin.
            if var or conn.execute('SELECT COUNT(*) FROM kayip_sayfa WHERE gun=?', (anahtar[0],)).fetchone()[0] < GUNLUK_SATIR_SINIRI:
                conn.execute('INSERT INTO kayip_sayfa VALUES (?,?,?,1) '
                             'ON CONFLICT(gun,yol,kaynak) DO UPDATE SET sayi=sayi+1', anahtar)
        return '', 204

    @app.get('/kayip-sayfalar')
    @admin
    def kayip_sayfalar():
        gun = request.args.get('gun') or bugun().isoformat()
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', gun):
            abort(400)
        with db() as conn:
            gunler = conn.execute('SELECT gun, SUM(sayi) AS toplam, COUNT(DISTINCT yol) AS adres '
                                  'FROM kayip_sayfa GROUP BY gun ORDER BY gun DESC LIMIT 30').fetchall()
            satirlar = conn.execute('SELECT yol, kaynak, sayi FROM kayip_sayfa WHERE gun=? '
                                    'ORDER BY sayi DESC, yol', (gun,)).fetchall()
        adresler = {}
        for s in satirlar:
            kayit = adresler.setdefault(s['yol'], {'yol': s['yol'], 'toplam': 0, 'kaynaklar': []})
            kayit['toplam'] += s['sayi']
            kayit['kaynaklar'].append((s['kaynak'] or 'doğrudan', s['sayi']))
        sirali = sorted(adresler.values(), key=lambda k: (-k['toplam'], k['yol']))[:500]
        return render_template('kayip.html', gun=gun, gunler=gunler, adresler=sirali)
