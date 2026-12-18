"""GYS soru bazlı genel istatistik, topluluk soru önerisi/onay oylaması ve telif/hata bildirim servisi."""
import json
import os
import re
import time
import uuid
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from pathlib import Path
from flask import request, jsonify, abort, render_template, redirect, url_for, session

SORU_ID_RE = re.compile(r'^[a-z0-9][a-z0-9_-]{2,64}$')
KANUN_RE = re.compile(r'^[a-z0-9-]{2,32}$')
BOLUM_RE = re.compile(r'^[a-z0-9-]{2,32}:[a-z0-9-]{2,48}$')
SEVIYELER = {'kolay', 'orta', 'zor', 'akademik', 'dip'}
SIK_RE = re.compile(r'^[0-9a-f]{8}$')


def register_gys_metrics(app, db, limited, admin):
    manifest_path = Path(app.config.get('GYS_KAYIT_DOSYASI') or os.getenv('GYS_KAYIT_DOSYASI', '/var/lib/657-oneri/gys-servis-kayitlari.json'))
    manifest_cache = None

    def manifest():
        nonlocal manifest_cache
        fixture = app.config.get('GYS_KAYITLARI')
        if fixture is not None:
            return fixture['surum'], set(fixture['sorular']), set(fixture['bolumler'])
        try:
            mtime = manifest_path.stat().st_mtime_ns
            cached = manifest_cache
            if cached is None or cached[0] != mtime:
                data = json.loads(manifest_path.read_text(encoding='utf-8'))
                cached = (mtime, data['surum'], frozenset(data['sorular']), frozenset(data['bolumler']))
                manifest_cache = cached
            return cached[1:]
        except (OSError, ValueError, TypeError, KeyError):
            abort(503)

    def gecerli_soru(soru_id, surum):
        if not isinstance(soru_id, str) or not SORU_ID_RE.fullmatch(soru_id) or not isinstance(surum, str):
            abort(400)
        guncel_surum, sorular, _ = manifest()
        if guncel_surum != surum:
            abort(409)
        if soru_id not in sorular:
            if not soru_id.startswith('usr-'):
                abort(404)
            with db() as conn:
                if not conn.execute('SELECT 1 FROM gys_community_questions WHERE id=? AND durum=?', (soru_id, 'onayli')).fetchone():
                    abort(404)

    def olay_kimligi(data):
        try:
            return str(uuid.UUID(data['istekId']))
        except (KeyError, ValueError, TypeError, AttributeError):
            abort(400)

    def metin_listesi(value, asgari, azami, uzunluk=500):
        if not isinstance(value, list) or not asgari <= len(value) <= azami:
            abort(400)
        if not all(isinstance(x, str) and 0 < len(x.strip()) <= uzunluk for x in value):
            abort(400)
        return [x.strip() for x in value]

    with db() as conn:
        conn.executescript(
            """CREATE TABLE IF NOT EXISTS gys_soru_stats(
                soru_id TEXT PRIMARY KEY,
                cozum INTEGER NOT NULL DEFAULT 0,
                dogru INTEGER NOT NULL DEFAULT 0,
                yanlis INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS gys_soru_events(id TEXT PRIMARY KEY, created REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS gys_soru_gunluk(
                gun TEXT NOT NULL,
                soru_id TEXT NOT NULL,
                cozum INTEGER NOT NULL,
                PRIMARY KEY (gun, soru_id)
            );
            CREATE TABLE IF NOT EXISTS gys_soru_gunluk_dogruluk(
                gun TEXT NOT NULL,
                soru_id TEXT NOT NULL,
                dogru INTEGER NOT NULL,
                bilinen INTEGER NOT NULL,
                PRIMARY KEY (gun, soru_id)
            );
            CREATE TABLE IF NOT EXISTS gys_community_questions(
                id TEXT PRIMARY KEY,
                kanun TEXT NOT NULL,
                bolum TEXT NOT NULL,
                seviye TEXT NOT NULL,
                soru TEXT NOT NULL,
                dogru_json TEXT NOT NULL,
                yanlis_json TEXT NOT NULL,
                kaynak TEXT NOT NULL,
                aciklama TEXT NOT NULL,
                durum TEXT NOT NULL DEFAULT 'bekliyor',
                onay_oy INTEGER NOT NULL DEFAULT 0,
                red_oy INTEGER NOT NULL DEFAULT 0,
                created REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS gys_vote_events(id TEXT PRIMARY KEY, created REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS gys_submit_events(id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, created REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS gys_moderasyon(
                id INTEGER PRIMARY KEY, soru_id TEXT NOT NULL, karar TEXT NOT NULL,
                inceleyici TEXT NOT NULL, gerekce TEXT NOT NULL, created REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS gys_schema_migrations(id TEXT PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS gys_sik_stats(
                soru_id TEXT NOT NULL,
                sik TEXT NOT NULL,
                gosterim INTEGER NOT NULL DEFAULT 0,
                secim INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (soru_id, sik)
            );
            CREATE TABLE IF NOT EXISTS gys_ilk_cevap(
                soru_id TEXT PRIMARY KEY,
                cevap INTEGER NOT NULL DEFAULT 0,
                dogru INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS gys_sik_events(id TEXT PRIMARY KEY, created REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS gys_reports(
                id TEXT PRIMARY KEY,
                soru_id TEXT NOT NULL,
                tur TEXT NOT NULL,
                aciklama TEXT NOT NULL,
                created REAL NOT NULL
            );"""
        )
        conn.execute('BEGIN IMMEDIATE')
        cols = {r[1] for r in conn.execute('PRAGMA table_info(gys_soru_gunluk)').fetchall()}
        # Eski servis günlük tabloya sütun adı vermeden yazar. Tablo biçimini koru.
        eski_dogru = 'gunluk.dogru' if 'dogru' in cols else '0'
        eski_bilinen = 'gunluk.dogrulugu_bilinen' if 'dogrulugu_bilinen' in cols else '0'
        conn.execute('DROP VIEW IF EXISTS gys_gunluk_dogruluk_ozeti')
        conn.execute(f'''
            CREATE VIEW gys_gunluk_dogruluk_ozeti AS
            SELECT gunluk.gun, gunluk.soru_id, gunluk.cozum,
                   MIN(gunluk.cozum, {eski_dogru} + COALESCE(dogruluk.dogru, 0)) AS dogru,
                   MIN(gunluk.cozum, MAX({eski_bilinen}, {eski_dogru}) + COALESCE(dogruluk.bilinen, 0)) AS bilinen
            FROM gys_soru_gunluk AS gunluk
            LEFT JOIN gys_soru_gunluk_dogruluk AS dogruluk USING (gun, soru_id)
        ''')
        if conn.execute("INSERT OR IGNORE INTO gys_schema_migrations VALUES ('editoryal-onay-v1')").rowcount:
            # Önceki otomatik kararları editörün yeniden incelemesine sun.
            conn.execute("UPDATE gys_community_questions SET durum='bekliyor' WHERE durum IN ('onayli','reddedildi')")

    def saklama_temizle(conn, now):
        conn.execute('DELETE FROM gys_reports WHERE created < ?', (now - 180 * 86400,))
        conn.execute('DELETE FROM gys_moderasyon WHERE created < ?', (now - 365 * 86400,))
        conn.execute('DELETE FROM gys_submit_events WHERE created < ?', (now - 7 * 86400,))

    @app.cli.command('gys-saklama-temizle')
    def gys_saklama_temizle():
        with db() as conn:
            now = time.time()
            saklama_temizle(conn, now)
            for tablo in ('gys_soru_events', 'gys_sik_events', 'gys_vote_events'):
                conn.execute(f'DELETE FROM {tablo} WHERE created < ?', (now - 2 * 86400,))
            conn.execute('DELETE FROM gys_soru_gunluk WHERE gun < ?',
                         ((datetime.now(ZoneInfo('Europe/Istanbul')).date() - timedelta(days=400)).isoformat(),))

    @app.route('/api/gys/soru', methods=['GET', 'POST', 'OPTIONS'])
    def gys_soru_stats():
        if request.method != 'GET' and request.headers.get('Origin') not in app.config['ORIGINS']:
            abort(403)
        if request.method == 'OPTIONS':
            return '', 204
        bugun = datetime.now(ZoneInfo('Europe/Istanbul')).date()
        gun = bugun.isoformat()
        if request.method == 'POST':
            if not request.is_json:
                abort(415)
            data = request.get_json()
            if not isinstance(data, dict) or set(data) != {'istekId', 'soruId', 'dogru', 'surum'} or type(data['dogru']) is not bool:
                abort(400)
            event_id = olay_kimligi(data)
            soru_id = data['soruId']
            gecerli_soru(soru_id, data['surum'])
            dogru = data['dogru']
            limited('gys-soru', 240, 60)
            with db() as conn:
                conn.execute('BEGIN IMMEDIATE')
                conn.execute('DELETE FROM gys_soru_events WHERE created < ?', (time.time() - 172800,))
                added = conn.execute('INSERT OR IGNORE INTO gys_soru_events VALUES (?, ?)', (event_id, time.time())).rowcount
                if added:
                    conn.execute(
                        """INSERT INTO gys_soru_stats VALUES (?, 1, ?, ?)
                           ON CONFLICT(soru_id) DO UPDATE SET
                             cozum = cozum + 1,
                             dogru = dogru + excluded.dogru,
                             yanlis = yanlis + excluded.yanlis""",
                        (soru_id, 1 if dogru else 0, 0 if dogru else 1),
                    )
                    conn.execute(
                        """INSERT INTO gys_soru_gunluk (gun, soru_id, cozum) VALUES (?, ?, 1)
                           ON CONFLICT(gun, soru_id) DO UPDATE SET
                             cozum = cozum + 1""",
                        (gun, soru_id),
                    )
                    conn.execute(
                        """INSERT INTO gys_soru_gunluk_dogruluk (gun, soru_id, dogru, bilinen)
                           VALUES (?, ?, ?, 1)
                           ON CONFLICT(gun, soru_id) DO UPDATE SET
                             dogru = dogru + excluded.dogru, bilinen = bilinen + 1""",
                        (gun, soru_id, 1 if dogru else 0),
                    )
                    eski_sinir = (bugun - timedelta(days=400)).isoformat()
                    conn.execute('DELETE FROM gys_soru_gunluk WHERE gun < ?', (eski_sinir,))
                    conn.execute('DELETE FROM gys_soru_gunluk_dogruluk WHERE gun < ?', (eski_sinir,))

        req_id = data['soruId'] if request.method == 'POST' else request.args.get('soruId', '')
        with db() as conn:
            conn.execute('BEGIN')
            if req_id and SORU_ID_RE.match(req_id):
                row = conn.execute('SELECT soru_id, cozum, dogru, yanlis FROM gys_soru_stats WHERE soru_id = ?', (req_id,)).fetchone()
                if not row:
                    return jsonify(soruId=req_id, cozum=0, dogru=0, yanlis=0, oran=None)
                oran = round(row['dogru'] * 100.0 / row['cozum'], 1) if row['cozum'] else None
                return jsonify(soruId=row['soru_id'], cozum=row['cozum'], dogru=row['dogru'], yanlis=row['yanlis'], oran=oran)
            rows = conn.execute('SELECT soru_id, cozum, dogru, yanlis FROM gys_soru_stats').fetchall()
            sorular = {
                r['soru_id']: {
                    'cozum': r['cozum'],
                    'dogru': r['dogru'],
                    'yanlis': r['yanlis'],
                    'oran': round(r['dogru'] * 100.0 / r['cozum'], 1) if r['cozum'] else None,
                }
                for r in rows
            }
            gunluk = conn.execute('SELECT soru_id, cozum FROM gys_soru_gunluk WHERE gun = ?', (gun,))
            yil_basi = bugun.replace(month=1, day=1).isoformat()
            yil_rows = conn.execute(
                'SELECT soru_id, SUM(cozum) AS cozum, SUM(dogru) AS dogru, '
                'SUM(bilinen) AS bilinen FROM gys_gunluk_dogruluk_ozeti '
                'WHERE gun >= ? GROUP BY soru_id HAVING SUM(cozum) > 0',
                (yil_basi,),
            ).fetchall()
            bu_yil_sorular = {
                r['soru_id']: {
                    'cozum': r['cozum'],
                    'dogru': r['dogru'],
                    'yanlis': max(0, r['bilinen'] - r['dogru']),
                    'sonucuBilinmeyen': r['cozum'] - r['bilinen'],
                    'oran': round(r['dogru'] * 100.0 / r['cozum'], 1) if r['bilinen'] == r['cozum'] else None,
                }
                for r in yil_rows
            }
            return jsonify(
                sorular=sorular,
                buYilSorular=bu_yil_sorular,
                toplamCozum=sum(r['cozum'] for r in rows),
                buYilToplamCozum=sum(v['cozum'] for v in bu_yil_sorular.values()),
                gun=gun,
                yil=bugun.year,
                buYilBaslangic=yil_basi,
                saatDilimi='Europe/Istanbul',
                bugun={r['soru_id']: r['cozum'] for r in gunluk},
            )

    # Şık bazlı topluluk dağılımı. Şıklar her gösterimde havuzdan yeniden üretildiği için harf değil şık metninin
    # kimliği (istemcide FNV-1a) sayılır. İstemci her soru için yalnız bu tarayıcıdan verilen ilk cevabı gönderir;
    # sayılar kişi değil "ilk cevap" sayısıdır. Eski gys_soru_stats (bütün cevaplar) değişmeden kalır.
    @app.route('/api/gys/sik', methods=['GET', 'POST', 'OPTIONS'])
    def gys_sik_stats():
        if request.method != 'GET' and request.headers.get('Origin') not in app.config['ORIGINS']:
            abort(403)
        if request.method == 'OPTIONS':
            return '', 204
        if request.method == 'POST':
            if not request.is_json:
                abort(415)
            data = request.get_json()
            if not isinstance(data, dict) or set(data) != {'istekId', 'soruId', 'gosterilen', 'secilen', 'dogru', 'surum'} or type(data['dogru']) is not bool:
                abort(400)
            event_id = olay_kimligi(data)
            soru_id = data['soruId']
            gecerli_soru(soru_id, data['surum'])
            gosterilen = metin_listesi(data['gosterilen'], 2, 5, 8)
            secilen = metin_listesi(data['secilen'], 0, 5, 8)
            if len(set(gosterilen)) != len(gosterilen) or not all(SIK_RE.fullmatch(x) for x in gosterilen):
                abort(400)
            if len(set(secilen)) != len(secilen) or not set(secilen).issubset(gosterilen):
                abort(400)
            dogru = data['dogru']
            limited('gys-sik', 240, 60)
            with db() as conn:
                conn.execute('BEGIN IMMEDIATE')
                conn.execute('DELETE FROM gys_sik_events WHERE created < ?', (time.time() - 172800,))
                if conn.execute('INSERT OR IGNORE INTO gys_sik_events VALUES (?, ?)', (event_id, time.time())).rowcount:
                    conn.execute(
                        """INSERT INTO gys_ilk_cevap VALUES (?, 1, ?)
                           ON CONFLICT(soru_id) DO UPDATE SET cevap = cevap + 1, dogru = dogru + excluded.dogru""",
                        (soru_id, 1 if dogru else 0),
                    )
                    for sik in gosterilen:
                        conn.execute(
                            """INSERT INTO gys_sik_stats VALUES (?, ?, 1, ?)
                               ON CONFLICT(soru_id, sik) DO UPDATE SET gosterim = gosterim + 1, secim = secim + excluded.secim""",
                            (soru_id, sik, 1 if sik in secilen else 0),
                        )

        req_id = request.args.get('soruId', '') if request.method == 'GET' else data['soruId']
        if not SORU_ID_RE.match(req_id or ''):
            abort(400)
        with db() as conn:
            ilk = conn.execute('SELECT cevap, dogru FROM gys_ilk_cevap WHERE soru_id = ?', (req_id,)).fetchone()
            rows = conn.execute('SELECT sik, gosterim, secim FROM gys_sik_stats WHERE soru_id = ?', (req_id,)).fetchall()
        return jsonify(
            soruId=req_id,
            ilkCevap=ilk['cevap'] if ilk else 0,
            dogru=ilk['dogru'] if ilk else 0,
            siklar={r['sik']: {'gosterim': r['gosterim'], 'secim': r['secim']} for r in rows},
        )

    @app.route('/api/gys/onerilen', methods=['GET', 'POST', 'OPTIONS'])
    def gys_onerilen():
        if request.method != 'GET' and request.headers.get('Origin') not in app.config['ORIGINS']:
            abort(403)
        if request.method == 'OPTIONS':
            return '', 204
        if request.method == 'POST':
            if not request.is_json:
                abort(415)
            d = request.get_json()
            metin_alanlari = ('kanun', 'bolum', 'seviye', 'soru', 'kaynak', 'aciklama', 'surum')
            if (not isinstance(d, dict) or set(d) != {*metin_alanlari, 'istekId', 'dogru', 'yanlis'}
                    or not all(isinstance(d[k], str) for k in metin_alanlari)):
                abort(400)
            kanun, bolum, seviye, soru, kaynak, aciklama, surum = (d[k].strip() for k in metin_alanlari)
            event_id = olay_kimligi(d)
            guncel_surum, _, bolumler = manifest()
            if surum != guncel_surum:
                abort(409)
            dogru = metin_listesi(d['dogru'], 1, 10)
            yanlis = metin_listesi(d['yanlis'], 4, 15)
            if (not KANUN_RE.fullmatch(kanun) or not BOLUM_RE.fullmatch(bolum) or bolum not in bolumler
                    or bolum.split(':')[0] != kanun or seviye not in SEVIYELER):
                abort(400)
            if not (20 <= len(soru) <= 1200) or not (3 <= len(kaynak) <= 240) or not (10 <= len(aciklama) <= 1500):
                abort(400)
            if len(set(x.casefold() for x in dogru + yanlis)) != len(dogru) + len(yanlis):
                abort(400)
            limited('gys-submit', 20, 3600)
            qid = 'usr-' + uuid.uuid4().hex[:10]
            with db() as conn:
                conn.execute('BEGIN IMMEDIATE')
                saklama_temizle(conn, time.time())
                onceki = conn.execute('SELECT soru_id FROM gys_submit_events WHERE id=?', (event_id,)).fetchone()
                if onceki:
                    return jsonify(ok=True, id=onceki['soru_id']), 200
                conn.execute(
                    """INSERT INTO gys_community_questions
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'bekliyor', 0, 0, ?)""",
                    (qid, kanun, bolum, seviye, soru, json.dumps(dogru, ensure_ascii=False), json.dumps(yanlis, ensure_ascii=False), kaynak, aciklama, time.time()),
                )
                conn.execute('INSERT INTO gys_submit_events VALUES (?, ?, ?)', (event_id, qid, time.time()))
            return jsonify(ok=True, id=qid, durum='bekliyor'), 201

        durum_filtre = request.args.get('durum', 'bekliyor')
        if durum_filtre not in ('bekliyor', 'onayli', 'tumu'):
            durum_filtre = 'bekliyor'
        with db() as conn:
            if durum_filtre == 'tumu':
                rows = conn.execute("SELECT * FROM gys_community_questions WHERE durum IN ('bekliyor','onayli') ORDER BY created DESC LIMIT 100").fetchall()
            else:
                rows = conn.execute('SELECT * FROM gys_community_questions WHERE durum = ? ORDER BY created DESC LIMIT 100', (durum_filtre,)).fetchall()
        liste = [
            {
                'id': r['id'],
                'kanun': r['kanun'],
                'bolum': r['bolum'],
                'seviye': r['seviye'],
                'soru': r['soru'],
                'dogru': json.loads(r['dogru_json']),
                'yanlis': json.loads(r['yanlis_json']),
                'kaynak': r['kaynak'],
                'aciklama': r['aciklama'],
                'durum': r['durum'],
                'onayOy': r['onay_oy'],
                'redOy': r['red_oy'],
                'kullaniciEkledi': True,
            }
            for r in rows
        ]
        return jsonify(sorular=liste, toplam=len(liste))

    @app.route('/api/gys/oyla', methods=['POST', 'OPTIONS'])
    def gys_oyla():
        if request.headers.get('Origin') not in app.config['ORIGINS']:
            abort(403)
        if request.method == 'OPTIONS':
            return '', 204
        if not request.is_json:
            abort(415)
        d = request.get_json()
        if not isinstance(d, dict) or set(d) != {'istekId', 'soruId', 'onay'} or type(d['onay']) is not bool:
            abort(400)
        event_id = olay_kimligi(d)
        soru_id = d['soruId']
        if not isinstance(soru_id, str) or not SORU_ID_RE.fullmatch(soru_id):
            abort(400)
        onay = d['onay']
        limited('gys-vote', 120, 60)
        with db() as conn:
            conn.execute('BEGIN IMMEDIATE')
            row = conn.execute('SELECT onay_oy, red_oy, durum FROM gys_community_questions WHERE id = ?', (soru_id,)).fetchone()
            if not row:
                abort(404)
            if row['durum'] != 'bekliyor':
                abort(409)
            conn.execute('DELETE FROM gys_vote_events WHERE created < ?', (time.time() - 172800,))
            added = conn.execute('INSERT OR IGNORE INTO gys_vote_events VALUES (?, ?)', (event_id, time.time())).rowcount
            if added:
                if onay:
                    conn.execute('UPDATE gys_community_questions SET onay_oy = onay_oy + 1 WHERE id = ?', (soru_id,))
                else:
                    conn.execute('UPDATE gys_community_questions SET red_oy = red_oy + 1 WHERE id = ?', (soru_id,))
            row = conn.execute('SELECT onay_oy, red_oy, durum FROM gys_community_questions WHERE id = ?', (soru_id,)).fetchone()
        return jsonify(ok=True, soruId=soru_id, onayOy=row['onay_oy'], redOy=row['red_oy'], durum=row['durum'])

    @app.route('/yonetim/gys-moderasyon', methods=['GET', 'POST'])
    @admin
    def gys_moderasyon():
        if request.method == 'POST':
            soru_id = request.form.get('soruId', '')
            karar = request.form.get('karar', '')
            gerekce = request.form.get('gerekce', '').strip()
            if not SORU_ID_RE.fullmatch(soru_id) or karar not in ('onayli', 'reddedildi', 'bekliyor') or not 10 <= len(gerekce) <= 500:
                abort(400)
            with db() as conn:
                conn.execute('BEGIN IMMEDIATE')
                mevcut = conn.execute('SELECT durum FROM gys_community_questions WHERE id=?', (soru_id,)).fetchone()
                if not mevcut:
                    abort(404)
                if mevcut['durum'] != karar:
                    now = time.time()
                    saklama_temizle(conn, now)
                    conn.execute('UPDATE gys_community_questions SET durum=? WHERE id=?', (karar, soru_id))
                    conn.execute('INSERT INTO gys_moderasyon(soru_id,karar,inceleyici,gerekce,created) VALUES (?,?,?,?,?)',
                                 (soru_id, karar, 'yetkili-editor', gerekce, now))
            return redirect(url_for('gys_moderasyon'), code=303)
        with db() as conn:
            kayitlar = conn.execute("""SELECT * FROM gys_community_questions
                ORDER BY (durum = 'bekliyor') DESC, (onay_oy + red_oy) DESC, created ASC LIMIT 100""").fetchall()
        return render_template('gys_moderasyon.html', kayitlar=kayitlar, csrf=session['csrf'])

    @app.route('/api/gys/bildir', methods=['POST', 'OPTIONS'])
    def gys_bildir():
        if request.headers.get('Origin') not in app.config['ORIGINS']:
            abort(403)
        if request.method == 'OPTIONS':
            return '', 204
        if not request.is_json:
            abort(415)
        d = request.get_json()
        if (not isinstance(d, dict) or set(d) != {'soruId', 'tur', 'aciklama', 'surum'}
                or not all(isinstance(x, str) for x in d.values())):
            abort(400)
        soru_id, tur, aciklama = (d[k].strip() for k in ('soruId', 'tur', 'aciklama'))
        gecerli_soru(soru_id, d['surum'])
        if tur not in ('telif', 'hata') or not (10 <= len(aciklama) <= 1000):
            abort(400)
        limited('gys-report', 30, 3600)
        rid = 'rep-' + uuid.uuid4().hex[:10]
        with db() as conn:
            saklama_temizle(conn, time.time())
            conn.execute('INSERT INTO gys_reports VALUES (?, ?, ?, ?, ?)', (rid, soru_id, tur, aciklama, time.time()))
        return jsonify(ok=True, id=rid), 201
