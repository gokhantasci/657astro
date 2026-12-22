import vergi from '../../data/vergi.json' with { type: 'json' };
import asgari2027 from '../../data/asgari-ucret-2027.json' with { type: 'json' };
import {
  SABIT_2026,
  r2,
  tl,
  trSayiOku,
  type EkHesapTanim,
} from './turler.ts';

const damgaBinde = vergi.damgaOrani;
const damgaFmt = String(damgaBinde).replace('.', ',');
const asgariBrutVarsayilan = vergi.asgariBrut;
const asgariBrut2027Fmt = asgari2027.brut.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const HUKUK_EK_HESAPLARI: EkHesapTanim[] = [
  {
    id: 'sendikal-ise-baslatmama-tazminati',
    yol: '/sendikal-ve-ise-baslatmama-tazminati-hesaplama/',
    baslik: 'Sendikal ve işe başlatmama tazminatı',
    kisa: 'Sendikal / işe başlatmama',
    aciklama: '4857 s. İş Kanunu m.21 işe başlatmama ve boşta geçen süre ücreti ile 6356 s. Kanun m.25 sendikal tazminatı hesaplayın.',
    yontem: `İşe başlatmama tazminatı 4 ila 8 aylık brüt ücret (4857 m.21), boşta geçen süre ücreti en çok 4 aylık brüt ücret (yürürlükteki asgari brüt ${tl(asgariBrutVarsayilan)} / 2027* ${asgariBrut2027Fmt} TL), sendikal tazminat ise en az 12 aylık (1 yıllık) brüt ücret (6356 m.25/4) üzerinden hesaplanır. İşe başlatmama ve sendikal tazminattan yalnız binde ${damgaFmt} damga vergisi kesilir; boşta geçen süre ücretinden ayrıca %${vergi.isciPrimOrani} işçi primi ve gelir vergisi düşülür.`,
    ornek: `Aylık ${tl(asgariBrutVarsayilan)} brüt ücretle 4 aylık işe başlatmama tazminatı brüt ${tl(r2(asgariBrutVarsayilan * 4))}, damga vergisi ${tl(r2(asgariBrutVarsayilan * 4 * damgaBinde / 1000))}, net ${tl(r2(asgariBrutVarsayilan * 4 * (1 - damgaBinde / 1000)))} eder. 12 aylık sendikal tazminat ise brüt ${tl(r2(asgariBrutVarsayilan * 12))}, net ${tl(r2(asgariBrutVarsayilan * 12 * (1 - damgaBinde / 1000)))} tutarındadır.`,
    sinir: 'Yargıtay yerleşik uygulamasına göre sendikal tazminat ile işe başlatmama tazminatı birlikte tahsil edilemez; işçi lehine olan uygulanır. Boşta geçen süre ücretinin kesin vergi hesabı kümülatif gelir vergisi matrahına göre işveren bordrosunda yapılır.',
    dayanak: '4857 s. İş Kanunu m.21 · 6356 s. Kanun m.25/4 · 488 s. DVK',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4857.pdf',
    kaynakEtiket: '4857 sayılı İş Kanunu (m.21)',
    category: 'hukuk',
    hedefAnahtarlar: ['işe başlatmama tazminatı', 'sendikal tazminat hesaplama', 'boşta geçen süre ücreti'],
    keywords: 'işe başlatmama tazminatı, sendikal tazminat, boşta geçen süre ücreti, 4857 madde 21, 6356 madde 25',
    alanlar: [
      {
        id: 'tur',
        label: 'Tazminat türü',
        tip: 'select',
        varsayilan: 'ise-baslatmama',
        options: [
          ['ise-baslatmama', 'İşe başlatmama + boşta geçen süre (4857 m.21)'],
          ['sendikal', 'Sendikal tazminat (6356 m.25/4)'],
        ],
      },
      {
        id: 'brut',
        label: `Aylık brüt ücret (TL · ${vergi.yil} asgari ${asgariBrutVarsayilan.toLocaleString('tr-TR', { minimumFractionDigits: 2 })})`,
        tip: 'text',
        varsayilan: asgariBrutVarsayilan.toFixed(2).replace('.', ','),
      },
      {
        id: 'tazminatAy',
        label: 'Tazminat süresi (ay)',
        tip: 'number',
        varsayilan: '4',
        ipucu: 'İşe başlatmama için 4–8 ay; sendikal tazminat için en az 12 ay.',
      },
      {
        id: 'bostaAy',
        label: 'Boşta geçen süre (ay, en çok 4)',
        tip: 'number',
        varsayilan: '4',
      },
    ],
    hesapla(v) {
      const brut = trSayiOku(v.brut, 0);
      if (brut <= 0) return { ana: '—', not: 'Pozitif bir aylık brüt ücret girin.' };
      const sendikalMi = v.tur === 'sendikal';
      const hamAy = trSayiOku(v.tazminatAy, sendikalMi ? 12 : 4);
      const tazminatAy = sendikalMi ? Math.max(12, hamAy) : Math.min(8, Math.max(4, hamAy));
      const bostaAy = sendikalMi ? 0 : Math.min(4, Math.max(0, trSayiOku(v.bostaAy, 4)));

      const tazminatBrut = r2(brut * tazminatAy);
      const tazminatDv = r2((tazminatBrut * damgaBinde) / 1000);
      const tazminatNet = r2(tazminatBrut - tazminatDv);

      const bostaBrut = r2(brut * bostaAy);
      const bostaPrim = r2((bostaBrut * vergi.isciPrimOrani) / 100);
      const bostaGvMatrah = r2(bostaBrut - bostaPrim);
      const bostaGv = r2((bostaGvMatrah * SABIT_2026.ucretDilimleri[0].oran) / 100);
      const bostaDv = r2((bostaBrut * damgaBinde) / 1000);
      const bostaNetTahmini = r2(bostaBrut - bostaPrim - bostaGv - bostaDv);

      const toplamNet = r2(tazminatNet + bostaNetTahmini);
      return {
        ana: tl(toplamNet),
        etiket: sendikalMi ? 'Net sendikal tazminat' : 'Toplam tahmini net (tazminat + boşta geçen süre)',
        not: sendikalMi
          ? `6356 s. Kanun m.25/4 uyarınca en az ${tazminatAy} aylık brüt ücret; yalnız binde ${damgaFmt} damga vergisi kesilir.`
          : `İşe başlatmama tazminatından yalnız damga vergisi; boşta geçen süre ücretinden %${vergi.isciPrimOrani} prim, %${SABIT_2026.ucretDilimleri[0].oran} ilk dilim GV (asgari istisna öncesi) ve damga vergisi düşülür.`,
        satirlar: [
          ['Aylık brüt ücret', tl(brut)],
          [`${sendikalMi ? 'Sendikal' : 'İşe başlatmama'} tazminatı (${tazminatAy} ay, brüt)`, tl(tazminatBrut)],
          [`Tazminat damga vergisi (binde ${damgaFmt})`, `−${tl(tazminatDv)}`],
          [`${sendikalMi ? 'Sendikal' : 'İşe başlatmama'} tazminatı net`, tl(tazminatNet)],
          ...(bostaAy > 0
            ? ([
                [`Boşta geçen süre (${bostaAy} ay, brüt)`, tl(bostaBrut)],
                [`Boşta geçen süre işçi primi (%${vergi.isciPrimOrani})`, `−${tl(bostaPrim)}`],
                [`Tahmini GV (%${SABIT_2026.ucretDilimleri[0].oran}, istisna öncesi)`, `−${tl(bostaGv)}`],
                [`Boşta geçen süre DV (binde ${damgaFmt})`, `−${tl(bostaDv)}`],
                ['Boşta geçen süre tahmini net', tl(bostaNetTahmini)],
              ] as [string, string][])
            : []),
          ['Toplam tahmini net', tl(toplamNet)],
        ],
      };
    },
  },
  {
    id: 'sakli-pay-tenkis',
    yol: '/sakli-pay-ve-tenkis-hesaplama/',
    baslik: 'Saklı pay ve tenkis hesaplama',
    kisa: 'Saklı pay ve tenkis',
    aciklama: '4721 s. TMK m.506 ve m.560 uyarınca yasal miras payı, saklı pay, tasarruf nisabı ve tenkis alacağını hesaplayın.',
    yontem: 'Saklı pay oranları TMK m.506 uyarınca altsoy için yasal miras payının 1/2’si, anne-baba için 1/4’üdür. Sağ kalan eş, altsoy veya anne-baba zümresiyle birlikte mirasçıysa yasal payının tamamı (4/4), tek başına mirasçıysa 3/4’ü saklı paydır. Kardeşlerin saklı payı 2007 değişikliğiyle kaldırılmıştır. Tenkis alacağı, saklı pay tutarından mirasçının aldığı karşılık düşülerek bulunur.',
    ornek: 'Net tereke 4.000.000 TL iken sağ kalan eş ve 2 çocuk mirasçıysa eşin yasal payı 1/4 (1.000.000 TL) ve saklı payı tamamı (1.000.000 TL); her çocuğun yasal payı 3/8 (1.500.000 TL) ve saklı payı yarısı (750.000 TL) olur. Toplam saklı pay 2.500.000 TL, tasarruf nisabı 1.500.000 TL’dir.',
    sinir: 'Ön hesaplama amaçlıdır. Terekeye eklenecek sağlararası kazandırmalar, borçlar, cenaze giderleri, denkleştirme ve mirasın reddi/mirasçılıktan çıkarma durumları ayrıca incelenmelidir. Tenkis davası 1 yıllık / 10 yıllık hak düşürücü sürelere tabidir (TMK m.571).',
    dayanak: '4721 s. Türk Medeni Kanunu m.506, m.560, m.571',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4721.pdf',
    kaynakEtiket: '4721 sayılı Türk Medeni Kanunu (m.506)',
    category: 'hukuk',
    hedefAnahtarlar: ['saklı pay hesaplama', 'tenkis alacağı hesabı', 'tasarruf nisabı'],
    keywords: 'saklı pay hesaplama, tenkis hesaplama, tmk 506, tasarruf nisabı, yasal miras payı',
    alanlar: [
      { id: 'tereke', label: 'Net tereke değeri (TL)', tip: 'text', varsayilan: '4000000' },
      {
        id: 'es',
        label: 'Sağ kalan eş var mı?',
        tip: 'select',
        varsayilan: 'evet',
        options: [
          ['evet', 'Evet'],
          ['hayir', 'Hayır'],
        ],
      },
      { id: 'cocuk', label: 'Altsoy (çocuk) sayısı', tip: 'number', varsayilan: '2' },
      { id: 'anneBaba', label: 'Sağ anne/baba sayısı (altsoy yoksa)', tip: 'number', varsayilan: '0' },
      { id: 'karsilik', label: 'Mirasçıya kalan / verilen tutar (TL, tenkis için)', tip: 'text', varsayilan: '0', istegeBagli: true },
    ],
    hesapla(v) {
      const tereke = trSayiOku(v.tereke, 0);
      if (tereke <= 0) return { ana: '—', not: 'Pozitif bir net tereke tutarı girin.' };
      const esVar = v.es === 'evet';
      const cocuk = Math.max(0, Math.floor(trSayiOku(v.cocuk, 0)));
      const anneBaba = Math.min(2, Math.max(0, Math.floor(trSayiOku(v.anneBaba, 0))));
      const karsilik = Math.max(0, trSayiOku(v.karsilik, 0));

      let esYasalOran = 0;
      let esSakliOran = 0;
      let cocukBasiYasalOran = 0;
      let cocukBasiSakliOran = 0;
      let abBasiYasalOran = 0;
      let abBasiSakliOran = 0;

      if (cocuk > 0) {
        esYasalOran = esVar ? 1 / 4 : 0;
        esSakliOran = esYasalOran * 1;
        cocukBasiYasalOran = (1 - esYasalOran) / cocuk;
        cocukBasiSakliOran = cocukBasiYasalOran * 0.5;
      } else if (anneBaba > 0) {
        esYasalOran = esVar ? 1 / 2 : 0;
        esSakliOran = esYasalOran * 1;
        abBasiYasalOran = (1 - esYasalOran) / anneBaba;
        abBasiSakliOran = abBasiYasalOran * 0.25;
      } else if (esVar) {
        esYasalOran = 1;
        esSakliOran = 0.75;
      } else {
        return {
          ana: tl(tereke),
          etiket: 'Tasarruf nisabı (saklı paylı mirasçı girilmedi)',
          not: 'Altsoy, anne-baba veya sağ kalan eş yoksa saklı pay doğmaz; kardeşlerin saklı payı yoktur.',
        };
      }

      const toplamSakliOran = esSakliOran + cocuk * cocukBasiSakliOran + anneBaba * abBasiSakliOran;
      const toplamSakli = r2(tereke * toplamSakliOran);
      const tasarrufNisabi = r2(tereke - toplamSakli);
      const tenkisAlacagi = karsilik > 0 ? Math.max(0, r2(toplamSakli - karsilik)) : 0;

      return {
        ana: tl(tasarrufNisabi),
        etiket: 'Serbest tasarruf nisabı',
        not: `Toplam saklı pay ${tl(toplamSakli)} (%${r2(toplamSakliOran * 100)}). Kalan ${tl(tasarrufNisabi)} üzerinde mirasbırakan serbestçe tasarruf edebilir.`,
        satirlar: [
          ['Net tereke', tl(tereke)],
          ...(esVar ? ([
            ['Eşin yasal miras payı', `${tl(r2(tereke * esYasalOran))} (%${r2(esYasalOran * 100)})`],
            ['Eşin saklı payı', `${tl(r2(tereke * esSakliOran))} (%${r2(esSakliOran * 100)})`],
          ] as [string, string][]) : []),
          ...(cocuk > 0 ? ([
            [`Çocuk başına yasal pay (${cocuk} çocuk)`, `${tl(r2(tereke * cocukBasiYasalOran))} (%${r2(cocukBasiYasalOran * 100)})`],
            [`Çocuk başına saklı pay (1/2)`, `${tl(r2(tereke * cocukBasiSakliOran))} (%${r2(cocukBasiSakliOran * 100)})`],
          ] as [string, string][]) : []),
          ...(cocuk === 0 && anneBaba > 0 ? ([
            [`Anne/baba başına yasal pay (${anneBaba} kişi)`, `${tl(r2(tereke * abBasiYasalOran))} (%${r2(abBasiYasalOran * 100)})`],
            [`Anne/baba başına saklı pay (1/4)`, `${tl(r2(tereke * abBasiSakliOran))} (%${r2(abBasiSakliOran * 100)})`],
          ] as [string, string][]) : []),
          ['Toplam saklı pay', tl(toplamSakli)],
          ['Tasarruf nisabı', tl(tasarrufNisabi)],
          ...(karsilik > 0 ? ([['Tenkis alacağı (saklı pay − verilen)', tl(tenkisAlacagi)]] as [string, string][]) : []),
        ],
      };
    },
  },
];
