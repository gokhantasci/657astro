import { cevapDogruMu } from './gys-calisma';
import type { HazirSoru } from './gys-motor';

export type SonucDurum = 'dogru' | 'yanlis' | 'bos';

export interface SonucSoruKaydi {
  sira: number;
  hazir: HazirSoru;
  secilen: string;
  durum: SonucDurum;
  cevapMetni: string;
  dogruMetni: string;
  kanunAd: string;
  bolumAd: string;
  maddeler: string[];
}

export interface TekrarTavsiyesi {
  kanun: string;
  kanunAd: string;
  bolumId: string;
  bolumAd: string;
  yanlis: number;
  bos: number;
  dogru: number;
  toplam: number;
  maddeler: string[];
  soruIds: string[];
  mesaj: string;
}

export interface GucluBolum {
  kanun: string;
  kanunAd: string;
  bolumId: string;
  bolumAd: string;
  dogru: number;
  toplam: number;
}

export interface SonucAnalizi {
  sorular: SonucSoruKaydi[];
  dogruSayisi: number;
  yanlisSayisi: number;
  bosSayisi: number;
  cevaplananSayisi: number;
  tavsiyeler: TekrarTavsiyesi[];
  gucluKonular: GucluBolum[];
  genelTavsiye: string;
}

export interface SonucAnalizSecenek {
  yalnizCevaplanan?: boolean;
  kanunAd: (id: string) => string;
  bolumAd: (kanun: string, bolumId: string) => string;
}

function harflerdenMetin(hazir: HazirSoru, harfler: string): string {
  const sec = harfler
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  if (!sec.length) return 'Cevaplanmadı';
  return sec
    .map((h) => {
      const sik = hazir.siklar.find((s) => s.harf === h);
      return sik ? `${h}) ${sik.metin}` : h;
    })
    .join('; ');
}

function soruMaddeleri(hazir: HazirSoru): string[] {
  const liste: string[] = [];
  const ekle = (deger?: string) => {
    const temiz = (deger ?? '').trim();
    if (temiz && !liste.includes(temiz)) liste.push(temiz);
  };
  ekle(hazir.soru.madde);
  for (const ref of hazir.soru.maddeler ?? []) {
    const fikra = ref.fikra ? `/${ref.fikra}` : '';
    ekle(`${ref.madde}${fikra}`);
  }
  return liste;
}

function eksikMetniOlustur(yanlis: number, bos: number): string {
  if (yanlis > 0 && bos > 0) return `${yanlis} yanlış ve ${bos} boş cevap var`;
  if (yanlis > 0) return `${yanlis} yanlış cevap var`;
  return `${bos} boş / süre dolan soru var`;
}

export function sonucAnalizEt(
  hazir: readonly HazirSoru[],
  cevaplar: Record<string, string>,
  opts: SonucAnalizSecenek
): SonucAnalizi {
  const sorular: SonucSoruKaydi[] = [];
  let dogruSayisi = 0;
  let yanlisSayisi = 0;
  let bosSayisi = 0;

  interface GrupBirikim {
    kanun: string;
    kanunAd: string;
    bolumId: string;
    bolumAd: string;
    yanlis: number;
    bos: number;
    dogru: number;
    toplam: number;
    maddeler: Set<string>;
    soruIds: string[];
  }
  const gruplar = new Map<string, GrupBirikim>();

  hazir.forEach((h, i) => {
    const ham = cevaplar[String(i)];
    if (opts.yalnizCevaplanan && ham === undefined) return;

    const secilen = ham ?? '';
    const durum: SonucDurum = !secilen ? 'bos' : cevapDogruMu(h, secilen) ? 'dogru' : 'yanlis';
    if (durum === 'dogru') dogruSayisi++;
    else if (durum === 'yanlis') yanlisSayisi++;
    else bosSayisi++;

    const kanunAd = opts.kanunAd(h.soru.kanun);
    const bolumId = h.soru.bolum || `${h.soru.kanun}:genel`;
    const bolumAd = opts.bolumAd(h.soru.kanun, bolumId);
    const maddeler = soruMaddeleri(h);

    sorular.push({
      sira: i + 1,
      hazir: h,
      secilen,
      durum,
      cevapMetni: secilen ? harflerdenMetin(h, secilen) : 'Cevaplanmadı',
      dogruMetni: harflerdenMetin(h, h.dogruHarfler.join(',')),
      kanunAd,
      bolumAd,
      maddeler,
    });

    const anahtar = `${h.soru.kanun}::${bolumId}`;
    let g = gruplar.get(anahtar);
    if (!g) {
      g = {
        kanun: h.soru.kanun,
        kanunAd,
        bolumId,
        bolumAd,
        yanlis: 0,
        bos: 0,
        dogru: 0,
        toplam: 0,
        maddeler: new Set<string>(),
        soruIds: [],
      };
      gruplar.set(anahtar, g);
    }
    g.toplam++;
    if (durum === 'dogru') g.dogru++;
    else {
      if (durum === 'yanlis') g.yanlis++;
      else g.bos++;
      for (const m of maddeler) g.maddeler.add(m);
      g.soruIds.push(h.soru.id);
    }
  });

  const tavsiyeler: TekrarTavsiyesi[] = [];
  const gucluKonular: GucluBolum[] = [];

  for (const g of gruplar.values()) {
    const eksik = g.yanlis + g.bos;
    if (eksik === 0) {
      gucluKonular.push({
        kanun: g.kanun,
        kanunAd: g.kanunAd,
        bolumId: g.bolumId,
        bolumAd: g.bolumAd,
        dogru: g.dogru,
        toplam: g.toplam,
      });
      continue;
    }

    const maddeler = [...g.maddeler];
    const eksikMetni = eksikMetniOlustur(g.yanlis, g.bos);
    const maddeMetni = maddeler.slice(0, 4).join(', ');
    const mesaj = maddeler.length
      ? `${g.kanunAd}, ${g.bolumAd} bölümünde ${eksikMetni} (${g.toplam} soruda). Özellikle ${maddeMetni} maddelerini gözden geçirip bu bölümün sorularını tekrar çözün.`
      : `${g.kanunAd}, ${g.bolumAd} bölümünde ${eksikMetni} (${g.toplam} soruda). Önce bu bölümün konu özetini inceleyip ardından bölüm testini çözün.`;

    tavsiyeler.push({
      kanun: g.kanun,
      kanunAd: g.kanunAd,
      bolumId: g.bolumId,
      bolumAd: g.bolumAd,
      yanlis: g.yanlis,
      bos: g.bos,
      dogru: g.dogru,
      toplam: g.toplam,
      maddeler,
      soruIds: g.soruIds,
      mesaj,
    });
  }

  tavsiyeler.sort((a, b) => {
    const eksikFark = b.yanlis + b.bos - (a.yanlis + a.bos);
    if (eksikFark !== 0) return eksikFark;
    return a.dogru / Math.max(1, a.toplam) - b.dogru / Math.max(1, b.toplam);
  });

  gucluKonular.sort((a, b) => b.toplam - a.toplam || a.kanunAd.localeCompare(b.kanunAd, 'tr'));

  const cevaplananSayisi = dogruSayisi + yanlisSayisi;
  let genelTavsiye = '';
  if (sorular.length === 0 || (cevaplananSayisi === 0 && bosSayisi === 0)) {
    genelTavsiye = 'Değerlendirme ve tekrar tavsiyesi için en az bir soru cevaplamalısınız.';
  } else if (tavsiyeler.length === 0) {
    genelTavsiye =
      'Cevaplanan bütün sorular doğru. Bu konulardaki hızınızı korumak için farklı bölümlerden karma test veya süreli deneme çözebilirsiniz.';
  } else if (tavsiyeler.length === 1) {
    const ilk = tavsiyeler[0];
    genelTavsiye = `Öncelikle ${ilk.kanunAd} (${ilk.bolumAd}) bölümünü tekrar etmeniz önerilir.`;
  } else {
    const ilk = tavsiyeler[0];
    const ikinci = tavsiyeler[1];
    genelTavsiye = `Öncelikle ${ilk.kanunAd} (${ilk.bolumAd}) ve ${ikinci.kanunAd} (${ikinci.bolumAd}) bölümlerini tekrar etmeniz önerilir.`;
  }

  return {
    sorular,
    dogruSayisi,
    yanlisSayisi,
    bosSayisi,
    cevaplananSayisi,
    tavsiyeler,
    gucluKonular,
    genelTavsiye,
  };
}
