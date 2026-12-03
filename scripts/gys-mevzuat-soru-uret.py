#!/usr/bin/env python3
"""public/dosyalar/gys-mevzuat/*.json içindeki 44 resmî mevzuatın gerçek madde metinlerinden
- madde madde süre / yetki / yaptırım / bent-sayma (çoklu doğru dahil) + çapraz-madde karma soruları
  (src/data/gys-sorular-mevzuat-detay.json),
- kapsamlı süreler tablosunu (src/data/gys-sureler.json),
- kapsamlı cezalar/yaptırımlar tablosunu (src/data/gys-cezalar.json),
- kısa hatırlatma kartlarını (src/data/gys-kartlar.json)
otomatik ve deterministik biçimde üretir."""

from __future__ import annotations

import glob
import json
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC_MEV = ROOT / "public" / "dosyalar" / "gys-mevzuat"
DATA_DIR = ROOT / "src" / "data"

SURUM = "2025-08-20"
SEED = 20250820

# Mevzuat metni içindeki değişiklik eklerini ve baştaki madde numarasını temizler
EK_DEG_RE = re.compile(
    r"\((?:Değişik(?:\s+\w+)?|Ek(?:\s+\w+)?|Mülga(?:\s+\w+)?|Yeniden\s+düzenleme|İptal)\s*:[^)]*\)\s*",
    re.I,
)
MADDE_BAS_RE = re.compile(
    r"^(?:Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde|Madde|MADDE)\s+\d+(?:/[A-Za-zÇĞİÖŞÜçğıöşü]+)?\s*[-\u2010-\u2015\u2212:]\s*"
)
FIKRA_BAS_RE = re.compile(r"^\((\d+)\)\s*")
BENT_BAS_RE = re.compile(r"^([a-zçğıöşü]{1,2})\)\s+(.+)$")

KOTU_BASLANGIC = re.compile(
    r"^(?:bu\s+(?:süre|madde|fıkra|hüküm|bent|durumda|konuda|halde|hâlde|şekilde|miktar|oran)|"
    r"aynı\s+(?:süre|şekilde|usulle)|söz\s+konusu|yukarıdaki|aşağıdaki|anılan|bunlar(?:ın|a|dan)?|"
    r"ancak,|aksine|aksi\s+h[âa]lde|diğer\s+h[âa]llerde|ayrıca\b)",
    re.I,
)

SURE_RE = re.compile(
    r"\b(bir buçuk|iki buçuk|yarım|on\s*iki|on\s*bir|on\s*beş|on\s*sekiz|"
    r"yirmi\s*dört|kırk\s*sekiz|yetmiş\s*iki|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|"
    r"onbir|oniki|ondört|onbeş|yirmi|otuz|kırk|altmış|doksan|yüz|\d+)\s+"
    r"(iş\s+günü|takvim\s+günü|gün(?:lük|ü|ün)?|hafta(?:lık)?|ay(?:lık)?|yıl(?:lık)?|saat(?:lik)?|dakika)\b",
    re.I,
)

SAYI_MAP = {
    "bir": 1, "iki": 2, "üç": 3, "dört": 4, "beş": 5, "altı": 6, "yedi": 7, "sekiz": 8,
    "dokuz": 9, "on": 10, "onbir": 11, "on bir": 11, "oniki": 12, "on iki": 12,
    "ondört": 14, "on dört": 14, "onbeş": 15, "on beş": 15, "onsekiz": 18, "on sekiz": 18,
    "yirmi": 20, "yirmidört": 24, "yirmi dört": 24, "otuz": 30, "kırk": 40,
    "kırksekiz": 48, "kırk sekiz": 48, "altmış": 60, "yetmişiki": 72, "yetmiş iki": 72,
    "doksan": 90, "yüz": 100,
}

CEZA_RE = re.compile(
    r"\b(uyarma|kınama|aylıktan\s+kesme|kademe\s+ilerlemesinin\s+durdurulması|"
    r"devlet\s+memurluğundan\s+çıkarma|memurluktan\s+çıkarma|hapis(?:\s+cezası)?|"
    r"ad[lîi]\s+para\s+cezası|idar[îi]\s+para\s+cezası|para\s+cezası|"
    r"tazyik\s+hapsi|zorlama\s+hapsi|görevden\s+uzaklaştırma|sözleşmenin\s+feshi|"
    r"teminat(?:ın|ı)\s+gelir\s+kaydedilir|ihalelere\s+katılmaktan\s+yasakla(?:ma|nır))\b",
    re.I,
)

MERCI_LIST = [
    "Cumhurbaşkanı",
    "Türkiye Büyük Millet Meclisi",
    "Adalet Bakanı",
    "Adalet Bakanlığı",
    "Hâkimler ve Savcılar Kurulu",
    "Anayasa Mahkemesi",
    "Yargıtay",
    "Danıştay",
    "Sayıştay",
    "Adalet Komisyonu",
    "Bölge Adliye Mahkemesi",
    "Cumhuriyet Başsavcısı",
    "Vali",
    "Kaymakam",
    "Belediye Meclisi",
    "İl Genel Meclisi",
    "Yazı İşleri Müdürü",
    "Bilgi Edinme Değerlendirme Kurulu",
    "Kamu Görevlileri Etik Kurulu",
    "Kamu İhale Kurumu",
]


def norm(s: str) -> str:
    s = (s or "").lower().replace("i̇", "i")
    for a, b in [("’", "'"), ("‘", "'"), ("“", '"'), ("”", '"'), ("–", "-"), ("—", "-"), ("‒", "-")]:
        s = s.replace(a, b)
    s = re.sub(r"[.,;:!?()\"'\-]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def no_int(madde: dict) -> int:
    m = re.match(r"^(\d+)", str(madde.get("no", "")))
    return int(m.group(1)) if m else 0


def temiz_cumleler(fikralar: list[str]) -> list[str]:
    out: list[str] = []
    for fk in fikralar:
        t = fk.strip()
        if not t or BENT_BAS_RE.match(t) or re.match(r"^\(?(Mülga|İptal)\b", t, re.I):
            continue
        t = MADDE_BAS_RE.sub("", t)
        t = FIKRA_BAS_RE.sub("", t)
        t = EK_DEG_RE.sub("", t)
        t = re.sub(r"\s+", " ", t).strip()
        if "(Mülga" in t or "Mülga)" in t:
            continue
        for c in re.split(r"(?<=[.])\s+", t):
            c = c.strip()
            if 55 <= len(c) <= 275 and not KOTU_BASLANGIC.match(c) and "…" not in c:
                out.append(c)
    return out


def bolum_esle(kod: str, madde: dict) -> tuple[str, str] | None:
    """Her mevzuat ve madde için geçerli (kanun, bolum) çiftini döndürür; kapsam dışıysa None."""
    n = no_int(madde)
    is_ek = madde["id"].startswith(("ek", "gecici"))
    baslik = (madde.get("baslik") or "").strip()
    if baslik in ("Yürürlük", "Yürütme", "Yürürlükten kaldırılan hükümler"):
        return None
    full_txt = " ".join(madde.get("fikralar", [])).lower()
    kapsam = (madde.get("kapsam") or "").lower()

    if kod == "2709":
        if is_ek:
            return ("anayasa", "anayasa:organlar")
        if 1 <= n <= 11:
            return ("anayasa", "anayasa:genel-esaslar")
        if 12 <= n <= 74:
            return ("anayasa", "anayasa:temel")
        return ("anayasa", "anayasa:organlar")
    if kod == "5302":
        return ("ortak", "ortak:5302-il-ozel")
    if kod == "5393":
        return ("ortak", "ortak:5393-belediye")
    if kod == "5442":
        return ("ortak", "ortak:5442-il-idaresi")
    if kod == "1-cbk":
        if 38 <= n <= 56 or "adalet bakanlığı" in kapsam:
            return ("1cbk", "1cbk:adalet-merkez")
        if (1 <= n <= 37) or (n >= 503):
            return ("ortak", "ortak:1-cbk-devlet")
        return None
    if kod == "657":
        if 124 <= n <= 145:
            return ("657", "657:disiplin")
        return ("657", "657:temel")
    if kod in ("5176", "5176-kanun"):
        return ("ortak", "ortak:etik")
    if kod == "5235":
        if "komisyon" in full_txt and ("adalet komisyon" in full_txt or "başkan" in full_txt):
            return ("5235", "yargi:komisyon-orgut")
        return ("5235", "5235:adli-yargi")
    if kod == "2576":
        return ("2576", "2576:bim-idare-vergi")
    if kod == "uyap-hukuk-ceza":
        if "uyap" in full_txt or "elektronik" in full_txt or n == 5:
            return ("uyap", "uyap:ortak")
        return None
    if kod == "5018":
        return ("5018", "5018:mali")
    if kod == "5070":
        return ("5070", "5070:e-imza")
    if kod == "segbis-ceza":
        return ("segbis", "segbis:ceza")
    if kod == "segbis-hukuk":
        return ("segbis", "segbis:hukuk")
    if kod == "resmi-yazisma":
        return ("ortak", "ortak:yazisma")
    if kod in ("7201", "tebligat-yon"):
        if kod == "7201" and 52 <= n <= 57:
            return ("7201", "7201:cezai")
        if 35 <= n <= 51:
            return ("7201", "7201:kaza-idari-mali")
        if 25 <= n <= 34:
            return ("7201", "7201:ozel")
        if 10 <= n <= 24:
            return ("7201", "7201:usul")
        return ("7201", "7201:genel")
    if kod == "uets-yon":
        return ("7201", "7201:elektronik")
    if kod == "4982":
        return ("4982", "4982:bilgi-edinme")
    if kod == "3071":
        return ("3071", "3071:dilekce")
    if kod == "adalet-disiplin":
        return ("adalet-personel", "adalet:disiplin-yonetmeligi")
    if kod == "adalet-gys":
        return ("adalet-personel", "adalet:gys-yonetmeligi")
    if kod == "adalet-atama":
        return ("adalet-personel", "adalet:sinav-atama-nakil")
    if kod == "492":
        if (1 <= n <= 58) or (123 <= n <= 145) or is_ek:
            return ("492", "492:harclar")
        return None
    if kod == "adli-yazi":
        return ("yazi-isleri", "adli:yazi-isleri-yonetmeligi")
    if kod == "idari-yazi":
        return ("yazi-isleri", "idari:yazi-isleri-yonetmeligi")
    if kod == "5271":
        if 90 <= n <= 144:
            return ("5271", "5271:koruma-arama")
        if (38 <= n <= 42) or (170 <= n <= 310):
            return ("5271", "5271:yazi-isleri-kapsam")
        return None
    if kod == "6100":
        return ("6100", "6100:usul")
    if kod == "2577":
        if 1 <= n <= 31:
            return ("2577", "2577:birinci-bolum")
        return ("2577", "2577:ikinci-ucuncu-bolum")
    if kod == "5275":
        return ("5275", "5275:infaz")
    if kod == "4734":
        return ("4734", "4734:kamu-ihale")
    if kod == "4735":
        return ("4734", "4735:ihale-sozlesme")
    if kod == "6245":
        return ("4734", "6245:harcirah")
    if kod == "adli-destek":
        return ("magdur-cocuk-aile", "63cbk:suctan-magdurlar")
    if kod == "adli-destek-yon":
        return ("magdur-cocuk-aile", "adli-destek:yonetmelik")
    if kod == "5395":
        return ("magdur-cocuk-aile", "5395:cocuk-koruma")
    if kod == "4787":
        return ("magdur-cocuk-aile", "4787:aile-mahkemeleri")
    if kod == "4787-6284":
        return ("magdur-cocuk-aile", "6284:kadina-siddet")
    if kod == "7126":
        return ("guvenlik", "7126:sivil-savunma")
    if kod == "7126-5188":
        return ("guvenlik", "5188:ozel-guvenlik")
    if kod == "onleme-arama-yon":
        return ("guvenlik", "adli:onleme-aramalari")
    if kod == "6331":
        return ("uds", "uds:isg")
    return None


def kisa_mev_adi(data: dict) -> str:
    ad = data["ad"]
    ad = re.sub(r"\s*\([^)]*\)$", "", ad).strip()
    return ad[:64]


def yanlis_sureler(say_raw: str, birim_raw: str) -> list[str]:
    low_s = say_raw.lower().strip()
    is_rakam = low_s.isdigit()
    n = int(low_s) if is_rakam else SAYI_MAP.get(low_s, 0)
    b = birim_raw.lower().strip()
    havuz: list[int]
    if "saat" in b:
        havuz = [6, 12, 24, 36, 48, 72, 96]
    elif "iş günü" in b:
        havuz = [2, 3, 5, 7, 10, 15, 20, 30]
    elif "gün" in b:
        havuz = [1, 3, 5, 7, 10, 15, 20, 30, 45, 60]
    elif "hafta" in b:
        havuz = [1, 2, 3, 4, 6, 8, 12]
    elif "ay" in b:
        havuz = [1, 2, 3, 4, 6, 9, 12, 18, 24]
    elif "yıl" in b:
        havuz = [1, 2, 3, 4, 5, 7, 10, 15, 20, 30]
    else:
        havuz = [5, 10, 15, 30, 45, 60]

    tr_kelime = {1: "bir", 2: "iki", 3: "üç", 4: "dört", 5: "beş", 6: "altı", 7: "yedi", 8: "sekiz", 9: "dokuz", 10: "on", 12: "on iki", 15: "on beş", 20: "yirmi", 24: "yirmi dört", 30: "otuz", 45: "kırk beş", 48: "kırk sekiz", 60: "altmış", 72: "yetmiş iki", 90: "doksan"}
    sonuc: list[str] = []
    # Birim ekini koru ("gün içinde" değil yalnız yakalanan birim)
    for k in havuz:
        if k == n:
            continue
        tok = str(k) if (is_rakam or k not in tr_kelime) else tr_kelime[k]
        if say_raw[:1].isupper() and not tok[:1].isdigit():
            tok = tok[0].upper() + tok[1:]
        cand = f"{tok} {birim_raw}"
        if norm(cand) != norm(f"{say_raw} {birim_raw}"):
            sonuc.append(cand)
        if len(sonuc) >= 4:
            break
    # Yeterli aday yoksa birim değiştir
    if len(sonuc) < 4:
        for yedek in [f"{max(1, n+1)} {birim_raw}", f"{max(2, n+3)} {birim_raw}", f"{n+5} {birim_raw}", f"{n+10} {birim_raw}"]:
            if norm(yedek) not in {norm(x) for x in sonuc} and norm(yedek) != norm(f"{say_raw} {birim_raw}"):
                sonuc.append(yedek)
    return sonuc[:4]


def bent_gruplarini_cikar(madde: dict) -> list[tuple[str, list[str]]]:
    """Maddede açıkça listelenen a), b), c)... bent gruplarını üst giriş cümlesiyle döndürür."""
    fks = madde.get("fikralar", [])
    gruplar: list[tuple[str, list[str]]] = []
    i = 0
    while i < len(fks):
        head = MADDE_BAS_RE.sub("", fks[i]).strip()
        head = FIKRA_BAS_RE.sub("", head).strip()
        head = EK_DEG_RE.sub("", head).strip()
        if (head.endswith(":") or head.endswith(";")) and not BENT_BAS_RE.match(head) and len(head) >= 20 and not KOTU_BASLANGIC.match(head):
            items: list[str] = []
            j = i + 1
            while j < len(fks):
                bm = BENT_BAS_RE.match(fks[j].strip())
                if not bm:
                    break
                val = EK_DEG_RE.sub("", bm.group(2)).strip()
                val = re.sub(r"[;,.]+$", "", val).strip()
                if 14 <= len(val) <= 135 and "(Mülga" not in val and not re.match(r"^[0-9]+\)", val):
                    items.append(val)
                j += 1
            if len(items) >= 2:
                gruplar.append((head, items))
            i = j
            continue
        i += 1
    return gruplar


def bent_soru_koku(madde_etiket: str, giris: str, *, olumsuz: bool = False) -> str | None:
    """Yüklem içeren liste girişini alıntılamadan konuyu soru cümlesine taşır."""
    konu = re.fullmatch(
        r"([\w\s’'-]+\b(?:görevleri|yetkileri|yükümlülükleri|şartları|sebepleri|unsurları|esasları))"
        r"\s+(?:şunlardır|aşağıda (?:sayılmıştır|belirtilmiştir|gösterilmiştir))",
        giris.strip().rstrip(":; "),
        re.I,
    )
    if not konu:
        return None
    dayanak = madde_etiket.replace("Cumhurbaşkanlığı Teşkilatı Hakkında CBK", "Cumhurbaşkanlığı Teşkilatı Hakkında Cumhurbaşkanlığı Kararnamesi")
    son = "yer almaz" if olumsuz else "yer alır"
    return f"{dayanak} hükmüne göre, aşağıdakilerden hangisi **{konu[1]}** arasında {son}?"


def main() -> None:
    rng = random.Random(SEED)

    # Mevcut soru köklerini topla ki çakışma olmasın
    mevcut_kokler: set[str] = set()
    mevcut_idler: set[str] = set()
    for p in sorted(DATA_DIR.glob("gys-sorular*.json")):
        if p.name == "gys-sorular-mevzuat-detay.json":
            continue
        for q in json.loads(p.read_text(encoding="utf-8")):
            mevcut_idler.add(q["id"])
            mevcut_kokler.add(norm(q["soru"]))

    dosyalar = sorted(p for p in SRC_MEV.glob("*.json") if p.name not in ("dizin.json", "bigm.json"))
    # Tekilleştir (aynı mevzuat numarası uyap-hukuk-ceza & adli-yazi gibi tekrar etmesin)
    gorulen_url_ve_bol: set[tuple[str, str]] = set()

    detay_sorular: list[dict] = []
    yeni_sureler: list[dict] = []
    yeni_cezalar: list[dict] = []
    yeni_kartlar: list[dict] = []

    kanun_cumle_havuzu: dict[str, list[tuple[str, str]]] = {}  # kanun -> [(madde_no, cumle)]
    mevzuat_bent_havuzu: dict[str, list[tuple[str, str]]] = {}
    kanun_sure_havuzu: dict[str, list[tuple[str, str, str, str]]] = {}  # kanun -> [(bolum, madde, konu, sure_tok)]

    # İlk geçiş: bent havuzunu ve cümleleri topla
    parselenen: list[tuple[dict, dict, str, str]] = []  # (data, madde, kanun, bolum)
    for fp in dosyalar:
        data = json.loads(fp.read_text(encoding="utf-8"))
        kod = data["kod"]
        for m in data.get("maddeler", []):
            if kod == "uyap-hukuk-ceza":
                # adli-yazi tam 23615 olarak zaten var; UYAP'a özgü m.5 dışındakileri ayır
                pass
            es = bolum_esle(kod, m)
            if not es:
                continue
            kanun, bolum = es
            key_dup = (data.get("mevzuatUrl", ""), f"{bolum}:{m['id']}")
            if key_dup in gorulen_url_ve_bol:
                continue
            gorulen_url_ve_bol.add(key_dup)
            parselenen.append((data, m, kanun, bolum))

            for _, items in bent_gruplarini_cikar(m):
                for it in items:
                    mevzuat_bent_havuzu.setdefault(data["kod"], []).append((m["no"], it))

    idx_q = 0

    def soru_ekle(obj: dict) -> bool:
        nonlocal idx_q
        nk = norm(obj["soru"])
        if not nk or nk in mevcut_kokler:
            return False
        if len(obj["dogru"]) < 1 or len(obj["yanlis"]) < 4:
            return False
        dn = {norm(x) for x in obj["dogru"]}
        yn_clean: list[str] = []
        seen_opt = set(dn)
        for y in obj["yanlis"]:
            ny = norm(y)
            if ny and ny not in seen_opt:
                seen_opt.add(ny)
                yn_clean.append(y)
        if len(yn_clean) < 4:
            return False
        # Kanun/konu sızıntı guard (gys-dogrula.mjs kuralları)
        if obj["bolum"] == "6100:usul" and ("CMK" in obj["soru"] or obj["kanun"] == "5271"):
            return False
        if obj["bolum"] == "5070:e-imza" and ("488" in (obj.get("madde") or "") or "TTK" in (obj.get("madde") or "")):
            return False
        idx_q += 1
        obj["id"] = f"md-{idx_q:04d}"
        obj["yanlis"] = yn_clean[:6]
        mevcut_kokler.add(nk)
        detay_sorular.append(obj)
        return True

    # İkinci geçiş: madde madde sorular, süreler, cezalar, kartlar üret
    gorulen_sure_id: set[str] = set()
    gorulen_ceza_id: set[str] = set()
    gorulen_kart_bolum: dict[str, int] = {}

    for data, m, kanun, bolum in parselenen:
        mev_ad = kisa_mev_adi(data)
        madde_etiket = f"{mev_ad} m.{m['no']}"
        baslik = (m.get("baslik") or "").strip()
        if baslik and baslik != f"Madde {m['no']}":
            madde_goster = f"{mev_ad} m.{m['no']} ({baslik[:42]})"
        else:
            madde_goster = madde_etiket
        url = data.get("mevzuatUrl", "https://www.mevzuat.gov.tr/")
        cumleler = temiz_cumleler(m.get("fikralar", []))
        govde_norm = norm(" ".join(m.get("fikralar", [])))

        # 1) Süre soruları ve Süreler Tablosu
        sure_eklenen = 0
        for c in cumleler:
            esles = list(SURE_RE.finditer(c))
            if len(esles) != 1:
                continue
            sm = esles[0]
            say_tok, birim_tok = sm.group(1), sm.group(2)
            # Süre sorusu yalnızca belirgin hüküm bildiren cümlelerden üret
            if not re.search(r"içinde|itibaren|süresi|süresiz|az\s+olamaz|geçemez|aşam|eklenir|ertelen|durdurul|önce|sonra|sonunda", c, re.I):
                continue
            dogru_tok = f"{say_tok} {birim_tok}"
            yanlislar = yanlis_sureler(say_tok, birim_tok)
            bosluklu = c[:sm.start()] + "- - - -" + c[sm.end():]
            soru_metni = f"“{bosluklu}”\n\n{madde_goster} hükmüne göre, yukarıdaki cümlede boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?"
            if sure_eklenen < 2:
                if soru_ekle({
                    "kanun": kanun,
                    "bolum": bolum,
                    "seviye": "orta" if "en" not in c.lower() else "zor",
                    "tur": "madde",
                    "madde": madde_etiket,
                    "surum": SURUM,
                    "kaynak": f"{madde_etiket} ({url})",
                    "mevzuatUrl": url,
                    "mevzuatAlinti": c,
                    "soru": soru_metni,
                    "dogru": [dogru_tok],
                    "yanlis": yanlislar,
                    "aciklama": f"{madde_etiket} hükmünde öngörülen süre/sayı aynen şöyledir: {c}",
                }):
                    sure_eklenen += 1
                    kanun_sure_havuzu.setdefault(kanun, []).append((bolum, madde_etiket, c, dogru_tok))

            # Süreler tablosuna ekle (madde başına en fazla 2 temiz satır)
            sid = f"sur-oto-{data['kod']}-{m['id']}-{sure_eklenen}"
            if sid not in gorulen_sure_id and len(c) <= 210:
                gorulen_sure_id.add(sid)
                basl = "Karar / bildirim veya ilgili kanuni işlemden itibaren"
                if "itibaren" in c.lower():
                    mm_b = re.search(r"([^,;.]+\bitibaren\b)", c, re.I)
                    if mm_b:
                        basl = mm_b.group(1).strip()[:100]
                elif "önce" in c.lower():
                    basl = "İlgili oturum / işlem tarihinden önce"
                yeni_sureler.append({
                    "id": sid,
                    "bolumler": [bolum],
                    "kanun": kanun,
                    "madde": madde_etiket,
                    "konu": baslik if baslik and not baslik.startswith("Madde ") else c[:90],
                    "sure": say_tok,
                    "birim": birim_tok.capitalize(),
                    "baslangic": basl,
                    "istisna": c if len(c) <= 135 else c[:132] + "…",
                    "mevzuatUrl": url,
                    "surum": SURUM,
                })

        # 2) Bent-sayma (Çoklu Doğru + Olumsuz) soruları
        for gi, (head, items) in enumerate(bent_gruplarini_cikar(m)):
            olumlu_kok = bent_soru_koku(madde_etiket, head)
            olumsuz_kok = bent_soru_koku(madde_etiket, head, olumsuz=True)
            if olumlu_kok is None or olumsuz_kok is None:
                continue
            cel_adaylar = [
                it for mno, it in mevzuat_bent_havuzu.get(data["kod"], [])
                if mno != m["no"] and norm(it) not in govde_norm and 18 <= len(it) <= 125
            ]
            # Eşsiz çeldirici seç
            rng.shuffle(cel_adaylar)
            cel: list[str] = []
            seen_c = set()
            for x in cel_adaylar:
                nx = norm(x)
                if nx not in seen_c and nx not in {norm(z) for z in items}:
                    seen_c.add(nx)
                    cel.append(x)
                if len(cel) >= 6:
                    break

            temiz_head = head.rstrip(":; ").strip()
            if len(items) >= 2 and len(cel) >= 4 and gi < 2:
                # Çoklu doğru havuzlu soru
                dogru_list = items[:min(len(items), 4)]
                soru_ekle({
                    "kanun": kanun,
                    "bolum": bolum,
                    "seviye": "zor" if len(items) >= 4 else "orta",
                    "tur": "madde",
                    "madde": madde_etiket,
                    "surum": SURUM,
                    "kaynak": f"{madde_etiket} ({url})",
                    "mevzuatUrl": url,
                    "mevzuatAlinti": f"{temiz_head}: " + " / ".join(dogru_list),
                    "soru": olumlu_kok,
                    "dogru": dogru_list,
                    "yanlis": cel[:4],
                    "aciklama": f"{madde_etiket} bendinde sayılan unsurlar şunlardır: " + "; ".join(dogru_list) + ".",
                })

            if len(items) >= 4 and len(cel) >= 1 and gi < 2:
                # Klasik ÖSYM/PGM "yer almaz" sorusu
                soru_ekle({
                    "kanun": kanun,
                    "bolum": bolum,
                    "seviye": "dip",
                    "tur": "madde",
                    "madde": madde_etiket,
                    "surum": SURUM,
                    "kaynak": f"{madde_etiket} ({url})",
                    "mevzuatUrl": url,
                    "mevzuatAlinti": f"{temiz_head}: " + " / ".join(items[:5]),
                    "soru": olumsuz_kok,
                    "dogru": cel[:min(len(cel), 2)],
                    "yanlis": items[:4],
                    "aciklama": f"{madde_etiket} hükmünde {', '.join(items[:4])} yer alır. Listede bulunmayan işlemler: " + "; ".join(cel[:2]) + ".",
                })

        # 3) Makam / Merci / Yetki soruları
        merci_eklenen = 0
        for c in cumleler:
            if merci_eklenen >= 1:
                break
            bulunan_merciler = [mc for mc in MERCI_LIST if re.search(rf"\b{re.escape(mc)}\b", c)]
            if len(bulunan_merciler) != 1:
                continue
            mc = bulunan_merciler[0]
            if not re.search(r"tarafından|yetkilidir|atanır|onaylar|verilir|incelenir|karar\s+verir|yürütür|denetler|belirler", c, re.I):
                continue
            bosluklu = re.sub(rf"\b{re.escape(mc)}\b", "- - - -", c, count=1)
            diger = [x for x in MERCI_LIST if x != mc and norm(x) not in norm(c)]
            rng.shuffle(diger)
            if soru_ekle({
                "kanun": kanun,
                "bolum": bolum,
                "seviye": "orta",
                "tur": "madde",
                "madde": madde_etiket,
                "surum": SURUM,
                "kaynak": f"{madde_etiket} ({url})",
                "mevzuatUrl": url,
                "mevzuatAlinti": c,
                "soru": f"“{bosluklu}”\n\n{madde_goster} uyarınca, yukarıdaki cümlede boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?",
                "dogru": [mc],
                "yanlis": diger[:4],
                "aciklama": f"{madde_etiket} hükmüne göre ilgili görev/yetki {mc} tarafından yerine getirilir: {c}",
            }):
                merci_eklenen += 1

        # 4) Cezalar / Yaptırımlar soruları ve Cezalar Tablosu
        ceza_eklenen = 0
        for c in cumleler:
            cm = CEZA_RE.search(c)
            if not cm:
                continue
            yapt = cm.group(1)
            cid = f"cez-oto-{data['kod']}-{m['id']}-{ceza_eklenen}"
            if cid not in gorulen_ceza_id and len(c) <= 220 and ceza_eklenen < 2:
                gorulen_ceza_id.add(cid)
                ceza_eklenen += 1
                sinir_m = re.search(r"([^,;.]*(?:aya|yıla|güne|lirası|kadar|az\s+olmamak|arasında)[^,.;]*)", c, re.I)
                yeni_cezalar.append({
                    "id": cid,
                    "bolumler": [bolum],
                    "kanun": kanun,
                    "madde": madde_etiket,
                    "fiil": baslik if baslik and not baslik.startswith("Madde ") else c[:95],
                    "kosul": c[:130] + ("…" if len(c) > 130 else ""),
                    "yaptirimTuru": yapt.capitalize(),
                    "altUstSinir": sinir_m.group(1).strip()[:85] if sinir_m else yapt.capitalize(),
                    "birlikteAlternatif": "İlgili fıkradaki usul ve şartlara göre uygulanır",
                    "mevzuatUrl": url,
                    "surum": SURUM,
                })
                # Ceza türü veya sınırı sorusu
                tum_yapt = ["Uyarma cezası", "Kınama cezası", "Aylıktan kesme cezası", "Kademe ilerlemesinin durdurulması cezası", "Devlet memurluğundan çıkarma cezası", "Hapis cezası", "Adlî para cezası", "İdarî para cezası", "Tazyik hapsi", "İhalelere katılmaktan yasaklama"]
                y_clean = yapt.capitalize()
                if "cezası" not in y_clean.lower() and "hapsi" not in y_clean.lower() and "yasakla" not in y_clean.lower():
                    y_clean += " cezası"
                if "Disiplin" in madde_goster or "657" in madde_etiket or "ceza" in c.lower():
                    diger_y = [x for x in tum_yapt if norm(x) != norm(y_clean)]
                    rng.shuffle(diger_y)
                    bosluk_c = c[:cm.start()] + "- - - -" + c[cm.end():]
                    soru_ekle({
                        "kanun": kanun,
                        "bolum": bolum,
                        "seviye": "zor",
                        "tur": "madde",
                        "madde": madde_etiket,
                        "surum": SURUM,
                        "kaynak": f"{madde_etiket} ({url})",
                        "mevzuatUrl": url,
                        "mevzuatAlinti": c,
                        "soru": f"“{bosluk_c}”\n\n{madde_goster} hükmüne göre, yukarıdaki cümlede boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?",
                        "dogru": [cm.group(0)],
                        "yanlis": diger_y[:4],
                        "aciklama": f"{madde_etiket} uyarınca öngörülen yaptırım: {c}",
                    })

        # 5) Bölüm başına kompakt hatırlatma kartı (en fazla 5/bölüm)
        if baslik and not baslik.startswith("Madde ") and cumleler and gorulen_kart_bolum.get(bolum, 0) < 5:
            gorulen_kart_bolum[bolum] = gorulen_kart_bolum.get(bolum, 0) + 1
            ornek_c = cumleler[0]
            ipucu_m = SURE_RE.search(ornek_c) or CEZA_RE.search(ornek_c)
            ipucu = ipucu_m.group(0).strip() if ipucu_m else f"m.{m['no']} Temel Hüküm"
            yeni_kartlar.append({
                "id": f"krt-oto-{data['kod']}-{m['id']}",
                "bolumler": [bolum],
                "kanun": kanun,
                "baslik": f"{madde_etiket} · {baslik[:55]}",
                "ipucu": ipucu[:60],
                "acilim": ornek_c[:210] + ("…" if len(ornek_c) > 210 else ""),
                "sinir": baslik,
                "kaynak": madde_etiket,
                "mevzuatUrl": url,
                "surum": SURUM,
            })

    # Üçüncü geçiş: Aynı kanundan Çapraz Madde karma soruları (kanun bazlı farklı maddeler)
    for kanun, liste in kanun_sure_havuzu.items():
        if len(liste) < 4:
            continue
        # Aynı maddeden tekrar almayı önle
        tekil_m: list[tuple[str, str, str, str]] = []
        seen_m = set()
        for item in liste:
            if item[1] not in seen_m:
                seen_m.add(item[1])
                tekil_m.append(item)
        for start in range(0, len(tekil_m) - 3, 4):
            grup = tekil_m[start:start+4]
            bol = grup[0][0]
            madde_ozet = " / ".join(g[1] for g in grup)
            dogru_ifadeler = [f"{g[1]}: {g[2][:135]}" for g in grup[:2]]
            yanlis_ifadeler: list[str] = []
            for g in grup[2:4] + grup[:2]:
                mut_m = SURE_RE.search(g[2])
                if not mut_m:
                    continue
                ys = yanlis_sureler(mut_m.group(1), mut_m.group(2))
                if ys:
                    bozuk = g[2][:mut_m.start()] + ys[0] + g[2][mut_m.end():]
                    yanlis_ifadeler.append(f"{g[1]}: {bozuk[:135]}")
            if len(dogru_ifadeler) >= 2 and len(yanlis_ifadeler) >= 4:
                soru_ekle({
                    "kanun": kanun,
                    "bolum": bol,
                    "seviye": "akademik",
                    "tur": "capraz-madde",
                    "madde": madde_ozet,
                    "surum": SURUM,
                    "kaynak": f"{kanun.upper()} Karşılaştırmalı Çoklu Madde",
                    "mevzuatUrl": "https://www.mevzuat.gov.tr/",
                    "soru": f"{madde_ozet} hükümleri birlikte değerlendirildiğinde aşağıdaki ifadelerden hangisi/hangileri kanun metnine BİREBİR UYGUNDUR?",
                    "dogru": dogru_ifadeler,
                    "yanlis": yanlis_ifadeler[:4],
                    "aciklama": "Doğru şıklarda ilgili maddelerdeki süre ve usul kuralları aynen yer almaktadır; diğer şıklardaki süreler farklılaştırılmıştır.",
                })

    # Mevcut el yapımı tabloları koruyarak birleştir
    def birlestir_liste(dosya_adi: str, yeniler: list[dict], sinir: int | None = None) -> list[dict]:
        p = DATA_DIR / dosya_adi
        mevcut = json.loads(p.read_text(encoding="utf-8"))
        seen_id = {x["id"] for x in mevcut}
        seen_key = {norm(x.get("madde", "") + " " + x.get("sure", "") + " " + x.get("baslik", "") + " " + x.get("fiil", "")) for x in mevcut}
        eklenecek = []
        for y in yeniler:
            k = norm(y.get("madde", "") + " " + y.get("sure", "") + " " + y.get("baslik", "") + " " + y.get("fiil", ""))
            if y["id"] in seen_id or k in seen_key:
                continue
            seen_id.add(y["id"])
            seen_key.add(k)
            eklenecek.append(y)
            if sinir and len(mevcut) + len(eklenecek) >= sinir:
                break
        son = mevcut + eklenecek
        p.write_text(json.dumps(son, ensure_ascii=False, indent=2), encoding="utf-8")
        return son

    (DATA_DIR / "gys-sorular-mevzuat-detay.json").write_text(
        json.dumps(detay_sorular, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    son_sureler = birlestir_liste("gys-sureler.json", yeni_sureler, sinir=240)
    son_cezalar = birlestir_liste("gys-cezalar.json", yeni_cezalar, sinir=120)
    son_kartlar = birlestir_liste("gys-kartlar.json", yeni_kartlar, sinir=190)

    coklu = sum(1 for q in detay_sorular if len(q["dogru"]) > 1)
    capraz = sum(1 for q in detay_sorular if q["tur"] == "capraz-madde")
    print(f"Uretilen detay soru: {len(detay_sorular)} (coklu_dogru={coklu}, capraz_madde={capraz})")
    print(f"Sureler: {len(son_sureler)} | Cezalar: {len(son_cezalar)} | Kartlar: {len(son_kartlar)}")


if __name__ == "__main__":
    main()
