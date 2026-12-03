// Yayından sonra canlı sitedeki dosyaların yerel kopyayla aynı olup olmadığını denetler.
// Kullanım: node scripts/canli-esitle.mjs [https://657.com.tr]  (çıkış kodu 1: fark var)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const taban = (process.argv[2] || 'https://657.com.tr').replace(/\/$/, '');
const dosyalar = ['public/dosyalar/gys-sorular-havuz.json', 'public/dosyalar/gys-mevzuat/dizin.json'];
// Windows'ta çalışma kopyası CRLF olabilir; depo ve yayın LF'dir.
const sha = (b) => createHash('sha256').update(b.toString('utf8').split('\r\n').join('\n')).digest('hex').slice(0, 12);
let fark = 0;
for (const f of dosyalar) {
  const yol = f.replace(/^public\//, '/');
  const yerel = fs.readFileSync(f);
  const r = await fetch(taban + yol, { cache: 'no-store' });
  const canli = Buffer.from(await r.arrayBuffer());
  const ayni = r.ok && sha(canli) === sha(yerel);
  if (!ayni) fark++;
  console.log(`${ayni ? 'EŞLEŞTİ ' : 'FARKLI  '} ${yol} yerel ${sha(yerel)} (${yerel.length}) canlı ${r.ok ? sha(canli) + ' (' + canli.length + ')' : 'HTTP ' + r.status}`);
}
process.exit(fark ? 1 : 0);
