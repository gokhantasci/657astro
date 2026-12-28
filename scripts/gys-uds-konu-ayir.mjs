// ÜDS alan düğümlerini ilandaki konu satırlarına böler (src/data/gys-uds-konular.json).
// Her konu düğümü, kendi anahtar sözcüklerine en çok uyan sorulara soruKimlikleri ile bağlanır;
// mevzuat konuları (İSG, matematik, adli destek vb.) bölümle bağlanır. Eşleşmeyen sorular alan düğümünde kalır.
// Kullanım: node scripts/gys-uds-konu-ayir.mjs [--yaz]
import fs from 'node:fs';
const yaz = process.argv.includes('--yaz');
const AGAC = 'src/data/gys-agac.json';
const cfg = JSON.parse(fs.readFileSync('src/data/gys-uds-konular.json', 'utf8'));
const metin = fs.readFileSync(AGAC, 'utf8');
const tr = (s) => String(s ?? '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
const slug = (s) => tr(s).replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

const sorular = [];
for (const f of fs.readdirSync('src/data').filter((f) => /^gys-sorular.*\.json$/.test(f))) {
  const j = JSON.parse(fs.readFileSync('src/data/' + f, 'utf8'));
  for (const q of Array.isArray(j) ? j : j.sorular) if (q.bolum?.startsWith('uds:') && !q.pasif) sorular.push(q);
}

function bloguBul(id) {
  const i = metin.indexOf(`"id": "${id}"`);
  if (i < 0) throw new Error('düğüm yok: ' + id);
  let basla = metin.lastIndexOf('{', i);
  let d = 0, s = false, k = basla;
  for (; k < metin.length; k++) {
    const c = metin[k];
    if (s) { if (c === '\\') k++; else if (c === '"') s = false; continue; }
    if (c === '"') s = true;
    else if (c === '{') d++;
    else if (c === '}' && --d === 0) break;
  }
  const satirBasi = metin.lastIndexOf('\n', basla) + 1;
  return { basla, bitis: k + 1, girinti: basla - satirBasi };
}

let yeni = metin;
const rapor = [];
const bloklar = [];
for (const [unvan, v] of Object.entries(cfg.unvanlar)) {
  const alanId = `${unvan}-alan`;
  const { basla, bitis, girinti } = bloguBul(alanId);
  const eski = JSON.parse(metin.slice(basla, bitis));
  const konular = new Map(eski.cocuklar.map((d) => [d.id, d]));
  const sabitAtamalar = new Set(eski.cocuklar.flatMap((d) =>
    (d.soruKimlikleri ?? []).filter((id) => /^uds-ozgun-(gida|mimar|sc|psi|ped)-/.test(id))));
  const mevzuatBolumleri = new Set(v.konular.flatMap((k) => k.bolum ?? []));
  const havuz = sorular.filter((q) => v.havuz.includes(q.bolum) && !sabitAtamalar.has(q.id));
  const atama = new Map(v.konular.map((k, i) => [i, []]));
  const bosta = [];
  for (const q of havuz) {
    // İlanın sıra numarası, 0 ise konu kotasına girmeden alan arşivinde kalır.
    const sira = v.konuAtamalari?.[q.id];
    if (sira !== undefined) {
      if (sira === 0) bosta.push(q.id);
      else if (Number.isInteger(sira) && v.konular[sira - 1]?.anahtar) atama.get(sira - 1).push(q.id);
      else throw new Error(`${unvan}: geçersiz konu sırası ${sira} (${q.id})`);
      continue;
    }
    const govde = tr(`${q.soru} ${(q.yanlis ?? []).join(' ')} ${q.aciklama ?? ''}`);
    const baslik = tr(q.madde);
    let en = -1, enSkor = 0;
    v.konular.forEach((k, i) => {
      if (!k.anahtar) return;
      let sk = 0;
      for (const a of k.anahtar.map(tr)) { if (baslik.includes(a)) sk += 3; if (govde.includes(a)) sk += 1; }
      if (sk > enSkor) { enSkor = sk; en = i; }
    });
    if (en >= 0) atama.get(en).push(q.id); else bosta.push(q.id);
  }
  const cocuklar = v.konular.map((k, i) => {
    const d = { id: `${unvan}-k${String(i + 1).padStart(2, '0')}-${slug(k.ad)}`, ad: `${i + 1}. ${k.ad} (${k.kota} Soru)`, tur: 'unite', soruKotasi: k.kota };
    const onceki = konular.get(d.id);
    // Norm bazında elle ayrılan kapsamı anahtar sözcük eşlemesi değiştirmez.
    if (onceki?.belgeBolumleri && onceki.cocuklar?.length) return { ...onceki, ...d };
    if (k.bolum) {
      d.bolumler = k.bolum;
    } else {
      const sabit = (onceki?.soruKimlikleri ?? []).filter((id) => sabitAtamalar.has(id));
      d.soruKimlikleri = [...atama.get(i), ...sabit];
      d.genelKonu = true;
    }
    return d;
  });
  const dugum = { id: eski.id, ad: eski.ad, tur: eski.tur, soruKotasi: eski.soruKotasi };
  if (bosta.length) dugum.soruKimlikleri = bosta;
  dugum.cocuklar = cocuklar;
  // ilan toplamı korunmalı
  const top = v.konular.reduce((a, k) => a + k.kota, 0);
  if (top !== eski.soruKotasi) throw new Error(`${unvan}: kota ${top} != ${eski.soruKotasi}`);
  const eskiKota = eski.cocuklar.reduce((a, c) => a + c.soruKotasi, 0);
  const metinBlok = JSON.stringify(dugum, null, 2).split('\n').map((s, n) => (n ? ' '.repeat(girinti) + s : s)).join('\r\n');
  bloklar.push({ basla, bitis, metinBlok });
  rapor.push({
    unvan, konu: v.konular.length, havuz: havuz.length + sabitAtamalar.size,
    atanan: havuz.length + sabitAtamalar.size - bosta.length, bosta: bosta.length,
    bos_konu: v.konular.filter((k, i) => !k.bolum && !cocuklar[i].soruKimlikleri?.length).map((k) => k.ad),
    eskiKota,
  });
}
bloklar.sort((a, b) => b.basla - a.basla).forEach((b) => { yeni = yeni.slice(0, b.basla) + b.metinBlok + yeni.slice(b.bitis); });
JSON.parse(yeni); // geçerlilik
for (const r of rapor) console.log(r.unvan.padEnd(36), `konu ${r.konu} havuz ${r.havuz} atanan ${r.atanan} bostaki ${r.bosta}`, r.bos_konu.length ? '| SORUSUZ: ' + r.bos_konu.join('; ') : '');
if (yaz) { fs.writeFileSync(AGAC, yeni); console.log('yazıldı'); } else console.log('(kuru çalıştırma; --yaz ile yaz)');
