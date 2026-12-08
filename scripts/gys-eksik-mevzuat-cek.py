#!/usr/bin/env python3
"""Eksik GYS derslerinin resmî mevzuat metinlerini güvenli biçimde ekler.

Yalnız başarılı indirilen ve maddelere ayrılan belgeleri yazar; mevcut dosyayı
boş/başarısız yanıtla ezmez.
"""

from __future__ import annotations

import importlib.util
import json
import sys
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "dosyalar" / "gys-mevzuat"
PARSER_PATH = ROOT / "scripts" / "mevzuat-hazirla.py"

spec = importlib.util.spec_from_file_location("mevzuat_hazirla", PARSER_PATH)
parser = importlib.util.module_from_spec(spec)
assert spec and spec.loader
spec.loader.exec_module(parser)

TARGETS = [
    {"no": "5237", "kisaAd": "TCK", "ad": "Türk Ceza Kanunu", "tur": 1, "tertip": 5, "sucKanunu": True},
    {"no": "1136", "kisaAd": "Avukatlık K.", "ad": "Avukatlık Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "2828", "kisaAd": "Sosyal Hizmetler K.", "ad": "Sosyal Hizmetler Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5510", "kisaAd": "SSGSS K.", "ad": "Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "4721", "kisaAd": "TMK", "ad": "Türk Medenî Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "3717", "kisaAd": "Yol Gideri K.", "ad": "Adli Personel ile Devlet Davalarını Takip Edenlere Yol Gideri ve Tazminat Verilmesi Hakkında Kanun", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "2802", "kisaAd": "Hâkimler ve Savcılar K.", "ad": "Hâkimler ve Savcılar Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5442", "kisaAd": "İl İdaresi K.", "ad": "İl İdaresi Kanunu", "tur": 1, "tertip": 3, "sucKanunu": False},
    {"no": "5393", "kisaAd": "Belediye K.", "ad": "Belediye Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "5302", "kisaAd": "İl Özel İdaresi K.", "ad": "İl Özel İdaresi Kanunu", "tur": 1, "tertip": 5, "sucKanunu": False},
    {"no": "63", "kisaAd": "63 sayılı CBK", "ad": "Suç Mağdurlarının Desteklenmesine Dair Cumhurbaşkanlığı Kararnamesi", "tur": 19, "tertip": 5, "sucKanunu": False},
]


def fetch(meta: dict) -> dict:
    url = (
        "https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe"
        f"?MevzuatTur={meta['tur']}&MevzuatNo={meta['no']}&MevzuatTertip={meta['tertip']}"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=35) as response:
        raw = response.read().decode("utf-8", errors="replace")
    result = parser.kanun_cozumle(meta, raw)
    if not result.get("maddeler"):
        raise RuntimeError(f"{meta['no']}: resmî yanıt maddelere ayrılamadı")
    return result


def to_public(data: dict) -> dict:
    return {
        "kod": data["no"],
        "ad": data["ad"],
        "grup": "Ek GYS Mevzuatı",
        "bolumler": [],
        "surum": datetime.now().astimezone().date().isoformat(),
        "mevzuatUrl": data["mevzuatUrl"],
        "kabulTarihi": data.get("kabulTarihi", ""),
        "rgTarih": data.get("rgTarih", ""),
        "rgSayi": data.get("rgSayi", ""),
        "surumHash": data.get("surumHash", ""),
        "maddeSayisi": len(data["maddeler"]),
        "maddeler": [
            {
                "id": item["id"],
                "no": item["no"],
                "baslik": item["baslik"],
                "kapsam": item.get("kapsam", ""),
                "fikralar": item.get("fikralar", []),
            }
            for item in data["maddeler"]
        ],
    }


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    written = []
    requested = set(sys.argv[1:])
    targets = [meta for meta in TARGETS if not requested or meta["no"] in requested]
    if requested and len(targets) != len(requested):
        known = {meta["no"] for meta in TARGETS}
        raise SystemExit(f"Bilinmeyen mevzuat numarası: {', '.join(sorted(requested - known))}")
    for meta in targets:
        data = to_public(fetch(meta))
        target = OUT / f"{meta['no']}.json"
        target.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        written.append({"kod": data["kod"], "maddeSayisi": data["maddeSayisi"], "surumHash": data["surumHash"]})
        print(f"[OK] {data['kod']}: {data['maddeSayisi']} madde")
    print(json.dumps({"yazilan": written}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
