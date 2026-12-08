import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const master = JSON.parse(fs.readFileSync('D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json', 'utf8')).questions;
const topicLaw = new Map([
  ['kanun_5442_il_idaresi', '5442'],
  ['kanun_5302_il_ozel_idaresi', '5302'],
  ['kanun_5393_belediye', '5393'],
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
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9çğıöşü]+/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const pendingById = new Map((report.adaylar || [])
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor'
    && (topicLaw.has(item.konu) || item.konu === 'adalet_ulusal_yargi_agi_bilisim_sistemi_uyap'))
  .map((item) => [item.id, item]));
const masterByStem = new Map(master
  .filter((item) => pendingById.has(item.id))
  .map((item) => [normalize(item.text), item]));
const masterById = new Map(master.map((item) => [item.id, item]));
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

let bulunan = 0;
let kategoriDuzeltilen = 0;
let maddeDuzeltilen = 0;
const kanunlar = {};
for (const question of questions) {
  if (!question.pasif) continue;
  const masterQuestion = question.arsivSoruId
    ? masterById.get(question.arsivSoruId)
    : masterByStem.get(normalize(question.soru));
  const audit = masterQuestion ? pendingById.get(masterQuestion.id) : null;
  if (!masterQuestion || !audit) continue;
  let law = topicLaw.get(audit.konu);
  if (audit.konu === 'adalet_ulusal_yargi_agi_bilisim_sistemi_uyap') {
    const context = `${masterQuestion.sourceArticle || ''}\n${masterQuestion.solution || ''}\n${masterQuestion.text || ''}`;
    if (/\b(?:HMK|6100)\b/iu.test(context)) law = '6100';
    else if (/\b(?:CMK|5271)\b/iu.test(context)) law = '5271';
    else if (/bölge idare|vergi mahkem/iu.test(context)) law = 'idari-yazi';
    else if (/bölge adliye|adli yargı|cumhuriyet başsavc/iu.test(context)) law = 'adli-yazi';
  }
  if (!law) continue;
  bulunan += 1;
  question.arsivSoruId = masterQuestion.id;
  if (question.kanun !== law || question.bolum !== audit.bolumAdaylari?.[0]) kategoriDuzeltilen += 1;
  question.kanun = law;
  if (audit.bolumAdaylari?.[0]) question.bolum = audit.bolumAdaylari[0];
  delete question.mevzuatAlinti;
  delete question.mevzuatAlintiKaynak;
  delete question.mevzuatAlintiSurum;

  const sourceArticle = String(masterQuestion.sourceArticle || '')
    .match(/\b(\d+(?:\/[A-ZÇĞİÖŞÜ])?)\b/u)?.[1]
    || String(masterQuestion.solution || '')
      .match(/(?:İlgili (?:madde|mevzuat)[^<\n]*?|\b(?:Madde|m\.)\s*)(\d+(?:\/[A-ZÇĞİÖŞÜ])?)/iu)?.[1];
  const refs = audit.arsivAtfi?.maddeler?.length
    ? audit.arsivAtfi.maddeler
    : audit.baslikAtfi?.madde ? [audit.baslikAtfi.madde]
      : sourceArticle ? [sourceArticle] : [];
  if (refs.length) {
    question.maddeler = [...new Set(refs)].map((madde) => ({ kanun: law, madde: String(madde) }));
    question.madde = question.maddeler.map((ref) => `${law} m. ${ref.madde}`).join('; ');
    maddeDuzeltilen += 1;
  } else {
    question.maddeler = [];
    question.madde = '';
  }
  kanunlar[law] = (kanunlar[law] || 0) + 1;
}

fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ bulunan, kategoriDuzeltilen, maddeDuzeltilen, kanunlar }, null, 2));
