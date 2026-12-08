import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const master = JSON.parse(fs.readFileSync('D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json', 'utf8')).questions;
const masterById = new Map(master.map((question) => [question.id, question]));
const pendingTopics = new Map(report.adaylar
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor')
  .map((item) => [item.id, item.konu]));
const topicLaw = new Map([
  ['kanun_5442_il_idaresi', '5442'],
  ['kanun_5302_il_ozel_idaresi', '5302'],
  ['kanun_5393_belediye', '5393'],
  ['kanun_657_dmk', '657'],
  ['adalet_6100_sayili_hukuk_muhakemeleri_kanunu', '6100'],
  ['adalet_5271_sayili_ceza_muhakemesi_kanunu', '5271'],
  ['adalet_5275_sayili_ceza_ve_guvenlik_tedbirlerinin_infazi_hakkinda_kanun', '5275'],
  ['adalet_tck_birinci_kitap', '5237'],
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

const sourceCache = new Map();
const loadSource = (law) => {
  if (!sourceCache.has(law)) {
    sourceCache.set(law, JSON.parse(fs.readFileSync(path.join(sourceDir, `${law}.json`), 'utf8')));
  }
  return sourceCache.get(law);
};

const files = fs.readdirSync(dataDir).filter((name) =>
  /^gys-sorular-eh-.*\.json$/u.test(name)
  || name === 'gys-sorular-eski-havuz-imported.json');
let incelenen = 0;
let kaynaklanan = 0;
const kanunlar = {};

for (const file of files) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;
  for (const question of questions) {
    const topic = pendingTopics.get(question.arsivSoruId);
    const law = topicLaw.get(topic);
    if (!law
      || !question.pasif
      || !['guven-esigi-altinda', 'ham-kaynak-resmi-dogrulama-bekliyor'].includes(question.pasifNeden)
      || question.mevzuatAlinti) continue;
    incelenen += 1;
    const masterQuestion = masterById.get(question.arsivSoruId);
    const essence = String(question.aciklama || '').match(/(?:Hükmün özü|Kural):\s*([^\n<]+)/iu)?.[1] || '';
    const correctAnswers = Array.isArray(question.dogru) ? question.dogru.join('\n') : '';
    const query = tokens(`${question.soru}\n${correctAnswers}\n${essence}`);
    const source = loadSource(law);
    const ranked = source.maddeler.map((article) => {
      const paragraphs = (article.fikralar || []).map((text, index) => ({
        text: String(text).trim(),
        index,
        score: cosine(query, tokens(text)),
      })).filter((item) => item.text).sort((left, right) => right.score - left.score);
      return { article, paragraphs, score: rankedScore(paragraphs) };
    }).sort((left, right) => right.score - left.score);
    const best = ranked[0];
    const margin = best.score - (ranked[1]?.score || 0);
    if (best.score < 0.30 || margin < 0.12) continue;
    const selected = best.paragraphs
      .filter((paragraph) => paragraph.score >= Math.max(0.18, best.score * 0.55))
      .slice(0, 4)
      .sort((left, right) => left.index - right.index)
      .map((paragraph) => paragraph.text);
    const header = String(best.article.fikralar?.[0] || '').trim();
    question.madde = `${law} m. ${best.article.no}`;
    question.maddeler = [{ kanun: law, madde: String(best.article.no) }];
    question.kaynak = source.mevzuatUrl;
    question.mevzuatUrl = source.mevzuatUrl;
    question.mevzuatAlinti = [...new Set([header, ...selected].filter(Boolean))].join('\n').slice(0, 5000);
    question.mevzuatAlintiKaynak = `public/dosyalar/gys-mevzuat/${law}.json`;
    question.mevzuatAlintiSurum = source.surum;
    question.kanunSemantikEslemeSkoru = Number(best.score.toFixed(3));
    question.kanunSemantikEslemeFarki = Number(margin.toFixed(3));
    question.kaynakTuru = 'arsiv-uyarlama-resmi-kanun-semantik-eslesme';
    kaynaklanan += 1;
    kanunlar[law] = (kanunlar[law] || 0) + 1;
    changed = true;
  }
  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

function rankedScore(paragraphs) {
  return paragraphs[0]?.score || 0;
}

console.log(JSON.stringify({ incelenen, kaynaklanan, kanunlar }, null, 2));
