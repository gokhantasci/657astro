// Konu sınırı (K17) bulgularını otomatik düzeltir:
//  1) 6245 harcırah sorularında yanlış yazılmış maddeler[].kanun (4734) → 6245
//  2) CMK koruma-arama sorularından 1. ve 4. Bölüm içinde kalanlar → 5271:yakalama-arama
//  3) İYUK ikinci-ucuncu-bolum sorularından yalnız 1. Bölüm maddesi içerenler → 2577:birinci-bolum
//  4) Kalan ihlaller pasif (pasifNeden: kapsam-disi) olur; kapsam içine alınınca denetim yeniden açar.
import fs from 'node:fs';
import path from 'node:path';
import { loadAllRecords, DATA_DIR } from '../local-inceleme/kayitlar.mjs';
import { kapsamIhlalleri } from '../local-inceleme/kapsam.mjs';

// Grup adıyla yazılmış maddeler[].kanun değerini gerçek mevzuat koduna çevirir (ör. yazi-isleri → adli-yazi / idari-yazi, uyap → 6100 / 5271).
const MEVZUAT_DIR = path.join(DATA_DIR, '..', '..', 'public', 'dosyalar', 'gys-mevzuat');
const dizin = JSON.parse(fs.readFileSync(path.join(MEVZUAT_DIR, 'dizin.json'), 'utf8'));
const bolumYasa = new Map();
for (const m of dizin.mevzuatlar) for (const b of m.bolumler || []) (bolumYasa.get(b) ?? bolumYasa.set(b, new Set()).get(b)).add(m.kod);
const ALIAS = { anayasa: '2709', '1cbk': '1-cbk' };
const gercekKod = (k) => fs.existsSync(path.join(MEVZUAT_DIR, `${ALIAS[k] || k}.json`));
function kodCoz(q, m) {
  if (gercekKod(m.kanun) && !(q.bolum === 'uyap:ortak' && m.kanun === 'uyap-hukuk-ceza')) return null;
  const metin = `${q.madde || ''} ${q.soru || ''}`;
  const aday = bolumYasa.get(q.bolum);
  if (aday?.size === 1 && q.bolum !== 'uyap:ortak') return [...aday][0];
  if (q.bolum === 'uyap:ortak' && /^(uyap|uyap-hukuk-ceza)$/.test(m.kanun)) {
    if (m.madde === '445') return '6100';
    if (m.madde === '38/a') return '5271';
    if (m.madde === '5') return /idar/i.test(q.madde || '') && !/adli/i.test(q.madde || '') ? 'idari-yazi' : 'adli-yazi';
  }
  if (m.kanun === 'uyap' || m.kanun === 'yazi-isleri') {
    // UYAP başlığı dört mevzuatı birleştirir: madde numarasından mevzuatı çıkar.
    if (m.kanun === 'uyap' && m.madde === '445') return '6100';
    if (m.kanun === 'uyap' && m.madde === '38/a') return '5271';
    const idari = /idar[iî]\s+yarg[ıi]|idare mahkemeleri|vergi mahkemeleri/i.test(metin) && !/adli\s+yarg[ıi]/i.test(metin.split(/idar/i)[0]);
    const adli = /adl[iî]\s+yarg[ıi]|bölge adliye|cumhuriyet başsavc/i.test(metin);
    if (adli && !idari) return 'adli-yazi';
    if (idari && !adli) return 'idari-yazi';
    if (/adli/i.test(q.madde || '')) return 'adli-yazi';
    if (/idari|idare/i.test(q.madde || '')) return 'idari-yazi';
  }
  return null;
}

const dosyalar = fs.readdirSync(DATA_DIR).filter((f) => /^gys-sorular.*\.json$/.test(f));
const sayac = { kodDuzelt: 0, kanunDuzelt: 0, tasinan: {}, pasif: 0, geriAcilan: 0 };
for (const f of dosyalar) {
  const p = path.join(DATA_DIR, f);
  const veri = JSON.parse(fs.readFileSync(p, 'utf8'));
  let degisti = false;
  for (const q of veri) {
    for (const m of q.maddeler || []) {
      const kod = kodCoz(q, m);
      if (kod && kod !== m.kanun) { m.kanun = kod; sayac.kodDuzelt++; degisti = true; }
    }
    if (q.bolum === '6245:harcirah' && /^6245\b/.test(q.madde || '')) {
      for (const m of q.maddeler || []) if (m.kanun === '4734') { m.kanun = '6245'; sayac.kanunDuzelt++; degisti = true; }
    }
    const k = { ...q, havuz: 'gys' };
    const dene = (yeni) => { const eski = q.bolum; q.bolum = yeni; if (kapsamIhlalleri({ ...q, havuz: 'gys' }).length) { q.bolum = eski; return false; } return true; };
    if (q.bolum === '5271:koruma-arama') {
      if (!q.pasif && q.maddeler?.length && dene('5271:yakalama-arama')) { sayac.tasinan['5271:yakalama-arama'] = (sayac.tasinan['5271:yakalama-arama'] || 0) + 1; degisti = true; }
    } else if (q.bolum === '2577:ikinci-ucuncu-bolum' && kapsamIhlalleri(k).length) {
      if (dene('2577:birinci-bolum')) { sayac.tasinan['2577:birinci-bolum'] = (sayac.tasinan['2577:birinci-bolum'] || 0) + 1; degisti = true; }
    }
    const ih = kapsamIhlalleri({ ...q, havuz: 'gys' });
    if (ih.length && !q.pasif) { q.pasif = true; q.pasifNeden = 'kapsam-disi'; sayac.pasif++; degisti = true; }
    // Resmî çıkmış sorular kapsam denetiminden bilinçli olarak muaftır. Bu
    // nedenle `ih` boş olması, daha önce kapsam dışı bırakılmış bir çıkmış
    // soruyu yeniden yayımlamak için yeterli kanıt değildir.
    else if (!ih.length && q.pasifNeden === 'kapsam-disi' && q.tur !== 'cikmis') { delete q.pasif; delete q.pasifNeden; sayac.geriAcilan++; degisti = true; }
  }
  if (degisti) fs.writeFileSync(p, JSON.stringify(veri, null, 2) + '\n');
}
console.log(sayac);
