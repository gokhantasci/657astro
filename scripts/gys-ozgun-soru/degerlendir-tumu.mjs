import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

async function main() {
  const { loadAllRecords } = await import(`file://${path.join(ROOT, 'local-inceleme', 'kayitlar.mjs')}`);
  const { denetle, soruSayaci } = await import(`file://${path.join(ROOT, 'local-inceleme', 'kurallar.mjs')}`);
  
  const hepsi = loadAllRecords();
  const sayac = soruSayaci(hepsi);
  
  // Group by dosya
  const dosyaGruplari = new Map();
  for (const k of hepsi) {
    if (k.havuz === 'gys' || k.havuz === 'mulakat') {
      if (!dosyaGruplari.has(k.dosya)) dosyaGruplari.set(k.dosya, []);
      dosyaGruplari.get(k.dosya).push(k);
    }
  }
  
  console.log('=== GYS Soru Değerlendirme Raporu ===');
  console.log(`Toplam ${dosyaGruplari.size} dosya, ${hepsi.filter(k => k.havuz === 'gys' || k.havuz === 'mulakat').length} soru\n`);
  
  const tumSonuclar = [];
  
  for (const [dosya, kayitlar] of dosyaGruplari) {
    const F = path.join(ROOT, 'src', 'data', dosya);
    if (!fs.existsSync(F)) {
      console.log(`⚠ ${dosya}: dosya bulunamadı`);
      continue;
    }
    const data = JSON.parse(fs.readFileSync(F, 'utf8'));
    
    let aktif = 0, pasif = 0;
    const detaylar = [];
    const bant = {};
    
    for (const k of kayitlar) {
      const r = denetle(k, { soruSayac: new Map() }); // her dosya için ayrı sayaç
      const q = data[k.index];
      q.guven = r.guven;
      if (r.guven < 85) { 
        q.pasif = true; 
        detaylar.push({ id: k.id, guven: r.guven, bulgular: r.bulgular.filter(b=>b.seviye!=='bilgi').map(b => b.kural + ':' + b.mesaj.slice(0, 100)) });
      } else { 
        delete q.pasif; 
      }
      if (r.guven >= 85) aktif++; else pasif++;
      bant[k.bolum] = bant[k.bolum] || [0, 0]; 
      bant[k.bolum][r.guven >= 85 ? 0 : 1]++;
    }
    
    // Dosyayı güncelle
    fs.writeFileSync(F, JSON.stringify(data, null, 2));
    
    tumSonuclar.push({ dosya, aktif, pasif, toplam: aktif + pasif, detaylar, bant });
    console.log(`${dosya}: aktif=${aktif}, pasif=${pasif}, toplam=${aktif+pasif}`);
  }
  
  // Genel özet
  console.log('\n=== GENEL ÖZET ===');
  let gToplam = 0, gAktif = 0, gPasif = 0;
  for (const s of tumSonuclar) {
    gToplam += s.toplam;
    gAktif += s.aktif;
    gPasif += s.pasif;
  }
  console.log(`Toplam: ${gToplam} | Aktif: ${gAktif} | Pasif: ${gPasif} | Başarı: %${(gAktif/gToplam*100).toFixed(1)}`);
  
  // Bölüm bazlı özet
  const bolumOzeti = {};
  for (const s of tumSonuclar) {
    for (const [bolum, [a, p]] of Object.entries(s.bant)) {
      if (!bolumOzeti[bolum]) bolumOzeti[bolum] = [0, 0];
      bolumOzeti[bolum][0] += a;
      bolumOzeti[bolum][1] += p;
    }
  }
  console.log('\nBölüm bazlı:');
  for (const [bolum, [a, p]] of Object.entries(bolumOzeti).sort((a,b) => (b[1][0]+b[1][1]) - (a[1][0]+a[1][1]))) {
    console.log(`  ${bolum}: aktif=${a}, pasif=${p}, toplam=${a+p}`);
  }
  
  // Pasif detayları (ilk 20)
  console.log('\nPasif sorular (ilk 20):');
  let say = 0;
  for (const s of tumSonuclar) {
    for (const d of s.detaylar) {
      if (say >= 20) break;
      console.log(`  ${s.dosya} | ${d.id} | ${d.guven} | ${d.bulgular.join(' | ')}`);
      say++;
    }
  }
  
  // JSON rapor yaz
  const rapor = {
    tarih: new Date().toISOString(),
    genel: { toplam: gToplam, aktif: gAktif, pasif: gPasif },
    dosyalar: tumSonuclar.map(s => ({ dosya: s.dosya, aktif: s.aktif, pasif: s.pasif, toplam: s.toplam }))
  };
  fs.writeFileSync(path.join(ROOT, 'local-inceleme', 'degerlendirme-raporu.json'), JSON.stringify(rapor, null, 2));
  console.log('\nRapor yazıldı: local-inceleme/degerlendirme-raporu.json');
}

main().catch(console.error);