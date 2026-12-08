// GYS veri durum panosu: docs/gys-durum.md ve docs/gys-durum.json üretir.
// Kullanım: node scripts/gys-durum.mjs [--test-notu "metin"]
// Her soru dosyasındaki aktif / pasif / pasifNeden / ajan_kuyruk sayılarını döker.
// Diğer ajanlar işe başlamadan önce bu dosyayı okumalı (bkz. docs/gys-soru-uretim-rehberi.md, bölüm 9).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const veriDizini = join(kok, 'src', 'data');
const argv = process.argv.slice(2);
const testIdx = argv.indexOf('--test-notu');
const testNotu = testIdx >= 0 ? argv[testIdx + 1] : null;

const dosyalar = readdirSync(veriDizini).filter((d) => /^gys-sorular.*\.json$/.test(d)).sort();
const satirlar = [];
const toplam = { toplam: 0, aktif: 0, pasif: 0, ajanKuyruk: 0 };
const pasifNedenler = {};

for (const dosya of dosyalar) {
  let veri;
  try {
    veri = JSON.parse(readFileSync(join(veriDizini, dosya), 'utf8'));
  } catch (hata) {
    satirlar.push({ dosya, hata: String(hata.message) });
    continue;
  }
  if (!Array.isArray(veri)) continue;
  const s = { dosya, toplam: veri.length, aktif: 0, pasif: 0, ajanKuyruk: 0, pasifNedenler: {} };
  for (const kayit of veri) {
    if (kayit.pasif) {
      s.pasif++;
      const neden = kayit.pasifNeden || '(belirtilmemiş)';
      s.pasifNedenler[neden] = (s.pasifNedenler[neden] || 0) + 1;
      pasifNedenler[neden] = (pasifNedenler[neden] || 0) + 1;
    } else {
      s.aktif++;
    }
    if (kayit.durum === 'ajan_kuyruk') s.ajanKuyruk++;
  }
  satirlar.push(s);
  toplam.toplam += s.toplam;
  toplam.aktif += s.aktif;
  toplam.pasif += s.pasif;
  toplam.ajanKuyruk += s.ajanKuyruk;
}

const simdi = new Date(); const tarih = `${simdi.getFullYear()}-${String(simdi.getMonth() + 1).padStart(2, '0')}-${String(simdi.getDate()).padStart(2, '0')}`;
const satirMd = (s) =>
  s.hata
    ? `| \`${s.dosya}\` | HATA: ${s.hata} | | | |`
    : `| \`${s.dosya}\` | ${s.toplam} | ${s.aktif} | ${s.pasif} | ${s.ajanKuyruk} |`;

const md = `# GYS veri durum panosu

Bu dosya \`node scripts/gys-durum.mjs\` ile üretilir; elle düzenlemeyin. Diğer ajanlar işe başlamadan önce okuyun.

Son üretim: ${tarih}${testNotu ? `\nSon test koşusu: ${testNotu}` : ''}

## Özet

- Toplam kayıt (dosyalar arası kopya dahil): **${toplam.toplam}**
- Aktif (\`pasif\` değil): **${toplam.aktif}**
- Pasif (karantina/bekleyen dâhil): **${toplam.pasif}**
- \`durum: ajan_kuyruk\` olan: **${toplam.ajanKuyruk}**

## Pasif nedenlere göre

| pasifNeden | Adet |
|---|---|
${Object.entries(pasifNedenler).sort((a, b) => b[1] - a[1]).map(([n, a]) => `| \`${n}\` | ${a} |`).join('\n')}

## Dosyalara göre

| Dosya | Toplam | Aktif | Pasif | ajan_kuyruk |
|---|---|---|---|---|
${satirlar.map(satirMd).join('\n')}

## Kaynak havuzlarında kalan iş (son ölçüm, elle girilir)

Bu sayılar \`scripts/gys-durum.mjs\` tarafından hesaplanmaz; ölçüm tarihi ve yöntemi docs/gys-durum-kaynaklar.md dosyasında tutulur.
Bir kaynak tamamlandıkça ilgili satırı güncelleyin.

| Kaynak | Kalan | Durum |
|---|---|---|
| D:\Eski Soru Havuzu · kamusinav_sorular.txt | benzersiz soru sayısı ölçülmedi (≈48.199 benzersiz kayıt) | kamusinav-ozgun-parti-01 (17 soru) işlendi |
| ADALET_BAKANLIGI_MASTER (denetim bekleyen) | 1.243 | işlenmedi |
| Ajan kuyruğu | 14.937 | işlenmedi |
| D:\Eski Soru Havuzu · sorular.txt | ≈122.675 satır | ≈%0,2 entegre (anayasa-pilot 17, 657-pilot 21) |
`;

writeFileSync(join(kok, 'docs', 'gys-durum.md'), md, 'utf8');
writeFileSync(
  join(kok, 'docs', 'gys-durum.json'),
  JSON.stringify({ tarih, testNotu, toplam, pasifNedenler, dosyalar: satirlar }, null, 2) + '\n',
  'utf8',
);
console.log(`[gys-durum] ${dosyalar.length} dosya · toplam ${toplam.toplam} · aktif ${toplam.aktif} · pasif ${toplam.pasif} -> docs/gys-durum.md`);
