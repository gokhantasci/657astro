"""Anonim anlık uygulama kullanıcı sayacı ("Canlı X kişi kullanıyor").

Kişisel veri, IP, MAC, kullanıcı adı veya cihaz parmak izi saklamaz.
Yalnızca HMAC-SHA256 özetli rastgele oturum/kurulum kimliği ve 180 sn TTL tutar.
"""
import hashlib
import hmac
import json
import re
import time
from pathlib import Path
from flask import abort, jsonify, request

NABIZ_SURESI = 180
AG_SINIRI = 50
KIMLIK_RE = re.compile(r'^[A-Za-z0-9-]{16,64}$')
UYGULAMA_KIMLIKLERI = frozenset(
    json.loads(Path(__file__).with_name('dosya-kimlikleri.json').read_text(encoding='utf-8'))
)


def _ozet(secret: str, deger: str) -> str:
    return hmac.new(secret.encode('utf-8'), deger.encode('utf-8'), hashlib.sha256).hexdigest()


def register_uygulama_nabiz(app, db, limited):
    with db() as conn:
        conn.execute(
            '''
            CREATE TABLE IF NOT EXISTS uygulama_nabiz (
              slug TEXT NOT NULL,
              kimlik TEXT NOT NULL,
              ag TEXT NOT NULL,
              t REAL NOT NULL,
              PRIMARY KEY (slug, kimlik)
            )
            '''
        )
        conn.execute('CREATE INDEX IF NOT EXISTS idx_uygulama_nabiz_t ON uygulama_nabiz(t)')

    @app.route('/api/uygulama/nabiz', methods=['GET', 'POST', 'OPTIONS'])
    def uygulama_nabiz():
        if request.method == 'OPTIONS':
            return ('', 204)

        now = time.time()
        if request.method == 'GET':
            with db() as conn:
                conn.execute('DELETE FROM uygulama_nabiz WHERE t < ?', (now - NABIZ_SURESI,))
                rows = conn.execute(
                    '''
                    SELECT slug, COALESCE(SUM(MIN(n, ?)), 0)
                    FROM (
                      SELECT slug, ag, COUNT(*) AS n
                      FROM uygulama_nabiz
                      GROUP BY slug, ag
                    )
                    GROUP BY slug
                    ''',
                    (AG_SINIRI,),
                ).fetchall()
            sayilar = {slug: int(n) for slug, n in rows}
            resp = jsonify({
                'sayilar': sayilar,
                'toplam': sum(sayilar.values()),
                'pencereSn': NABIZ_SURESI,
            })
            resp.headers['Cache-Control'] = 'public, max-age=15'
            return resp

        # POST: Web origins allowlist OR native desktop clients (no Origin and no Sec-Fetch-Site)
        origin = request.headers.get('Origin')
        fetch_site = request.headers.get('Sec-Fetch-Site')
        if origin is not None:
            if origin not in app.config['ORIGINS']:
                abort(403)
        elif fetch_site is not None:
            abort(403)

        limited('uygulama-nabiz', 300, 60)
        body = request.get_json(silent=True)
        if not isinstance(body, dict):
            abort(400)
        slug = body.get('slug')
        kimlik = body.get('kimlik')
        if not isinstance(slug, str) or slug not in UYGULAMA_KIMLIKLERI:
            abort(400)
        if not isinstance(kimlik, str) or not KIMLIK_RE.match(kimlik):
            abort(400)

        secret = str(app.config.get('SECRET_KEY') or '657-uygulama-nabiz')
        k_hash = _ozet(secret, f'{slug}:{kimlik}')
        a_hash = _ozet(secret, f'ag:{request.remote_addr or "local"}')

        with db() as conn:
            conn.execute('DELETE FROM uygulama_nabiz WHERE t < ?', (now - NABIZ_SURESI,))
            conn.execute(
                '''
                INSERT INTO uygulama_nabiz (slug, kimlik, ag, t)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(slug, kimlik) DO UPDATE SET ag=excluded.ag, t=excluded.t
                ''',
                (slug, k_hash, a_hash, now),
            )
            aktif = conn.execute(
                '''
                SELECT COALESCE(SUM(MIN(n, ?)), 0)
                FROM (
                  SELECT ag, COUNT(*) AS n
                  FROM uygulama_nabiz
                  WHERE slug = ?
                  GROUP BY ag
                )
                ''',
                (AG_SINIRI, slug),
            ).fetchone()[0]

        return jsonify({'slug': slug, 'aktif': int(aktif), 'pencereSn': NABIZ_SURESI})
