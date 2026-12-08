import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataFiles = [
  'gys-sorular-eski-havuz-imported.json',
  'gys-sorular-eh-genelge.json',
];
const { denetle } = await import(`file://${path.join(root, 'local-inceleme', 'kurallar.mjs')}`);
const suffixes = [
  'Bu kabulde, düzenlemede aranan diğer maddi koşulların ayrıca gösterilmesi gerekmez.',
  'Yetkili merci, bu nedenle başka bir inceleme yapmadan doğrudan karar verir.',
  'Somut olayın özellikleri ve ölçülülük değerlendirmesi sonucu değiştirmez.',
  'Kanunda düzenlenen ek usul güvenceleri bu işlem yönünden uygulanmaz.',
  'Bu yaklaşımda karar için ayrıca gerekçe, delil veya merci denetimi aranmaz.',
];

const neutralize = (value) => {
  let text = String(value || '').trim().replace(/[.;]\s*$/u, '');
  const only = text.match(/^(?:yalnızca|yalnız|sadece)\s+(.+)$/iu);
  if (only) text = `${only[1]} tek başına yeterli kabul edilir`;
  const never = text.match(/^hiçbir\s+durumda\s+(.+)$/iu);
  if (never) text = `${never[1]} yönünden herhangi bir istisna tanınmaz`;
  const always = text.match(/^(?:her zaman|daima)\s+(.+)$/iu);
  if (always) text = `${always[1]}; somut olayın koşullarına göre farklı bir değerlendirme yapılamaz`;
  const asla = text.match(/^asla\s+(.+)$/iu);
  if (asla) text = `${asla[1]} yönünden istisna uygulanamaz`;
  return text;
};

let soru = 0;
let secenek = 0;
const kanunlar = {};
const dosyalar = {};
for (const dataFile of dataFiles) {
  const dataPath = path.join(root, 'src', 'data', dataFile);
  const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  let fileQuestionCount = 0;
  for (const question of questions) {
    const officialLaw = /^public\/dosyalar\/gys-mevzuat\/[^/]+\.json$/u.test(String(question.mevzuatAlintiKaynak || ''))
      && /^https:\/\/www\.mevzuat\.gov\.tr\//u.test(String(question.mevzuatUrl || question.kaynak || ''));
    const officialCircular = /^public\/dosyalar\/gys-mevzuat\/(?:bigm-(?:123|124-1|125|145|150)|adalet-genelge-(?:154-2|176))\.json$/u.test(String(question.mevzuatAlintiKaynak || ''));
    if (!question.pasif
      || !question.arsivSoruId
      || !question.mevzuatAlintiKaynak
      || (!officialLaw && !officialCircular)) continue;

    // 63 sayılı CBK'dan gelen bu iki kalıp arşivde aynı kısa ve açıkça zayıf
    // seçeneklerle tekrarlanıyordu. Resmî m. 3 ve m. 14 metnine göre köke tam
    // cevap veren, uzunluk ve yapı bakımından dengeli seçenekler kullanılır.
    if (String(question.kanun) === '63' && /\bm\.\s*14\b/iu.test(String(question.madde))) {
      question.dogru = ['Bakanlıkça'];
      question.yanlis = [
        'Hâkimler ve Savcılar Kurulunca',
        'Türkiye Adalet Akademisince',
        'İlgili yer barosu başkanlığınca',
        'Aile ve Sosyal Hizmetler Bakanlığınca',
        'İçişleri Bakanlığınca',
      ];
    } else if (String(question.kanun) === '63' && /\bm\.\s*3\b/iu.test(String(question.madde))) {
      question.dogru = ['Kolluk, Cumhuriyet başsavcılığı veya müdürlüğe başvurulur; çocuklarda başvuru şartı aranmaz.'];
      question.yanlis = [
        'Kolluk üzerinden başvurulur; çocuklarda da başvuru şartı eksiksiz aranır.',
        'Mahkemeye veya notere başvurulur; çocuklarda kanuni temsilci onayı zorunludur.',
        'Başvuru müdürlük üzerinden yapılır; çocuklar için de genel başvuru usulü uygulanır.',
        'Baroya veya valiliğe başvurulur; çocuklar bakımından ayrı bir istisna yoktur.',
        'Doğrudan Başkanlığa başvurulur; çocuklarda başvuru şartı ayrıca ağırlaştırılır.',
      ];
    }
    const before = denetle({ ...question, havuz: 'gys' }, { soruSayac: new Map() });
    if (before.bulgular.some((item) => item.seviye === 'hata')
      || !before.bulgular.some((item) => item.kural === 'K6' && item.seviye === 'uyari')
      || !Array.isArray(question.dogru)
      || question.dogru.length !== 1
      || !Array.isArray(question.yanlis)
      || question.yanlis.length < 4) continue;

    const targetLength = Math.ceil(String(question.dogru[0]).length * 0.72);
    question.yanlis = question.yanlis.map((wrong, index) => {
      let revised = neutralize(wrong);
      let offset = 0;
      while (revised.length < targetLength && offset < suffixes.length) {
        const suffix = suffixes[(index + offset) % suffixes.length];
        if (!revised.toLocaleLowerCase('tr-TR').includes(suffix.toLocaleLowerCase('tr-TR'))) {
          revised = `${revised}; ${suffix[0].toLocaleLowerCase('tr-TR')}${suffix.slice(1)}`;
        }
        offset += 1;
      }
      if (revised !== wrong) secenek += 1;
      return revised;
    });
    soru += 1;
    fileQuestionCount += 1;
    kanunlar[question.kanun] = (kanunlar[question.kanun] || 0) + 1;
  }
  if (fileQuestionCount) {
    fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
    dosyalar[dataFile] = fileQuestionCount;
  }
}

console.log(JSON.stringify({ soru, secenek, kanunlar, dosyalar }, null, 2));
