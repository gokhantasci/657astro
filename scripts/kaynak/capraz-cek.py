"""K-982: memurlar.net ve OzkanSoft MAHEP'i bütün unvan/koşullarda üç kişisel kriterle sorgular (Aralık 2026).

Kullanım: py -3 scripts/kaynak/capraz-cek.py memurlar|mahep [--limit N]
Girdi: artifacts/kaynak-onbellek/capraz/hedefler.json (capraz-hedefler.ts). Çıktı: capraz/<kaynak>.json.
Her sonuçta kaynağın geri döndürdüğü seçimler denetlenir; istenenle uyuşmayan sayfa kıyasa alınmaz.
memurlar.net koşul adını Windows-1254 bekler (UTF-8 gönderilirse sessizce varsayılan koşula döner).
"""
import argparse, hashlib, html, json, os, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import memurlar as mn
from ozkansoft import Program, KOK
from mahep_profil import alanlar as mahep_alanlar, secim_farklari

KLASOR = KOK / 'artifacts/kaynak-onbellek/capraz'
hedefler = json.loads((KLASOR / 'hedefler.json').read_text(encoding='utf-8'))

# Kriterler: motor girdisi alanlarıyla. derece seçimi: giris=en alt (büyük numara), orta, ust=en üst.
KRITERLER = {
    'giris': {'konum': 'giris', 'kademe': 1, 'hizmetYili': 0, 'es': 'bekar', 'kucuk': 0, 'buyuk': 0, 'sendika': False, 'kanun': 5510},
    'aile': {'konum': 'orta', 'kademe': 3, 'hizmetYili': 12, 'es': 'calismiyor', 'kucuk': 1, 'buyuk': 1, 'sendika': True, 'kanun': 5510},
    'kidem': {'konum': 'ust', 'kademe': 3, 'hizmetYili': 25, 'es': 'calisiyor', 'kucuk': 0, 'buyuk': 2, 'sendika': False, 'kanun': 5434},
}


def dereceler_sec(ds):
    ds = sorted(set(int(x) for x in ds))
    if not ds: return {}
    return {'giris': ds[-1], 'orta': ds[len(ds) // 2], 'ust': ds[0]}


def kaydet(yol, veri):
    tmp = yol.with_suffix('.tmp'); tmp.write_text(json.dumps(veri, ensure_ascii=False), encoding='utf-8'); os.replace(tmp, yol)


# ---------------- memurlar.net ----------------
_son = [0.0]


def mn_getir(slug, params):
    url = f'https://www.memurlar.net/maas/{slug}/?' + urllib.parse.urlencode(params, encoding='cp1254')
    dosya = mn.ONBELLEK / ('cp' + hashlib.sha1(url.encode()).hexdigest() + '.html')
    if dosya.exists(): return dosya.read_text(encoding='utf-8')
    bekle = 1.2 - (time.time() - _son[0])
    if bekle > 0: time.sleep(bekle)
    for deneme in range(4):
        try:
            ham = urllib.request.urlopen(urllib.request.Request(url, headers=mn.H), timeout=90).read()
            try: t = ham.decode('utf-8')
            except UnicodeDecodeError: t = ham.decode('cp1254', 'replace')
            _son[0] = time.time(); dosya.write_text(t, encoding='utf-8'); return t
        except Exception:
            time.sleep(3 * (deneme + 1))
    return ''


def secili(t, ad):
    s = re.search(r'<select[^>]*name="%s"[^>]*>(.*?)</select>' % ad, t, re.S)
    if not s: return ''
    o = re.search(r'<option[^>]*selected[^>]*>(.*?)</option>', s.group(1), re.S)
    return re.sub(r'\s+', ' ', html.unescape(o.group(1))).strip() if o else ''


def mn_params(k, derece):
    baslama = ('15', '3', '1998') if k['kanun'] == 5434 else ('15', '3', '2012')
    return {**mn.TEMEL, 'Salary_Degree': str(derece), 'Salary_Grade': str(k['kademe']),
            'Salary_Day': baslama[0], 'Salary_Month': baslama[1], 'Salary_Year': baslama[2],
            'Salary_TotalYears': str(k['hizmetYili']), 'Salary_MaritalStatus': '1' if k['es'] == 'bekar' else '2',
            'Salary_PartnerStatus': 'working' if k['es'] in ('bekar', 'calisiyor') else 'notworking',
            'Salary_Toddlers': str(k['kucuk']), 'Salary_Children': str(k['buyuk']),
            'Salary_UnionMember': '2' if k['sendika'] else '0', 'Salary_Tax': '1', 'Salary_P_Date': '',
            'Salary_Date': '2026-12-15'}


PARCA = [0, 1]  # [bu parça, parça sayısı]: kaynak sırası parçalara bölünür, her parça kendi dosyasına yazar.


def veri_ac(kaynak):
    yol = KLASOR / (f'{kaynak}-{PARCA[0]}.json' if PARCA[1] > 1 else f'{kaynak}.json')
    veri = {'profiller': {}, 'reddedilen': {}}
    for onceki in [KLASOR / f'{kaynak}.json', yol]:
        if onceki.exists():
            v = json.loads(onceki.read_text(encoding='utf-8')); veri['profiller'].update(v['profiller']); veri['reddedilen'].update(v['reddedilen'])
    return yol, veri


def kriterler_sec(sira):
    # İlk koşul üç kriterin hepsiyle, diğer koşullar aile kriteriyle (derece sınırları Ekim taramasında denetlendi).
    return list(KRITERLER.items()) if sira == 0 else [('aile', KRITERLER['aile'])]


def memurlar(limit):
    yol, veri = veri_ac('memurlar')
    slugs = {}
    for h in hedefler:
        if h['memurlar']: slugs.setdefault(h['memurlar'], set()).update(d for ds in h['destek'].values() for d in ds)
    for i, (slug, ds) in enumerate(sorted(slugs.items())):
        if limit and i >= limit: break
        if i % PARCA[1] != PARCA[0]: continue
        ilk = mn_getir(slug, {**mn.TEMEL})
        kosullar = [v for v, _ in mn.secenekler(ilk, 'Salary_Condition')] or ['']
        konum = dereceler_sec(ds)
        for sira, kosul in enumerate(kosullar):
            for kad, k in kriterler_sec(sira):
                d = konum.get(k['konum'])
                anahtar = f'{slug}|{kosul}|{kad}'
                if d is None or anahtar in veri['profiller']: continue
                # Koşulun alt sınırı bilinmez: giriş derecesi sonuç vermezse bir üst dereceye çıkılır.
                adaylar = [x for x in sorted(ds, reverse=True) if x <= d][:5] if kad == 'giris' else [d]
                for d in adaylar:
                    t = mn_getir(slug, {**mn_params(k, d), 'Salary_Condition': kosul})
                    if t and any(r and r[0] == 'İstihaklar' for r in mn.satirlar(t)): break
                if not t: veri['reddedilen'][anahtar] = 'yanit-yok'; continue
                if secili(t, 'Salary_Condition') != ' '.join(kosul.split()) or secili(t, 'Salary_Degree') != str(d) or secili(t, 'Salary_Grade') != str(k['kademe']):
                    veri['reddedilen'][anahtar] = {'kosul': secili(t, 'Salary_Condition'), 'derece': secili(t, 'Salary_Degree'), 'kademe': secili(t, 'Salary_Grade')}; continue
                rs = mn.satirlar(t)
                bas = next((j for j, r in enumerate(rs) if r and r[0] == 'İstihaklar'), None)
                if bas is None: veri['reddedilen'][anahtar] = 'sonuc-yok'; continue
                son = next((j for j in range(bas + 1, len(rs)) if rs[j] and rs[j][0] == 'Not'), len(rs))
                veri['reddedilen'].pop(anahtar, None)
                veri['profiller'][anahtar] = {'slug': slug, 'kosul': kosul, 'kriter': kad, 'derece': f'{d}/{k["kademe"]}', 'satirlar': [r for r in rs[bas:son] if len(r) >= 2],
                                                 'gvMatrahi': next((r[2] for r in rs if len(r) >= 3 and r[0] == 'Gelir Vergisi Matrahı'), None)}
        kaydet(yol, veri)
        print('memurlar', i + 1, len(slugs), slug, len(veri['profiller']), 'ret', len(veri['reddedilen']), flush=True)
    kaydet(yol, veri)


# ---------------- OzkanSoft MAHEP ----------------
def mahep(limit):
    yol, veri = veri_ac('mahep')
    env = json.loads((KOK / 'artifacts/kaynak-onbellek/mahep-envanter.json').read_text(encoding='utf-8'))
    kodlar = {}
    for h in hedefler:
        if h['ozkan']: kodlar.setdefault(h['ozkan'], {})[h['kosul']] = sorted(d for ds in h['destek'].values() for d in ds)
    p = Program('mahep', bekleme=1.5); p.ac()
    for i, (kod, kosullarimiz) in enumerate(sorted(kodlar.items())):
        if limit and i >= limit: break
        if i % PARCA[1] != PARCA[0]: continue
        e = env.get(kod)
        if not e: veri['reddedilen'][kod] = 'envanterde-yok'; continue
        birlesik = sorted({d for ds in kosullarimiz.values() for d in ds})
        kaynak_d = {int(x) for x in e['dereceler']}
        for sira, (kosul, _kad) in enumerate(e['kosullar'] or [['', '']]):
            ds = kosullarimiz.get('k' + kosul) or birlesik
            konum = dereceler_sec([d for d in ds if d in kaynak_d] or [])
            bekleyen = [(kad, k) for kad, k in kriterler_sec(sira) if konum.get(k['konum']) and f'{kod}|{kosul}|{kad}' not in veri['profiller']]
            if not bekleyen: continue
            p.gonder({'slcGorevUnvaniSecimi1': kod}, hesapla=False, yenile=True)
            if kosul: p.gonder({'slcGorevUnvaniSecimi2': kosul}, hesapla=False, yenile=True)
            for kad, k in bekleyen:
                d = konum[k['konum']]; anahtar = f'{kod}|{kosul}|{kad}'
                q = {**mahep_alanlar(kod, kosul, d), 'slcHesaplanacakAySecimi': '12', 'slcKademe': str(k['kademe']),
                     'slcKademeEmeklilik': str(k['kademe']), 'slcKademeTerfi': str(k['kademe']),
                     'slcKidemYili': str(k['hizmetYili']), 'slcKidemYiliTerfi': str(k['hizmetYili']),
                     'slcGoreveBaslamaTarihi': '1' if k['kanun'] == 5510 else '0',
                     'slcEsCalismaDurumu': {'bekar': '0', 'calisiyor': '1', 'calismiyor': '2'}[k['es']],
                     'slcCocukYardimiK1': str(k['kucuk']), 'slcCocukYardimiK2': str(k['buyuk']),
                     'slcSendikaUyeligi': '12' if k['sendika'] else '0', 'rdoGVOS': '15'}
                beklenen = {x: v for x, v in q.items() if x.startswith('slc')}
                t = p.gonder(q, beklenen=beklenen); fark = secim_farklari(t, q)
                if fark: t = p.gonder(q, yenile=True); fark = secim_farklari(t, q)
                if fark: veri['reddedilen'][anahtar] = fark; continue
                veri['reddedilen'].pop(anahtar, None)
                veri['profiller'][anahtar] = {'kod': kod, 'kosul': kosul, 'kriter': kad, 'derece': f'{d}/{k["kademe"]}', 'sonuc': Program.sonuclar(t)}
        kaydet(yol, veri)
        print('mahep', i + 1, len(kodlar), kod, e['ad'], len(veri['profiller']), 'ret', len(veri['reddedilen']), flush=True)
    kaydet(yol, veri)


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('kaynak'); a.add_argument('--limit', type=int, default=0)
    a.add_argument('--parca', default='0/1'); a = a.parse_args()
    PARCA[:] = [int(x) for x in a.parca.split('/')]
    {'memurlar': memurlar, 'mahep': mahep}[a.kaynak](a.limit)
    (KLASOR / 'kriterler.json').write_text(json.dumps(KRITERLER, ensure_ascii=False), encoding='utf-8')
