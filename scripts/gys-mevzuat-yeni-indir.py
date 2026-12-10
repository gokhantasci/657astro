#!/usr/bin/env python3
"""Yerelde olmayan bir mevzuatı mevzuat.gov.tr'den indirip gys-mevzuat biçiminde yazar.
Kullanım: py -3 scripts/gys-mevzuat-yeni-indir.py KOD TUR TERTIP "Ad" "Grup" bolum1[,bolum2]"""
import importlib.util, json, re, sys
from datetime import datetime
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("yenile", ROOT / "scripts" / "gys-mevzuat-resmi-yenile.py")
y = importlib.util.module_from_spec(spec); spec.loader.exec_module(y)
kod, tur, tertip, ad, grup, bolumler = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5], sys.argv[6].split(',')
if not re.fullmatch(r'[0-9]{1,6}', kod):
    raise SystemExit('gecersiz kod')
OUT = (ROOT / 'public' / 'dosyalar' / 'gys-mevzuat').resolve()
hedef = (OUT / f'{kod}.json').resolve()
if hedef.parent != OUT:
    raise SystemExit('gecersiz hedef yol')
ham = y.indir(kod, tur, tertip)
c = y.parser.kanun_cozumle({"no": kod, "kisaAd": kod, "ad": ad, "tur": tur, "tertip": tertip, "sucKanunu": False}, ham)
m = c.get("maddeler", [])
if len(m) < 20: raise SystemExit(f"{kod}: yalnız {len(m)} madde ayrıştırıldı, yazılmadı")
out = {"kod": kod, "ad": ad, "grup": grup, "bolumler": bolumler, "surum": datetime.now().astimezone().date().isoformat(),
  "mevzuatUrl": c.get("mevzuatUrl"), "kabulTarihi": c.get("kabulTarihi", ""), "rgTarih": c.get("rgTarih", ""), "rgSayi": c.get("rgSayi", ""),
  "surumHash": c.get("surumHash", ""), "maddeSayisi": len(m),
  "maddeler": [{"id": x["id"], "no": x["no"], "baslik": x["baslik"], "kapsam": x.get("kapsam", ""), "fikralar": x.get("fikralar", [])} for x in m]}
hedef.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(kod, len(m), "madde", out["rgTarih"], out["rgSayi"])
