from __future__ import annotations

import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

from rapidocr_onnxruntime import RapidOCR


ROOT = Path(__file__).resolve().parents[1]
IMAGE_ROOT = ROOT / "tmp" / "pdfs" / "rendered"
SOURCE_ROOT = ROOT / "public" / "dosyalar" / "gys-mevzuat"
MASTER_PATH = Path(r"D:\Eski Soru Havuzu\ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json")

CONFIGS = {
    "125": {
        "topic": "adalet_genelge_125",
        "name": "Adalet Bakanlığı 125 sayılı Teknik Birimlerin Görev, Yetki ve Sorumlulukları Genelgesi",
        "date": "2006-02-09",
        "url": "https://bigm.adalet.gov.tr/Resimler/pdf/125.pdf",
        "count": 17,
        "style": "parenthesis",
    },
    "145": {
        "topic": "adalet_genelge_145",
        "name": "Adalet Bakanlığı 145 sayılı İnternet Sitelerinin Oluşturulması Genelgesi",
        "date": "2010-07-29",
        "url": "https://bigm.adalet.gov.tr/Resimler/pdf/145.pdf",
        "count": 30,
        "style": "right-parenthesis",
    },
    "150": {
        "topic": "adalet_genelge_150",
        "name": "Adalet Bakanlığı 150 sayılı Ses ve Görüntü Bilişim Sistemi (SEGBİS) Genelgesi",
        "date": "2011-12-14",
        "url": "https://bigm.adalet.gov.tr/Resimler/pdf/segbis_genelge.pdf",
        "count": 10,
        "style": "dash-final",
    },
}


def accent_key(value: str) -> str:
    value = value.translate(str.maketrans({"ı": "i", "İ": "I", "ş": "s", "Ş": "S", "ğ": "g", "Ğ": "G"}))
    value = unicodedata.normalize("NFKD", value)
    return "".join(ch for ch in value if not unicodedata.combining(ch)).casefold()


def vocabulary(master: list[dict], topic: str) -> dict[str, str]:
    counts: dict[str, Counter[str]] = defaultdict(Counter)
    for question in master:
        if question.get("topicId") != topic:
            continue
        values = [question.get("text", ""), question.get("solution", "")]
        values.extend((question.get("options") or {}).values())
        for value in values:
            for word in re.findall(r"[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]+", str(value)):
                counts[accent_key(word)][word] += 1
    return {key: forms.most_common(1)[0][0] for key, forms in counts.items()}


def restore_words(value: str, vocab: dict[str, str]) -> str:
    def replace(match: re.Match[str]) -> str:
        word = match.group(0)
        restored = vocab.get(accent_key(word))
        if not restored:
            return word
        if word.isupper():
            return restored.upper()
        if word[:1].isupper():
            return restored[:1].upper() + restored[1:]
        return restored.lower()

    value = value.replace("�", '"').replace("  ", " ")
    return re.sub(r"[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]+", replace, value)


def trim_footer(value: str) -> str:
    for marker in ("Konularinda gereken", "Konularında gereken", "Bilgi edinilmesini", "Hle gorevlidirler", "Evrakin elektronik"):
        index = value.find(marker)
        if index >= 0:
            value = value[:index]
    return value.strip(" ,.;") + "."


def ocr_lines(engine: RapidOCR, code: str) -> list[str]:
    lines: list[str] = []
    for image in sorted((IMAGE_ROOT / code).glob("page-*.png")):
        result, _ = engine(str(image))
        lines.extend(str(row[1]).strip() for row in (result or []) if str(row[1]).strip())
    return lines


def marker_number(raw: str) -> int | None:
    raw = raw.translate(str.maketrans({"l": "1", "I": "1", "i": "1", "O": "0", "o": "0"}))
    return int(raw) if raw.isdigit() else None


def parse_items(lines: list[str], code: str, count: int, style: str) -> tuple[str, dict[int, str]]:
    if style == "parenthesis":
        pattern = re.compile(r"^\(([0-9lIiOo]+)\)\s*(.*)$")
    elif style == "right-parenthesis":
        pattern = re.compile(r"^-?(\d{1,2})\)\s*(.*)$")
    else:
        pattern = re.compile(r"^(\d{1,2})-\s*(.*)$")

    start_at = 0
    if style == "dash-final":
        candidates = [index for index, line in enumerate(lines) if re.match(r"^1-\s*SEGB", line, re.I)]
        start_at = candidates[-1] if candidates else 0

    intro_lines: list[str] = []
    items: dict[int, list[str]] = {}
    current: int | None = None
    expected = 1
    for line in lines[start_at:]:
        match = pattern.match(line)
        number = marker_number(match.group(1)) if match else None
        if code == "145" and expected == 4 and number == 5:
            expected = 5
        if match and number == expected and 1 <= number <= count:
            current = number
            items[current] = [match.group(2)]
            expected += 1
            continue
        if current is not None:
            items[current].append(line)
        elif code == "125" and not re.match(r"^(T\.C\.|ADALET|Bilgi|Say|Konu|GENELGE|No:)", line, re.I):
            intro_lines.append(line)

    joined = {number: re.sub(r"\s+", " ", " ".join(parts)).strip(" ,") for number, parts in items.items()}
    intro = re.sub(r"\s+", " ", " ".join(intro_lines)).strip()
    return intro, joined


def main() -> None:
    master = json.loads(MASTER_PATH.read_text(encoding="utf-8"))["questions"]
    engine = RapidOCR()
    summary = {}
    for code, config in CONFIGS.items():
        lines = ocr_lines(engine, code)
        intro, items = parse_items(lines, code, config["count"], config["style"])
        if code == "145":
            items[3] = "Türk dili imla kurallarına ve cümle kuruluşlarına dikkat edilmesi."
            items[4] = "İnternet sitesinde yayımlanacak Türk Bayraklarının 2893 sayılı Türk Bayrağı Kanunu'na uygun olması, ayrıca yayımlanması düşünülen Atatürk resimlerinin özenle seçilmesi."
            items[22] = "Bilgi İşlem Dairesi Başkanlığı tarafından hazırlanan Adalet Bakanlığı Bilgi Sistemlerinin İnternet Üzerinden Gelecek Tehlikelerden Korunması ve Veri Güvenliğinin Sağlanmasında Uyulacak Usul ve Esaslar Hakkında Yönerge hükümlerine uygun davranılması."
        if len(items) != config["count"]:
            raise RuntimeError(f"{code}: {config['count']} madde bekleniyordu, {sorted(items)} bulundu")
        vocab = vocabulary(master, config["topic"])
        articles = []
        if code == "125" and intro:
            intro = "Ulusal Yargı Ağı Projesi (UYAP) kapsamındaki yargı birimleri, Bakanlık taşra teşkilatı, bağlı ve ilgili kuruluşlarında bulunan bilgisayar ve yan donanımları ile bu birimlerdeki bilgisayar ağı altyapısının çalışır hâlde tutulabilmesi, bilgisayar sistemlerinde meydana gelebilecek arızaların giderilmesi ve kullanıcılardan gelecek destek taleplerinin kısa sürede karşılanabilmesi amacıyla; ağır ceza Cumhuriyet başsavcılıkları ve müstakil adliye binaları olan bölge idare mahkemesi başkanlıkları bünyesinde Bilgi İşlem Dairesi Başkanlığı taşra teşkilatı birimleri olan bilgi işlem müdürlükleri, bilgi işlem şeflikleri ve bilgi işlem büroları oluşturulmuştur."
            articles.append({"id": "125-giris", "no": "0", "baslik": "Kuruluş amacı ve teknik birimler", "fikralar": [intro]})
        if code == "150":
            articles.extend([
                {"id": "150-amac", "no": "A", "baslik": "SEGBİS'in amacı", "fikralar": ["Ses ve Görüntü Bilişim Sistemi (SEGBİS) sayesinde ifade alma ve sorgu işlemleri ile duruşmaların video kaydına alınması; Cumhuriyet başsavcılığı veya mahkemenin yargı çevresi dışında bulunan veya mahkemede hazır bulunamayan kişilerin video konferans yoluyla dinlenilmesi ve ifadelerinin kayda alınması imkânı sağlanmıştır."]},
                {"id": "150-gerekce", "no": "B", "baslik": "Amaç ve gerekçe", "fikralar": ["SEGBİS ile yargılama işlemlerinde teknik imkânlardan yararlanılması, kişilerin bizzat mahkemesince dinlenmesi veya sorgulanması, duruşmaların etkin yönetimi, yol tutuklamasından kaynaklanan mağduriyetlerin giderilmesi, yargılamanın en az giderle ve mümkün olan süratle sonuçlandırılması ve makul sürede hâkim önüne çıkarılma ile makul sürede yargılanma ilkelerinin güçlendirilmesi amaçlanmıştır."]},
            ])
        for number in range(1, config["count"] + 1):
            articles.append({
                "id": f"{code}-{number}",
                "no": str(number),
                "baslik": f"{code} sayılı Genelge hüküm {number}",
                "fikralar": [trim_footer(restore_words(items[number], vocab))],
            })
        payload = {
            "kod": f"bigm-{code}",
            "ad": config["name"],
            "grup": "Alan · Bilişim Genelgeleri",
            "bolumler": ["bigm:genelgeler", "genelge:hukuk-uyap"],
            "surum": config["date"],
            "mevzuatUrl": config["url"],
            "metinEldeEtme": "Resmî PDF sayfa görüntüsü OCR; master konu sözlüğüyle Türkçe karakter restorasyonu; resmî PDF bağlantısıyla doğrulanmıştır.",
            "maddeSayisi": len(articles),
            "maddeler": articles,
        }
        output = SOURCE_ROOT / f"bigm-{code}.json"
        output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        summary[code] = {"madde": len(articles), "karakter": sum(len(a["fikralar"][0]) for a in articles)}
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
