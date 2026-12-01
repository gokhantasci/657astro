#!/usr/bin/env python3
"""Adalet Bakanlığı Alternatif Çözümler Daire Başkanlığı resmi PDF tablolarından
Basit Yargılama, Seri Muhakeme ve Uzlaştırma (Yetişkin+SSÇ & Sadece SSÇ)
suç listelerini ayıklayıp tek bir birleşik JSON dosyasına dönüştürür.
"""
from __future__ import annotations

import html as html_lib
import json
import re
import ssl
import urllib.parse
import urllib.request
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT / 'src' / 'data' / 'alternatif-cozum-suclari.json'
MEVZUAT_DIR = ROOT / 'src' / 'data' / 'mevzuat'

PAGES = {
    'basit': 'https://alternatifcozumler.adalet.gov.tr/ortadetay/basit-yargilama-usulune-tabi-su%C3%A7lara-ili%C5%9Fkin-tablo',
    'seri': 'https://alternatifcozumler.adalet.gov.tr/ortaDetay/seri-muhakeme-usulu-kapsamina-giren-suc-listesi',
    'uzlasma': 'https://alternatifcozumler.adalet.gov.tr/OrtaDetay/uzlastirma-kapsamina-giren-suc-listesi',
}

SSL_CTX = ssl.create_default_context()
SSL_CTX.check_hostname = False
SSL_CTX.verify_mode = ssl.CERT_NONE


def fetch_bytes(url: str) -> bytes:
    parsed = urllib.parse.urlsplit(url)
    encoded_path = urllib.parse.quote(urllib.parse.unquote(parsed.path), safe='/')
    safe_url = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, encoded_path, parsed.query, parsed.fragment))
    req = urllib.request.Request(safe_url, headers={'User-Agent': 'Mozilla/5.0 (compatible; 657.com.tr)'})
    return urllib.request.urlopen(req, context=SSL_CTX, timeout=30).read()


def discover_pdf_url(page_url: str) -> str:
    html = fetch_bytes(page_url).decode('utf-8', 'replace')
    matches = re.findall(r'href=["\']([^"\']*Resimler/SayfaDokuman/[^"\']+\.pdf)["\']', html, re.I)
    if not matches:
        raise RuntimeError(f'PDF bağlantısı bulunamadı: {page_url}')
    raw = urllib.parse.urljoin(page_url, html_lib.unescape(matches[0]))
    parsed = urllib.parse.urlsplit(raw)
    path = urllib.parse.quote(urllib.parse.unquote(parsed.path), safe='/')
    return urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, path, '', ''))


def clean_ws(text: str) -> str:
    text = re.sub(r'\s+', ' ', text or '').strip()
    text = re.sub(r'\s+([,.;:)])', r'\1', text)
    text = re.sub(r'(\()\s+', r'\1', text)
    return text


def words_to_lines(words: list[tuple]) -> str:
    if not words:
        return ''
    sorted_words = sorted(words, key=lambda w: ((w[1] + w[3]) / 2, w[0]))
    lines: list[list[tuple]] = []
    anchors: list[float] = []
    for w in sorted_words:
        yc = (w[1] + w[3]) / 2
        if not lines or abs(yc - anchors[-1]) > 5.0:
            lines.append([w])
            anchors.append(yc)
        else:
            lines[-1].append(w)
    joined_lines = []
    for line in lines:
        line.sort(key=lambda w: w[0])
        joined_lines.append(' '.join(w[4] for w in line))
    return clean_ws(' '.join(joined_lines))


def extract_bands(page: pymupdf.Page, col_bounds: list[float]) -> list[tuple[str, list[str]]]:
    ys_raw = sorted(
        d['rect'].y0
        for d in page.get_drawings()
        if d['rect'].height < 3.5 and d['rect'].width > 300
    )
    ys: list[float] = []
    for y in ys_raw:
        if not ys or y - ys[-1] > 3.0:
            ys.append(y)

    words = page.get_text('words')
    bands: list[tuple[str, list[str]]] = []
    for i in range(len(ys) - 1):
        y0, y1 = ys[i], ys[i + 1]
        if y1 - y0 < 6.0:
            continue
        band_words = [w for w in words if y0 - 1.5 <= ((w[1] + w[3]) / 2) <= y1 + 1.5]
        if not band_words:
            continue
        full_text = words_to_lines(band_words)
        cols = ['' for _ in range(len(col_bounds) + 1)]
        for ci in range(len(col_bounds) + 1):
            lo = -1e9 if ci == 0 else col_bounds[ci - 1]
            hi = 1e9 if ci == len(col_bounds) else col_bounds[ci]
            cw = [w for w in band_words if lo <= w[0] < hi]
            cols[ci] = words_to_lines(cw)
        bands.append((full_text, cols))
    return bands


KANUN_BANNER_RE = re.compile(r'^(\d{3,4})\s+SAYILI\s+(.+)$')


def title_tr(text: str) -> str:
    if re.search(r'[a-zçğıöşü]', text):
        return text
    keep = {'TCK', 'CMK', 'İİK', 'TMK', 'TTK', 'VUK', 'SGK', 'AB', 'SMMM', 'KVKK'}
    small = {'VE', 'İLE'}
    parts = []
    for idx, w in enumerate(text.split()):
        up = w.upper()
        if idx > 0 and up in small:
            parts.append(w.replace('I', 'ı').replace('İ', 'i').lower())
        elif up in keep:
            parts.append(up)
        else:
            low = w.replace('I', 'ı').replace('İ', 'i').lower()
            parts.append((low[0].replace('i', 'İ').upper() + low[1:]) if low else low)
    return ' '.join(parts)


KANUN_KISA = {
    '5237': '5237 sayılı Türk Ceza Kanunu',
    '1072': '1072 sayılı Rulet, Tilt, Langırt ve Benzeri Oyun Alet ve Makinaları Hakkında Kanun',
    '1163': '1163 sayılı Kooperatifler Kanunu',
    '2004': '2004 sayılı İcra ve İflas Kanunu',
    '3573': '3573 sayılı Zeytinciliğin Islahı ve Yabanilerinin Aşılattırılması Hakkında Kanun',
    '5042': '5042 sayılı Yeni Bitki Çeşitlerine Ait Islahçı Haklarının Korunmasına İlişkin Kanun',
    '5846': '5846 sayılı Fikir ve Sanat Eserleri Kanunu',
    '5941': '5941 sayılı Çek Kanunu',
    '6102': '6102 sayılı Türk Ticaret Kanunu',
    '6136': '6136 sayılı Ateşli Silahlar ve Bıçaklar ile Diğer Aletler Hakkında Kanun',
    '6325': '6325 sayılı Hukuk Uyuşmazlıklarında Arabuluculuk Kanunu',
    '6750': '6750 sayılı Ticari İşlemlerde Taşınır Rehni Kanunu',
    '6769': '6769 sayılı Sınai Mülkiyet Kanunu',
    '6831': '6831 sayılı Orman Kanunu',
}


def parse_kanun_banner(full_text: str) -> tuple[str, str] | None:
    m = KANUN_BANNER_RE.match(clean_ws(full_text))
    if not m:
        return None
    kno = m.group(1)
    if kno in KANUN_KISA:
        return kno, KANUN_KISA[kno]
    # Temiz ad
    rest = m.group(2)
    rest = re.sub(r'\s+YER ALAN.*$', '', rest, flags=re.I)
    return kno, f'{kno} sayılı {title_tr(rest)}'


def is_banner_row(full_text: str, cols: list[str]) -> bool:
    u = full_text.upper()
    if KANUN_BANNER_RE.match(clean_ws(full_text)):
        return True
    if cols[0].isdigit():
        return False
    if any(k in u for k in [
        'BASİT YARGILAMA KAPSAMINDA',
        'SERİ MUHAKEME USULÜ KAPSAMINA',
        'UZLAŞTIRMA KAPSAMINDA KALAN',
        'SIRA NO',
        'ÖZEL CEZA KANUNLARI',
        'SADECE ADLİ SÜREÇTEKİ ÇOCUKLAR',
    ]):
        return True
    return False


def parse_basit(pdf_bytes: bytes) -> list[dict]:
    doc = pymupdf.open(stream=pdf_bytes, filetype='pdf')
    rows_out: list[dict] = []
    cur_kno, cur_kad = '5237', KANUN_KISA['5237']
    for pi, page in enumerate(doc):
        for full_text, cols in extract_bands(page, [91.0, 226.5, 333.5]):
            if is_banner_row(full_text, cols):
                parsed = parse_kanun_banner(full_text)
                if parsed:
                    cur_kno, cur_kad = parsed
                continue
            sira, suc, madde, ceza = cols
            if sira.isdigit():
                rows_out.append({
                    'sira': int(sira),
                    'kanunNo': cur_kno,
                    'kanunAd': cur_kad,
                    'sucAdi': suc,
                    'madde': madde,
                    'ceza': ceza,
                    'sayfa': pi + 1,
                })
    return rows_out


def parse_seri(pdf_bytes: bytes) -> list[dict]:
    doc = pymupdf.open(stream=pdf_bytes, filetype='pdf')
    rows_out: list[dict] = []
    cur_kno, cur_kad = '5237', KANUN_KISA['5237']
    for pi, page in enumerate(doc):
        for full_text, cols in extract_bands(page, [98.0, 405.0]):
            if is_banner_row(full_text, cols):
                parsed = parse_kanun_banner(full_text)
                if parsed:
                    cur_kno, cur_kad = parsed
                continue
            sira, suc, madde = cols
            if sira.isdigit():
                rows_out.append({
                    'sira': int(sira),
                    'kanunNo': cur_kno,
                    'kanunAd': cur_kad,
                    'sucAdi': suc,
                    'madde': madde,
                    'sayfa': pi + 1,
                })
    return rows_out


def parse_uzlasma(pdf_bytes: bytes) -> list[dict]:
    doc = pymupdf.open(stream=pdf_bytes, filetype='pdf')
    rows_out: list[dict] = []
    cur_kno, cur_kad = '5237', KANUN_KISA['5237']
    uzlasma_tip = 'yetiskin_ve_ssc'
    for pi, page in enumerate(doc):
        for full_text, cols in extract_bands(page, [88.0, 238.0, 322.0, 400.0]):
            u = full_text.upper()
            if 'SADECE ADLİ SÜREÇTEKİ ÇOCUKLAR' in u:
                uzlasma_tip = 'sadece_ssc'
                cur_kno, cur_kad = '5237', KANUN_KISA['5237']
                continue
            if is_banner_row(full_text, cols):
                parsed = parse_kanun_banner(full_text)
                if parsed:
                    cur_kno, cur_kad = parsed
                continue
            sira, suc, madde, sikayet, ceza = cols
            if sira.isdigit():
                rows_out.append({
                    'sira': int(sira),
                    'kanunNo': cur_kno,
                    'kanunAd': cur_kad,
                    'sucAdi': suc,
                    'madde': madde,
                    'sikayet': sikayet if sikayet and sikayet != '-' else None,
                    'ceza': ceza if ceza and ceza != '-' else None,
                    'uzlasma': uzlasma_tip,
                    'sayfa': pi + 1,
                })
    return rows_out


def normalize_madde(madde: str) -> str:
    s = clean_ws(madde)
    s = s.replace('İ', 'i').replace('I', 'ı').lower()
    s = re.sub(r'\s*/\s*', '/', s)
    s = re.sub(r'\s*-\s*', '-', s)
    s = re.sub(r'\s*,\s*', ',', s)
    s = re.sub(r'^ek\s*madde\s*', 'ek ', s)
    s = re.sub(r'(\d+)\.(\d+)', r'\1-\2', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s


def madde_sort_key(item: dict) -> tuple:
    kno = int(item['kanunNo']) if item['kanunNo'].isdigit() else 999999
    law_rank = 0 if item['kanunNo'] == '5237' else kno
    m = item['madde']
    ek = 1 if re.search(r'\bek\b', m, re.I) else 0
    gecici = 2 if re.search(r'\bgeçici\b', m, re.I) else 0
    nums = [int(n) for n in re.findall(r'\d+', m)[:4]]
    while len(nums) < 4:
        nums.append(0)
    return (law_rank, max(ek, gecici), *nums, m)


def main() -> None:
    pdf_urls = {k: discover_pdf_url(v) for k, v in PAGES.items()}
    basit_rows = parse_basit(fetch_bytes(pdf_urls['basit']))
    seri_rows = parse_seri(fetch_bytes(pdf_urls['seri']))
    uzlasma_rows = parse_uzlasma(fetch_bytes(pdf_urls['uzlasma']))

    # Doğrulama
    assert len(basit_rows) == 527, f'Basit yargılama eksik/fazla: {len(basit_rows)}'
    assert [r['sira'] for r in basit_rows] == list(range(1, 528)), 'Basit yargılama sıra numaraları 1..527 değil'
    assert len(seri_rows) == 20, f'Seri muhakeme satır sayısı beklenenden farklı: {len(seri_rows)}'
    ssc_only_count = sum(1 for r in uzlasma_rows if r['uzlasma'] == 'sadece_ssc')
    assert ssc_only_count == 49, f'Sadece SSÇ sayısı beklenenden farklı: {ssc_only_count}'
    for lbl, lst in [('basit', basit_rows), ('seri', seri_rows), ('uzlasma', uzlasma_rows)]:
        for r in lst:
            assert r['sucAdi'] and r['madde'], f'{lbl} eksik alan: {r}'
            assert 'Kastenyaralama' not in r['sucAdi'], f'{lbl} bitişik kelime: {r}'

    mevcut_mevzuat = {p.stem for p in MEVZUAT_DIR.glob('*.json')}
    kayitlar: list[dict] = []
    by_key: dict[tuple[str, str], list[dict]] = {}

    def make_entry(r: dict, suffix: str = '') -> dict:
        norm = normalize_madde(r['madde'])
        slug = re.sub(r'[^a-z0-9]+', '-', norm).strip('-')
        entry = {
            'id': f"{r['kanunNo']}-{slug}{suffix}",
            'kanunNo': r['kanunNo'],
            'kanunAd': r['kanunAd'],
            'madde': clean_ws(r['madde']),
            'sucAdi': clean_ws(r['sucAdi']),
            'basit': False,
            'seri': False,
            'uzlasma': None,
            'sikayet': None,
            'ceza': None,
            'mevzuatVar': r['kanunNo'] in mevcut_mevzuat,
        }
        kayitlar.append(entry)
        by_key.setdefault((r['kanunNo'], norm), []).append(entry)
        return entry

    for r in basit_rows:
        key = (r['kanunNo'], normalize_madde(r['madde']))
        n_existing = len(by_key.get(key, []))
        suffix = f'-{n_existing + 1}' if n_existing > 0 else ''
        e = make_entry(r, suffix=suffix)
        e['basit'] = True
        if r.get('ceza'):
            e['ceza'] = r['ceza']

    for r in seri_rows:
        key = (r['kanunNo'], normalize_madde(r['madde']))
        hedefler = by_key.get(key, [])
        if hedefler:
            for e in hedefler:
                e['seri'] = True
        else:
            e = make_entry(r)
            e['seri'] = True

    for r in uzlasma_rows:
        key = (r['kanunNo'], normalize_madde(r['madde']))
        hedefler = by_key.get(key, [])
        if not hedefler:
            e = make_entry(r)
            hedefler = [e]
        for e in hedefler:
            # Aynı madde hem Yetişkin+SSÇ hem Sadece SSÇ listesinde geçiyorsa Yetişkin+SSÇ kapsayıcıdır
            if e['uzlasma'] != 'yetiskin_ve_ssc':
                e['uzlasma'] = r['uzlasma']
            if r.get('sikayet'):
                e['sikayet'] = r['sikayet']
            if r.get('ceza') and (not e['ceza'] or len(r['ceza']) > len(e['ceza'])):
                e['ceza'] = r['ceza']

    kayitlar.sort(key=madde_sort_key)

    # Çekirdek doğrulamalar
    tck_86_2 = next((x for x in kayitlar if x['kanunNo'] == '5237' and x['madde'] == '86/2'), None)
    assert tck_86_2 and tck_86_2['basit'] and tck_86_2['uzlasma'] == 'yetiskin_ve_ssc', tck_86_2
    tck_154_2 = next((x for x in kayitlar if x['kanunNo'] == '5237' and x['madde'] == '154/2'), None)
    assert tck_154_2 and tck_154_2['seri'], tck_154_2

    ozet = {
        'toplamSatir': len(kayitlar),
        'basitSayisi': sum(1 for x in kayitlar if x['basit']),
        'seriSayisi': sum(1 for x in kayitlar if x['seri']),
        'uzlasmaToplam': sum(1 for x in kayitlar if x['uzlasma'] is not None),
        'uzlasmaYetiskinSsc': sum(1 for x in kayitlar if x['uzlasma'] == 'yetiskin_ve_ssc'),
        'uzlasmaSadeceSsc': sum(1 for x in kayitlar if x['uzlasma'] == 'sadece_ssc'),
        'cokluUsul': sum(1 for x in kayitlar if (int(x['basit']) + int(x['seri']) + int(x['uzlasma'] is not None)) >= 2),
        'kanunSayisi': len({x['kanunNo'] for x in kayitlar}),
    }

    payload = {
        'kaynaklar': [
            {
                'anahtar': 'basit',
                'ad': 'Basit Yargılama Usulüne Tabi Suçlar',
                'sayfaUrl': PAGES['basit'],
                'pdfUrl': pdf_urls['basit'],
                'kayitSayisi': len(basit_rows),
            },
            {
                'anahtar': 'seri',
                'ad': 'Seri Muhakeme Usulü Kapsamına Giren Suç Listesi',
                'sayfaUrl': PAGES['seri'],
                'pdfUrl': pdf_urls['seri'],
                'kayitSayisi': len(seri_rows),
            },
            {
                'anahtar': 'uzlasma',
                'ad': 'Uzlaştırma Kapsamına Giren Suç Listesi',
                'sayfaUrl': PAGES['uzlasma'],
                'pdfUrl': pdf_urls['uzlasma'],
                'kayitSayisi': len(uzlasma_rows),
            },
        ],
        'ozet': ozet,
        'suclar': kayitlar,
    }
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('Üretildi:', OUT_JSON)
    print('Özet:', json.dumps(ozet, ensure_ascii=False))


if __name__ == '__main__':
    main()
