// Tüm haber/rehber yazılarının her birine tek bir odak anahtar kelime (odakAnahtar) ve standart etiketler (etiketler) atar.
// Manuel optimize edilen dosyalar korunur; izlenmeyen (untracked) dosyalara dokunulmaz.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const eksikleriModu = process.argv.includes('--eksikleri');
let files = [];
try {
  const trackedRaw = execSync('git ls-files src/content/yazilar/*.md', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  files = trackedRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).sort();
} catch {
  files = readdirSync('src/content/yazilar')
    .filter((f) => f.endsWith('.md'))
    .map((f) => join('src/content/yazilar', f))
    .sort();
}

const PRESERVE_FILES = new Set([
  'src/content/yazilar/onparmak-657-klavye-sinavi-ve-ders-platformu-yayinda.md',
  'src/content/yazilar/katiplik-sinav-metinleri-istatistik-analizi-2019-2026.md',
]);

const TURKCE_MAP = {
  ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u',
  â: 'a', î: 'i', û: 'u',
  Ç: 'c', Ğ: 'g', İ: 'i', I: 'i', Ö: 'o', Ş: 's', Ü: 'u',
  Â: 'a', Î: 'i', Û: 'u',
};

const norm = (s) =>
  s
    .replace(/[çğıöşüâîûÇĞİIÖŞÜÂÎÛ]/g, (c) => TURKCE_MAP[c] ?? c)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// Tüm regex'ler normalize edilmiş ASCII Türkçe metin üzerinde çalışır.
function hedefAnahtarUret(odakAnahtar, etiketler) {
  const adaylar = [odakAnahtar, ...etiketler].map((s) => String(s || '').trim()).filter((s) => s.length >= 2);
  const goruldu = new Set();
  const sonuc = [];
  for (const a of adaylar) {
    const k = a.toLocaleLowerCase('tr-TR');
    if (goruldu.has(k)) continue;
    goruldu.add(k);
    sonuc.push(a);
    if (sonuc.length === 3) break;
  }
  return sonuc;
}

const KURALLAR = [
  { tag: 'on parmak çalışma', re: /\bon ?parmak\b|klavye.*calisma|daktilografi|hizli yazma/ },
  { tag: 'zabıt katibi', re: /zabit katib|sozlesmeli zabit|katipce|\bkatibi\b/ },
  { tag: 'icra katibi', re: /icra katib|icra katiplig|icra mudurlug|icra daire/ },
  { tag: 'katiplik metinleri', re: /sinav metin|klavye metin|uygulamali sinav metin|katiplik metin|zabit katibi ve cte|cte.*uygulamali sinav/ },
  { tag: 'klavye sınavı', re: /\bklavye\b|uygulamali sinav|90 kelime|onparmak|anlam butunlugu/ },
  { tag: 'enflasyon farkı', re: /enflasyon|\btufe\b|yi-ufe|fiyat endeksi/ },
  { tag: 'memur maaşı', re: /memur.*maas|maas.*zam|maas.*hesaplama|katsayi|derece kademe|ek odeme|seyyanen|kidem ve ek|gorev aylig|ek ders|nobet ucret|gelistirme odeneg|belediye baskani maas|muhtar maas/ },
  { tag: 'sözleşmeli personel', re: /sozlesmeli|\b4\/b\b|657 sayili kanunun 4|kadroya gecis|sozlesme ucret/ },
  { tag: 'emekli maaşı', re: /\bemekli|5434|5510|ikramiye|yas haddi/ },
  { tag: 'toplu sözleşme', re: /toplu sozlesme|hakem kurulu|donem toplu/ },
  { tag: 'görevde yükselme', re: /gorevde yukselme|unvan degisikligi|\bgys\b|\buds\b|yazi isleri muduru/ },
  { tag: 'mülakat soruları', re: /\bmulakat|sozlu sinav/ },
  { tag: 'personel alımı', re: /personel alim|memur alim|sofor.*atan|\bilanlari\b|\bilan\b|ikm alim|zabita.*alim|\bkpss\b/ },
  { tag: 'hsk kararları', re: /\bhsk\b|hakimler ve savcilar|kararname|yargi cevresi|bolge adliye|bolge idare|mahkemesi kuruldu|kapatilan mahkeme|kurulan mahkeme/ },
  { tag: 'tayin ve atama', re: /\btayin\b|havuz tayin|naklen|yer degistirme/ },
  { tag: 'aym kararları', re: /anayasa mahkemesi|\baym\b|iptal karari|bireysel basvuru/ },
  { tag: 'avukatlık ücret tarifesi', re: /avukatlik.*tarife|\baaut\b|vekalet ucret|\bcmk\b.*tarife|\bcmk\b.*mudafi/ },
  { tag: 'bilirkişi ücretleri', re: /bilirkisi|bolge kurulu karar/ },
  { tag: 'tanıklık ücretleri', re: /taniklik|tanik.*tarife|tanik ucret/ },
  { tag: 'tebligat ücretleri', re: /tebligat|\buets\b|\bkep\b|posta ucret/ },
  { tag: 'uzlaştırmacı tarifesi', re: /uzlastirmaci|uzlasma/ },
  { tag: 'arabuluculuk', re: /arabulucu/ },
  { tag: 'yargı harçları', re: /\bharc|\btarife\b|gider avans|hakem.*tarife|yediemin|satis gider|iflas idare|parasal sinir|yargilama gider/ },
  { tag: 'kesinleşme', re: /kesinlesme|istinaf.*sure|temyiz.*sure|kanun yolu/ },
  { tag: 'hukuki süreler', re: /zamanasimi|hukuki sure|hedef sure|acilmamis sayilma|teblig tarih/ },
  { tag: 'uyap', re: /\buyap\b|e-durusma|segbis|ses ve goruntu/ },
  { tag: 'udf editörü', re: /\budf\b|kelime islemci|imzalanabilir/ },
  { tag: 'teftiş', re: /\bteftis\b|kalem denetimi|jrobot|harctahsil|adliye kasa|derdest|mudurun dolabi/ },
  { tag: 'dilekçe şablonları', re: /\bdilekce\b|tensip|\bserh\b|veraset|ornek yazi/ },
  { tag: 'kıdem ve yolluk', re: /\bkidem\b|\bihbar\b|\byolluk\b|harcirah|\b4\/d\b|isci maas/ },
  { tag: 'kira artışı', re: /kira artis|kira tespit|borclar kanunu/ },
  { tag: 'bedelli askerlik', re: /bedelli askerlik|\baskerlik\b/ },
  { tag: 'ceza infaz', re: /ceza ve tevkifevleri|\bcte\b|infaz ve koruma|\byatar\b|seri muhakeme|basit yargilama|denetimli serbestlik/ },
  { tag: 'aile ve medeni hukuk', re: /bosanma|nafaka|velayet|soyadi|\bmiras\b|nufus analiz/ },
  { tag: 'dpb görüşleri', re: /devlet personel|\bdpb\b|mutalaa|gorus yazisi/ },
  { tag: 'adalet bakanlığı', re: /adalet bakanligi|\bpgm\b|adliye|cumhuriyet bassavc|etik ilke|genelge|sosyal tesis|\batgv\b|misafirhane/ },
  { tag: 'uygulama rehberi', re: /\bnedir\b|nasil kullanilir|nasil hesaplanir|hesaplama|\brehberi\b|\baraci\b|\bprogrami\b/ },
];

function odakBelirle(file, title, tags) {
  const nTitle = norm(title);
  const nFile = norm(file);
  const yilM = title.match(/\b(20\d{2})\b/) || file.match(/\b(20\d{2})\b/);
  const yil = yilM ? yilM[1] : '';

  if (/enflasyon|tufe/.test(nTitle)) {
    const ayM = title.match(/\b(Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık)\b/i);
    if (ayM && yil) return `${ayM[1].toLocaleLowerCase('tr-TR')} ${yil} enflasyon verileri`;
    if (ayM) return `${ayM[1].toLocaleLowerCase('tr-TR')} ayı enflasyon verileri`;
    if (yil) return `${yil} enflasyon farkı`;
    return 'enflasyon farkı hesaplama';
  }
  if (/zabit-katibi.*uygulamali-sinav-metinleri|hsk-uygulamali-sinav-metinleri|cte-uygulamali-sinav-metinleri/.test(nFile)) {
    return yil ? `${yil} katiplik metinleri` : 'katiplik metinleri';
  }
  if (/avukatlik-asgari-ucret|aaut/.test(nFile)) return yil ? `${yil} avukatlık asgari ücret tarifesi` : 'avukatlık asgari ücret tarifesi';
  if (/cmk.*mudafi|cmk.*tarife/.test(nFile)) return yil ? `${yil} cmk müdafi ücret tarifesi` : 'cmk ücret tarifesi';
  if (/bilirkisi/.test(nTitle)) return yil ? `${yil} bilirkişi ücret tarifesi` : 'bilirkişi ücretleri';
  if (/taniklik|tanik/.test(nTitle)) return yil ? `${yil} tanıklık ücret tarifesi` : 'tanıklık ücretleri';
  if (/uzlastirmaci/.test(nTitle)) return yil ? `${yil} uzlaştırmacı ücret tarifesi` : 'uzlaştırmacı tarifesi';
  if (/arabulucu/.test(nTitle)) return yil ? `${yil} arabuluculuk ücret tarifesi` : 'arabuluculuk ücretleri';
  if (/tebligat|uets|kep/.test(nTitle)) return yil ? `${yil} tebligat ücretleri` : 'tebligat ücretleri';
  if (/memur maas|kadrolu memur maas|sozlesmeli personel maas|emekli memur maas/.test(nTitle)) {
    return yil ? `${yil} memur maaşı hesaplama` : 'memur maaşı hesaplama';
  }
  if (/bedelli askerlik/.test(nTitle)) return yil ? `${yil} bedelli askerlik ücreti` : 'bedelli askerlik ücreti';
  if (/nedir\??\s*ne ise yarar/.test(nTitle)) {
    const konu = title.split(/nedir\??/i)[0].trim().toLocaleLowerCase('tr-TR');
    if (konu.length >= 4 && konu.length <= 55) return konu;
  }

  const temizBaslik = title
    .replace(/\([^)]*\)/g, '')
    .split(/[:–—|?]/)[0]
    .trim()
    .replace(/\s+/g, ' ');
  const kelimeler = temizBaslik.split(' ').filter(Boolean);
  if (kelimeler.length >= 2 && kelimeler.length <= 5 && temizBaslik.length <= 52) {
    return temizBaslik.toLocaleLowerCase('tr-TR');
  }
  if (tags.length > 0) return tags[0];
  return kelimeler.slice(0, 4).join(' ').toLocaleLowerCase('tr-TR');
}

function etiketleriBul(file, title, desc, body) {
  const hamMetin = `${file} ${title} ${desc} ${body.slice(0, 1200)}`;
  const nMetin = norm(hamMetin);
  const bul = [];
  for (const k of KURALLAR) {
    if (k.re.test(nMetin)) bul.push(k.tag);
  }
  if (bul.length === 0) {
    if (/mahkeme|dava|hukuk|kanun|karar|yargi/.test(nMetin)) bul.push('hukuk ve yargı');
    else bul.push('kamu mevzuatı');
  }
  if (bul.length === 1 && !bul.includes('kamu mevzuatı')) {
    if (/adalet|hsk|mahkeme|savci|hakim|dava/.test(nMetin)) bul.push('adalet bakanlığı');
    else bul.push('kamu mevzuatı');
  }
  return [...new Set(bul)].slice(0, 4);
}

let guncellenen = 0;
let korunan = 0;
const tumEtiketSayaclari = new Map();

for (const file of files) {
  const txt = readFileSync(file, 'utf8');
  const eol = txt.includes('\r\n') ? '\r\n' : '\n';
  const fmMatch = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) continue;
  const fm = fmMatch[1];
  const body = txt.slice(fmMatch[0].length);

  const title = (fm.match(/^title:\s*"?([^"\r\n]+)"?/m)?.[1] ?? '').trim();
  const desc = (fm.match(/^description:\s*"?([^"\r\n]+)"?/m)?.[1] ?? '').trim();

  const mevcutOdak = fm.match(/^odakAnahtar:\s*"?([^"\r\n]+)"?/m)?.[1]?.trim();
  const mevcutHedefMatch = fm.match(/^hedefAnahtarlar:\s*\[([^\]]*)\]/m);
  const mevcutHedefSayisi = mevcutHedefMatch
    ? mevcutHedefMatch[1].split(',').map((x) => x.replace(/["']/g, '').trim()).filter(Boolean).length
    : 0;
  const mevcutEtiketMatch = fm.match(/^etiketler:\s*\[([^\]]*)\]/m);
  const mevcutEtiketSayisi = mevcutEtiketMatch
    ? mevcutEtiketMatch[1].split(',').map((x) => x.replace(/["']/g, '').trim()).filter(Boolean).length
    : 0;

  if (PRESERVE_FILES.has(file) || (eksikleriModu && mevcutOdak && mevcutHedefSayisi >= 1 && mevcutHedefSayisi <= 3 && mevcutEtiketSayisi > 0)) {
    if (mevcutEtiketMatch) {
      mevcutEtiketMatch[1]
        .split(',')
        .map((x) => x.replace(/["']/g, '').trim())
        .filter(Boolean)
        .forEach((e) => tumEtiketSayaclari.set(e, (tumEtiketSayaclari.get(e) ?? 0) + 1));
    }
    korunan++;
    continue;
  }

  const etiketler = (eksikleriModu && mevcutEtiketSayisi > 0)
    ? mevcutEtiketMatch[1].split(',').map((x) => x.replace(/["']/g, '').trim()).filter(Boolean)
    : etiketleriBul(file, title, desc, body);
  const odakAnahtar = (eksikleriModu && mevcutOdak) ? mevcutOdak : odakBelirle(file, title, etiketler);
  const hedefAnahtarlar = hedefAnahtarUret(odakAnahtar, etiketler);

  for (const e of etiketler) {
    tumEtiketSayaclari.set(e, (tumEtiketSayaclari.get(e) ?? 0) + 1);
  }

  const lines = fm.split(/\r?\n/).filter((l) => !/^odakAnahtar:/.test(l) && !/^hedefAnahtarlar:/.test(l) && !/^etiketler:/.test(l));
  const katIdx = lines.findIndex((l) => /^kategori:/.test(l));
  const insertAt = katIdx >= 0 ? katIdx + 1 : lines.length;
  const odakEsc = odakAnahtar.replace(/"/g, '\\"');
  const hedeflerLiteral = hedefAnahtarlar.map((t) => `"${t.replace(/"/g, '\\"')}"`).join(', ');
  const tagsLiteral = etiketler.map((t) => `"${t.replace(/"/g, '\\"')}"`).join(', ');
  lines.splice(insertAt, 0, `odakAnahtar: "${odakEsc}"`, `hedefAnahtarlar: [${hedeflerLiteral}]`, `etiketler: [${tagsLiteral}]`);

  const yeniTxt = `---${eol}${lines.join(eol)}${eol}---${body}`;
  writeFileSync(file, yeniTxt, 'utf8');
  guncellenen++;
}

console.log(`Toplam izlenen yazı: ${files.length} | Güncellenen: ${guncellenen} | Korunan: ${korunan}`);
console.log('Tüm etiket dağılımı:');
for (const [k, v] of [...tumEtiketSayaclari.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(v).padStart(4)}  ${k}`);
}
