import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const newCodes = new Set(['25-1', '79', '127', '128-1', '129', '138-1', '168', '170-1', '2012-20', '149', '123', '124-1']);
const negativeRoot = /yanlış|değildir|aykırı|söylenemez|yer almaz|hariç|yapılamaz|bulunmaz/iu;
const incompletePremise = /III\.\s*[^\n.!?]{1,40}\s*\nBuna göre/iu;

const counts = { eski129: 0, zayifCevapKapsami: 0, eksikOnerme: 0, varyantEtiketi: 0 };
for (const question of questions) {
  const code = String(question.kanun || '').replace('adalet-genelge-', '');
  if (!newCodes.has(code)) continue;

  const cleaned = String(question.soru || '')
    .replace(/\(Soru odağı:\s*/giu, '(')
    .replace(/,\s*varyant\s+\d+\)/giu, ')')
    .replace(/\s+—\s+varyant\s+\d+\)/giu, ')');
  if (cleaned !== question.soru) {
    question.soru = cleaned;
    counts.varyantEtiketi += 1;
  }

  let reason = '';
  if (code === '129' && question.mevzuatAlintiSurum !== '2011-10-12') {
    reason = '129-1-guncel-resmi-kaynak-bekliyor';
    counts.eski129 += 1;
  } else if (!question.pasif && incompletePremise.test(question.soru || '')) {
    reason = 'eksik-onerme-kalite-denetimi';
    counts.eksikOnerme += 1;
  } else if (!question.pasif
    && !negativeRoot.test(question.soru || '')
    && Number(question.genelgeCevapKapsami) < 0.5) {
    reason = 'resmi-sayfa-cevap-kapsami-zayif';
    counts.zayifCevapKapsami += 1;
  }
  if (!reason) continue;
  question.pasif = true;
  question.guven = Math.min(Number(question.guven) || 70, 70);
  question.pasifNeden = reason;
  question.denetimDurumu = 'kaynak-ve-icerik-denetimi-bekliyor';
}

fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(counts, null, 2));
