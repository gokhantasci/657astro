#!/usr/bin/env python3
"""Yerel GYS mevzuatını mevzuat.gov.tr'deki güncel metinle güvenli yeniler.

Yalnız URL'sinden kimliği çözülen, başarıyla indirilen ve mevcut madde sayısının
en az yüzde 70'i kadar madde ayrıştırılan belgeleri yazar. Başarısız yanıtlar
mevcut kaynağı değiştirmez.
"""

from __future__ import annotations

import importlib.util
import json
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "dosyalar" / "gys-mevzuat"
PARSER_PATH = ROOT / "scripts" / "mevzuat-hazirla.py"
HEADERS = {"User-Agent": "Mozilla/5.0", "Accept-Language": "tr-TR,tr;q=0.9"}

spec = importlib.util.spec_from_file_location("mevzuat_hazirla", PARSER_PATH)
parser = importlib.util.module_from_spec(spec)
assert spec and spec.loader
spec.loader.exec_module(parser)


def kimlik(url: str) -> tuple[str, int, int] | None:
    query = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
    no = query.get("MevzuatNo", [""])[0]
    tur = query.get("MevzuatTur", [""])[0]
    tertip = query.get("MevzuatTertip", ["5"])[0]
    return (no, int(tur), int(tertip)) if no and tur else None


def indir(no: str, tur: int, tertip: int) -> str:
    url = (
        "https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe"
        f"?MevzuatTur={tur}&MevzuatNo={urllib.parse.quote(no)}&MevzuatTertip={tertip}"
    )
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=40) as response:
        ham = response.read()
        bildirilen = response.headers.get_content_charset()
    adaylar = list(dict.fromkeys([bildirilen, "utf-8", "cp1254", "iso-8859-9"]))
    cozumler = [(kodlama, ham.decode(kodlama, errors="replace")) for kodlama in adaylar if kodlama]
    # Gerçek UTF-8 yanıtlar ilk sırada kalır; Windows-1254 sayfalarda ise
    # en az U+FFFD üreten çözüm seçilerek Türkçe karakterler korunur.
    secilen = min(cozumler, key=lambda item: item[1].count("�"))
    indir.son_bilgi = {
        "bildirilen": bildirilen,
        "secilen": secilen[0],
        "adaylar": {kodlama: metin.count("�") for kodlama, metin in cozumler},
        "ilkBaytlar": ham[:80].hex(),
    }
    return secilen[1]


def yenile(path: Path) -> dict:
    eski = json.loads(path.read_text(encoding="utf-8"))
    belge_kimligi = kimlik(str(eski.get("mevzuatUrl", "")))
    if not belge_kimligi:
        return {"kod": eski.get("kod", path.stem), "durum": "atlandi", "neden": "resmi-url-yok"}
    no, tur, tertip = belge_kimligi
    ham = indir(no, tur, tertip)
    cozum = parser.kanun_cozumle(
        {
            "no": no,
            "kisaAd": eski.get("kod", path.stem),
            "ad": eski.get("ad", path.stem),
            "tur": tur,
            "tertip": tertip,
            "sucKanunu": False,
        },
        ham,
    )
    maddeler = cozum.get("maddeler", [])
    if str(eski.get("kod", path.stem)) == "2709":
        # Resmî Anayasa sayfasının sonunda değişiklik kanunlarının tam metinleri
        # de bulunur. Aynı madde kimliğinin _2, _3... kopyaları Anayasa maddesi
        # değildir; üretim kaynağına alınmaz.
        maddeler = [madde for madde in maddeler if not re.search(r"_\d+$", str(madde.get("id", "")))]
    onceki_sayi = len(eski.get("maddeler", []))
    alt_sinir = max(1, int(onceki_sayi * 0.70))
    if len(maddeler) < alt_sinir:
        raise RuntimeError(f"ayristirilan madde sayisi dusuk: {len(maddeler)} < {alt_sinir}")
    yeni = {
        **eski,
        "surum": datetime.now().astimezone().date().isoformat(),
        "mevzuatUrl": cozum.get("mevzuatUrl", eski.get("mevzuatUrl")),
        "kabulTarihi": cozum.get("kabulTarihi", eski.get("kabulTarihi", "")),
        "rgTarih": cozum.get("rgTarih", eski.get("rgTarih", "")),
        "rgSayi": cozum.get("rgSayi", eski.get("rgSayi", "")),
        "surumHash": cozum.get("surumHash", ""),
        "maddeSayisi": len(maddeler),
        "maddeler": [
            {
                "id": madde["id"],
                "no": madde["no"],
                "baslik": madde["baslik"],
                "kapsam": madde.get("kapsam", ""),
                "fikralar": madde.get("fikralar", []),
            }
            for madde in maddeler
        ],
    }
    path.write_text(json.dumps(yeni, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return {"kod": yeni.get("kod", path.stem), "durum": "yenilendi", "onceki": onceki_sayi, "yeni": len(maddeler)}


def incele(path: Path) -> dict:
    """Yazmadan, resmî HTML'deki madde başlığı biçimlerini raporlar."""
    eski = json.loads(path.read_text(encoding="utf-8"))
    belge_kimligi = kimlik(str(eski.get("mevzuatUrl", "")))
    if not belge_kimligi:
        raise RuntimeError("resmi-url-yok")
    no, tur, tertip = belge_kimligi
    ham = indir(no, tur, tertip)
    paragraflar, _ = parser.temiz_paragraflar(ham)
    madde_gecen = [p["txt"] for p in paragraflar if re.search(r"\b(?:MADDE|Madde|madde)\b", p["txt"])]
    baslayan = [
        metin for metin in madde_gecen
        if re.match(r"^(?:Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde|Madde|MADDE|EK\s+MADDE|GEÇİCİ\s+MADDE)\b", metin)
    ]
    cozum = parser.kanun_cozumle(
        {"no": no, "kisaAd": eski.get("kod", path.stem), "ad": eski.get("ad", path.stem), "tur": tur, "tertip": tertip, "sucKanunu": False},
        ham,
    )
    return {
        "kod": eski.get("kod", path.stem),
        "kodlama": getattr(indir, "son_bilgi", {}),
        "hamBayt": len(ham.encode("utf-8")),
        "paragraf": len(paragraflar),
        "maddeGecen": len(madde_gecen),
        "maddeIleBaslayan": len(baslayan),
        "ayristirilan": len(cozum.get("maddeler", [])),
        "baslayanIlk": baslayan[:20],
        "baslayanSon": baslayan[-20:],
        "maddeGecenOrnek": madde_gecen[:30],
        "paragrafIlk": [
            {"txt": p["txt"], "center": p.get("center"), "bold": p.get("bold")}
            for p in paragraflar[:60]
        ],
    }


def main() -> None:
    salt_inceleme = "--incele" in sys.argv[1:]
    kodlar = [arg for arg in sys.argv[1:] if arg != "--incele"]
    if not kodlar:
        raise SystemExit("Kullanim: py -3 scripts/gys-mevzuat-resmi-yenile.py <kod> [<kod> ...]")
    sonuc = []
    for kod in kodlar:
        path = OUT / f"{kod}.json"
        if not path.exists():
            sonuc.append({"kod": kod, "durum": "atlandi", "neden": "dosya-yok"})
            continue
        try:
            sonuc.append(incele(path) if salt_inceleme else yenile(path))
        except Exception as exc:  # Belge bazında güvenli devam et.
            sonuc.append({"kod": kod, "durum": "hata", "neden": str(exc)})
    print(json.dumps({"sonuc": sonuc}, ensure_ascii=False, indent=2))
    if any(item.get("durum") == "hata" for item in sonuc):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
