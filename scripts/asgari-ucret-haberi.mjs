// src/data/asgari-ucret-donemleri.json içindeki her yeni dönem/ara zam için
// asgari ücrete bağlı 21 kalemin tam tablosunu içeren detaylı haberi otomatik üretir veya günceller.
//   node scripts/asgari-ucret-haberi.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { asgariUcretEtkileriHesapla, tl, tlSade, yuzde } from '../src/lib/asgari-ucret-etkileri.mjs';

const KOK = fileURLToPath(new URL('../', import.meta.url));
const VERI_YOLU = join(KOK, 'src', 'data', 'asgari-ucret-donemleri.json');
const TEKIL_2027_YOLU = join(KOK, 'src', 'data', 'asgari-ucret-2027.json');
const YAZI_DIZINI = join(KOK, 'src', 'content', 'yazilar');

const BASLA = '<!-- ASGARI-TABLO:BASLA -->';
const BITIS = '<!-- ASGARI-TABLO:BITIS -->';

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const AY_SLUG = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];

function tarihTR(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return `${d} ${AYLAR[m - 1]} ${y}`;
}

export function donemSlug(donem) {
  if (donem.haberSlug) return String(donem.haberSlug).replace(/\.md$/, '');
  const [y, m] = String(donem.yururluk).split('-').map(Number);
  if (donem.tur === 'ara-zam' || m !== 1) {
    return `${y}-${AY_SLUG[m - 1]}-ara-zam-asgari-ucret-aciklandi`;
  }
  return `${y}-asgari-ucret-aciklandi`;
}

export function tabloBloguUret(hesap) {
  const { eski, yeni, brutFark, netFark, brutArtisOrani, netArtisOrani, satirlar } = hesap;
  const kesinNot = yeni.durum === 'kesin' ? '' : '\\*';
  const lines = [
    BASLA,
    `## ${eski.etiket} – ${yeni.etiket} Asgari Ücret Karşılaştırması`,
    '',
    `| Kalem | ${eski.etiket} | ${yeni.etiket} | Değişim |`,
    '|---|---:|---:|---:|',
    `| Net Asgari Ücret | ${tl(eski.net)} | **${tl(yeni.net)}** | +${tl(netFark)} (${yuzde(netArtisOrani)}) |`,
    `| Brüt Asgari Ücret | ${tl(eski.brut)} | **${tl(yeni.brut)}${kesinNot}** | +${tl(brutFark)} (${yuzde(brutArtisOrani)}) |`,
    `| İşçi Primi (%14 SGK + %1 İşsizlik) | ${tl(eski.isciPrimi)} | ${tl(yeni.isciPrimi)}${kesinNot} | ${yeni.durum === 'kesin' ? 'Kesin tutar' : 'Hesaplanan tutar'} |`,
    '',
    yeni.durum === 'kesin'
      ? '*Tutarlar Resmî Gazete’de yayımlanan kesin asgari ücret üzerinden hesaplanmıştır.*'
      : '*\\* Brüt tutar ve işçi primi, %15 toplam işçi primi (%14 SGK + %1 işsizlik) üzerinden hesaplanmıştır. Asgari Ücret Tespit Komisyonu kararı Resmî Gazete’de yayımlandığında tüm kalemler otomatik olarak kesin brüt tutarla güncellenecektir.*',
    '',
    `## Asgari Ücret Zammıyla Değişen Ücretler ve Ödemeler (${yeni.etiket})`,
    '',
    `Yeni asgari ücret (**net ${tl(yeni.net)} / brüt ${tl(yeni.brut)}${kesinNot}**) esas alınarak hesaplanan 21 yasal kalem aşağıdadır. Kendi belirlediğiniz tutara veya farklı bir zam oranına göre anlık hesap yapmak için [**Asgari Ücrete Göre Değişen Ödemeler Hesaplayıcısı**](/asgari-ucret-degisen-odemeler/) aracını açabilirsiniz.`,
    '',
    `| Ücret ve Ödeme Kalemi | ${eski.etiket} Mevcut (TL) | Gelen Zam (TL) | ${yeni.etiket} Tutarı (TL) |`,
    '|---|---:|---:|---:|',
    ...satirlar.map((s) => {
      const etiket = s.ad === s.grup ? s.ad : `**${s.grup}** — ${s.ad}`;
      const isaret = s.fark >= 0 ? '+' : '';
      return `| ${etiket} | ${tlSade(s.eskiTutar)} | ${isaret}${tlSade(s.fark)} (${yuzde(s.oran)}) | **${tlSade(s.tutar)}** |`;
    }),
    '',
    '### Kullanılan Yasal Oranlar',
    '',
    '- **Kıdem tazminatı (1 yıllık, asgari ücretli):** Brüt asgari ücret',
    '- **İşsizlik maaşı (4447 s. Kanun m. 50):** Brütün %40’ı (en düşük) ve %80’i (en yüksek), binde 7,59 damga vergisi düşülmüş net tutar',
    '- **GSS primi:** Brütün %6’sı (aylık) ve 12 katı (yıllık)',
    '- **İsteğe bağlı sigorta primi:** Brütün %33’ü (en düşük) ve 9 kat tavanı (en yüksek)',
    '- **Bağ-Kur primi (tarım dahil):** Brütün %35,75’i (en düşük)',
    '- **BES kesintisi:** Brütün %3’ü',
    '- **Ev hizmetinde çalışanlar:** 10 günden fazla günlük `(brüt/30) × %38,75`, 10 günden az günlük `(brüt/30) × %2`, aylık `brüt × %38,75`',
    '- **Doğum borçlanması:** Günlük/aylık %32 (en yüksek 9 kat)',
    '- **Askerlik, avukatlık stajı, doktora vb. borçlanma:** Günlük/aylık %45 (en yüksek 9 kat)',
    '- **Stajyer maaşı:** Net asgari ücretin en az %30’u',
    BITIS,
  ];
  return lines.join('\n');
}

export function yeniHaberMetni(hesap, slug) {
  const { yeni, netArtisOrani } = hesap;
  const araZamMi = yeni.tur === 'ara-zam' || !String(yeni.yururluk).endsWith('-01-01');
  const title = araZamMi
    ? `${yeni.etiket} Asgari Ücret Açıklandı: Net ${tl(yeni.net)}`
    : `${yeni.yil} Asgari Ücret Açıklandı: Net ${tl(yeni.net)}`;
  const description = `${tarihTR(yeni.yururluk)} tarihinden itibaren geçerli olacak asgari ücret net ${tl(yeni.net)} (${yuzde(netArtisOrani)} artış) olarak belirlendi. İşsizlik maaşı, GSS, Bağ-Kur, BES, borçlanma ve stajyer maaşı güncel tablosu.`;
  const tarih = yeni.duyuruTarihi || yeni.yururluk;
  const gorselAlt = `${yeni.etiket} asgari ücret tutarı ve zamla değişen 21 ödeme kalemi tablosu`;

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `date: ${JSON.stringify(tarih)}`,
    `kategori: ["Ekonomi", "Maaş", "Haberler"]`,
    `odakAnahtar: ${JSON.stringify(`${yeni.etiket.toLowerCase()} asgari ücret`)}`,
    `hedefAnahtarlar: [${JSON.stringify(`${yeni.etiket.toLowerCase()} asgari ücret`)}, ${JSON.stringify(`asgari ücretle değişen ödemeler ${yeni.yil}`)}, ${JSON.stringify(`net asgari ücret ${Math.round(yeni.net)}`)}]`,
    `etiketler: [${JSON.stringify(`${yeni.yil} asgari ücret`)}, "maaş", "duyuru", "işsizlik maaşı"]`,
    'gorsel: "./gorseller/kapak-tarifeler.jpg"',
    `gorselAlt: ${JSON.stringify(gorselAlt)}`,
    '---',
  ].join('\n');

  const giris = `${yeni.kaynakNotu || `${tarihTR(yeni.yururluk)} tarihinden itibaren geçerli olacak yeni asgari ücret **net ${tl(yeni.net)}** olarak belirlendi.`}`;

  const alt = [
    '## Kendi Tutarınıza Göre Anlık Hesaplama',
    '',
    'Farklı bir net/brüt asgari ücret ya da zam senaryosu girdiğinizde yukarıdaki 21 kalemin tamamını anında hesaplamak için [**Asgari Ücrete Göre Değişen Ödemeler Hesaplayıcısı**](/asgari-ucret-degisen-odemeler/) aracını kullanabilirsiniz.',
    '',
    '## İlgili 657.com.tr Araçları',
    '',
    '- [Asgari Ücrete Göre Değişen Ödemeler Hesaplayıcısı](/asgari-ucret-degisen-odemeler/)',
    '- [İşsizlik Ödeneği (Maaşı) Hesaplama](/hesaplamalar/issizlik-odenegi/)',
    '- [Asgari Ücret Gelir ve Damga Vergisi İstisnası](/asgari-ucret-istisna-oranlari/)',
    '- [Brütten Nete ve Netten Brüte Hesaplama](/brutten-nete-hesaplama/)',
    '- [Kıdem ve İhbar Tazminatı Hesaplama](/kidem-ihbar-tazminati-hesaplama/)',
    '- [Enflasyon Farkı Hesaplama Robotu](/enflasyon-farki-hesaplama-robotu/)',
  ].join('\n');

  return `${frontmatter}\n\n${giris}\n\n${tabloBloguUret(hesap)}\n\n${alt}\n`;
}

export function asgariUcretHaberleriniEsitle({ veriYolu = VERI_YOLU, tekilYolu = TEKIL_2027_YOLU, yaziDizini = YAZI_DIZINI } = {}) {
  const veri = JSON.parse(readFileSync(veriYolu, 'utf8'));
  const donemler = [...(veri.donemler || [])].sort((a, b) => a.yururluk.localeCompare(b.yururluk));

  // asgari-ucret-2027.json elle güncellendiyse aynı yürürlüklü dönemi otomatik eşitle.
  if (tekilYolu && existsSync(tekilYolu)) {
    const tek = JSON.parse(readFileSync(tekilYolu, 'utf8'));
    if (tek?.yururluk && Number.isFinite(Number(tek.net))) {
      const idx = donemler.findIndex((d) => d.yururluk === tek.yururluk);
      const yama = {
        yil: tek.yil,
        yururluk: tek.yururluk,
        net: tek.net,
        brut: tek.brut,
        isciPrimOrani: tek.isciPrimOrani ?? 15,
        durum: tek.brutDurum || tek.durum || 'hesaplanan',
        duyuruTarihi: tek.duyuruTarihi,
        kaynakNotu: tek.kaynakNotu,
      };
      if (idx >= 0) donemler[idx] = { ...donemler[idx], ...yama };
      else donemler.push({ id: tek.yururluk, etiket: String(tek.yil), tur: 'yillik', ...yama });
      donemler.sort((a, b) => a.yururluk.localeCompare(b.yururluk));
    }
  }

  const degisenler = [];
  for (let i = 1; i < donemler.length; i++) {
    const eski = donemler[i - 1];
    const yeni = donemler[i];
    if (yeni.yururluk < '2027-01-01') continue;
    const hesap = asgariUcretEtkileriHesapla(eski, yeni, veri.oranlar);
    const slug = donemSlug(yeni);
    const hedef = join(yaziDizini, `${slug}.md`);
    const blok = tabloBloguUret(hesap);

    if (!existsSync(hedef)) {
      writeFileSync(hedef, yeniHaberMetni(hesap, slug), 'utf8');
      degisenler.push({ slug, islem: 'olusturuldu' });
    } else {
      const mevcut = readFileSync(hedef, 'utf8');
      if (mevcut.includes(BASLA) && mevcut.includes(BITIS)) {
        const guncel = mevcut.replace(new RegExp(`${BASLA}[\\s\\S]*?${BITIS}`), blok);
        if (guncel !== mevcut) {
          writeFileSync(hedef, guncel, 'utf8');
          degisenler.push({ slug, islem: 'guncellendi' });
        }
      }
    }
  }
  return degisenler;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const res = asgariUcretHaberleriniEsitle();
  console.log(res.length ? `[asgari-ucret-haberi] ${res.map((r) => `${r.slug}:${r.islem}`).join(', ')}` : '[asgari-ucret-haberi] Değişiklik yok.');
}
