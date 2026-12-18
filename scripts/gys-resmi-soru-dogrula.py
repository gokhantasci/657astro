"""Yalnız yerel havuzda zaten bulunan metinleri ÖDSGM PDF'leriyle eşler.

PDF dizinindeki dosyalar YYYY-GYS|ÜDS-grup-A|B.pdf adını taşır. Üretilen
kanıt dosyasına soru metni kopyalanmaz. Yalnız yerel seçenek indisleri,
belge ve yerel metin özetleri, sayfa, soru numarası ve ilk anahtar yazılır.
"""

import argparse
import hashlib
import json
import re
import unicodedata
from pathlib import Path

import pymupdf


DATA = Path(__file__).resolve().parents[1] / 'src' / 'data'
YEARS = (2023, 2025)
LETTERS = 'ABCDE'
QUESTION = re.compile(r'(?m)^\s*(\d{1,3})\.\s+')
OPTION = re.compile(r'(?<!\w)([A-E])\)\s*')
KEY = re.compile(r'(?m)^\s*(\d{1,3})\s*\.\s*([A-E]|İPTAL|IPTAL)\s*$', re.IGNORECASE)


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def normalize(text):
    text = re.sub(r'[-\u00ad]\s*\n\s*(?=\w)', '', text)
    text = unicodedata.normalize('NFC', text).translate(str.maketrans('Iİ’‘“”', "ıi''\"\""))
    text = re.sub(r'\*\*|__|\u00ad', '', text)
    return ' '.join(text.casefold().split())


def order_key(stem, options):
    return normalize(stem), tuple(sorted(normalize(option) for option in options))


def read_book(path):
    return read_book_bytes(path.read_bytes())


def read_book_bytes(raw):
    questions = {}
    answers = {}
    with pymupdf.open(stream=raw, filetype='pdf') as document:
        for page in document:
            plain = page.get_text()
            if 'CEVAP ANAHTARI' in plain or 'CEVAP ANAHTARLARI' in plain:
                answers.update((int(n), letter.upper()) for n, letter in KEY.findall(plain))
                continue
            if page.number == 0:
                continue
            blocks = [block for block in page.get_text('blocks')
                      if block[6] == 0 and 55 <= block[1] < 776 and block[0] > 35
                      and not 291 <= block[0] <= 304]
            # İki sütunu PDF okuma sırasına göre ayır. Ara başlık/çizim bulunan
            # belirsiz sorular, birebir sözcük eşleşmesi kapısından geçemez.
            columns = (
                [block for block in blocks if block[0] < 291],
                [block for block in blocks if block[0] > 304],
            )
            for column in columns:
                text = '\n'.join(block[4].rstrip() for block in sorted(column, key=lambda b: (b[1], b[0])))
                matches = list(QUESTION.finditer(text))
                for index, match in enumerate(matches):
                    end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
                    content = text[match.end():end]
                    options = list(OPTION.finditer(content))
                    if ''.join(option[1] for option in options) != LETTERS:
                        continue
                    stem = content[:options[0].start()].strip()
                    choices = [content[option.end():options[j + 1].start() if j < 4 else len(content)].strip()
                               for j, option in enumerate(options)]
                    questions[int(match[1])] = (page.number + 1, stem, choices)
    return hashlib.sha256(raw).hexdigest(), answers, questions


def match_book(number, question_text, candidates, book):
    checksum, answers, questions = book
    first_answer = answers.get(number)
    if first_answer is None:
        return None
    result = {'no': number, 'anahtar': first_answer if first_answer in LETTERS else 'iptal', 'sha256': checksum}
    parsed = questions.get(number)
    if parsed is None:
        return result
    page, stem, options = parsed
    result['sayfa'] = page
    lookup = {normalize(option): idx for idx, option in enumerate(candidates)}
    order = [lookup.get(normalize(option)) for option in options]
    if (normalize(question_text) == normalize(stem) and None not in order
            and len(set(order)) == len(LETTERS)):
        result['sira'] = order
    return result


def verify(directory, output):
    records = {}
    archive_texts = read_json(DATA / 'gys-resmi-arsiv-metinleri.json')
    for year in YEARS:
        files = {}
        for path in directory.glob(f'{year}-*.pdf'):
            try:
                files[path.stem] = read_book(path)
            except (ValueError, RuntimeError) as error:
                print(f'{path.name}: {error}')
        book_indexes = {key: {order_key(stem, options): num for num, (_, stem, options) in book[2].items()}
                        for key, book in files.items() if key.endswith('-B')}
        for question in read_json(DATA / f'gys-sorular-cikmis-{year}.json'):
            matched = re.fullmatch(r'c\d\d-(gys|uds)(\d+)-(\d+)', question['id'])
            if not matched:
                continue
            kind, group, number = matched.groups()
            key = f'{year}-{kind.upper()}-{group}'
            book = files.get(key + '-A')
            if book is None:
                continue
            archive = archive_texts.get(question['id'])
            stem = archive['soru'] if archive else question['soru']
            choices = archive['siklar'] if archive else question['dogru'] + question['yanlis']
            record = match_book(int(number), stem, choices, book)
            if record is None:
                continue
            entry = {'A': record}
            if 'sira' in record and key + '-B' in files:
                ordered = [choices[index] for index in record['sira']]
                number_b = book_indexes[key + '-B'].get(order_key(stem, ordered))
                if number_b is not None:
                    match_b = match_book(number_b, stem, choices, files[key + '-B'])
                    if match_b and 'sira' in match_b:
                        entry['B'] = match_b
            payload = json.dumps([stem, *choices], ensure_ascii=False, separators=(',', ':'))
            entry['metinSha256'] = hashlib.sha256(payload.encode('utf-8')).hexdigest()
            records[question['id']] = entry
        for key, (checksum, answers, questions) in files.items():
            if not key.endswith('-A'):
                continue
            _, kind, group, _ = key.split('-')
            for number, answer in answers.items():
                if answer not in LETTERS:
                    item = {'no': number, 'anahtar': 'iptal', 'sha256': checksum}
                    if number in questions:
                        item['sayfa'] = questions[number][0]
                    records.setdefault(f'c{year % 100}-{kind.lower()}{group}-{number}', {'A': item})
        print(f'{year}: {len(files)} PDF')
    body = ',\n'.join(f'  {json.dumps(key)}: {json.dumps(value, ensure_ascii=False)}'
                       for key, value in sorted(records.items()))
    output.write_text('{\n' + body + '\n}\n', encoding='utf-8')
    print(f'{len(records)} kayıt, {sum("sira" in r["A"] for r in records.values())} doğrulanmış A, '
          f'{sum("B" in r for r in records.values())} doğrulanmış B')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pdf-dir', required=True, type=Path)
    parser.add_argument('--output', type=Path, default=DATA / 'gys-resmi-soru-dogrulama.json')
    args = parser.parse_args()
    verify(args.pdf_dir, args.output)
