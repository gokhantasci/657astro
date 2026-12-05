#!/usr/bin/env python3
"""mevzuat.gov.tr üzerinden güncel ceza mevzuatını çeker, maddelere ayırır,
Seri Muhakeme / Basit Yargılama / Uzlaşma / Önödeme / Şikâyet işaretlerini işler
ve src/data/mevzuat/ altına JSON olarak kaydeder."""

from __future__ import annotations

import hashlib
import html as html_lib
import json
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "src" / "data" / "mevzuat"

KANUNLAR = [
    {"no": "5237", "kisaAd": "TCK", "ad": "Türk Ceza Kanunu", "tur": 1, "tertip": 5, "sucKanunu": True},
    {"no": "5271", "kisaAd": "CMK", "ad": "Ceza Muhakemesi Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5275", "kisaAd": "CGTİK", "ad": "Ceza ve Güvenlik Tedbirlerinin İnfazı Hakkında Kanun", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5326", "kisaAd": "Kabahatler", "ad": "Kabahatler Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5395", "kisaAd": "ÇKK", "ad": "Çocuk Koruma Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5235", "kisaAd": "Teşkilat K.", "ad": "Adlî Yargı İlk Derece Mahkemeleri ile BAM Kuruluş, Görev ve Yetkileri Hakkında Kanun", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5320", "kisaAd": "CMK Yürürlük", "ad": "Ceza Muhakemesi Kanununun Yürürlük ve Uygulama Şekli Hakkında Kanun", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5252", "kisaAd": "TCK Yürürlük", "ad": "Türk Ceza Kanununun Yürürlük ve Uygulama Şekli Hakkında Kanun", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "6136", "kisaAd": "6136 SK", "ad": "Ateşli Silahlar ve Bıçaklar İle Diğer Aletler Hakkında Kanun", "tur": 1, "tertip": 3, "sucKanunu": True},
    {"no": "5607", "kisaAd": "5607 SK", "ad": "Kaçakçılıkla Mücadele Kanunu", "tur": 1, "tertip": 5, "sucKanunu": True},
    {"no": "6284", "kisaAd": "6284 SK", "ad": "Ailenin Korunması ve Kadına Karşı Şiddetin Önlenmesine Dair Kanun", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5941", "kisaAd": "Çek K.", "ad": "Çek Kanunu", "tur": 1, "tertip": 5, "sucKanunu": True},
    {"no": "5352", "kisaAd": "Adlî Sicil K.", "ad": "Adlî Sicil Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5402", "kisaAd": "Denetimli S.", "ad": "Denetimli Serbestlik Hizmetleri Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5651", "kisaAd": "5651 SK", "ad": "İnternet Ortamında Yapılan Yayınların Düzenlenmesi ve Bu Yayınlar Yoluyla İşlenen Suçlarla Mücadele Edilmesi Hakkında Kanun", "tur": 1, "tertip": 5, "sucKanunu": True},
    {"no": "6754", "kisaAd": "Bilirkişilik K.", "ad": "Bilirkişilik Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5726", "kisaAd": "Tanık Koruma", "ad": "Tanık Koruma Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5729", "kisaAd": "5729 SK", "ad": "Ses ve Gaz Fişeği Atabilen Silahlar Hakkında Kanun", "tur": 1, "tertip": 5, "sucKanunu": False},
]

# CezaKanunlari.chm tarzı hızlı konu yer imleri
HIZLI_KONULAR: dict[str, dict[str, list[str]]] = {
    "5237": {
        "m29": ["Haksız Tahrik"],
        "m31": ["Yaş Küçüklüğü"],
        "m35": ["Suça Teşebbüs"],
        "m37": ["Suça İştirak"],
        "m43": ["Zincirleme Suç"],
        "m45": ["Cezalar"],
        "m51": ["Erteleme"],
        "m54": ["Müsadere"],
        "m58": ["Tekerrür"],
        "m62": ["Takdirî İndirim"],
        "m63": ["Mahsup"],
        "m66": ["Dava Zamanaşımı"],
        "m73": ["Şikâyete Bağlı Suçlar"],
        "m75": ["Önödeme"],
        "m86": ["Kasten Yaralama"],
        "m89": ["Taksirle Yaralama"],
        "m102": ["Cinsel Saldırı"],
        "m106": ["Tehdit"],
        "m116": ["Konut Dokunulmazlığı"],
        "m125": ["Hakaret"],
        "m141": ["Hırsızlık"],
        "m148": ["Yağma"],
        "m151": ["Mala Zarar Verme"],
        "m155": ["Güveni Kötüye Kullanma"],
        "m157": ["Dolandırıcılık"],
        "m188": ["Uyuşturucu Madde"],
        "m197": ["Parada Sahtecilik"],
        "m204": ["Resmî Belgede Sahtecilik"],
        "m247": ["Zimmet"],
        "m265": ["Görevi Yaptırmamak İçin Direnme"],
        "m267": ["İftira"],
    },
    "5271": {
        "m3": ["Görev"],
        "m12": ["Yetki"],
        "m39": ["Süreler ve Eski Hale Getirme"],
        "m43": ["Tanıklık"],
        "m62": ["Bilirkişi İncelemesi"],
        "m90": ["Yakalama ve Gözaltı"],
        "m100": ["Tutuklama"],
        "m109": ["Adlî Kontrol"],
        "m116": ["Arama ve Elkoyma"],
        "m147": ["İfade ve Sorgu"],
        "m158": ["Soruşturma"],
        "m171": ["Kamu Davasını Açmada Takdir Yetkisi"],
        "m231": ["Hükmün Açıklanmasının Geri Bırakılması"],
        "m250": ["Seri Muhakeme Usulü"],
        "m251": ["Basit Yargılama Usulü"],
        "m252": ["Basit Yargılamada İtiraz"],
        "m253": ["Uzlaştırma"],
        "m272": ["İstinaf"],
        "m286": ["Temyiz"],
        "m324": ["Yargılama Giderleri"],
    },
    "5275": {
        "m17": ["İnfazın Ertelenmesi"],
        "m98": ["İnfazda Tereddüt"],
        "m105a": ["Denetimli Serbestlik"],
        "m107": ["Koşullu Salıverilme"],
        "m108": ["Tekerrür Halinde İnfaz"],
    },
}

# CMK m. 250/1 Seri Muhakeme Usulü katalogu (güncel 2026)
SERI_MUHAKEME: dict[str, dict[str, str]] = {
    "5237": {
        "154": "2. ve 3. fıkralar — Seri muhakemeye tabi (CMK m. 250/1-a-1)",
        "170": "1. ve 3. fıkralar — Seri muhakemeye tabi (CMK m. 250/1-a-2)",
        "179": "2. ve 3. fıkralar — Seri muhakemeye tabi (CMK m. 250/1-a-3)",
        "183": "Gürültüye neden olma — Seri muhakemeye tabi (CMK m. 250/1-a-4)",
        "197": "2. ve 3. fıkralar — Seri muhakemeye tabi (CMK m. 250/1-a-5)",
        "203": "Mühür bozma — Seri muhakemeye tabi (CMK m. 250/1-a-6)",
        "206": "Resmî belgenin düzenlenmesinde yalan beyan — Seri muhakemeye tabi (CMK m. 250/1-a-7)",
        "228": "1. fıkra — Seri muhakemeye tabi (CMK m. 250/1-a-8)",
        "268": "Başkasına ait kimlik veya kimlik bilgilerinin kullanılması — Seri muhakemeye tabi (CMK m. 250/1-a-9)",
    },
    "6136": {
        "13": "3. fıkra — Seri muhakemeye tabi (CMK m. 250/1-b)",
        "15": "1., 2. ve 3. fıkralar — Seri muhakemeye tabi (CMK m. 250/1-b)",
    },
}

# CMK m. 253/1-b Katalog Uzlaşma Suçları (şikâyete bağlı olmasa dahi uzlaşmaya tabi)
UZLASMA_KATALOG_5237: dict[str, str] = {
    "86": "3. fıkra hariç (86/1 ve 86/2) uzlaşmaya tabi (CMK m. 253/1-b-1)",
    "88": "Kasten yaralamanın ihmali davranışla işlenmesi uzlaşmaya tabi (CMK m. 253/1-b-1)",
    "89": "Taksirle yaralama uzlaşmaya tabi (CMK m. 253/1-b-2)",
    "106": "1. fıkra (basit tehdit) uzlaşmaya tabi (CMK m. 253/1-b-3)",
    "116": "Konut dokunulmazlığının ihlali uzlaşmaya tabi (CMK m. 253/1-b-4)",
    "117": "1. fıkra (iş ve çalışma hürriyetinin ihlali) uzlaşmaya tabi (CMK m. 253/1-b-5)",
    "119": "1. fıkra (c) bendi yönünden uzlaşmaya tabi (CMK m. 253/1-b-5)",
    "141": "Basit hırsızlık uzlaşmaya tabi (CMK m. 253/1-b-6)",
    "155": "3. fıkra hariç güveni kötüye kullanma uzlaşmaya tabi (CMK m. 253/1-b-7)",
    "157": "Basit dolandırıcılık uzlaşmaya tabi (CMK m. 253/1-b-8)",
    "165": "Suç eşyasının satın alınması veya kabul edilmesi uzlaşmaya tabi (CMK m. 253/1-b-9)",
    "234": "Çocuğun kaçırılması ve alıkonulması uzlaşmaya tabi (CMK m. 253/1-b-10)",
    "239": "4. fıkra hariç ticari/bankacılık sırrı açıklaması uzlaşmaya tabi (CMK m. 253/1-b-11)",
}

# CMK m. 253/3 ve izne/talebe bağlı maddeler
UZLASMA_YASAK_5237 = {"102", "103", "104", "105", "123/A", "123A", "125", "340", "341", "342"}
BASIT_YARGILAMA_HARIC_5237 = {"301", "340", "341", "342"}  # Soruşturması izne/talebe bağlı maddeler (CMK m. 251/7)

# TCK m. 75/6-a Açık Önödeme Katalogu (7571 SK dahil güncel 2026)
ONODEME_KATALOG_5237: dict[str, str] = {
    "98": "1. fıkra — Önödemeye tabi (TCK m. 75/6-a-1)",
    "125": "3/a bendi (kamu görevlisine görevinden dolayı) hariç önödemeye tabi (TCK m. 75/6-a-2 · 7571 SK)",
    "171": "Genel güvenliğin taksirle tehlikeye sokulması önödemeye tabi (TCK m. 75/6-a-3)",
    "182": "1. fıkra — Önödemeye tabi (TCK m. 75/6-a-4)",
    "264": "1. fıkra — Önödemeye tabi (TCK m. 75/6-a-5)",
    "278": "1. ve 2. fıkralar — Önödemeye tabi (TCK m. 75/6-a-6)",
}

TURKCE_SAYI = {
    "bir": 1, "iki": 2, "üç": 3, "dört": 4, "beş": 5, "altı": 6,
    "yedi": 7, "sekiz": 8, "dokuz": 9, "on": 10, "onbir": 11, "oniki": 12,
    "onüç": 13, "ondört": 14, "onbeş": 15, "onaltı": 16, "onyedi": 17,
    "onsekiz": 18, "yirmi": 20, "otuz": 30,
}

GEREKCELER_YOL = OUT_DIR / "gerekceler.json"
GEREKCELER: dict[str, dict[str, str]] = (
    json.loads(GEREKCELER_YOL.read_text(encoding="utf-8"))
    if GEREKCELER_YOL.exists()
    else {}
)


def fikra_etiketi(para: str) -> str:
    """Paragraftan '(1)', '(2)' veya 'Madde' etiketini çıkarır."""
    stripped = para.strip()
    m_mad = re.match(r"^(?:Madde|Ek Madde|Geçici Madde|Mükerrer Madde)\s+[^-\u2010-\u2015\u2212:]+[-\u2010-\u2015\u2212:]\s*\((\d+)\)", stripped, re.I)
    if m_mad:
        return f"({m_mad.group(1)})"
    m_fk = re.match(r"^\((\d+)\)", stripped)
    if m_fk:
        return f"({m_fk.group(1)})"
    return "Madde metni"


def turkce_ceza_tavanlari(fikralar: list[str]) -> list[tuple[str, int, str]]:
    """Suç maddesindeki her cümlede hapis üst sınırı (ay) veya yalnız adlî para cezasını fıkra etiketiyle tespit eder."""
    sonuclar: list[tuple[str, int, str]] = []
    num_pat = r"(?:bir buçuk|iki buçuk|on\s*iki|on\s*bir|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|\d+)"
    for para in fikralar:
        # Mülga fıkrayı atla
        if re.match(r"^(?:\(\d+\)\s*)?\(Mülga\b", para.strip(), re.I):
            continue
        etiket = fikra_etiketi(para)
        for cumle in re.split(r"(?<=[.])\s+", para):
            low = cumle.lower()
            if not re.search(r"cezalandırılır|hükmolunur|ceza verilir", low):
                continue

            # 1) "... yıla kadar hapis"
            bulundu = False
            for m in re.finditer(
                rf"({num_pat})\s+yıl(?:\s+({num_pat})\s+ay[ae])?(?:a|e)?\s+kadar\s+(?:olan\s+)?hapis",
                cumle,
                re.I,
            ):
                y_tok = re.sub(r"\s+", "", m.group(1).lower())
                if y_tok == "birbuçuk":
                    ay = 18
                elif y_tok == "ikibuçuk":
                    ay = 30
                else:
                    yil = TURKCE_SAYI.get(y_tok, int(y_tok) if y_tok.isdigit() else 99)
                    ek = 0
                    if m.group(2):
                        ek_tok = re.sub(r"\s+", "", m.group(2).lower())
                        ek = TURKCE_SAYI.get(ek_tok, int(ek_tok) if ek_tok.isdigit() else 99)
                    ay = yil * 12 + ek
                sonuclar.append((etiket, ay, m.group(0)))
                bulundu = True

            # 2) "... aya kadar hapis" (yıl eki yok)
            for m in re.finditer(rf"({num_pat})\s+ay(?:a|e)\s+kadar\s+(?:olan\s+)?hapis", cumle, re.I):
                prefix = cumle[max(0, m.start() - 12):m.start()].lower()
                if "yıl" in prefix:
                    continue
                tok = re.sub(r"\s+", "", m.group(1).lower())
                ay = TURKCE_SAYI.get(tok, int(tok) if tok.isdigit() else 99)
                sonuclar.append((etiket, ay, m.group(0)))
                bulundu = True

            # 3) Yalnız adli para cezası (aynı cümlede hapis, ayrıca/birlikte veya ceza artırımı öngörmüyor)
            if (
                not bulundu
                and re.search(r"adl[îi]\s+para\s+ceza", low)
                and not re.search(r"hapis|ayrıca|birlikte|artırılır|arttırılır", low)
            ):
                sonuclar.append((etiket, 0, cumle.strip()[:90]))
    return sonuclar


def temiz_paragraflar(raw_html: str) -> tuple[list[dict], dict[int, str]]:
    """Mevzuat.gov.tr HTML'inden gövde <p> listesini ve [N] dipnot haritasını çıkarır."""
    raw_html = re.sub(r"<style[^>]*>.*?</style>|<script[^>]*>.*?</script>", "", raw_html, flags=re.S | re.I)
    for marker in ("mso-element:footnote-list", "KANUNLARA İŞLENEMEYEN"):
        idx = raw_html.find(marker)
        if idx != -1 and idx > len(raw_html) * 0.45:
            raw_html = raw_html[:idx]
            break

    out: list[dict] = []
    dipnotlar: dict[int, str] = {}
    dipnot_modu = False

    for attrs, inner in re.findall(r"<p\b([^>]*)>(.*?)</p>", raw_html, flags=re.S | re.I):
        ftn_refs = [int(x) for x in re.findall(r'href=["\']?#_ftn(\d+)', inner, flags=re.I)]
        for x in re.findall(r"\[(\d+)\]", inner):
            xi = int(x)
            if xi not in ftn_refs:
                ftn_refs.append(xi)

        cleaned_inner = re.sub(r'<a[^>]+href=["\']?#_ftn\d+[^>]*>.*?</a>', "", inner, flags=re.S | re.I)
        cleaned_inner = re.sub(r'<span[^>]+MsoFootnoteReference[^>]*>.*?</span>', "", cleaned_inner, flags=re.S | re.I)
        cleaned_inner = re.sub(r"\[\d+\]", "", cleaned_inner)
        txt = html_lib.unescape(re.sub(r"<[^>]+>", "", cleaned_inner)).replace("\xa0", " ")
        txt = re.sub(r"\s+", " ", txt).strip()
        if not txt:
            continue

        raw_txt = html_lib.unescape(re.sub(r"<[^>]+>", "", inner)).replace("\xa0", " ")
        raw_txt = re.sub(r"\s+", " ", raw_txt).strip()
        m_ftn = re.match(r"^\[(\d+)\]\s+(.*)$", raw_txt)
        if m_ftn:
            dipnot_modu = True
            dipnotlar[int(m_ftn.group(1))] = m_ftn.group(2).strip()
            continue
        if dipnot_modu:
            continue

        is_center = "center" in attrs.lower() or "text-align:center" in attrs.lower().replace(" ", "")
        stripped_for_bold = re.sub(r"<span\b[^>]*>|</span>|<u>|</u>|<i>|</i>", "", cleaned_inner, flags=re.I).strip()
        is_bold = bool(re.match(r"^<b>.*</b>$", stripped_for_bold, re.I | re.S))
        out.append({"txt": txt, "center": is_center, "bold": is_bold, "ftns": ftn_refs})
    return out, dipnotlar


def onceki_halini_cikar(fikralar: list[str], dipnotlar: list[dict]) -> tuple[list[str] | None, str]:
    """Dipnotlardaki 'eski' -> 'yeni' ibare değişikliklerini tersine uygulayarak önceki madde metnini üretir."""
    if not dipnotlar:
        return None, ""
    eski_fikralar = list(fikralar)
    degisti = False
    uygulanan_ozet: list[str] = []

    pair_re = re.compile(
        r'[“"]([^“”"]{2,220})[”"]\s*(?:ibaresi(?:nin|nden)?|cümlesi(?:nin)?|bendi(?:nin)?)\s*(?:,?\s*)[“"]([^“”"]{2,220})[”"]\s*(?:şeklinde|olarak|\bve\b)',
        re.I,
    )

    for dn in sorted(dipnotlar, key=lambda d: d["no"], reverse=True):
        metin = dn["metin"]
        if "değiştirilmiştir" not in metin.lower():
            continue
        ciftler = pair_re.findall(metin)
        if not ciftler:
            continue
        bu_not_degisti = False
        for eski, yeni in ciftler:
            for idx, fk in enumerate(eski_fikralar):
                if yeni in fk:
                    eski_fikralar[idx] = fk.replace(yeni, eski, 1)
                    degisti = True
                    bu_not_degisti = True
        if bu_not_degisti:
            uygulanan_ozet.append(f"[{dn['no']}] {metin}")

    if not degisti or eski_fikralar == fikralar:
        return None, ""
    return eski_fikralar, " · ".join(uygulanan_ozet[:2])


def kanun_cozumle(meta: dict, raw_html: str) -> dict:
    ps, dipnot_haritasi = temiz_paragraflar(raw_html)
    kabul = ""
    rg_tarih = ""
    rg_sayi = ""
    kitap = ""
    kisim = ""
    bolum = ""

    bolumler: list[dict] = []
    maddeler: list[dict] = []

    madde_re = re.compile(
        r"^(Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde|Madde|MADDE|EK\s+MADDE|GEÇİCİ\s+MADDE)\s+(\d+(?:/[A-Za-zÇĞİÖŞÜçğıöşü]+)?)\s*[-\u2010-\u2015\u2212:]\s*(.*)$"
    )
    baslik_re = re.compile(r"^(.*\b(KİTAP|KISIM|BÖLÜM)\b)$")

    pending_section_kind: str | None = None
    pending_title: str | None = None
    pending_ftns: list[int] = []
    current: dict | None = None

    def make_id(prefix: str, no_str: str) -> str:
        clean_no = no_str.lower().replace("/", "")
        if "ek" in prefix.lower():
            return f"ek{clean_no}"
        if "geçici" in prefix.lower() or "gecici" in prefix.lower():
            return f"gecici{clean_no}"
        if "mükerrer" in prefix.lower() or "mukerrer" in prefix.lower():
            return f"mukerrer{clean_no}"
        return f"m{clean_no}"

    def kapsam_metni() -> str:
        return " · ".join(x for x in (kitap, kisim, bolum) if x)

    seen_ids: set[str] = set()

    for p in ps:
        txt = p["txt"]
        ftns = p.get("ftns", [])
        if not kabul and txt.startswith("Kabul Tarihi"):
            kabul = txt.split(":", 1)[-1].strip()
            continue
        if not rg_sayi and txt.startswith("Yayımlandığı Resmî Gazete"):
            m_t = re.search(r"Tarih\s*:\s*([^\s]+)", txt)
            m_s = re.search(r"Sayı\s*:\s*(\d+)", txt)
            if m_t:
                rg_tarih = m_t.group(1)
            if m_s:
                rg_sayi = m_s.group(1)
            continue
        if txt.startswith("Kanun Numarası") or txt.startswith("Yayımlandığı Düstur"):
            continue

        if p["center"] and baslik_re.match(txt):
            kind = baslik_re.match(txt).group(2)
            pending_section_kind = kind
            if kind == "KİTAP":
                kitap, kisim, bolum = txt, "", ""
            elif kind == "KISIM":
                kisim, bolum = txt, ""
            elif kind == "BÖLÜM":
                bolum = txt
            bolumler.append({"duzey": kind, "ad": txt, "alt": "", "hedefId": None})
            pending_title = None
            pending_ftns = []
            continue

        if pending_section_kind and p["center"]:
            if bolumler:
                bolumler[-1]["alt"] = txt
            if pending_section_kind == "KİTAP":
                kitap = f"{kitap}: {txt}"
            elif pending_section_kind == "KISIM":
                kisim = f"{kisim}: {txt}"
            elif pending_section_kind == "BÖLÜM":
                bolum = f"{bolum}: {txt}"
            pending_section_kind = None
            pending_title = None
            pending_ftns = []
            continue
        pending_section_kind = None

        mm = madde_re.match(txt)
        if mm:
            prefix, m_no, rest = mm.group(1), mm.group(2), mm.group(3).strip()
            prefix = prefix.lower().replace("\u0307", "")
            base_id = make_id(prefix, m_no)
            m_id = base_id
            suf = 2
            while m_id in seen_ids:
                m_id = f"{base_id}_{suf}"
                suf += 1
            seen_ids.add(m_id)

            if "ek" in prefix.lower():
                ek_etiket = f"Ek Madde {m_no}"
            elif "geçici" in prefix.lower() or "gecici" in prefix.lower():
                ek_etiket = f"Geçici Madde {m_no}"
            elif "mükerrer" in prefix.lower() or "mukerrer" in prefix.lower():
                ek_etiket = f"Mükerrer Madde {m_no}"
            else:
                ek_etiket = m_no

            birlesik_ftn = list(dict.fromkeys([*pending_ftns, *ftns]))
            current = {
                "id": m_id,
                "no": ek_etiket,
                "hamNo": m_no.replace("/", ""),
                "numNo": int(m_no.split("/")[0]) if m_no.split("/")[0].isdigit() else 0,
                "baslik": pending_title or f"Madde {ek_etiket}",
                "kapsam": kapsam_metni(),
                "fikralar": [f"Madde {ek_etiket} – {rest}"] if rest else [],
                "_ftnRefs": birlesik_ftn,
            }
            maddeler.append(current)
            for b in reversed(bolumler):
                if b["hedefId"] is None:
                    b["hedefId"] = m_id
                else:
                    break
            pending_title = None
            pending_ftns = []
            continue

        if not p["center"] and len(txt) <= 130 and not re.match(r"^\(\d+\)", txt) and p["bold"] and not re.match(r"^(Kanun|Kabul|Yayımlandığı|[A-ZÇĞİÖŞÜ\s]+KANUNU)$", txt):
            pending_title = txt
            pending_ftns = list(ftns)
            continue

        if current is not None:
            current["fikralar"].append(txt)
            for fno in ftns:
                if fno not in current["_ftnRefs"]:
                    current["_ftnRefs"].append(fno)
            pending_title = None
            pending_ftns = []

    kanun_no = meta["no"]
    seri_map = SERI_MUHAKEME.get(kanun_no, {})
    konu_map = HIZLI_KONULAR.get(kanun_no, {})
    gerekce_map = GEREKCELER.get(kanun_no, {})

    for m in maddeler:
        ham = m["hamNo"]
        is_main = m["id"].startswith("m") and not m["id"].startswith("mukerrer")
        # TCK 1..75 genel hükümlerdir; suç maddesi değildir.
        is_suc_maddesi = meta["sucKanunu"] and not (kanun_no == "5237" and is_main and m["numNo"] <= 75) and m["baslik"] not in ("Yürürlük", "Yürütme")
        govde = " ".join(m["fikralar"])
        isaretler: list[dict] = []

        if is_main and ham in seri_map:
            isaretler.append({"tur": "seri", "ad": "Seri Muhakeme", "not": seri_map[ham]})

        if is_main and kanun_no == "5237" and ham in UZLASMA_KATALOG_5237:
            isaretler.append({"tur": "uzlasma", "ad": "Uzlaşma", "not": UZLASMA_KATALOG_5237[ham]})

        sikayet_var = is_suc_maddesi and bool(re.search(r"şik[âa]yet(?:i|ine)?\s+(?:üzerine|bağlı)", govde, re.I))
        if sikayet_var:
            isaretler.append({"tur": "sikayet", "ad": "Şikâyete Tabi", "not": "Madde metninde soruşturma/kovuşturma için şikâyet şartı aranmaktadır."})
            if kanun_no == "5237" and ham not in UZLASMA_KATALOG_5237 and ham not in UZLASMA_YASAK_5237:
                isaretler.append({"tur": "uzlasma", "ad": "Uzlaşma", "not": "Şikâyete bağlı suç kapsamında uzlaşmaya tabi (CMK m. 253/1-a)"})

        if re.search(r"arabuluculu[ğg]a\s+tabi|arabulucuya\s+başvurulmuş\s+olması\s+dava\s+şartıdır", govde, re.I):
            isaretler.append({"tur": "arabuluculuk", "ad": "Arabuluculuk", "not": "Madde metninde arabuluculuk süreci düzenlenmektedir (6325 s. Kanun kapsamı)."})

        if is_main and kanun_no == "5237" and ham in ONODEME_KATALOG_5237:
            isaretler.append({"tur": "onodeme", "ad": "Önödeme", "not": ONODEME_KATALOG_5237[ham]})

        if is_suc_maddesi and not re.search(r"\(Mülga\b", govde[:90], re.I):
            cezalar = turkce_ceza_tavanlari(m["fikralar"])
            basit_uygun = [c for c in cezalar if c[1] <= 24]
            basit_disi = [c for c in cezalar if c[1] > 24]
            if basit_uygun and not (kanun_no == "5237" and ham in BASIT_YARGILAMA_HARIC_5237):
                uygun_etiketler = list(dict.fromkeys(c[0] for c in basit_uygun))
                disi_etiketler = list(dict.fromkeys(c[0] for c in basit_disi if c[0] not in uygun_etiketler))
                ornek = "; ".join(dict.fromkeys(f"{c[0]}: {c[2]}" for c in basit_uygun[:2]))
                if disi_etiketler:
                    basit_not = (
                        f"Yalnızca {', '.join(uygun_etiketler)} numaralı fıkra yönünden uygulanabilir "
                        f"({ornek} — üst sınır ≤ 2 yıl; {', '.join(disi_etiketler)} numaralı fıkra üst sınırı 2 yılı aştığından kapsam dışıdır · CMK m. 251; yaş küçüklüğü/akıl hastalığı/izin hariç)."
                    )
                else:
                    basit_not = (
                        f"Madde kapsamındaki ceza üst sınırı 2 yıl veya altında / adlî para cezası olduğundan uygulanabilir "
                        f"({ornek} · CMK m. 251; yaş küçüklüğü/akıl hastalığı/izin hariç)."
                    )
                isaretler.append({"tur": "basit", "ad": "Basit Yargılama", "not": basit_not})
            if (
                kanun_no == "5237"
                and ham not in ONODEME_KATALOG_5237
                and not any(x["tur"] == "uzlasma" for x in isaretler)
                and any(c[1] <= 6 for c in cezalar)
            ):
                isaretler.append({
                    "tur": "onodeme",
                    "ad": "Önödeme",
                    "not": "Üst sınırı 6 ayı aşmayan hapis veya yalnız adlî para cezası öngörülen fıkra bakımından TCK m. 75 kapsamındadır.",
                })

        m["isaretler"] = isaretler
        if m["id"] in konu_map:
            m["etiketler"] = konu_map[m["id"]]
        if m["id"] in gerekce_map:
            m["gerekce"] = gerekce_map[m["id"]]

        md_dipnotlar = [{"no": n, "metin": dipnot_haritasi[n]} for n in m["_ftnRefs"] if n in dipnot_haritasi]
        if md_dipnotlar:
            m["dipnotlar"] = md_dipnotlar
            onceki_fk, deg_ozet = onceki_halini_cikar(m["fikralar"], md_dipnotlar)
            if onceki_fk:
                m["oncekiFikralar"] = onceki_fk
                m["degisiklikOzeti"] = deg_ozet

        del m["_ftnRefs"]
        del m["hamNo"]
        del m["numNo"]

    bolumler = [b for b in bolumler if b["hedefId"]]
    hash_src = json.dumps([{"id": m["id"], "f": m["fikralar"]} for m in maddeler], ensure_ascii=False).encode("utf-8")
    return {
        "no": kanun_no,
        "kisaAd": meta["kisaAd"],
        "ad": meta["ad"],
        "tur": meta["tur"],
        "tertip": meta["tertip"],
        "kabulTarihi": kabul,
        "rgTarih": rg_tarih,
        "rgSayi": rg_sayi,
        "mevzuatUrl": f"https://www.mevzuat.gov.tr/mevzuat?MevzuatNo={kanun_no}&MevzuatTur={meta['tur']}&MevzuatTertip={meta['tertip']}",
        "surumHash": hashlib.sha256(hash_src).hexdigest()[:16],
        "maddeSayisi": len(maddeler),
        "bolumler": bolumler,
        "maddeler": maddeler,
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    katalog = []
    now = datetime.now(timezone(offset=datetime.now().astimezone().utcoffset())).isoformat(timespec="seconds")

    for meta in KANUNLAR:
        u = f"https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur={meta['tur']}&MevzuatNo={meta['no']}&MevzuatTertip={meta['tertip']}"
        raw = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=25).read().decode("utf-8", errors="replace")
        veri = kanun_cozumle(meta, raw)
        out_path = OUT_DIR / f"{meta['no']}.json"
        out_path.write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

        counts = {}
        for m in veri["maddeler"]:
            for isr in m["isaretler"]:
                counts[isr["tur"]] = counts.get(isr["tur"], 0) + 1

        katalog.append({
            "no": veri["no"],
            "kisaAd": veri["kisaAd"],
            "ad": veri["ad"],
            "kabulTarihi": veri["kabulTarihi"],
            "rgTarih": veri["rgTarih"],
            "rgSayi": veri["rgSayi"],
            "mevzuatUrl": veri["mevzuatUrl"],
            "surumHash": veri["surumHash"],
            "maddeSayisi": veri["maddeSayisi"],
            "isaretSayilari": counts,
        })
        print(f"{veri['no']:4s} ({veri['kisaAd']:14s}): {veri['maddeSayisi']:3d} madde | {len(veri['bolumler']):3d} bölüm | {counts}")

    ozet = {
        "guncellemeTarihi": now,
        "kaynak": "https://www.mevzuat.gov.tr/",
        "kanunlar": katalog,
    }
    (OUT_DIR / "katalog.json").write_text(json.dumps(ozet, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nToplam {len(katalog)} kanun kaydedildi -> {OUT_DIR}")


if __name__ == "__main__":
    main()
