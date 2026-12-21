import ayarlar from '../data/ayarlar.json' with { type: 'json' };
import vergi from '../data/vergi.json' with { type: 'json' };

export type CesitliAracTuru =
  | 'aile-cocuk'
  | 'tazminat-5510'
  | 'tazminat-primsiz'
  | 'tazminat-5434'
  | 'engellilik'
  | 'gelistirme'
  | 'emekli-yollugu'
  | 'alacak-faizi';

export interface DonemKatsayi {
  yil: number;
  donem: 1 | 2; // 1: Ocak-Haziran, 2: Temmuz-Aralık
  aylik: number;
  yanOdeme: number;
  taban: number;
}

const mp = ayarlar.maas_parametreleri;
export const DAMGA_ORANI = vergi.damgaOrani / 1000;
export const MAAS_GOSTERGE = mp.maas_hesaplama_gosterge;
export const AILE_GOSTERGE = mp.es_yardimi_gosterge;
export const COCUK_KUCUK_GOSTERGE = mp.cocuk_0_6_gosterge;
export const COCUK_BUYUK_GOSTERGE = mp.cocuk_6_ust_gosterge;
export const ENGELLI_COCUK_KUCUK_GOSTERGE = mp.engelli_cocuk_0_6_gosterge;
export const ENGELLI_COCUK_BUYUK_GOSTERGE = mp.engelli_cocuk_6_ust_gosterge;
export const EMEKLI_YOLLUGU_GOSTERGE = mp.emekli_yolluk_tazminat_gosterge;

export function katsayiBul(liste: DonemKatsayi[], yil: number, ay: number): DonemKatsayi | undefined {
  const donem: 1 | 2 = ay <= 6 ? 1 : 2;
  return liste.find((k) => k.yil === yil && k.donem === donem) ?? liste[0];
}

export function hesaplaAileCocuk(g: {
  aylikKatsayi: number;
  aileYardimiVar: boolean;
  kucukCocuk: number;
  buyukCocuk: number;
  engelliKucuk?: number;
  engelliBuyuk?: number;
}) {
  const aile = g.aileYardimiVar ? g.aylikKatsayi * AILE_GOSTERGE : 0;
  const cocuk =
    g.aylikKatsayi *
    (g.kucukCocuk * COCUK_KUCUK_GOSTERGE +
      g.buyukCocuk * COCUK_BUYUK_GOSTERGE +
      (g.engelliKucuk ?? 0) * ENGELLI_COCUK_KUCUK_GOSTERGE +
      (g.engelliBuyuk ?? 0) * ENGELLI_COCUK_BUYUK_GOSTERGE);
  return { aile, cocuk, net: aile + cocuk };
}

export function hesaplaTazminatFarki(
  kip: '5510' | 'primsiz' | '5434',
  g: {
    aylikKatsayi: number;
    yanOdemeKatsayi: number;
    gun: number;
    ekGostergePuani: number;
    ozelHizmetPuani: number;
    ekOdemePuani: number;
    yanOdemePuani: number;
    vergiOrani: number; // örn 0.15
  }
) {
  const oran = Math.max(0, g.gun) / 30;
  const ekGosterge = g.aylikKatsayi * g.ekGostergePuani * oran;
  const ozelHizmet = MAAS_GOSTERGE * g.aylikKatsayi * (g.ozelHizmetPuani / 100) * oran;
  const ekOdeme = MAAS_GOSTERGE * g.aylikKatsayi * (g.ekOdemePuani / 100) * oran;
  const yanOdeme = g.yanOdemeKatsayi * g.yanOdemePuani * oran;
  const brut = ekGosterge + ozelHizmet + ekOdeme + yanOdeme;
  const damga = brut * DAMGA_ORANI;

  if (kip === 'primsiz') {
    const gelirVergisi = ekGosterge * g.vergiOrani;
    const net = brut - damga - gelirVergisi;
    return {
      ekGosterge,
      ozelHizmet,
      ekOdeme,
      yanOdeme,
      brut,
      gssDevlet: 0,
      emekliDevlet: 0,
      gssKisi: 0,
      emekliKisi: 0,
      toplamPrim: 0,
      damga,
      gelirVergisi,
      net,
    };
  }

  if (kip === '5510') {
    const matrah = ekGosterge + ozelHizmet;
    const gssDevlet = matrah * ((mp.memur_gss_devlet_5510_oran ?? 7.5) / 100);
    const emekliDevlet = matrah * ((mp.memur_emekli_karsiligi_5510_oran ?? 12) / 100);
    const gssKisi = matrah * (mp.memur_gss_5510_oran / 100);
    const emekliKisi = matrah * (mp.memur_emekli_kesenek_5510_oran / 100);
    const toplamPrim = gssDevlet + emekliDevlet + gssKisi + emekliKisi;
    const gelirVergisi = ekGosterge * g.vergiOrani;
    const net = brut - gssKisi - emekliKisi - damga - gelirVergisi;
    return {
      ekGosterge,
      ozelHizmet,
      ekOdeme,
      yanOdeme,
      brut,
      gssDevlet,
      emekliDevlet,
      gssKisi,
      emekliKisi,
      toplamPrim,
      damga,
      gelirVergisi,
      net,
    };
  }

  // 5434 öncesi
  const emekliDevlet = ekGosterge * ((mp.memur_emekli_karsiligi_5434_oran ?? 20) / 100);
  const gssDevlet = ekGosterge * ((mp.memur_emekli_karsiligi_5510_oran ?? 12) / 100);
  const emekliKisi = ekGosterge * (mp.memur_emekli_kesenek_5434_oran / 100);
  const toplamPrim = emekliDevlet + gssDevlet + emekliKisi;
  const gelirVergisi = 0;
  const net = brut - emekliKisi - damga - gelirVergisi;
  return {
    ekGosterge,
    ozelHizmet,
    ekOdeme,
    yanOdeme,
    brut,
    gssDevlet,
    emekliDevlet,
    gssKisi: 0,
    emekliKisi,
    toplamPrim,
    damga,
    gelirVergisi,
    net,
  };
}

export function hesaplaEngellilikIadesi(g: {
  indirimMatrahi: number;
  vergiOrani: number;
  kesilenGelirVergisi: number;
}) {
  const hakEdilen = Math.max(0, g.indirimMatrahi) * Math.max(0, g.vergiOrani);
  const odenecek = Math.min(hakEdilen, Math.max(0, g.kesilenGelirVergisi));
  return { hakEdilen, odenecek };
}

export function hesaplaGelistirmeOdenegi(g: {
  aylikKatsayi: number;
  ekGostergePuani: number;
  odemeAyligiGostergePuani: number;
  oranYuzde: number;
  odenenTutar: number;
}) {
  const odenmesiGereken = (g.ekGostergePuani + g.odemeAyligiGostergePuani) * g.aylikKatsayi * (g.oranYuzde / 100);
  const farkBrut = Math.max(0, odenmesiGereken - Math.max(0, g.odenenTutar));
  const damga = farkBrut * DAMGA_ORANI;
  const net = farkBrut - damga;
  return { odenmesiGereken, farkBrut, damga, net };
}

export function hesaplaEmekliYollugu(g: {
  aylikKatsayi: number;
  gosterge?: number;
}) {
  const gosterge = g.gosterge ?? EMEKLI_YOLLUGU_GOSTERGE;
  const brut = gosterge * g.aylikKatsayi;
  const damga = brut * DAMGA_ORANI;
  const net = brut - damga;
  return { gosterge, brut, damga, net };
}

export function hesaplaAlacakFaiziSatir(g: {
  baslangicIso: string;
  odemeIso: string;
  faizOraniYuzde: number;
  anapara: number;
}) {
  const a = Date.parse(g.baslangicIso + 'T00:00:00Z');
  const b = Date.parse(g.odemeIso + 'T00:00:00Z');
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a || g.faizOraniYuzde < 0 || g.anapara < 0) {
    return { gun: 0, faiz: 0, toplam: Math.max(0, g.anapara), hatali: true };
  }
  const gun = Math.round((b - a) / 86_400_000);
  const faiz = Math.round(((g.anapara * g.faizOraniYuzde * gun) / 36500) * 100) / 100;
  return { gun, faiz, toplam: Math.round((g.anapara + faiz) * 100) / 100, hatali: false };
}
