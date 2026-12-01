"""
Türkiye 81 İl Kamu Misafirhaneleri URL & Harita Doğrulama ve Zenginleştirme Betiği:
1. Bozuk PDF kırıntısı ("Adresi:", "Telefon:", "Merkez <il>"), restoran/kafe parazitleri ve
   il içi mükerrer kayıtları temizler; genel adları ilçeyle netleştirir.
2. Tüm tesis `web` adreslerinden spam/3. taraf dizinleri ve 404/NXDOMAIN bozuk bağlantıları
   temizler; doğrulanmış resmî kurum URL'lerini (`web` / `kurumWeb`) atar.
3. 405 adet bozuk `/maps/place/` Google Maps URL'sini (data= olmayanlar, /maps/place/@lat,lng,
   0x0:0x0 CID'liler) doğrudan açılan Google Maps koordinat/sorgu ve Yandex Maps bağlantılarına
   çevirir; koordinatsız tesisler için zaman bütçeli Photon doğrulaması uygular.
4. Tüm URL'lerin %100 saf ASCII ve HTTP/HTTPS uyumlu kalmasını garanti eder.

Kullanım: python scripts/misafirhane-baglanti-dogrula.py
"""
from __future__ import annotations

import json
import math
import re
import socket
import ssl
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEDEF_PATH = ROOT / "src" / "data" / "kamu-misafirhaneleri.json"
KOORD_PATH = ROOT / "src" / "data" / "il-ilce-koordinat.json"
PHOTON_URL = "https://photon.komoot.io/api/"

TR_ASCII_MAP = str.maketrans("çğıöşüâîûÇĞİÖŞÜÂÎÛ", "cgiosuaiucgiosuaiu")

SPAM_VE_SOSYAL_HOSTLAR = (
    "firmasec.com",
    "tikla.com.tr",
    "polisevi.net",
    "ogretmenevine.com",
    "business.site",
    "eatbu.com",
    "tr.gg",
    "karasoft.gen.tr",
    "kamutesisleri.com",
    "kamumisafirhaneleri.org",
    "instagram.com",
    "facebook.com",
    "twitter.com",
    "x.com",
    "youtube.com",
)
SOSYAL_HOSTLAR = ("instagram.com", "facebook.com", "twitter.com", "x.com", "youtube.com")

# Teyitli URL düzeltmeleri (eski bozuk -> gerçek çalışan adres)
BILINEN_WEB_DUZELTME = {
    "sakaryaobm.ogm.gov.tr": "https://www.ogm.gov.tr/sakaryaobm",
    "www.ebskonukevi.com.tr": "https://www.ebskonukevi.com/",
    "ebskonukevi.com.tr": "https://www.ebskonukevi.com/",
    "kocaeli.pol.tr/kocaeli-polis-sosyal-tesisleri": "https://www.kocaeli.pol.tr/",
    "balikesir.csb.gov.tr/misafirhane-i-7126": "https://balikesir.csb.gov.tr/",
    "gaziantep.csb.gov.tr/misafirhanemiz-i-80179": "https://gaziantep.csb.gov.tr/",
    "kasaotml.meb.k12.tr/icerikler/kasuygulamaoteli_13834631.html": "https://kasaotml.meb.k12.tr/",
    "hitit.edu.tr/tr/uygulamaoteli": "https://www.hitit.edu.tr/",
    "ikis.gazi.edu.tr/view/page/223468": "https://gazi.edu.tr/",
}

SILINECEK_WEB_HOSTLARI = {
    "ardahanogretmenevi.com.tr",
    "denizlicikpem.adalet.gov.tr",
    "marmarisuygulamaoteli.mu.edu.tr",
    "www.saydes.com.tr",
    "saydes.com.tr",
    "beyazev.hacettepe.edu.tr",
    "bolge16.dsi.gov.tr",
    "gm.izmirvdb.gov.tr",
    "sote.cbu.edu.tr",
    "otel.gaziantep.edu.tr",
    "www.sayistay.gov.tr",
    "sayistay.gov.tr",
}

GECERLI_GMAPS_CID_RE = re.compile(
    r"/maps/place/[^@].*data=.*1s0x[1-9a-f][0-9a-f]*:0x[1-9a-f][0-9a-f]*", re.I
)

# Kurumsal ana portal / üniversite / KİT adres sözlüğü (tr_norm anahtar -> URL)
KURUMSAL_URL_KURALLARI: list[tuple[str, str]] = [
    ("dhm", "https://www.dhmi.gov.tr/"),
    ("devlet hava meydan", "https://www.dhmi.gov.tr/"),
    ("teias", "https://www.teias.gov.tr/"),
    ("tedas", "https://www.tedas.gov.tr/"),
    ("euas", "https://www.euas.gov.tr/"),
    ("tcdd", "https://www.tcdd.gov.tr/"),
    ("turasas", "https://www.turasas.gov.tr/"),
    ("tuvasas", "https://www.turasas.gov.tr/"),
    ("tulomsas", "https://www.turasas.gov.tr/"),
    ("tudemsas", "https://www.turasas.gov.tr/"),
    ("tpao", "https://www.tpao.gov.tr/"),
    ("botas", "https://www.botas.gov.tr/"),
    ("ptt", "https://www.ptt.gov.tr/"),
    ("tmo", "https://www.tmo.gov.tr/"),
    ("tigem", "https://www.tigem.gov.tr/"),
    ("caykur", "https://www.caykur.gov.tr/"),
    ("eti maden", "https://www.etimaden.gov.tr/"),
    ("mke", "https://www.mke.gov.tr/"),
    ("seker fabrikasi", "https://www.turkseker.gov.tr/"),
    ("turkseker", "https://www.turkseker.gov.tr/"),
    ("iller bankasi", "https://www.ilbank.gov.tr/"),
    ("ilbank", "https://www.ilbank.gov.tr/"),
    ("sgk", "https://www.sgk.gov.tr/"),
    ("sosyal guvenlik", "https://www.sgk.gov.tr/"),
    ("karayollari", "https://www.kgm.gov.tr/"),
    ("dsi", "https://www.dsi.gov.tr/"),
    ("orman", "https://www.ogm.gov.tr/"),
    ("meteoroloji", "https://www.mgm.gov.tr/"),
    ("diyanet", "https://www.diyanet.gov.tr/"),
    ("ilksan", "https://www.ilksan.gov.tr/"),
    ("ziraat bankasi", "https://www.ziraatbank.com.tr/"),
    ("halkbank", "https://www.halkbank.com.tr/"),
    ("turk telekom", "https://www.turktelekom.com.tr/"),
    ("tubitak", "https://www.tubitak.gov.tr/"),
    ("tse", "https://www.tse.org.tr/"),
    ("turk standartlari", "https://www.tse.org.tr/"),
    ("trt", "https://www.trt.net.tr/"),
    ("tsof", "https://www.tsof.org.tr/"),
    ("vilayetler evi", "https://www.vilayetler.gov.tr/"),
    ("icisleri", "https://www.icisleri.gov.tr/"),
    ("nufus genel", "https://www.nvi.gov.tr/"),
    ("tapu kadastro", "https://www.tkgm.gov.tr/"),
    ("hazine ve maliye", "https://www.hmb.gov.tr/"),
    ("defterdarli", "https://www.hmb.gov.tr/"),
    ("maliye misafir", "https://www.hmb.gov.tr/"),
    ("calisma ve sosyal guvenlik", "https://www.csgb.gov.tr/"),
    ("gumruk", "https://www.ticaret.gov.tr/"),
    ("ticaret bolge", "https://www.ticaret.gov.tr/"),
    ("cevre ve sehircilik", "https://www.csb.gov.tr/"),
    ("bayindirlik", "https://www.csb.gov.tr/"),
    ("tarim", "https://www.tarimorman.gov.tr/"),
    ("gida ve yem", "https://www.tarimorman.gov.tr/"),
    ("shcek", "https://www.aile.gov.tr/"),
    ("aile ve sosyal", "https://www.aile.gov.tr/"),
    ("genclik hizmetleri", "https://www.gsb.gov.tr/"),
    ("genclik kampi", "https://www.gsb.gov.tr/"),
    ("adliye", "https://www.adalet.gov.tr/"),
    ("cezaevi", "https://cte.adalet.gov.tr/"),
    ("ceza infaz", "https://cte.adalet.gov.tr/"),
    ("jandarma", "https://www.jandarma.gov.tr/"),
    ("orduevi", "https://www.msb.gov.tr/"),
    ("ozel egitim merkezi", "https://www.msb.gov.tr/"),
    ("kis egitim merkezi", "https://www.msb.gov.tr/"),
    ("kis sporlari egitim", "https://www.msb.gov.tr/"),
    ("deniz harp", "https://www.msb.gov.tr/"),
    ("msb sivil", "https://www.msb.gov.tr/"),
    ("havacilar kampi", "https://www.msb.gov.tr/"),
    ("deniz kampi", "https://www.msb.gov.tr/"),
    ("polisevi", "https://www.egm.gov.tr/"),
    ("polis evi", "https://www.egm.gov.tr/"),
    ("saglik mudurlugu", "https://www.saglik.gov.tr/"),
    ("sehir hastanesi", "https://www.saglik.gov.tr/"),
    ("hekimevi", "https://www.saglik.gov.tr/"),
    ("otelcilik", "https://www.meb.gov.tr/"),
    ("otelc turizm", "https://www.meb.gov.tr/"),
    ("ogretmen", "https://www.meb.gov.tr/"),
    ("yol is", "https://www.yol-is.org.tr/"),
    ("maden iscileri", "https://www.turkmadenis.org.tr/"),
    ("tes is", "https://www.tes-is.org.tr/"),
    ("petrol is", "https://www.petrol-is.org.tr/"),
    ("celik is", "https://www.ozcelikis.org/"),
    ("ibb ", "https://tesislerimiz.ibb.istanbul/"),
]

UNIVERSITE_URL_HARITASI: list[tuple[str, str]] = [
    ("hacettepe", "https://www.hacettepe.edu.tr/"),
    ("orta dogu teknik", "https://www.metu.edu.tr/"),
    ("odtu", "https://www.metu.edu.tr/"),
    ("ankara universitesi", "https://www.ankara.edu.tr/"),
    ("yildirim beyazit", "https://www.aybu.edu.tr/"),
    ("haci bayram veli", "https://www.hacibayram.edu.tr/"),
    ("anadolu universitesi", "https://www.anadolu.edu.tr/"),
    ("akdeniz universitesi", "https://www.akdeniz.edu.tr/"),
    ("uludag universitesi", "https://www.uludag.edu.tr/"),
    ("9 eylul", "https://www.deu.edu.tr/"),
    ("dokuz eylul", "https://www.deu.edu.tr/"),
    ("ege universitesi", "https://www.ege.edu.tr/"),
    ("erciyes universitesi", "https://www.erciyes.edu.tr/"),
    ("kocaeli universitesi", "https://www.kocaeli.edu.tr/"),
    ("sakarya universitesi", "https://www.sakarya.edu.tr/"),
    ("sau ", "https://www.sakarya.edu.tr/"),
    ("bingol universitesi", "https://www.bingol.edu.tr/"),
    ("hitit universitesi", "https://www.hitit.edu.tr/"),
    ("mustafa kemal universitesi", "https://www.mku.edu.tr/"),
    ("kafkas universitesi", "https://www.kafkas.edu.tr/"),
    ("cag universitesi", "https://www.cag.edu.tr/"),
    ("gaziantep universitesi", "https://www.gantep.edu.tr/"),
    ("gazi universitesi", "https://gazi.edu.tr/"),
    ("mugla", "https://www.mu.edu.tr/"),
    ("celal bayar", "https://www.mcbu.edu.tr/"),
    ("ataturk universitesi", "https://www.atauni.edu.tr/"),
    ("cumhuriyet universitesi", "https://www.cumhuriyet.edu.tr/"),
    ("inonu universitesi", "https://www.inonu.edu.tr/"),
    ("firat universitesi", "https://www.firat.edu.tr/"),
    ("cukurova universitesi", "https://www.cu.edu.tr/"),
    ("ondokuz mayis", "https://www.omu.edu.tr/"),
    ("karadeniz teknik", "https://www.ktu.edu.tr/"),
    ("selcuk universitesi", "https://www.selcuk.edu.tr/"),
    ("istanbul universitesi", "https://www.istanbul.edu.tr/"),
    ("marmara universitesi", "https://www.marmara.edu.tr/"),
    ("itu ", "https://www.itu.edu.tr/"),
    ("yildiz teknik", "https://www.yildiz.edu.tr/"),
    ("bogazici", "https://www.boun.edu.tr/"),
    ("trakya universitesi", "https://www.trakya.edu.tr/"),
    ("pamukkale universitesi", "https://www.pau.edu.tr/"),
    ("dicle universitesi", "https://www.dicle.edu.tr/"),
    ("harran universitesi", "https://www.harran.edu.tr/"),
    ("mersin universitesi", "https://www.mersin.edu.tr/"),
    ("van yuzuncu yil", "https://www.yyu.edu.tr/"),
    ("suleyman demirel", "https://www.sdu.edu.tr/"),
    ("dumlu", "https://www.dpu.edu.tr/"),
    ("afyon kocatepe", "https://www.aku.edu.tr/"),
    ("balikesir universitesi", "https://www.balikesir.edu.tr/"),
    ("canakkale onsekiz mart", "https://www.comu.edu.tr/"),
    ("kastamonu universitesi", "https://www.kastamonu.edu.tr/"),
    ("bolu abant izzet baysal", "https://www.ibu.edu.tr/"),
    ("abant izzet", "https://www.ibu.edu.tr/"),
    ("karabuk universitesi", "https://www.karabuk.edu.tr/"),
    ("zonguldak bulent ecevit", "https://www.beun.edu.tr/"),
    ("giresun universitesi", "https://www.giresun.edu.tr/"),
    ("ordu universitesi", "https://www.odu.edu.tr/"),
    ("recep tayyip erdogan", "https://www.erdogan.edu.tr/"),
    ("artvin coruh", "https://www.artvin.edu.tr/"),
    ("amasya universitesi", "https://www.amasya.edu.tr/"),
    ("tokat gaziosmanpasa", "https://www.gop.edu.tr/"),
    ("kahramanmaras sutcu imam", "https://www.ksu.edu.tr/"),
    ("adiyaman universitesi", "https://www.adiyaman.edu.tr/"),
    ("batman universitesi", "https://www.batman.edu.tr/"),
    ("siirt universitesi", "https://www.siirt.edu.tr/"),
    ("sirnak universitesi", "https://www.sirnak.edu.tr/"),
    ("mardin artuklu", "https://www.artuklu.edu.tr/"),
    ("igdir universitesi", "https://www.igdir.edu.tr/"),
    ("ardahan universitesi", "https://www.ardahan.edu.tr/"),
    ("kilis 7 aralik", "https://www.kilis.edu.tr/"),
    ("osmaniye korkut ata", "https://www.osmaniye.edu.tr/"),
    ("duzce universitesi", "https://www.duzce.edu.tr/"),
    ("kirikkale universitesi", "https://www.kku.edu.tr/"),
    ("aksaray universitesi", "https://www.aksaray.edu.tr/"),
    ("nevsehir haci bektas", "https://www.nevsehir.edu.tr/"),
    ("nigde omer halisdemir", "https://www.ohu.edu.tr/"),
    ("karamanoglu mehmetbey", "https://www.kmu.edu.tr/"),
    ("kirsehir ahi evran", "https://www.ahievran.edu.tr/"),
    ("yozgat bozok", "https://www.bozok.edu.tr/"),
    ("cankiri karatekin", "https://www.karatekin.edu.tr/"),
    ("bartin universitesi", "https://www.bartin.edu.tr/"),
    ("sinop universitesi", "https://www.sinop.edu.tr/"),
    ("kirklareli universitesi", "https://www.klu.edu.tr/"),
    ("tekirdag namik kemal", "https://www.nku.edu.tr/"),
    ("bilecik sey", "https://www.bilecik.edu.tr/"),
    ("yalova universitesi", "https://www.yalova.edu.tr/"),
    ("usak universitesi", "https://www.usak.edu.tr/"),
    ("mehmet akif ersoy", "https://www.mehmetakif.edu.tr/"),
    ("adnan menderes", "https://www.adu.edu.tr/"),
    ("alanya alaaddin", "https://www.alanya.edu.tr/"),
    ("iskenderun teknik", "https://www.iste.edu.tr/"),
    ("erzurum teknik", "https://www.erzurum.edu.tr/"),
    ("gebze teknik", "https://www.gtu.edu.tr/"),
    ("izmir yuksek teknoloji", "https://www.iyte.edu.tr/"),
    ("munzur universitesi", "https://www.munzur.edu.tr/"),
    ("bayburt universitesi", "https://www.bayburt.edu.tr/"),
    ("gumushane universitesi", "https://www.gumushane.edu.tr/"),
    ("bitlis eren", "https://www.beu.edu.tr/"),
    ("mus alparslan", "https://www.alparslan.edu.tr/"),
    ("hakkari universitesi", "https://www.hakkari.edu.tr/"),
    ("agri ibrahim cecen", "https://www.agri.edu.tr/"),
    ("erzincan binali", "https://www.ebyu.edu.tr/"),
]

# İl bazlı bilinen resmî belediye / kurum portalları (eksik kalanlar için)
OZEL_AD_KURUM_WEB: list[tuple[str, str]] = [
    ("ankara buyuksehir", "https://www.ankara.bel.tr/"),
    ("altindag belediye", "https://www.altindag.bel.tr/"),
    ("etimesgut belediye", "https://www.etimesgut.bel.tr/"),
    ("kecioren belediye", "https://www.kecioren.bel.tr/"),
    ("mamak belediye", "https://www.mamak.bel.tr/"),
    ("kocaeli buyuksehir", "https://www.kocaeli.bel.tr/"),
    ("eskisehir buyuksehir", "https://www.eskisehir.bel.tr/"),
    ("antalya buyuksehir", "https://www.antalya.bel.tr/"),
    ("antalya buyuksehir", "https://www.antalya.bel.tr/"),
    ("kepez belediye", "https://www.kepez-bld.gov.tr/"),
    ("atasehir belediye", "https://www.atasehir.bel.tr/"),
    ("karsiyaka belediye", "https://www.karsiyaka.bel.tr/"),
    ("sindirgi belediye", "https://www.sindirgi.bel.tr/"),
    ("marmara adasi saraylar", "https://www.saraylar.bel.tr/"),
    ("tefenni belediye", "https://www.tefenni.bel.tr/"),
    ("yesilova belediye", "https://www.yesilova.bel.tr/"),
    ("artvin belediye", "https://www.artvin.bel.tr/"),
    ("cevre sehircilik", "https://www.csb.gov.tr/"),
    ("il ozel idare", "https://www.icisleri.gov.tr/"),
    ("amele birligi", "https://www.amelebirligi.gov.tr/"),
    ("gulhane", "https://www.saglik.gov.tr/"),
    ("hacettepe", "https://www.hacettepe.edu.tr/"),
    ("eti aluminyum", "https://www.etialuminyum.com/"),
    ("canakkale seramik", "https://www.kaleseramik.com/"),
    ("turkiye soforler", "https://www.tsof.org.tr/"),
    ("saydes", "https://www.saglik.gov.tr/"),
    ("kamu sen", "https://www.kamusen.org.tr/"),
    ("sayistay", "https://www.sayistay.gov.tr/"),
    ("atakoy misafir", "https://www.turktelekom.com.tr/"),
    ("florya egitim tesisi", "https://www.dhmi.gov.tr/"),
    ("adile sultan kasri", "https://www.meb.gov.tr/"),
    ("sakarya ogretmenevi", "https://sakaryaogretmenevi.meb.k12.tr/"),
]


def ascii_slug(s: str) -> str:
    return re.sub(r"[^a-z0-9-]+", "", (s or "").translate(TR_ASCII_MAP).lower())


def tr_norm(s: str) -> str:
    s = (s or "").replace("İ", "i").replace("I", "ı").lower().replace("\u0307", "")
    s = s.translate(TR_ASCII_MAP)
    s = re.sub(r"\bpolis evi\b", "polisevi", s)
    s = re.sub(r"\bhakim evi\b", "hakimevi", s)
    s = re.sub(r"\bordu evi\b", "orduevi", s)
    s = re.sub(r"\bogretmen evi\b", "ogretmenevi", s)
    s = re.sub(r"\bmisafir evi\b", "misafirhane", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def ascii_url(url: str) -> str:
    raw = (url or "").strip()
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
        path = "".join(c if ord(c) < 128 else urllib.parse.quote(c) for c in (p.path or "/"))
        query = "".join(c if ord(c) < 128 else urllib.parse.quote(c) for c in (p.query or ""))
        frag = "".join(c if ord(c) < 128 else urllib.parse.quote(c) for c in (p.fragment or ""))
        return urllib.parse.urlunsplit((p.scheme.lower(), host, path, query, frag))
    except Exception:
        return ""


def host_of(url: str) -> str:
    if not url:
        return ""
    try:
        return urllib.parse.urlsplit(url).netloc.lower()
    except Exception:
        return ""


def is_spam_or_social(url: str) -> bool:
    h = host_of(url)
    return any(h == d or h.endswith("." + d) for d in SPAM_VE_SOSYAL_HOSTLAR)


def is_social_only(url: str) -> bool:
    h = host_of(url)
    return any(h == d or h.endswith("." + d) for d in SOSYAL_HOSTLAR)


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(min(1.0, math.sqrt(a)))


def latlng_degisti_mi(t: dict, lat: float, lng: float) -> None:
    t["lat"] = round(lat, 6)
    t["lng"] = round(lng, 6)


def gecerli_cid_place_mi(gm: str) -> bool:
    return bool(gm and GECERLI_GMAPS_CID_RE.search(gm) and "0x0:0x0" not in gm)


def temiz_harita_sorgusu(ad: str, ilce: str, il_ad: str) -> str:
    s = (ad or "").strip()
    s = re.sub(r"\s+", " ", s)
    # Kısaltmaları okunur hale getir
    s = re.sub(r"\bAND\.\b", "Anadolu", s, flags=re.I)
    s = re.sub(r"\bOTELC\.\b", "Otelcilik", s, flags=re.I)
    s = re.sub(r"\bUYG\.\b", "Uygulama", s, flags=re.I)
    s = re.sub(r"\bMÜD\.\b", "Müdürlüğü", s, flags=re.I)
    s = re.sub(r"\bGEN\.\b", "Genel", s, flags=re.I)
    s = re.sub(r"\bBÖL\.\b", "Bölge", s, flags=re.I)
    s = re.sub(r"\bÜNİV\.\b", "Üniversitesi", s, flags=re.I)
    s = re.sub(r"\bMİSAFİRHANESİ\b", "Misafirhanesi", s)
    parcalar = [s]
    if ilce and tr_norm(ilce) not in tr_norm(s):
        parcalar.append(ilce)
    if tr_norm(il_ad) not in tr_norm(" ".join(parcalar)):
        parcalar.append(il_ad)
    return " ".join(parcalar).strip()


def harita_linklerini_uret(t: dict, il_ad: str) -> None:
    gm = t.get("googleMaps") or ""
    lat = t.get("lat")
    lng = t.get("lng")

    if isinstance(lat, (int, float)) and isinstance(lng, (int, float)) and 35.5 <= lat <= 42.3 and 25.5 <= lng <= 45.0:
        if not gecerli_cid_place_mi(gm):
            t["googleMaps"] = f"https://www.google.com/maps/search/?api=1&query={lat:.6f},{lng:.6f}"
        t["yandexMaps"] = f"https://yandex.com.tr/maps/?ll={lng:.6f},{lat:.6f}&pt={lng:.6f},{lat:.6f},pm2rdm&z=16"
        t["haritaDogrulandi"] = True
    else:
        sorgu = temiz_harita_sorgusu(t["ad"], t.get("ilce", ""), il_ad)
        q = urllib.parse.quote(sorgu, safe="")
        t["googleMaps"] = f"https://www.google.com/maps/search/?api=1&query={q}"
        t["yandexMaps"] = f"https://yandex.com.tr/maps/?text={q}"
        t["haritaDogrulandi"] = False


def bozuk_satir_mi(t: dict, il_ad: str) -> bool:
    ad = (t.get("ad") or "").strip()
    al = tr_norm(ad)
    if re.match(r"^(Adresi|Telefonu?|Tel|Faks|Web|E-?posta|Mail)\b", ad, re.I):
        return True
    if re.search(r"(?:^|\s)(?:Mah\.|Mahallesi|Cad\.|Caddesi|cd\.|Sk\.|Sokak|Bulvar[ıi])(?=\s|$)", ad, re.I):
        return True
    if ad == f"Merkez {il_ad}" or len(ad) < 7:
        return True
    if "kahvaltı salonu" in ad.lower() or "kahvalti salonu" in al:
        return True
    return False


def kurumsal_url_bul(t: dict, il_ad: str, il_kurumlar: dict[str, str]) -> str:
    ad_norm = tr_norm(t["ad"])

    for anahtar, url in OZEL_AD_KURUM_WEB:
        if anahtar in ad_norm:
            return url

    if "universite" in ad_norm or "sau " in ad_norm or "odtu" in ad_norm or "itu " in ad_norm:
        for anahtar, url in UNIVERSITE_URL_HARITASI:
            if anahtar in ad_norm:
                return url

    # İl bazlı MEB / EGM portalları
    if "ogretmenevi" in ad_norm or "uygulama oteli" in ad_norm:
        if il_kurumlar.get("meb"):
            return il_kurumlar["meb"]
    if "polisevi" in ad_norm or "polis moral" in ad_norm:
        if il_kurumlar.get("pol"):
            return il_kurumlar["pol"]

    for anahtar, url in KURUMSAL_URL_KURALLARI:
        if anahtar in ad_norm:
            return url
    return ""


def kayit_birlestir(eski: dict, yeni: dict) -> dict:
    # İki mükerrer tesis kaydından en zengin alanları birleştir
    sonuc = dict(eski)
    for alan in ("web", "kurumWeb", "sosyal", "telefon", "ilce", "kaynak"):
        if not sonuc.get(alan) and yeni.get(alan):
            sonuc[alan] = yeni[alan]
    if (not sonuc.get("adres") or "merkez" in sonuc["adres"].lower()) and yeni.get("adres") and len(yeni["adres"]) > len(sonuc.get("adres", "")):
        sonuc["adres"] = yeni["adres"]
    if (not sonuc.get("fiyat") or "120,00" in sonuc.get("fiyat", "")) and yeni.get("fiyat") and "120,00" not in yeni["fiyat"]:
        sonuc["fiyat"] = yeni["fiyat"]
    if not sonuc.get("haritaDogrulandi") and yeni.get("haritaDogrulandi"):
        for alan in ("lat", "lng", "googleMaps", "yandexMaps", "haritaDogrulandi"):
            if yeni.get(alan) is not None:
                sonuc[alan] = yeni[alan]
    elif gecerli_cid_place_mi(yeni.get("googleMaps", "")) and not gecerli_cid_place_mi(sonuc.get("googleMaps", "")):
        sonuc["googleMaps"] = yeni["googleMaps"]
        sonuc["haritaDogrulandi"] = True
    return sonuc


def main() -> None:
    veri = json.loads(HEDEF_PATH.read_text(encoding="utf-8"))
    koord_list = json.loads(KOORD_PATH.read_text(encoding="utf-8"))
    koord_by_il = {x["name"]: x for x in koord_list}

    # İl bazlı MEB ve Polisevi portallarını çıkar
    il_kurum_haritasi: dict[str, dict[str, str]] = {}
    for il in veri["iller"]:
        meb = ""
        pol = ""
        for t in il["tesisler"]:
            kw = t.get("kurumWeb") or ""
            if not meb and ".meb.gov.tr" in kw:
                meb = ascii_url(kw)
            if not pol and ".pol.tr" in kw:
                pol = ascii_url(kw)
        il_kurum_haritasi[il["ad"]] = {"meb": meb, "pol": pol}

    temizlenen_bozuk = 0
    temizlenen_mukerrer = 0

    for il in veri["iller"]:
        il_ad = il["ad"]
        il_koord = koord_by_il.get(il_ad)

        # 1. Bozuk PDF parse satırlarını ayıkla ve isimleri temizle
        temiz_liste = []
        for t in il["tesisler"]:
            if bozuk_satir_mi(t, il_ad):
                temizlenen_bozuk += 1
                continue
            t["ad"] = re.sub(r"\s+telefon adres bilgileri$", "", t["ad"], flags=re.I).strip()
            t["ad"] = re.sub(r"\s+", " ", t["ad"])

            # Tokat genel isim düzeltmesi
            w = t.get("web") or ""
            if il_ad == "Tokat" and t["ad"] == "Öğretmenevi ve Akşam Sanat Okulu":
                if "niksar" in w:
                    t["ad"] = "Niksar Öğretmenevi ve Akşam Sanat Okulu"
                    t["ilce"] = t.get("ilce") or "Niksar"
                elif "resadiye" in w:
                    t["ad"] = "Reşadiye Öğretmenevi ve Akşam Sanat Okulu"
                    t["ilce"] = t.get("ilce") or "Reşadiye"

            # Sakarya özel düzeltmeleri
            if il_ad == "Sakarya":
                if "Kırkpınar Uygulama Oteli" in t["ad"]:
                    t["kurumWeb"] = "https://www.sakarya.edu.tr/"
                if "Sakarya Üniversitesi (SAÜ) Konukevi" in t["ad"]:
                    t["web"] = "https://sostesis.sakarya.edu.tr/"
                    t["kurumWeb"] = "https://www.sakarya.edu.tr/"

            # Bilinen URL düzeltmeleri + spam temizliği
            for alan in ("web", "kurumWeb", "sosyal"):
                t[alan] = ascii_url(t.get(alan, ""))

            w = t["web"]
            if w:
                no_scheme = re.sub(r"^https?://(?:www\.)?", "", w).rstrip("/")
                matched = False
                for key, fixed in BILINEN_WEB_DUZELTME.items():
                    if no_scheme == key or no_scheme.startswith(key + "/"):
                        t["web"] = fixed
                        matched = True
                        break
                if not matched:
                    h = host_of(w)
                    if h in SILINECEK_WEB_HOSTLARI or "didim-altinkum-ek-tesisine-alinacak" in w:
                        t["web"] = ""
                    elif is_spam_or_social(w):
                        if is_social_only(w) and not t.get("sosyal"):
                            t["sosyal"] = w
                        t["web"] = ""

            temiz_liste.append(t)

        # 2. Mükerrer temizliği (aynı ilde normalize ad + Sakarya SAÜ özel birleştirmesi)
        tekil_map: dict[str, dict] = {}
        sirali_liste: list[dict] = []
        for t in temiz_liste:
            norm = tr_norm(t["ad"])
            if il_ad == "Sakarya" and norm in ("sakarya universitesi misafirhanesi", "sakarya universitesi sau konukevi"):
                norm = "sakarya universitesi sau konukevi"
            if norm in tekil_map:
                temizlenen_mukerrer += 1
                birlesik = kayit_birlestir(tekil_map[norm], t)
                tekil_map[norm].clear()
                tekil_map[norm].update(birlesik)
            else:
                tekil_map[norm] = t
                sirali_liste.append(t)
        il["tesisler"] = sirali_liste

    print(f"Bozuk PDF/parazit silindi: {temizlenen_bozuk}, Mükerrer birleştirildi: {temizlenen_mukerrer}")

    # 3. Canlı DNS (meb.k12.tr dahil tüm hostlar) ve non-MEB HTTP doğrulaması
    tum_web_urlleri = sorted(
        {t["web"] for il in veri["iller"] for t in il["tesisler"] if t.get("web")}
    )
    tum_hostlar = sorted({host_of(u) for u in tum_web_urlleri if host_of(u)})

    def dns_kontrol(h: str) -> tuple[str, bool]:
        try:
            socket.getaddrinfo(h, 443)
            return (h, True)
        except Exception:
            return (h, False)

    with ThreadPoolExecutor(max_workers=40) as ex:
        dns_ok = dict(ex.map(dns_kontrol, tum_hostlar))

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    non_meb_urlleri = [u for u in tum_web_urlleri if ".meb.k12.tr" not in u and dns_ok.get(host_of(u), False)]

    def http_kontrol(u: str) -> tuple[str, str]:
        for aday in (u, f"https://{host_of(u)}/"):
            for method in ("HEAD", "GET"):
                try:
                    req = urllib.request.Request(
                        aday,
                        headers={
                            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36"
                        },
                        method=method,
                    )
                    with urllib.request.urlopen(req, timeout=8, context=ctx) as r:
                        if 200 <= r.status < 400:
                            return (u, ascii_url(aday))
                except urllib.error.HTTPError as e:
                    if method == "HEAD" and e.code in (400, 403, 405, 500, 501):
                        continue
                    if e.code in (403,):  # WAF arkası gerçek resmi siteler olabilir
                        return (u, aday)
                    break
                except Exception:
                    if method == "HEAD":
                        continue
                    break
            if aday == f"https://{host_of(u)}/":
                break
        return (u, "")

    http_sonuc: dict[str, str] = {}
    with ThreadPoolExecutor(max_workers=15) as ex:
        for orig, resolved in ex.map(http_kontrol, non_meb_urlleri):
            http_sonuc[orig] = resolved

    duzeltilen_web = 0
    temizlenen_web = 0
    zenginlesen_kurum = 0

    for il in veri["iller"]:
        il_ad = il["ad"]
        il_kurum = il_kurum_haritasi.get(il_ad, {})
        for t in il["tesisler"]:
            w = t.get("web") or ""
            if w:
                h = host_of(w)
                if not dns_ok.get(h, False):
                    t["web"] = ""
                    temizlenen_web += 1
                elif ".meb.k12.tr" not in w:
                    yeni_w = http_sonuc.get(w, w)
                    if not yeni_w:
                        t["web"] = ""
                        temizlenen_web += 1
                    elif yeni_w != w:
                        t["web"] = yeni_w
                        duzeltilen_web += 1

            if t.get("web") and re.match(r"^https?://(?:www\.)?[a-z0-9-]+\.gov\.tr/?$", t["web"]):
                if not t.get("kurumWeb"):
                    t["kurumWeb"] = t["web"]
                t["web"] = ""
                temizlenen_web += 1

            # Eksik kurumWeb zenginleştirme
            if not t.get("kurumWeb"):
                kw = kurumsal_url_bul(t, il_ad, il_kurum)
                if kw and host_of(kw) != host_of(t.get("web", "")):
                    t["kurumWeb"] = ascii_url(kw)
                    zenginlesen_kurum += 1
            if not t.get("web") and not t.get("kurumWeb"):
                kw = kurumsal_url_bul(t, il_ad, il_kurum)
                if kw:
                    t["kurumWeb"] = ascii_url(kw)
                    zenginlesen_kurum += 1

    print(f"Web DNS/HTTP temizlendi: {temizlenen_web}, Kök domain kurtarıldı: {duzeltilen_web}, kurumWeb zenginleşti: {zenginlesen_kurum}")

    # 4. Koordinatsız tesisler için zaman bütçeli Photon geocoding (<= 40 sn)
    koordsuz = [
        (il, t)
        for il in veri["iller"]
        for t in il["tesisler"]
        if not (isinstance(t.get("lat"), (int, float)) and isinstance(t.get("lng"), (int, float)))
    ]
    import sys
    if "--skip-photon" in sys.argv:
        koordsuz = []
    print(f"Koordinatsız tesis sayısı (Photon adayı): {len(koordsuz)}")
    bas_an = time.monotonic()
    photon_eklenen = 0

    def photon_sorgula(item: tuple[dict, dict]) -> tuple[dict, dict, float | None, float | None]:
        il, t = item
        if time.monotonic() - bas_an > 38:
            return (il, t, None, None)
        sorgu = temiz_harita_sorgusu(t["ad"], t.get("ilce", ""), il["ad"])
        url = f"{PHOTON_URL}?q={urllib.parse.quote(sorgu)}&limit=3&bbox=25.5,35.5,45.0,42.3"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "657.com.tr-verify/1.0"})
            with urllib.request.urlopen(req, timeout=5, context=ctx) as r:
                res = json.loads(r.read().decode("utf-8", "ignore"))
            il_k = koord_by_il.get(il["ad"])
            ref_lat = il_k["latitude"] if il_k else None
            ref_lng = il_k["longitude"] if il_k else None
            if t.get("ilce") and il_k:
                ilce_n = tr_norm(t["ilce"])
                for tw in il_k.get("towns", []):
                    if tr_norm(tw["name"]) == ilce_n:
                        ref_lat, ref_lng = tw["latitude"], tw["longitude"]
                        break
            ad_token = {
                w
                for w in tr_norm(t["ad"]).split()
                if len(w) >= 4 and w not in ("misafirhanesi", "misafirhane", "sosyal", "tesisleri", "tesisi", "konukevi", "mudurlugu", "bolge")
            }
            for feat in res.get("features", []):
                coords = feat.get("geometry", {}).get("coordinates", [])
                if len(coords) != 2:
                    continue
                flng, flat = float(coords[0]), float(coords[1])
                props = feat.get("properties", {})
                if props.get("countrycode") and props.get("countrycode") != "TR":
                    continue
                pname = tr_norm(f"{props.get('name', '')} {props.get('street', '')}")
                if ad_token and not any(tok in pname for tok in ad_token):
                    continue
                if ref_lat and ref_lng and haversine_km(flat, flng, ref_lat, ref_lng) > 45:
                    continue
                return (il, t, flat, flng)
        except Exception:
            pass
        return (il, t, None, None)

    with ThreadPoolExecutor(max_workers=8) as ex:
        for il, t, flat, flng in ex.map(photon_sorgula, koordsuz):
            if flat is not None and flng is not None:
                latlng_degisti_mi(t, flat, flng)
                photon_eklenen += 1

    print(f"Photon ile yeni doğrulanan koordinat: {photon_eklenen} ({time.monotonic() - bas_an:.1f}s)")

    # 5. Tüm tesisler için temiz Google Maps + Yandex Maps linkleri üret ve meta sayaçları güncelle
    toplam_tesis = 0
    toplam_web = 0
    toplam_kurum = 0
    toplam_harita = 0
    bozuk_place_duzeltilen = 0

    for il in veri["iller"]:
        il_ad = il["ad"]
        dogr = 0
        for t in il["tesisler"]:
            eski_gm = t.get("googleMaps") or ""
            harita_linklerini_uret(t, il_ad)
            if eski_gm != t["googleMaps"] and "/maps/place/" in eski_gm:
                bozuk_place_duzeltilen += 1
            if t.get("web"):
                toplam_web += 1
            if t.get("kurumWeb") or t.get("web"):
                toplam_kurum += 1
            if t.get("haritaDogrulandi"):
                toplam_harita += 1
                dogr += 1
            toplam_tesis += 1
        il["tesisSayisi"] = len(il["tesisler"])
        il["dogrulanmisSayisi"] = dogr

    veri["guncelleme"] = date.today().isoformat()
    veri["toplamIl"] = len(veri["iller"])
    veri["toplamTesis"] = toplam_tesis
    veri["toplamWeb"] = toplam_web
    veri["toplamHarita"] = toplam_harita

    HEDEF_PATH.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"ÖZET -> İl: {len(veri['iller'])}, Tesis: {toplam_tesis}, Web: {toplam_web}, "
        f"Web+KurumWeb: {toplam_kurum} ({toplam_kurum * 100 / toplam_tesis:.1f}%), "
        f"Doğrulanan Harita: {toplam_harita}, Düzeltilen bozuk /maps/place/: {bozuk_place_duzeltilen}"
    )


if __name__ == "__main__":
    main()
