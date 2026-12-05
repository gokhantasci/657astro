import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const LOCAL_DIR = path.join(ROOT, 'local-inceleme');

async function main() {
  const { loadAllRecords } = await import(`file://${path.join(ROOT, 'local-inceleme', 'kayitlar.mjs')}`);
  const { denetle, soruSayaci } = await import(`file://${path.join(ROOT, 'local-inceleme', 'kurallar.mjs')}`);
  
  const F = path.join(ROOT, 'src', 'data', 'gys-sorular-mevzuat-ozgun.json');
  const hepsi = loadAllRecords();
  const sayac = soruSayaci(hepsi);
  const mine = hepsi.filter((k) => k.dosya === 'gys-sorular-mevzuat-ozgun.json');
  const data = JSON.parse(fs.readFileSync(F, 'utf8'));
  let aktif = 0, pasif = 0;
  const bant = {};
  for (const k of mine) {
    const r = denetle(k, { soruSayac: sayac });
    const q = data[k.index];
    q.guven = r.guven;
    if (r.guven < 85) { q.pasif = true; pasif++; console.log(k.id, r.guven, r.bulgular.filter(b=>b.seviye!=='bilgi').map((b) => b.kural + ':' + b.mesaj.slice(0, 90)).join(' | ')); }
    else { delete q.pasif; aktif++; }
    bant[k.bolum] = bant[k.bolum] || [0, 0]; bant[k.bolum][r.guven >= 85 ? 0 : 1]++;
  }
  fs.writeFileSync(F, JSON.stringify(data, null, 2));
  console.log('aktif', aktif, 'pasif', pasif); console.log(JSON.stringify(bant));
}

main().catch(console.error);