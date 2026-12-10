from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from rapidocr_onnxruntime import RapidOCR


ROOT = Path(__file__).resolve().parents[1]
ARCHIVE_PATH = ROOT / "src" / "data" / "adalet-genelgeleri.json"
IMAGE_ROOT = ROOT / "tmp" / "pdfs" / "rendered"
OUTPUT_ROOT = ROOT / "public" / "dosyalar" / "gys-mevzuat"

CONFIGS = {
    "25-1": "025/1 No'lu Genelge Resmi Yazışmalar",
    "79": "079 No'lu Genelge Resmi Yazışma ve Tebligat İşlemlerinde Uyulması Gereken Esaslar",
    "127": "127 No'lu Genelge Yol Giderleri ve Tazminatı",
    "128-1": "128-1 No'lu Genelge Arşiv Hizmetleri",
    "129": "129 No'lu Genelge Resmi Taşıt Kullanımı",
    "138-1": "138/1 No'lu Genelge Kamu Zararını Takibe ve Değerlendirmeye Yetkili Birimler",
    "168": "168 No'lu Genelge Adli ve İdari Yargı Faaliyet Raporları",
    "170-1": "170-1 No'lu Cinsel Dokunulmazlığa Karşı İşlenen Suç Soruşturmaları Genelgesi",
    "2012-20": "2012/20 Sayılı Genelge — Çocuk İzlem Merkezi (ÇİM)",
    "149": "149 No'lu Genelge Harcama Yetkilisi ve Gerçekleştirme Görevlisi",
    "123": "123 No'lu Genelge Bilgisayar ve Yan Donanımları Kullanma Talimatı",
    "124-1": "124-1 No'lu Genelge UYAP Uygulamaları",
    "125": "125 No'lu Genelge Teknik Birimlerin Görev, Yetki ve Sorumlulukları",
}


def clean(lines: list[str]) -> str:
    text = " ".join(line.strip() for line in lines if line.strip())
    return re.sub(r"\s+", " ", text).strip()


def version(first_page: str) -> str:
    # Başlıktaki sayı numaralarından kaçınmak için ilk 1.500 karakterde açık
    # gün.ay.yıl biçimini arar; bulunamazsa arşiv tarama tarihi kullanılmaz.
    for day, month, year in re.findall(r"\b([0-3]?\d)[./-]([01]?\d)[./-](20\d{2})\b", first_page[:1500]):
        d, m = int(day), int(month)
        if 1 <= d <= 31 and 1 <= m <= 12:
            return f"{year}-{m:02d}-{d:02d}"
    return "resmi-pdf"


def main() -> None:
    archive = json.loads(ARCHIVE_PATH.read_text(encoding="utf-8"))
    engine = RapidOCR()
    summary = {}
    selected = set(sys.argv[1:])
    for code, title in CONFIGS.items():
        if selected and code not in selected:
            continue
        entry = next((item for item in archive if item.get("baslik") == title), None)
        if code == "2012-20":
            entry = {
                "baslik": title,
                "kaynak": "https://magdur.adalet.gov.tr/Resimler/Dokuman/7082024103214Ba%C5%9Fbakanl%C4%B1k%20Mevzuat%C4%B1%20Geli%C5%9Ftirme%20ve%20Yay%C4%B1n%20Genel%20M%C3%BCd%C3%BCrl%C3%BC%C4%9F%C3%BC.pdf",
                "sha256": "",
            }
        if not entry:
            raise RuntimeError(f"{code}: arşiv kaydı bulunamadı")
        if code == "129":
            entry = {
                **entry,
                "baslik": "129/1 sayılı Genelge Resmî Taşıt Kullanımı",
                "kaynak": "https://dhdb.adalet.gov.tr/Resimler/SayfaDokuman/26112019152133129_1%20say%C4%B1l%C4%B1%20Resmi%20Ta%C5%9F%C4%B1t%20Kullan%C4%B1m%C4%B1%20Genelgesi.pdf",
                "sha256": "",
            }
        pages = []
        images = sorted((IMAGE_ROOT / code).glob("page-*.png"))
        if not images:
            raise RuntimeError(f"{code}: sayfa görüntüsü bulunamadı")
        for index, image in enumerate(images, start=1):
            result, _ = engine(str(image))
            page_text = clean([str(row[1]) for row in (result or [])])
            if len(page_text) < 80:
                raise RuntimeError(f"{code} sayfa {index}: OCR metni çok kısa ({len(page_text)})")
            pages.append(page_text)
            print(f"{code} {index}/{len(images)} {len(page_text)}", flush=True)
        payload = {
            "kod": f"adalet-genelge-{code}",
            "ad": entry["baslik"],
            "grup": "Alan · Adalet Bakanlığı Genelgeleri",
            "bolumler": ["genelge:arsiv"],
            "surum": "2012-10-04" if code == "2012-20" else version(pages[0]),
            "mevzuatUrl": entry["kaynak"],
            "pdfSha256": entry.get("sha256", ""),
            "metinEldeEtme": "Adalet Bakanlığı resmî tarama PDF'si; 200 DPI sayfa görüntüsü RapidOCR ile okunmuş ve sayfa düzeyinde kaynaklandırılmıştır.",
            "maddeSayisi": len(pages),
            "maddeler": [
                {
                    "id": f"sayfa-{index}",
                    "no": f"Sayfa {index}",
                    "baslik": f"{entry['baslik']} · sayfa {index}",
                    "kapsam": f"{entry['baslik']} · resmî PDF sayfası",
                    "fikralar": [page],
                }
                for index, page in enumerate(pages, start=1)
            ],
        }
        output = OUTPUT_ROOT / f"adalet-genelge-{code}.json"
        output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        summary[code] = {"sayfa": len(pages), "karakter": sum(map(len, pages)), "surum": payload["surum"]}
    print(json.dumps(summary, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
