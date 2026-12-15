"""Create the daily A4 source review from a GYS source-gate JSON result."""

import argparse
import json
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


INK = colors.HexColor('#192A36')
MUTED = colors.HexColor('#425866')
TEAL = colors.HexColor('#124F55')
LINE = colors.HexColor('#D5E2E5')
PALE = colors.HexColor('#EAF4F3')
FONT = 'NotoGys'


def make_pdf(report, destination):
    root = Path(__file__).resolve().parents[1]
    pdfmetrics.registerFont(TTFont(FONT, root / 'public/fonts/noto/NotoSans-Regular.ttf'))
    base = ParagraphStyle('base', fontName=FONT, fontSize=9.5, leading=14, textColor=INK)
    small = ParagraphStyle('small', parent=base, fontSize=8.3, leading=11.5, textColor=MUTED)
    section = ParagraphStyle('section', parent=base, fontSize=13, leading=17, spaceBefore=13, spaceAfter=5, textColor=TEAL)
    title = ParagraphStyle('title', parent=base, fontSize=23, leading=30, spaceBefore=5, spaceAfter=6, textColor=TEAL)
    metric = ParagraphStyle('metric', parent=base, fontSize=18, leading=23, alignment=TA_CENTER, textColor=TEAL)
    metric_label = ParagraphStyle('metric-label', parent=small, alignment=TA_CENTER)
    paragraph = lambda text, style=base: Paragraph(escape(str(text)), style)
    document = SimpleDocTemplate(str(destination), pagesize=A4, topMargin=42, bottomMargin=44,
                                 leftMargin=44, rightMargin=44, title='GYS kaynak denetimi', author='657.com.tr GYS')
    width = A4[0] - 88
    counts = report['sayilar']
    observations = report['gozlemler']
    checked = sum(item['durum'] == 'degismedi' for item in observations)
    blocked = sum(item['durum'] == 'engellendi' for item in observations)
    pending = sum(item['durum'] == 'incelenecek' for item in observations)
    columns = [('Kaynak sicili', counts['kaynak']), ('Onay bekleyen', counts['bagimsizOnayBekleyen']),
               ('Hak karantinası', counts['hakIncelemesi'] - counts['hakBekleyenAktif']),
               ('Aktif yeni soru', counts['pilotAktif'])]
    metrics = Table([[paragraph(value, metric) for _, value in columns],
                     [paragraph(label, metric_label) for label, _ in columns]], colWidths=[width / 4] * 4)
    metrics.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), PALE),
                                 ('TOPPADDING', (0, 0), (-1, 0), 9), ('BOTTOMPADDING', (0, 1), (-1, 1), 9)]))

    rights = {'allow': 'Belgeye özel izin', 'metadata-only': 'Yalnız kaynak bilgisi',
              'denied': 'İçerik alımı kapalı', 'unknown': 'İzin belirsiz'}
    access = {'kamusal': 'Kamusal', 'kismi': 'Kısmi', 'bilinmiyor': 'Bilinmiyor'}
    names = {'tbmm': 'TBMM Kanun Arşivi', 'uyap-mevzuat': 'UYAP Mevzuat', 'resmi-gazete': 'Resmî Gazete',
             'osym': 'ÖSYM', 'odsgm': 'MEB ÖDSGM', 'adalet-pgm': 'Adalet PGM', 'adalet-cte': 'Adalet CTE',
             'kamusinav': 'KamuSınav', 'openstax': 'OpenStax'}
    source_rows = [[paragraph('Kaynak', small), paragraph('Erişim', small), paragraph('Yeniden kullanım', small)]]
    for item in report['kararlar']:
        label = escape(names.get(item['id'], item['id']))
        link = Paragraph(f'<link href={quoteattr(item["kanit"])} color="#124F55">{label}</link>', base)
        source_rows.append([link, paragraph(access.get(item['erisim'], item['erisim'])),
                            paragraph(rights.get(item['karar'], item['karar']))])
    sources = Table(source_rows, colWidths=[width * .36, width * .23, width * .41], repeatRows=1)
    sources.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), PALE),
                                 ('LINEBELOW', (0, 0), (-1, 0), 0.7, LINE),
                                 ('LINEBELOW', (0, 1), (-1, -1), 0.35, LINE),
                                 ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)]))

    blockers = ', '.join(f'{item["kaynakId"]} ({item["neden"]})' for item in observations if item['durum'] == 'engellendi')
    notes = [f'{checked} değişmedi, {blocked} engellendi, {pending} değişiklik incelemeye alındı.']
    if blockers:
        notes.append(f'Gözlem engeli {blockers}. Pilotun dayanağı önceden kaydedilmiş resmi PDF nüshasıdır.')
    if not observations:
        notes.append('Bu çalıştırmada ağ gözlemi yapılmadı.')

    coverage = report.get('kotaEtkisi') or []
    quota_note = []
    if coverage:
        full_before = sum(profile['once']['tam'] == 100 for profile in coverage)
        full_after = sum(profile['sonra']['tam'] == 100 for profile in coverage)
        quota_note.append(paragraph(f'{len(coverage)} PGM profilinde önce ve sonra 100’er tohum denendi. '
                                    f'Tam deneme üreten profil sayısı önce {full_before}, sonra {full_after}.'))

    body = [paragraph(f'657.com.tr GYS  /  {report["tarih"]}  /  Sicil {report["sicilSurumu"]}', small),
            paragraph('Günlük kaynak denetimi', title), metrics,
            paragraph('Kaynak kararları', section), sources,
            paragraph('Belge gözlemleri', section), *[paragraph(text) for text in notes],
            paragraph('Kapsam ve öneriler', section),
            paragraph(f'İcra ve İflâs Hukuku paketinde 7155 sayılı Kanunun {counts["taslak"]} farklı kazanımına soru hazırlandı. '
                      'Bağımsız Dot kararı ve yetkili yayın onayı bekleniyor.'),
            Spacer(1, 6),
            paragraph(f'{counts["hakIncelemesi"]} eski uyarlamanın hak kaydı bekleniyor. '
                      f'Bu kayıtlardan {counts["hakBekleyenAktif"]} tanesi yerel bankada aktif. '
                      f'Kaynak türü boş {counts["kaynakTuruYok"]} kaydı önceliklendir. '
                      f'Önceki {counts["semantikToplam"]} semantik kaydın {counts["semantikAktif"]} tanesi aktif.'),
            *quota_note,
            Spacer(1, 8),
            paragraph(f'Dayanak PDF özeti {report["pilotDayanak"]["sha256"]}', small)]

    def footer(canvas, layout):
        canvas.setStrokeColor(LINE)
        canvas.line(44, 37, 44 + width, 37)
        canvas.setFillColor(MUTED)
        canvas.setFont(FONT, 8)
        canvas.drawString(44, 24, 'K-871 · Kaynak ve lisans sicili')
        canvas.drawRightString(44 + width, 24, str(layout.page))

    document.build(body, onFirstPage=footer, onLaterPages=footer)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('rapor', type=Path)
    parser.add_argument('pdf', type=Path)
    args = parser.parse_args()
    with args.rapor.open(encoding='utf-8-sig') as source:
        make_pdf(json.load(source), args.pdf)
