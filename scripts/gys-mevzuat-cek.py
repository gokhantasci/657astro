#!/usr/bin/env python3
"""Adalet Bakanlığı 2025 PGM GYS & ÜDS kapsamındaki tüm mevzuatların tam metinlerini
mevzuat.gov.tr ve yerel depodaki kanun/genelge kaynaklarından çekip
public/dosyalar/gys-mevzuat/<kod>.json altına yazar."""

from __future__ import annotations

import hashlib
import importlib.util
import json
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ILANLAR_PATH = ROOT / "src" / "data" / "gys-ilanlar-mevzuat.json"
MEVZUAT_DIR = ROOT / "src" / "data" / "mevzuat"
GENELGE_PATH = ROOT / "src" / "data" / "adalet-genelgeleri.json"
OUT_DIR = ROOT / "public" / "dosyalar" / "gys-mevzuat"

_hazirla_spec = importlib.util.spec_from_file_location("mevzuat_hazirla", ROOT / "scripts" / "mevzuat-hazirla.py")
_hazirla = importlib.util.module_from_spec(_hazirla_spec)
assert _hazirla_spec and _hazirla_spec.loader
_hazirla_spec.loader.exec_module(_hazirla)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "tr-TR,tr;q=0.9",
}

# GYS kapsamındaki ek birleşik mevzuat parçaları (ana kayda ek olarak ayrı madde kaynağı üretir)
EK_KAYNAKLAR = [
    {"kod": "4735", "ad": "4735 sayılı Kamu İhale Sözleşmeleri Kanunu", "grup": "Alan · Mali & İhale", "bolumler": ["4735:ihale-sozlesme"], "no": "4735", "tur": 1, "tertip": 5},
    {"kod": "4787", "ad": "4787 sayılı Aile Mahkemelerinin Kuruluş, Görev ve Yargılama Usullerine Dair Kanun", "grup": "Alan · Aile & Kadın", "bolumler": ["4787:aile-mahkemeleri"], "no": "4787", "tur": 1, "tertip": 5},
    {"kod": "7126", "ad": "7126 sayılı Sivil Savunma Kanunu", "grup": "Alan · Koruma & Güvenlik", "bolumler": ["7126:sivil-savunma"], "no": "7126", "tur": 1, "tertip": 3},
    {"kod": "5176-kanun", "ad": "5176 sayılı Kamu Görevlileri Etik Kurulu Kurulması Hakkında Kanun", "grup": "Ortak · Etik", "bolumler": ["ortak:etik"], "no": "5176", "tur": 1, "tertip": 5},
    {"kod": "tebligat-yon", "ad": "Tebligat Kanununun Uygulanmasına Dair Yönetmelik", "grup": "Alan · Tebligat", "bolumler": ["7201:genel", "7201:usul", "7201:ozel", "7201:kaza-idari-mali"], "no": "15828", "tur": 7, "tertip": 5},
    {"kod": "onleme-arama-yon", "ad": "Adlî ve Önleme Aramaları Yönetmeliği", "grup": "Alan · Koruma & Güvenlik", "bolumler": ["adli:onleme-aramalari"], "no": "8203", "tur": 7, "tertip": 5},
    {"kod": "adli-destek-yon", "ad": "Adlî Destek ve Mağdur Hizmetleri Yönetmeliği", "grup": "Alan · Mağdur Hizmetleri", "bolumler": ["adli-destek:yonetmelik"], "no": "38565", "tur": 7, "tertip": 5},
    {"kod": "cocuk-teslim-yon", "ad": "Çocuk Teslimi ve Çocukla Kişisel İlişki Kurulmasına İlişkin İlam ve Tedbir Kararlarının Yerine Getirilmesine Dair Yönetmelik", "grup": "Alan · Çocuk Hukuku", "bolumler": ["5395:cocuk-koruma"], "no": "39656", "tur": 7, "tertip": 5},
]


def indir_html(no: str, tur: int, tertip: int) -> tuple[str, int]:
    """Verilen mevzuat için iframe HTML'ini indirir; boş dönerse alternatif tertip dener."""
    denen_tertipler = list(dict.fromkeys([tertip, 5, 3, 4]))
    for tp in denen_tertipler:
        url = f"https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur={tur}&MevzuatNo={urllib.parse.quote(no)}&MevzuatTertip={tp}"
        for _ in range(2):
            try:
                req = urllib.request.Request(url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=25) as r:
                    raw = r.read().decode("utf-8", errors="replace")
                if "Madde" in raw or "MADDE" in raw:
                    return raw, tp
            except Exception:
                time.sleep(0.5)
    return "", tertip


def url_parcala(url: str) -> tuple[str, int, int] | None:
    parsed = urllib.parse.urlparse(url)
    qs = urllib.parse.parse_qs(parsed.query)
    no = qs.get("MevzuatNo", [""])[0]
    tur = qs.get("MevzuatTur", [""])[0]
    tertip = qs.get("MevzuatTertip", ["5"])[0]
    if not no or not tur:
        return None
    return no, int(tur), int(tertip)


def bigm_genelgeleri_olustur(meta: dict) -> dict:
    """Adalet Bakanlığı ve BİGM genelgelerini yerel genelge arşivinden derler."""
    maddeler = []
    if GENELGE_PATH.exists():
        raw = json.loads(GENELGE_PATH.read_text(encoding="utf-8"))
        liste = raw if isinstance(raw, list) else raw.get("genelgeler", [])
        hedef_nolar = {"123", "124", "124/1", "125", "145", "150", "153", "154"}
        for g in liste:
            gno = str(g.get("no", "")).strip()
            birim = str(g.get("birim", "") or g.get("kaynakBirim", "")).lower()
            baslik = str(g.get("baslik", "")).strip()
            if gno in hedef_nolar or "bilgi işlem" in birim or "uyap" in baslik.lower():
                ozet = str(g.get("ozet", "") or g.get("metin", "")).strip()
                maddeler.append({
                    "id": f"gen{gno.replace('/', '_') or len(maddeler)+1}",
                    "no": gno or str(len(maddeler) + 1),
                    "baslik": baslik or f"Genelge {gno}",
                    "kapsam": str(g.get("birim", "Adalet Bakanlığı")),
                    "fikralar": [ozet] if ozet else [baslik],
                })
    raw_bytes = json.dumps(maddeler, ensure_ascii=False).encode("utf-8")
    return {
        "kod": meta["kod"],
        "ad": meta["ad"],
        "grup": meta["grup"],
        "bolumler": meta["bolumler"],
        "surum": meta["surum"],
        "mevzuatUrl": meta["url"],
        "surumHash": hashlib.sha256(raw_bytes).hexdigest()[:16],
        "maddeSayisi": len(maddeler),
        "maddeler": maddeler,
    }


def yerel_mevzuattan_donustur(no: str, meta: dict) -> dict | None:
    src = MEVZUAT_DIR / f"{no}.json"
    if not src.exists():
        return None
    d = json.loads(src.read_text(encoding="utf-8"))
    maddeler = [
        {
            "id": m["id"],
            "no": m["no"],
            "baslik": m["baslik"],
            "kapsam": m.get("kapsam", ""),
            "fikralar": m.get("fikralar", []),
        }
        for m in d.get("maddeler", [])
    ]
    return {
        "kod": meta["kod"],
        "ad": meta["ad"],
        "grup": meta["grup"],
        "bolumler": meta["bolumler"],
        "surum": meta.get("surum", "2025-08-20"),
        "mevzuatUrl": d.get("mevzuatUrl", meta["url"]),
        "kabulTarihi": d.get("kabulTarihi", ""),
        "rgTarih": d.get("rgTarih", ""),
        "rgSayi": d.get("rgSayi", ""),
        "surumHash": d.get("surumHash", ""),
        "maddeSayisi": len(maddeler),
        "maddeler": maddeler,
    }


def kanunu_yaz(meta: dict, no: str, tur: int, tertip: int) -> dict:
    yerel = yerel_mevzuattan_donustur(no, meta)
    if yerel and yerel["maddeSayisi"] > 0:
        return yerel

    raw, used_tp = indir_html(no, tur, tertip)
    if not raw:
        return {
            "kod": meta["kod"],
            "ad": meta["ad"],
            "grup": meta["grup"],
            "bolumler": meta["bolumler"],
            "surum": meta.get("surum", "2025-08-20"),
            "mevzuatUrl": meta["url"],
            "surumHash": "",
            "maddeSayisi": 0,
            "maddeler": [],
        }

    coz = _hazirla.kanun_cozumle(
        {"no": no, "kisaAd": meta["kod"], "ad": meta["ad"], "tur": tur, "tertip": used_tp, "sucKanunu": False},
        raw,
    )
    maddeler = [
        {
            "id": m["id"],
            "no": m["no"],
            "baslik": m["baslik"],
            "kapsam": m.get("kapsam", ""),
            "fikralar": m.get("fikralar", []),
        }
        for m in coz["maddeler"]
    ]
    return {
        "kod": meta["kod"],
        "ad": meta["ad"],
        "grup": meta["grup"],
        "bolumler": meta["bolumler"],
        "surum": meta.get("surum", "2025-08-20"),
        "mevzuatUrl": coz["mevzuatUrl"],
        "kabulTarihi": coz.get("kabulTarihi", ""),
        "rgTarih": coz.get("rgTarih", ""),
        "rgSayi": coz.get("rgSayi", ""),
        "surumHash": coz.get("surumHash", ""),
        "maddeSayisi": len(maddeler),
        "maddeler": maddeler,
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ilan = json.loads(ILANLAR_PATH.read_text(encoding="utf-8"))
    dizin = []
    basarisiz = []

    hedefler: list[tuple[dict, str, int, int]] = []
    for m in ilan["mevzuatlar"]:
        if m["kod"] == "bigm":
            veri = bigm_genelgeleri_olustur(m)
            (OUT_DIR / f"{m['kod']}.json").write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            dizin.append({"kod": veri["kod"], "ad": veri["ad"], "maddeSayisi": veri["maddeSayisi"], "bolumler": veri["bolumler"]})
            print(f"[OK] {veri['kod']:<18} -> {veri['maddeSayisi']} genelge/madde")
            continue
        parca = url_parcala(m["url"])
        if not parca:
            continue
        hedefler.append((m, *parca))

    for ek in EK_KAYNAKLAR:
        ek_meta = {
            "kod": ek["kod"],
            "ad": ek["ad"],
            "grup": ek["grup"],
            "bolumler": ek["bolumler"],
            "surum": "2025-08-20",
            "url": f"https://www.mevzuat.gov.tr/mevzuat?MevzuatNo={ek['no']}&MevzuatTur={ek['tur']}&MevzuatTertip={ek['tertip']}",
        }
        hedefler.append((ek_meta, ek["no"], ek["tur"], ek["tertip"]))

    onbellek: dict[tuple[str, int], dict] = {}
    for meta, no, tur, tertip in hedefler:
        cache_key = (no, tur)
        if cache_key in onbellek:
            veri = dict(onbellek[cache_key])
            veri["kod"] = meta["kod"]
            veri["ad"] = meta["ad"]
            veri["grup"] = meta["grup"]
            veri["bolumler"] = meta["bolumler"]
        else:
            veri = kanunu_yaz(meta, no, tur, tertip)
            if veri["maddeSayisi"] > 0:
                onbellek[cache_key] = veri
            time.sleep(0.25)

        out_path = OUT_DIR / f"{meta['kod']}.json"
        out_path.write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        dizin.append({
            "kod": veri["kod"],
            "ad": veri["ad"],
            "grup": veri["grup"],
            "bolumler": veri["bolumler"],
            "maddeSayisi": veri["maddeSayisi"],
            "mevzuatUrl": veri["mevzuatUrl"],
        })
        durum = "OK" if veri["maddeSayisi"] > 0 else "BOS"
        print(f"[{durum}] {veri['kod']:<18} (no={no}, tur={tur}) -> {veri['maddeSayisi']} madde")
        if veri["maddeSayisi"] == 0:
            basarisiz.append((veri["kod"], no, tur, meta["url"]))

    now = datetime.now(timezone(offset=datetime.now().astimezone().utcoffset())).isoformat(timespec="seconds")
    (OUT_DIR / "dizin.json").write_text(
        json.dumps({"guncelleme": now, "toplamMevzuat": len(dizin), "toplamMadde": sum(x["maddeSayisi"] for x in dizin), "mevzuatlar": dizin}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"\nToplam {len(dizin)} mevzuat, {sum(x['maddeSayisi'] for x in dizin)} madde -> {OUT_DIR}")
    if basarisiz:
        print("Bos donenler:", basarisiz)


if __name__ == "__main__":
    main()
