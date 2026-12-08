import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const dryRun = process.argv.includes('--dry-run');
const topicLaw = new Map([
  ['kanun_5442_il_idaresi', '5442'],
  ['kanun_5302_il_ozel_idaresi', '5302'],
  ['kanun_5393_belediye', '5393'],
  ['kanun_657_dmk', '657'],
  ['adalet_5275_sayili_ceza_ve_guvenlik_tedbirlerinin_infazi_hakkinda_kanun', '5275'],
  ['adalet_tmk_baslangic_kisiler', '4721'],
  ['adalet_1136_onikinci_kisim', '1136'],
  ['gk_anayasa', '2709'],
  ['adalet_2802_onuncu_kisim', '2802'],
  ['adalet_cocuk_teslimi_kisisel_iliski_yonetmeligi', 'cocuk-teslim-yon'],
  ['kanun_2577_iyuk', '2577'],
  ['adalet_2576_sayili_kanun', '2576'],
  ['adalet_5235_sayili_kanun', '5235'],
  ['adalet_5395_cocuk_koruma_kanunu', '5395'],
  ['kanun_5070_elektronik_imza', '5070'],
  ['kanun_7201_tebligat', '7201'],
  ['kanun_3071_dilekce', '3071'],
  ['kanun_5018_kmykk', '5018'],
  ['kanun_6245_harcirah', '6245'],
  ['kanun_4734_kamu_ihale', '4734'],
  ['adalet_harclar_kanunu_ilgili_kisimlar', '492'],
  ['adalet_2828_dorduncu_bolum', '2828'],
  ['adalet_3717_yol_gideri_tazminat', '3717'],
  ['adalet_5510_madde_102_103', '5510'],
  ['adalet_4787_aile_mahkemeleri_kanunu', '4787'],
  ['adalet_6284_kanun', '4787-6284'],
  ['adalet_1_sayili_cumhurbaskanligi_kararnamesi_adalet_bakanligi_ilgili_kisimlar', '1-cbk'],
  ['adalet_1_sayili_cumhurbaskanligi_kararnamesi_adalet_bakanligi_haric', '1-cbk'],
  ['adalet_63_sayili_cbk', '63'],
  ['adalet_adalet_bakanligi_gorevde_yukselme_yonetmeligi', 'adalet-gys'],
  ['adalet_adalet_bakanligi_memur_sinav_atama_ve_nakil_yonetmeligi', 'adalet-atama'],
  ['adalet_adalet_bakanligi_disiplin_yonetmeligi', 'adalet-disiplin'],
  ['adalet_admhm_yonetmeligi', 'adli-destek-yon'],
  ['adalet_elektronik_tebligat_yonetmeligi', 'uets-yon'],
  ['adalet_tebligat_kanunu_yonetmeligi', 'tebligat-yon'],
  ['adalet_bim_yonetmelik_tamami', 'idari-yazi'],
  ['adalet_bim_yonetmelik_ilgili_kisimlar', 'idari-yazi'],
  ['adalet_bim_uyap_madde5', 'idari-yazi'],
  ['adalet_bam_yonetmelik_tamami', 'adli-yazi'],
  ['adalet_bam_yonetmelik_ilgili_kisimlar', 'adli-yazi'],
  ['adalet_bam_uyap_madde5', 'adli-yazi'],
]);
const pendingById = new Map((report.adaylar || [])
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && topicLaw.has(item.konu))
  .map((item) => [item.id, item]));
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const sources = new Map([...new Set(topicLaw.values())].map((law) => [law, {
  file: `public/dosyalar/gys-mevzuat/${law}.json`,
  data: JSON.parse(fs.readFileSync(path.join(sourceDir, `${law}.json`), 'utf8')),
}]));

const normalize = (value) => String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[ıİ]/g, 'i')
  .replace(/[şŞ]/g, 's')
  .replace(/[ğĞ]/g, 'g')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const tokens = (value) => new Set(normalize(value).split(' ').filter((word) => word.length >= 4));
const cosine = (left, right) => [...left].filter((word) => right.has(word)).length
  / Math.sqrt(Math.max(1, left.size * right.size));
const coverage = (needles, haystack) => needles.size
  ? [...needles].filter((word) => haystack.has(word)).length / needles.size
  : 0;

let incelenen = 0;
let kaynaklanan = 0;
const kanunlar = {};
const examples = [];
const skippedExamples = [];
for (const question of questions) {
  const audit = pendingById.get(question.arsivSoruId);
  const law = audit && topicLaw.get(audit.konu);
  if (!law || !question.pasif || question.mevzuatAlinti) continue;
  incelenen += 1;
  const correctText = (question.dogru || []).join(' ');
  const correct = tokens(correctText);
  const essence = String(question.aciklama || '').match(/(?:Hükmün özü|Kural):\s*([^\n<]+)/iu)?.[1] || '';
  const query = tokens(`${question.soru}\n${correctText}\n${essence}`);
  const source = sources.get(law);
  const ranked = source.data.maddeler.map((article) => {
    const paragraphs = (article.fikralar || []).map((text, index) => {
      const paragraphTokens = tokens(text);
      return { text: String(text).trim(), index, cosine: cosine(query, paragraphTokens), coverage: coverage(correct, paragraphTokens) };
    }).filter((item) => item.text).sort((left, right) => (right.cosine + right.coverage * 0.35) - (left.cosine + left.coverage * 0.35));
    const articleTokens = tokens((article.fikralar || []).join(' '));
    const answerCoverage = coverage(correct, articleTokens);
    const queryScore = paragraphs[0]?.cosine || 0;
    return { article, paragraphs, answerCoverage, queryScore, score: queryScore + answerCoverage * 0.35 };
  }).sort((left, right) => right.score - left.score);
  const best = ranked[0];
  const margin = best.score - (ranked[1]?.score || 0);
  const strong = (correct.size >= 5 && best.answerCoverage >= 0.65 && best.queryScore >= 0.18 && margin >= 0.10)
    || (correct.size >= 8 && best.answerCoverage >= 0.55 && best.queryScore >= 0.23 && margin >= 0.12)
    // Cevabın bütün ayırt edici sözcükleri tek maddede bulunuyor ve soru-cevap
    // bütünü aynı maddeye belirgin biçimde oturuyorsa daha dar fark da yeterlidir.
    // Tek sözcüklü "kanunla/hemen/valiye" cevaplar bu yola özellikle alınmaz.
    || (correct.size >= 3 && best.answerCoverage === 1 && best.queryScore >= 0.32 && margin >= 0.03)
    // Kısa makam/usul cevaplarında ("Kanunla", "Valiye" gibi) cevap tek başına ayırt edici
    // değildir. Ancak kökün tamamı tek bir maddeye çok güçlü ve açık farkla oturuyorsa,
    // cevabın da o maddede birebir bulunması güvenli bir eşleşme sağlar.
    || (correct.size >= 1 && best.answerCoverage === 1 && best.queryScore >= 0.20 && margin >= 0.10);
  if (!strong) {
    if (dryRun && ['5442', '5393', '5302', '63'].includes(law) && skippedExamples.length < 60) {
      skippedExamples.push({
        id: question.arsivSoruId,
        soru: question.soru,
        dogru: question.dogru,
        kanun: law,
        madde: best.article.no,
        kapsam: Number(best.answerCoverage.toFixed(3)),
        benzerlik: Number(best.queryScore.toFixed(3)),
        fark: Number(margin.toFixed(3)),
      });
    }
    continue;
  }

  const selected = best.paragraphs
    .filter((paragraph) => paragraph.cosine >= Math.max(0.12, best.queryScore * 0.55)
      || paragraph.coverage >= Math.max(0.35, best.answerCoverage * 0.65))
    .slice(0, 4)
    .sort((left, right) => left.index - right.index)
    .map((paragraph) => paragraph.text);
  const header = String(best.article.fikralar?.[0] || '').trim();
  if (!dryRun) {
    question.kanun = law;
    question.madde = `${law} m. ${best.article.no}`;
    question.maddeler = [{ kanun: law, madde: String(best.article.no) }];
    question.kaynak = source.data.mevzuatUrl;
    question.mevzuatUrl = source.data.mevzuatUrl;
    question.mevzuatAlinti = [...new Set([header, ...selected].filter(Boolean))].join('\n').slice(0, 5000);
    question.mevzuatAlintiKaynak = source.file;
    question.mevzuatAlintiSurum = source.data.surum;
    question.kaynakTuru = 'arsiv-uyarlama-resmi-kanun-cevap-eslesmesi';
    question.kanunCevapEslemeSkoru = Number(best.score.toFixed(3));
    question.kanunCevapEslemeFarki = Number(margin.toFixed(3));
  }
  kaynaklanan += 1;
  kanunlar[law] = (kanunlar[law] || 0) + 1;
  if (examples.length < 60) examples.push({
    id: question.arsivSoruId,
    soru: question.soru,
    dogru: question.dogru,
    kanun: law,
    madde: best.article.no,
    kapsam: Number(best.answerCoverage.toFixed(3)),
    benzerlik: Number(best.queryScore.toFixed(3)),
    fark: Number(margin.toFixed(3)),
  });
}

if (!dryRun) fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ dryRun, incelenen, kaynaklanan, kanunlar, examples, skippedExamples }, null, 2));
