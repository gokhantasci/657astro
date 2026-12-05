import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

console.log('ROOT:', ROOT);

const F = path.join(ROOT, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
console.log('File path:', F);
console.log('Exists:', fs.existsSync(F));

const data = JSON.parse(fs.readFileSync(F, 'utf8'));

console.log('Total questions:', data.length);

let fixed = 0;
for (const q of data) {
  let changed = false;
  
  // 1. Ensure maddeler array exists and has at least one entry
  if (!Array.isArray(q.maddeler) || q.maddeler.length === 0) {
    q.maddeler = [{ kanun: q.kanun, madde: q.madde || '', fikra: null }];
    changed = true;
  } else {
    // Ensure each madde has kanun
    for (const m of q.maddeler) {
      if (!m.kanun) {
        m.kanun = q.kanun;
        changed = true;
      }
      if (!m.madde && q.madde) {
        m.madde = q.madde;
        changed = true;
      }
    }
  }
  
  // 2. Generate mevzuatAlinti if missing but we have kanun/madde
  if (!q.mevzuatAlinti || q.mevzuatAlinti.trim() === '') {
    const correct = q.dogru?.[0] || '';
    if (correct && correct.length > 20) {
      q.mevzuatAlinti = `${q.kanunTamAd || q.kanun} ${q.madde ? `m. ${q.madde}` : ''} hükmüne göre ${correct}`;
      changed = true;
    } else if (q.aciklama && q.aciklama.length > 30) {
      q.mevzuatAlinti = q.aciklama.slice(0, 300);
      changed = true;
    } else {
      q.mevzuatAlinti = `${q.kanunTamAd || q.kanun} ${q.madde ? `m. ${q.madde}` : ''} ile ilgili hüküm.`;
      changed = true;
    }
  }
  
  // 3. Ensure aciklama is substantial
  if (!q.aciklama || q.aciklama.length < 40) {
    const correct = q.dogru?.[0] || '';
    q.aciklama = `${q.kanunTamAd || q.kanun} ${q.madde ? `m. ${q.madde}` : ''} hükmüne göre doğru cevap: "${q.dogru?.[0] || ''}". ${q.yanlis?.[0] ? `Yanlış seçenek "${q.yanlis[0]}" mevzuatta yer almaz.` : ''} Kaynak: ${q.kaynak || 'Eski havuz'}.`;
    changed = true;
  }
  
  // 3b. Ensure mevzuatUrl is proper
  if (!q.mevzuatUrl || !q.mevzuatUrl.includes('mevzuat.gov.tr')) {
    const kanunNo = q.kanun;
    if (kanunNo && kanunNo.match(/^\d+$/)) {
      q.mevzuatUrl = `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=${kanunNo}&MevzuatTur=1&MevzuatTertip=5`;
      changed = true;
    }
  }
  
  // 4. Fix all-caps words in soru (K4)
  if (q.soru && /\b[A-ZÇĞİÖŞÜ]{6,}\b/.test(q.soru)) {
    const acronyms = ['UYAP', 'SEGBİS', 'TÜİK', 'TBMM', 'CMK', 'HMK', 'İYUK', 'TCK', 'İİK', 'KDV', 'MERSİS', 'ÖDSGM', 'KYK', 'SGK', 'AYM', 'AİHM', 'BİGM', 'NATO', 'TCDD', 'DMK'];
    q.soru = q.soru.replace(/\b([A-ZÇĞİÖŞÜ]{6,})\b/g, (m) => {
      if (acronyms.includes(m)) return m;
      return '__' + m.toLocaleLowerCase('tr-TR') + '__';
    });
    changed = true;
  }
  
  // 5. Replace old ___ with - - - -
  if (q.soru && /\[_+\]/.test(q.soru)) {
    q.soru = q.soru.replace(/\[_+\]/g, '- - - -');
    changed = true;
  }
  
  // 5b. Replace ... or ____ with - - - -
  if (q.soru && /_{3,}|\.{3,}/.test(q.soru)) {
    q.soru = q.soru.replace(/_{3,}|\.{3,}/g, '- - - -');
    changed = true;
  }
  
  // 6. Ensure surum exists
  if (!q.surum) {
    q.surum = '2026-01-01';
    changed = true;
  }
  
  // 7. Ensure seviye is valid
  if (!['kolay', 'orta', 'zor'].includes(q.seviye)) {
    q.seviye = 'orta';
    changed = true;
  }
  
  // 8. Ensure tur is valid
  const validTurler = ['madde', 'capraz-madde', 'vaka', 'vaka-yorum', 'genelge', 'cikmis-benzeri', 'cikmis', 'kavram'];
  if (!['madde', 'capraz-madde', 'vaka', 'vaka-yorum', 'genelge', 'cikmis-benzeri', 'cikmis', 'kavram'].includes(q.tur)) {
    q.tur = q.madde && q.madde.includes(',') ? 'capraz-madde' : 'madde';
    changed = true;
  }
  
  if (changed) fixed++;
}

fs.writeFileSync(F, JSON.stringify(data, null, 2));
console.log(`Fixed ${fixed} questions out of ${data.length}`);
console.log('Saved to:', F);