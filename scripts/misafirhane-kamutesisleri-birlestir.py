"""
Türkiye 81 İl Kamu Misafirhaneleri çoklu kaynak doğrulama, eksik tesis keşfi ve zenginleştirme betiği:
1. kamutesisleri.com (1.476 tesis sayfası): gerçek tesis web sitesi (official_site_click),
   doğrudan Google Maps /maps/place/ linki, lat/lng koordinat ve Google puanları.
2. MEB Destek Hizmetleri Genel Müdürlüğü (E-Destek 526 resmî öğretmenevi listesi):
   ilçe, telefon teyidi ve eksik resmî öğretmenevlerinin eklenmesi (dogrulama: "meb-resmi").
3. ATGV / Adalet Bakanlığı resmî hakimevi bağlantıları.
4. OpenStreetMap Photon (Türkiye bbox):
   - Eksik kamu misafirhanesi/öğretmenevi/polisevi/orduevi/konukevi POI keşfi (dogrulama: "osm-kesif")
   - Koordinatsız mevcut kayıtlar için mesafe ve ad doğrulamalı koordinatlandırma
5. Yanlış il (Ağrı -> Aksaray), bozuk PDF kırpıntısı ("ve Uygulama Birimi Misafirhanesi"),
   mükerrer temizliği, Türkçe karakterli bozuk domain onarımı (%100 saf ASCII URL),
   web vs kurumWeb ayrımı ve Google Maps + Yandex Maps konum bağlantıları.

Kullanım: python scripts/misafirhane-kamutesisleri-birlestir.py
"""
from __future__ import annotations

import html as htmllib
import json
import math
import re
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEDEF_PATH = ROOT / "src" / "data" / "kamu-misafirhaneleri.json"
KOORD_PATH = ROOT / "src" / "data" / "il-ilce-koordinat.json"

SITEMAPS = [
    "https://kamutesisleri.com/sitemap-facilities.xml?page=1",
    "https://kamutesisleri.com/sitemap-facilities.xml?page=2",
]
MEB_LISTE_URL = "https://dhgm.meb.gov.tr/edestek/ogretmenEvi/ogretmenEvi_Liste.aspx"
PHOTON_URL = "https://photon.komoot.io/api/"

LD_RE = re.compile(r'<script[^>]+application/ld\+json[^>]*>([\s\S]*?)</script>', re.I)
WEB_RE1 = re.compile(r'<a[^>]+href="([^"]+)"[^>]*data-analytics-event="official_site_click"', re.I | re.S)
WEB_RE2 = re.compile(r'<a[^>]+data-analytics-event="official_site_click"[^>]*href="([^"]+)"', re.I | re.S)
GM_CLASS_RE = re.compile(r'<a[^>]+class="[^"]*map-card__action--google[^"]*"[^>]+href="([^"]+)"', re.I | re.S)
GM_CLASS_RE2 = re.compile(r'<a[^>]+href="([^"]+)"[^>]*class="[^"]*map-card__action--google[^"]*"', re.I | re.S)
GM_ANY_PLACE_RE = re.compile(r'href="(https://(?:www\.)?google\.com/maps/place/[^"]+)"', re.I)
LATLNG_AT_RE = re.compile(r'/@(-?\d+\.\d+),(-?\d+\.\d+)')

TR_ASCII_MAP = str.maketrans("çğıöşüâîûÇĞİÖŞÜÂÎÛ", "cgiosuaiucgiosuaiu")

SOSYAL_DOMAINLER = ("instagram.com", "facebook.com", "twitter.com", "x.com", "youtube.com", "linkedin.com", "kamutesisleri.com")
GENEL_KOK_HOSTLAR = (
    "www.msb.gov.tr",
    "msb.gov.tr",
    "www.dsi.gov.tr",
    "dsi.gov.tr",
    "www.kgm.gov.tr",
    "kgm.gov.tr",
    "dhdb.adalet.gov.tr",
    "www.atgv.org.tr",
)
GENEL_CEKIRDEK = {
    "polisevi",
    "ogretmenevi",
    "orduevi",
    "hakimevi",
    "misafirhane",
    "sosyal tesis",
    "uygulama oteli",
}

ATGV_OZEL = {
    "ankara hakimevi": "https://www.ankarahakimevi.com.tr/",
    "golbasi hakimevi": "https://golbasihakimevi.com/",
    "istanbul hakimevi": "https://www.istanbulhakimevi.com/",
    "istanbul anadolu hakimevi": "https://www.anadoluhakimevi.com/",
}


def ascii_slug(s: str) -> str:
    return re.sub(r"[^a-z0-9-]+", "", (s or "").translate(TR_ASCII_MAP).lower())


def ascii_url(url: str) -> str:
    raw = htmllib.unescape((url or "").strip())
    if not raw:
        return ""
    if not raw.startswith(("http://", "https://")):
        if "." in raw and " " not in raw:
            raw = "https://" + raw.lstrip("/")
        else:
            return ""
    try:
        p = urllib.parse.urlsplit(raw)
        host = (p.netloc or "").strip().translate(TR_ASCII_MAP).lower()
        if not host or "." not in host:
            return ""
        # Yalnızca ASCII olmayan karakterleri percent-encode et (% işaretini koru)
        path = "".join(c if ord(c) < 128 else urllib.parse.quote(c) for c in (p.path or "/"))
        query = "".join(c if ord(c) < 128 else urllib.parse.quote(c) for c in (p.query or ""))
        frag = "".join(c if ord(c) < 128 else urllib.parse.quote(c) for c in (p.fragment or ""))
        return urllib.parse.urlunsplit((p.scheme.lower(), host, path, query, frag))
    except Exception:
        return ""


def tr_norm(s: str) -> str:
    s = (s or "").replace("İ", "i").replace("I", "ı").lower()
    s = s.translate(TR_ASCII_MAP)
    s = re.sub(r"\bpolis evi\b", "polisevi", s)
    s = re.sub(r"\bhakim evi\b", "hakimevi", s)
    s = re.sub(r"\bordu evi\b", "orduevi", s)
    s = re.sub(r"\bogretmen evi\b", "ogretmenevi", s)
    s = re.sub(r"\bmisafir evi\b", "misafirhane", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def cekirdek_ad(s: str, il_ad: str) -> str:
    n = tr_norm(s)
    il_n = tr_norm(il_ad)
    n = re.sub(r"\bve aksam sanat okulu\b", "", n)
    n = re.sub(r"\baksam sanat okulu\b", "", n)
    n = re.sub(r"\baso\b", "", n)
    n = re.sub(r"\bsube mudurlugu\b", "", n)
    n = re.sub(r"\bbuyuksehir\b", "", n)
    n = re.sub(r"\bmudurlugu\b", "", n)
    n = re.sub(r"\bmudurluk\b", "", n)
    n = re.sub(r"\bsosyal tesisleri\b", "sosyal tesis", n)
    n = re.sub(r"\bsosyal tesisi\b", "sosyal tesis", n)
    n = re.sub(r"\bmisafirhanesi\b", "misafirhane", n)
    n = re.sub(r"\bkonukevi\b", "misafirhane", n)
    n = re.sub(r"\bsubes[i]?\b", "", n)
    n = re.sub(r"\s+", " ", n).strip()
    if il_n and n.startswith(il_n + " "):
        kalan = n[len(il_n) + 1 :].strip()
        if len(kalan) >= 6:
            return kalan
    return n


def ilce_uyumlu_mu(ilce1: str, ilce2: str) -> bool:
    if not ilce1 or not ilce2:
        return True
    n1, n2 = tr_norm(ilce1), tr_norm(ilce2)
    if n1 in ("merkez", "merkezi") or n2 in ("merkez", "merkezi"):
        return True
    return n1 == n2 or n1 in n2 or n2 in n1


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def ozgul_tesis_sitesi_mi(url: str) -> bool:
    u = ascii_url(url)
    if not u:
        return False
    p = urllib.parse.urlsplit(u)
    host = p.netloc.lower()
    if any(sd in host for sd in SOSYAL_DOMAINLER):
        return False
    if host in GENEL_KOK_HOSTLAR and p.path in ("", "/"):
        return False
    if re.match(r"^(?:www\.)?[a-z0-9-]+\.(?:gov\.tr|meb\.gov\.tr|pol\.tr|tarimorman\.gov\.tr)$", host) and p.path in ("", "/"):
        return False
    return True


def kurum_portali_belirle(kurum: str, slug: str) -> str:
    s = ascii_slug(slug)
    if kurum == "Öğretmenevi" and s:
        return f"https://{s}.meb.gov.tr/"
    if kurum == "Polisevi" and s:
        return f"https://{s}.pol.tr/"
    if kurum == "Hakimevi":
        return "https://dhdb.adalet.gov.tr/"
    if kurum == "DSİ":
        return "https://www.dsi.gov.tr/"
    if kurum == "Orman / Tarım" and s:
        return f"https://{s}.tarimorman.gov.tr/"
    if kurum == "Orduevi / Askerî":
        return "https://www.msb.gov.tr/"
    if kurum == "Ulaştırma / KGM":
        return "https://www.kgm.gov.tr/"
    return ""


def temiz_sorgu_metni(ad: str, ilce: str, il_ad: str) -> str:
    parcalar = [ad.strip()]
    ad_norm = tr_norm(ad)
    if ilce and tr_norm(ilce) not in ad_norm:
        parcalar.append(ilce.strip())
    if il_ad and tr_norm(il_ad) not in ad_norm:
        parcalar.append(il_ad.strip())
    return " ".join(parcalar)


def temiz_google_maps_sorgu(ad: str, ilce: str, il_ad: str) -> str:
    return f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote(temiz_sorgu_metni(ad, ilce, il_ad))}"


def yandex_maps_url(ad: str, ilce: str, il_ad: str, lat: float | None, lng: float | None) -> str:
    if lat is not None and lng is not None:
        return f"https://yandex.com.tr/maps/?ll={lng:.6f},{lat:.6f}&z=17&pt={lng:.6f},{lat:.6f},pm2rdl"
    return f"https://yandex.com.tr/maps/?text={urllib.parse.quote(temiz_sorgu_metni(ad, ilce, il_ad))}"


def kurum_belirle(ad: str, url: str = "") -> str:
    low = tr_norm(ad + " " + url)
    if "ogretmenev" in low or "uygulama otel" in low or "turizm meslek" in low:
        return "Öğretmenevi"
    if "polisev" in low or "polis moral" in low:
        return "Polisevi"
    if "hakimev" in low or "adalet" in low or "cte" in low or "cezaevi" in low:
        return "Hakimevi"
    if "sendika" in low or "memur sen" in low or "kamu sen" in low or "egitim bir sen" in low or "saglik sen" in low:
        return "Sendika"
    if "dsi" in low or "devlet su" in low:
        return "DSİ"
    if "orman" in low or "tarim" in low or "tigem" in low or "tayem" in low or "caykur" in low or "ogm" in low:
        return "Orman / Tarım"
    if "karayol" in low or "kgm" in low or "tcdd" in low or "demiryol" in low or "ptt" in low or "dhmi" in low:
        return "Ulaştırma / KGM"
    if "universite" in low or "fakulte" in low or "konukevi" in low or "uni " in low or "sau " in low or "itu " in low or "odtu" in low or "ege " in low:
        return "Üniversite"
    if "orduev" in low or "askeri" in low or "jandarma" in low or "subay" in low or "astsubay" in low or "gazi evi" in low or "kisla" in low:
        return "Orduevi / Askerî"
    if "maliye" in low or "defterdarl" in low or "vergi" in low or "sgk" in low or "iller bankas" in low or "belediye" in low or "vilayetler" in low:
        return "Maliye / Kurum"
    if "saglik" in low or "hekimev" in low or "hastane" in low:
        return "Sağlık"
    return "Diğer Kamu"


def varsayilan_fiyat(kurum: str) -> str:
    if kurum == "Öğretmenevi":
        return "HMB Tebliğ 2026-1 tabanı 120 TL · 2026 uygulama bandı: MEB/Kamu ~600–1.200 TL"
    if kurum == "Polisevi":
        return "EGM 2026 genel tarifesi: Kamu tek yatak ~735–850 TL · Onaylı misafir ~1.470+ TL"
    if kurum == "Hakimevi":
        return "Adalet Bakanlığı / ATGV 2026 dönemlik sosyal tesis tarifesi"
    if kurum == "DSİ":
        return "DSİ 2026 genel tarifesi: Kamu ~700–850 TL · Sivil ~1.050–1.317 TL bandı"
    if kurum == "Orman / Tarım":
        return "HMB Tebliğ 2026-1 tabanı 120 TL · Kurum personeli ~600–850 TL bandı"
    if kurum == "Orduevi / Askerî":
        return "TSK / MSB 2026 sosyal tesis tarifesi (hak sahibi ve misafir statüsüne göre)"
    if kurum == "Ulaştırma / KGM":
        return "HMB Tebliğ 2026-1 tabanı 120 TL · Kurum 2026 uygulama tarifesi (telefonla teyit)"
    return "HMB Tebliğ 2026-1 asgari 120 TL taban · Kurum 2026 tarifesi (telefonla teyit önerilir)"


def fetch_text(url: str, timeout: int = 20) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; 657bot/1.0)"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", "ignore")


def parse_kamutesisleri(url: str) -> dict | None:
    try:
        html = fetch_text(url)
    except Exception:
        return None

    ld_obj = None
    for block in LD_RE.findall(html):
        try:
            obj = json.loads(block)
        except Exception:
            continue
        t = obj.get("@type")
        types = t if isinstance(t, list) else [t]
        if "LodgingBusiness" in types or "LocalBusiness" in types:
            ld_obj = obj
            break
    if not ld_obj:
        return None

    name = (ld_obj.get("name") or "").strip()
    if not name:
        return None
    addr_obj = ld_obj.get("address") or {}
    il_ad = (addr_obj.get("addressRegion") or "").strip()
    ilce = (addr_obj.get("addressLocality") or "").strip()
    adres = (addr_obj.get("streetAddress") or "").strip()
    tel = (ld_obj.get("telephone") or "").strip()

    agg = ld_obj.get("aggregateRating") or {}
    puan_val = agg.get("ratingValue")
    yorum_val = agg.get("reviewCount")
    puan_str = ""
    if puan_val:
        puan_str = f"{str(puan_val).replace('.', ',')} / 5" + (f" ({yorum_val} değerlendirme)" if yorum_val else "")

    geo = ld_obj.get("geo") or {}
    lat, lng = geo.get("latitude"), geo.get("longitude")
    try:
        lat = float(lat) if lat not in (None, "") else None
        lng = float(lng) if lng not in (None, "") else None
    except Exception:
        lat, lng = None, None

    w_m = WEB_RE1.search(html) or WEB_RE2.search(html)
    web_real = ascii_url(w_m.group(1)) if w_m else ""
    if web_real and any(sd in web_real.lower() for sd in SOSYAL_DOMAINLER):
        web_real = ""

    gm_m = GM_CLASS_RE.search(html) or GM_CLASS_RE2.search(html) or GM_ANY_PLACE_RE.search(html)
    gm_real = ascii_url(gm_m.group(1)) if gm_m else ""
    if gm_real and not gm_real.startswith(("https://www.google.com/maps/", "https://maps.google.com/")):
        gm_real = ""

    if (lat is None or lng is None) and gm_real:
        cm = LATLNG_AT_RE.search(gm_real)
        if cm:
            lat, lng = float(cm.group(1)), float(cm.group(2))

    return {
        "ad": name,
        "il_ad": il_ad,
        "ilce": ilce,
        "adres": adres,
        "telefon": tel,
        "puan": puan_str,
        "lat": lat,
        "lng": lng,
        "web": web_real,
        "googleMaps": gm_real,
        "url": url,
    }


def fetch_meb_resmi() -> list[dict]:
    """MEB E-Destek sayfasındaki 526 resmî öğretmenevini parse eder."""
    out: list[dict] = []
    try:
        body = fetch_text(MEB_LISTE_URL, timeout=25)
    except Exception as e:
        print(f"MEB listesi alınamadı: {e}")
        return out

    rows = re.findall(r"<tr[^>]*>(.*?)</tr>", body, re.S | re.I)
    for r in rows:
        cells = [re.sub(r"\s+", " ", htmllib.unescape(re.sub(r"<[^>]+>", " ", c))).strip() for c in re.findall(r"<t[hd][^>]*>(.*?)</t[hd]>", r, re.S | re.I)]
        if len(cells) >= 5 and cells[0].isdigit():
            il_ad = "Kahramanmaraş" if cells[1] == "K.Maraş" else cells[1]
            ilce = "" if cells[2] == "Merkez" else cells[2]
            ad = cells[3].replace("Okuluı", "Okulu").replace("EceabatSabancı", "Eceabat Sabancı").strip()
            if ilce and tr_norm(ad) == "ogretmenevi ve aksam sanat okulu":
                ad = f"{ilce} {ad}"
            elif not ilce and tr_norm(ad) == "ogretmenevi ve aksam sanat okulu":
                ad = f"{il_ad} {ad}"
            tel = cells[4]
            out.append({"il_ad": il_ad, "ilce": ilce, "ad": ad, "telefon": tel})
    return out


def tel_parcalar(t: str) -> set[str]:
    digits = re.findall(r"\d{7,}", re.sub(r"[\s().-]+", "", t or ""))
    return {d[-7:] for d in digits if len(d) >= 7}


def kesin_eslesir_mi(a: dict, b: dict, il_ad: str) -> bool:
    a_norm, b_norm = tr_norm(a["ad"]), tr_norm(b["ad"])
    if a_norm == b_norm:
        return ilce_uyumlu_mu(a.get("ilce", ""), b.get("ilce", ""))

    a_cek, b_cek = cekirdek_ad(a["ad"], il_ad), cekirdek_ad(b["ad"], il_ad)
    a_ilce, b_ilce = a.get("ilce", ""), b.get("ilce", "")
    a_kurum = a.get("kurum") or kurum_belirle(a["ad"])
    b_kurum = b.get("kurum") or kurum_belirle(b["ad"])

    # Çekirdek ad birebir aynıysa (ilçe de uyumluysa, örn. ikisinde de ilçe yoksa il merkezidir;
    # "konya polisevi" vs "eregli polisevi" durumunda b_cek="eregli polisevi" olduğu için eşleşmez!)
    if a_cek == b_cek and len(a_cek) >= 6 and ilce_uyumlu_mu(a_ilce, b_ilce):
        if a_cek not in GENEL_CEKIRDEK or (tr_norm(il_ad) in a_norm and tr_norm(il_ad) in b_norm):
            return True

    # Telefon son 7 hane + aynı kurum + ilçe uyumu (genel ilçe çarpışmasını engeller)
    t1, t2 = tel_parcalar(a.get("telefon", "")), tel_parcalar(b.get("telefon", ""))
    if t1 and t2 and (t1 & t2) and a_kurum == b_kurum and ilce_uyumlu_mu(a_ilce, b_ilce):
        return True

    return False


def kayit_birlestir(hedef: dict, kaynak: dict) -> None:
    if not hedef.get("ilce") and kaynak.get("ilce"):
        hedef["ilce"] = kaynak["ilce"]
    if not hedef.get("telefon") and kaynak.get("telefon"):
        hedef["telefon"] = kaynak["telefon"]
    if (not hedef.get("adres") or len(hedef["adres"]) < 12) and kaynak.get("adres") and len(kaynak["adres"]) >= 8:
        hedef["adres"] = kaynak["adres"]
    if kaynak.get("puan") and ("Google Maps canlı" in (hedef.get("puan") or "") or not hedef.get("puan")):
        hedef["puan"] = kaynak["puan"]
    if ozgul_tesis_sitesi_mi(kaynak.get("web", "")) and not ozgul_tesis_sitesi_mi(hedef.get("web", "")):
        hedef["web"] = ascii_url(kaynak["web"])

    k_gm = ascii_url(kaynak.get("googleMaps") or "")
    h_gm = ascii_url(hedef.get("googleMaps") or "")
    if "/maps/place/" in k_gm and "/maps/place/" not in h_gm:
        hedef["googleMaps"] = k_gm
        hedef["haritaDogrulandi"] = True
    if kaynak.get("lat") and kaynak.get("lng") and not (hedef.get("lat") and hedef.get("lng")):
        hedef["lat"] = float(kaynak["lat"])
        hedef["lng"] = float(kaynak["lng"])
        if "/maps/place/" not in (hedef.get("googleMaps") or ""):
            hedef["googleMaps"] = f"https://www.google.com/maps/search/?api=1&query={hedef['lat']:.6f},{hedef['lng']:.6f}"
        hedef["haritaDogrulandi"] = True

    if not hedef.get("kaynak") and kaynak.get("url"):
        hedef["kaynak"] = ascii_url(kaynak["url"])


def photon_sorgu(q: str, limit: int = 10) -> list[dict]:
    u = f"{PHOTON_URL}?limit={limit}&bbox=25.6,35.8,44.9,42.2&q={urllib.parse.quote(q)}"
    for attempt in range(3):
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "657astro-misafirhane/1.0"})
            with urllib.request.urlopen(req, timeout=12) as r:
                return json.loads(r.read().decode("utf-8", "ignore")).get("features", [])
        except Exception as e:
            if "429" in str(e) or "503" in str(e):
                time.sleep(1.5 * (attempt + 1))
                continue
            return []
    return []


def photon_kesif_ve_geokod(veri: dict, koord_map: dict[str, dict]) -> tuple[int, int]:
    """
    1) Eksik koordinatlı mevcut tesisler için Photon geocoding yapar (il merkezi <= 140 km ve isim örtüşmesi şartıyla).
    2) Türkiye geneli anahtar kelimelerle Photon'daki eksik kamu tesislerini keşfeder.
    """
    eklenen_osm = 0
    geokodlanan = 0

    # A) Keşif: kapsamlı kamu tesisi anahtar kelimeleri + 81 il hedefli sorgular
    kamu_desen = re.compile(
        r"\b(ogretmenevi|polisevi|polis moral|hakimevi|orduevi|askeri gazino|misafirhane|misafirhanesi|konukevi|uygulama oteli|sosyal tesisleri|sosyal tesisi)\b",
        re.I,
    )
    ozel_desen = re.compile(
        r"\b(pansiyon|apart|bungalov|butik|rezidans|villa|tatil koyu|ogrenci|kiz konukevi|erkek konukevi|lisansustu|vakif konukevi)\b",
        re.I,
    )
    sokak_son_desen = re.compile(r"\b(sokak|sokagi|cadde|caddesi|bulvari|kavsagi|yolu|mahallesi|bloku|blogu|blok)\b", re.I)

    kesif_sorgulari: list[tuple[str, dict | None]] = [
        ("Polisevi", None),
        ("Hakimevi", None),
        ("Orduevi", None),
        ("Öğretmenevi", None),
        ("DSİ Misafirhanesi", None),
        ("Karayolları Misafirhanesi", None),
        ("Orman Misafirhanesi", None),
        ("TCDD Misafirhanesi", None),
        ("Üniversite Konukevi", None),
        ("Uygulama Oteli", None),
        ("Belediye Misafirhanesi", None),
        ("TEİAŞ Misafirhanesi", None),
        ("DHMİ Misafirhanesi", None),
        ("TKİ Misafirhanesi", None),
    ]
    for il in veri["iller"]:
        for kw in ("öğretmenevi", "polisevi", "misafirhanesi", "orduevi", "konukevi", "uygulama oteli"):
            kesif_sorgulari.append((f"{il['ad']} {kw}", il))

    il_list_koord = [k for k in koord_map.values()]

    def il_bul_koord(lat: float, lng: float, state: str, city: str) -> tuple[dict | None, str]:
        # Önce şehir/il adıyla ara
        for aday in (state, city):
            k = tr_norm(aday)
            if k in koord_map:
                # Haversine mesafe teyidi
                km = koord_map[k]
                if haversine_km(lat, lng, km["latitude"], km["longitude"]) <= 160:
                    return km, ""
        # En yakın il merkezini bul
        en_yakin = min(il_list_koord, key=lambda x: haversine_km(lat, lng, x["latitude"], x["longitude"]))
        if haversine_km(lat, lng, en_yakin["latitude"], en_yakin["longitude"]) <= 140:
            # En yakın ilçeyi bul
            en_town = ""
            if en_yakin.get("towns"):
                t_best = min(en_yakin["towns"], key=lambda tw: haversine_km(lat, lng, tw["latitude"], tw["longitude"]))
                if haversine_km(lat, lng, t_best["latitude"], t_best["longitude"]) <= 35:
                    en_town = t_best["name"]
            return en_yakin, en_town
        return None, ""

    plaka_map = {tr_norm(il["ad"]): il for il in veri["iller"]}
    adaylar: list[dict] = []
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = {ex.submit(photon_sorgu, q, 20 if hedef_il is None else 12): (q, hedef_il) for q, hedef_il in kesif_sorgulari}
        for fut in as_completed(futs):
            q, hedef_il = futs[fut]
            feats = fut.result()
            for ft in feats:
                props = ft.get("properties") or {}
                coords = (ft.get("geometry") or {}).get("coordinates") or []
                if len(coords) != 2:
                    continue
                lng, lat = float(coords[0]), float(coords[1])
                ad = (props.get("name") or "").strip()
                if not ad or len(ad) < 6:
                    continue
                ad_n = tr_norm(ad)
                if not kamu_desen.search(ad_n) or ozel_desen.search(ad_n) or sokak_son_desen.search(ad_n):
                    continue
                if re.match(r"^(?:\d+\.?\s*numarali\s+)?konukevi[-\s]*\d*$|^\d+\.?\s*konukevi$", ad_n):
                    continue
                # "Misafirhanesi" gibi özel ad içermeyen tek kelimelik jenerik kayıtları ele
                if ad_n in ("misafirhane", "konukevi", "sosyal tesis", "uygulama oteli"):
                    continue
                osm_key = str(props.get("osm_key") or "").lower()
                osm_val = str(props.get("osm_value") or "").lower()
                if osm_key == "highway" or osm_val in ("bus_stop", "platform", "halt", "tram_stop", "station", "subway_entrance", "residential", "tertiary", "secondary", "primary"):
                    continue
                if "durag" in ad_n or "otobus" in ad_n:
                    continue

                km, yakin_ilce = il_bul_koord(lat, lng, props.get("state") or "", props.get("city") or "")
                if not km:
                    continue
                il_hedef = plaka_map.get(tr_norm(km["name"]))
                if not il_hedef:
                    continue

                ilce = (props.get("county") or props.get("district") or props.get("city") or yakin_ilce or "").strip()
                if tr_norm(ilce) == tr_norm(il_hedef["ad"]):
                    ilce = yakin_ilce or ""
                sokak = " ".join(x for x in [props.get("street"), props.get("housenumber")] if x).strip()
                adres = ", ".join(x for x in [sokak, ilce, il_hedef["ad"]] if x)
                adaylar.append({"il": il_hedef, "ad": ad, "ilce": ilce, "adres": adres, "lat": lat, "lng": lng})

    # Keşif adaylarını veri setiyle birleştir
    for a in adaylar:
        il = a["il"]
        mevcut_mu = None
        for m in il["tesisler"]:
            if kesin_eslesir_mi(m, a, il["ad"]) or (
                m.get("lat") and m.get("lng") and haversine_km(a["lat"], a["lng"], float(m["lat"]), float(m["lng"])) < 0.08
                and kurum_belirle(m["ad"]) == kurum_belirle(a["ad"])
            ):
                mevcut_mu = m
                break
        if mevcut_mu:
            if not (mevcut_mu.get("lat") and mevcut_mu.get("lng")):
                mevcut_mu["lat"] = round(a["lat"], 6)
                mevcut_mu["lng"] = round(a["lng"], 6)
                mevcut_mu["haritaDogrulandi"] = True
                if "/maps/place/" not in (mevcut_mu.get("googleMaps") or ""):
                    mevcut_mu["googleMaps"] = f"https://www.google.com/maps/search/?api=1&query={a['lat']:.6f},{a['lng']:.6f}"
                geokodlanan += 1
        else:
            kurum = kurum_belirle(a["ad"])
            kurum_web = kurum_portali_belirle(kurum, il["slug"])
            gmaps = f"https://www.google.com/maps/search/?api=1&query={a['lat']:.6f},{a['lng']:.6f}"
            il["tesisler"].append(
                {
                    "ad": a["ad"],
                    "kurum": kurum,
                    "ilce": a["ilce"],
                    "adres": a["adres"],
                    "telefon": "",
                    "web": "",
                    "kurumWeb": kurum_web,
                    "sosyal": "",
                    "fiyat": varsayilan_fiyat(kurum),
                    "puan": "Google Maps canlı puanı görüntüle",
                    "googleMaps": gmaps,
                    "yandexMaps": yandex_maps_url(a["ad"], a["ilce"], il["ad"], a["lat"], a["lng"]),
                    "haritaDogrulandi": True,
                    "lat": round(a["lat"], 6),
                    "lng": round(a["lng"], 6),
                    "kaynak": "https://www.openstreetmap.org/",
                    "dogrulama": "osm-kesif",
                }
            )
            eklenen_osm += 1

    # B) Koordinatsız kalan mevcut tesisler için hedefli Photon geocoding
    eksikler = [
        (il, t)
        for il in veri["iller"]
        for t in il["tesisler"]
        if not (t.get("lat") and t.get("lng"))
    ]

    def geokod_et(il_t: tuple[dict, dict]) -> tuple[dict, dict, float, float] | None:
        il, t = il_t
        km = koord_map.get(tr_norm(il["ad"]))
        if not km:
            return None
        q = temiz_sorgu_metni(t["ad"], t.get("ilce", ""), il["ad"])
        feats = photon_sorgu(q, limit=5)
        t_tok = {w for w in cekirdek_ad(t["ad"], il["ad"]).split() if len(w) >= 4}
        if not t_tok:
            t_tok = {w for w in tr_norm(t["ad"]).split() if len(w) >= 4}
        for ft in feats:
            props = ft.get("properties") or {}
            coords = (ft.get("geometry") or {}).get("coordinates") or []
            if len(coords) != 2:
                continue
            lng, lat = float(coords[0]), float(coords[1])
            dist = haversine_km(lat, lng, km["latitude"], km["longitude"])
            if dist > 140:
                continue
            ad_p = tr_norm(props.get("name") or "")
            if "durag" in ad_p or "otobus" in ad_p:
                continue
            p_tok = {w for w in ad_p.split() if len(w) >= 4}
            if t_tok and p_tok and len(t_tok & p_tok) >= max(1, min(2, len(t_tok))):
                return il, t, lat, lng
        return None

    with ThreadPoolExecutor(max_workers=6) as ex:
        for res in ex.map(geokod_et, eksikler):
            if res:
                il, t, lat, lng = res
                t["lat"] = round(lat, 6)
                t["lng"] = round(lng, 6)
                t["haritaDogrulandi"] = True
                if "/maps/place/" not in (t.get("googleMaps") or ""):
                    t["googleMaps"] = f"https://www.google.com/maps/search/?api=1&query={lat:.6f},{lng:.6f}"
                geokodlanan += 1

    return eklenen_osm, geokodlanan


def temizle_kayit(t: dict, il: dict) -> dict:
    kurum = t.get("kurum") or kurum_belirle(t.get("ad", ""), t.get("kaynak", ""))
    web_mevcut = ascii_url(t.get("web", ""))
    gercek_web = web_mevcut if ozgul_tesis_sitesi_mi(web_mevcut) else ""

    # ATGV doğrudan resmî hakimevi siteleri
    ad_n = tr_norm(t.get("ad", ""))
    for anahtar, url in ATGV_OZEL.items():
        if anahtar in ad_n and not gercek_web:
            gercek_web = url

    kurum_web = ascii_url(t.get("kurumWeb", ""))
    if not kurum_web:
        kurum_web = kurum_portali_belirle(kurum, il["slug"])
        if web_mevcut and not ozgul_tesis_sitesi_mi(web_mevcut):
            host = urllib.parse.urlsplit(web_mevcut).netloc.lower()
            if not re.match(r"^(?:www\.)?[a-z0-9-]+\.gov\.tr$", host):
                kurum_web = web_mevcut

    lat, lng = t.get("lat"), t.get("lng")
    gm = ascii_url(t.get("googleMaps") or "")
    harita_dogrulandi = bool("/maps/place/" in gm or (lat and lng))
    if not gm or ("maps/search" in gm and not (lat and lng)):
        if lat and lng:
            gm = f"https://www.google.com/maps/search/?api=1&query={float(lat):.6f},{float(lng):.6f}"
            harita_dogrulandi = True
        else:
            gm = temiz_google_maps_sorgu(t.get("ad", ""), t.get("ilce", ""), il["ad"])

    ym = yandex_maps_url(t.get("ad", ""), t.get("ilce", ""), il["ad"], float(lat) if lat else None, float(lng) if lng else None)

    out = {
        "ad": t["ad"],
        "kurum": kurum,
        "ilce": t.get("ilce", ""),
        "adres": t.get("adres", ""),
        "telefon": t.get("telefon", ""),
        "web": gercek_web,
        "kurumWeb": "" if gercek_web == kurum_web else kurum_web,
        "sosyal": ascii_url(t.get("sosyal", "")) if t.get("sosyal") else "",
        "fiyat": t.get("fiyat") or varsayilan_fiyat(kurum),
        "puan": t.get("puan") or "Google Maps canlı puanı görüntüle",
        "googleMaps": gm,
        "yandexMaps": ym,
        "haritaDogrulandi": harita_dogrulandi,
        "kaynak": ascii_url(t.get("kaynak", "")) or t.get("kaynak", ""),
        "dogrulama": t.get("dogrulama", "rehber-kayit"),
    }
    if lat and lng:
        out["lat"] = round(float(lat), 6)
        out["lng"] = round(float(lng), 6)
    return out


def main() -> None:
    veri = json.loads(HEDEF_PATH.read_text(encoding="utf-8"))
    koord_raw = json.loads(KOORD_PATH.read_text(encoding="utf-8"))
    koord_map = {tr_norm(x["name"]): x for x in koord_raw}

    slug_to_il = {x["slug"]: x for x in veri["iller"]}
    norm_to_il = {tr_norm(x["ad"]): x for x in veri["iller"]}

    # 1. Yanlış il (Ağrı -> Aksaray) ve kırık PDF parçalarını ("ve Uygulama Birimi Misafirhanesi") temizle
    tasinan = 0
    for il in veri["iller"]:
        kalacak = []
        for t in il["tesisler"]:
            ad = (t.get("ad") or "").strip()
            # Kırık PDF parçası (ör. Sakarya'da Akyazı Öğretmenevi'nin devam satırı tel: 418 14 96)
            if ad == "ve Uygulama Birimi Misafirhanesi":
                continue
            ilk_kelime = tr_norm(ad.split()[0]) if ad else ""
            hedef_il = norm_to_il.get(ilk_kelime)
            if (
                hedef_il
                and hedef_il["plaka"] != il["plaka"]
                and ilk_kelime not in ("aydin", "denizli", "fatih", "kemal", "bolu")
                and ilk_kelime in tr_norm(t.get("adres", ""))
                and tr_norm(il["ad"]) not in tr_norm(t.get("adres", ""))
            ):
                hedef_il["tesisler"].append(t)
                tasinan += 1
            else:
                kalacak.append(t)
        il["tesisler"] = kalacak
    print(f"Adım 1 -> Yanlış ilden {tasinan} kayıt taşındı; kırık PDF satırı temizlendi.")

    # 2. kamutesisleri.com (1.476 sayfa)
    urls: list[str] = []
    for sm in SITEMAPS:
        xml = fetch_text(sm)
        urls.extend(re.findall(r"<loc>([^<]+)</loc>", xml))
    urls = sorted(set(urls))
    print(f"Adım 2 -> kamutesisleri.com sitemap'inden {len(urls)} sayfa paralel taranıyor...")

    kt_sonuclar: list[dict] = []
    with ThreadPoolExecutor(max_workers=24) as ex:
        for res in ex.map(parse_kamutesisleri, urls):
            if res:
                kt_sonuclar.append(res)

    kt_eklenen = 0
    kt_zenginlesen = 0
    for item in kt_sonuclar:
        path_parts = urllib.parse.urlparse(item["url"]).path.strip("/").split("/")
        il = slug_to_il.get(path_parts[0]) if path_parts else None
        if not il and item["il_ad"]:
            il = norm_to_il.get(tr_norm(item["il_ad"]))
        if not il:
            continue

        item["kurum"] = kurum_belirle(item["ad"], item["url"])
        eslesen = next((m for m in il["tesisler"] if kesin_eslesir_mi(m, item, il["ad"])), None)
        if eslesen:
            kayit_birlestir(eslesen, item)
            kt_zenginlesen += 1
        else:
            kurum = item["kurum"]
            gmaps = item.get("googleMaps") or (
                f"https://www.google.com/maps/search/?api=1&query={item['lat']:.6f},{item['lng']:.6f}"
                if item.get("lat") and item.get("lng")
                else temiz_google_maps_sorgu(item["ad"], item["ilce"], il["ad"])
            )
            il["tesisler"].append(
                {
                    "ad": item["ad"],
                    "kurum": kurum,
                    "ilce": item["ilce"],
                    "adres": item["adres"] or f"{item['ilce']} / {item['ad']}".strip(" /"),
                    "telefon": item["telefon"],
                    "web": item.get("web", ""),
                    "kurumWeb": kurum_portali_belirle(kurum, il["slug"]),
                    "sosyal": "",
                    "fiyat": varsayilan_fiyat(kurum),
                    "puan": item["puan"] or "Google Maps canlı puanı görüntüle",
                    "googleMaps": gmaps,
                    "haritaDogrulandi": bool("/maps/place/" in gmaps or (item.get("lat") and item.get("lng"))),
                    "lat": item.get("lat"),
                    "lng": item.get("lng"),
                    "kaynak": item["url"],
                    "dogrulama": "kamutesisleri",
                }
            )
            kt_eklenen += 1
    print(f"Adım 2 tamamlandı -> {len(kt_sonuclar)}/{len(urls)} sayfa · +{kt_eklenen} yeni · {kt_zenginlesen} eşleşen zenginleştirildi.")

    # 3. MEB Resmî E-Destek (526 öğretmenevi)
    meb_liste = fetch_meb_resmi()
    meb_eklenen = 0
    meb_eslesen = 0
    for m in meb_liste:
        il = norm_to_il.get(tr_norm(m["il_ad"]))
        if not il:
            continue
        m_rec = {"ad": m["ad"], "ilce": m["ilce"], "telefon": m["telefon"], "kurum": "Öğretmenevi"}
        eslesen = next((x for x in il["tesisler"] if kesin_eslesir_mi(x, m_rec, il["ad"])), None)
        if eslesen:
            if not eslesen.get("ilce") and m["ilce"]:
                eslesen["ilce"] = m["ilce"]
            if not eslesen.get("telefon") and m["telefon"]:
                eslesen["telefon"] = m["telefon"]
            meb_eslesen += 1
        else:
            il["tesisler"].append(
                {
                    "ad": m["ad"],
                    "kurum": "Öğretmenevi",
                    "ilce": m["ilce"],
                    "adres": f"{m['ilce']} / {il['ad']}".strip(" /"),
                    "telefon": m["telefon"],
                    "web": "",
                    "kurumWeb": kurum_portali_belirle("Öğretmenevi", il["slug"]),
                    "sosyal": "",
                    "fiyat": varsayilan_fiyat("Öğretmenevi"),
                    "puan": "Google Maps canlı puanı görüntüle",
                    "googleMaps": temiz_google_maps_sorgu(m["ad"], m["ilce"], il["ad"]),
                    "haritaDogrulandi": False,
                    "kaynak": MEB_LISTE_URL,
                    "dogrulama": "meb-resmi",
                }
            )
            meb_eklenen += 1
    print(f"Adım 3 (MEB E-Destek {len(meb_liste)} kayıt) -> {meb_eslesen} teyit edildi, +{meb_eklenen} eksik eklendi.")

    # 4. OpenStreetMap Photon keşfi + eksik koordinat geocoding
    osm_eklenen, geokodlanan = photon_kesif_ve_geokod(veri, koord_map)
    print(f"Adım 4 (OSM Photon) -> +{osm_eklenen} eksik kamu tesisi eklendi, {geokodlanan} tesise koordinat bulundu.")

    # 5. Son tekilleştirme, ASCII normalizasyon ve metrik hesaplama
    toplam_web = 0
    toplam_kurum_web = 0
    toplam_harita = 0
    non_ascii = 0

    for il in veri["iller"]:
        tekil: list[dict] = []
        for raw in il["tesisler"]:
            temiz = temizle_kayit(raw, il)
            bulunan = next((ex for ex in tekil if kesin_eslesir_mi(ex, temiz, il["ad"])), None)
            if bulunan:
                oncelik = {"dogrulandi": 4, "resmi-portal": 3, "meb-resmi": 2, "kamutesisleri": 1, "osm-kesif": 1, "rehber-kayit": 0}
                if oncelik.get(temiz["dogrulama"], 0) > oncelik.get(bulunan["dogrulama"], 0):
                    kayit_birlestir(temiz, bulunan)
                    tekil[tekil.index(bulunan)] = temizle_kayit(temiz, il)
                else:
                    kayit_birlestir(bulunan, temiz)
                    tekil[tekil.index(bulunan)] = temizle_kayit(bulunan, il)
            else:
                tekil.append(temiz)

        il["tesisler"] = tekil
        il["tesisSayisi"] = len(tekil)
        il["dogrulanmisSayisi"] = sum(1 for x in tekil if x.get("web") or x.get("haritaDogrulandi"))

        for x in tekil:
            if x.get("web"):
                toplam_web += 1
            if x.get("kurumWeb"):
                toplam_kurum_web += 1
            if x.get("haritaDogrulandi"):
                toplam_harita += 1
            for field in ("web", "kurumWeb", "googleMaps", "yandexMaps", "sosyal", "kaynak"):
                if any(ord(ch) > 127 for ch in (x.get(field) or "")):
                    non_ascii += 1

    veri["guncellemeTarihi"] = date.today().isoformat()
    veri["toplamTesis"] = sum(x["tesisSayisi"] for x in veri["iller"])
    veri["toplamWeb"] = toplam_web
    veri["toplamHarita"] = toplam_harita
    HEDEF_PATH.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(
        f"SONUÇ -> {veri['toplamIl']} il · {veri['toplamTesis']} toplam tesis · "
        f"Tesis web sitesi: {toplam_web} · Bağlı kurum portalı: {toplam_kurum_web} · "
        f"Doğrulanmış harita konumu: {toplam_harita} · Bozuk/Non-ASCII URL: {non_ascii}"
    )


if __name__ == "__main__":
    main()
