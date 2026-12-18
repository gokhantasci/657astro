/**
 * K-982: capraz-cek.py çıktılarını motorla kalem kalem karşılaştırır.
 * Her kaynak profilinde aynı unvanın bütün koşullarımız (ve öğrenim seçenekleri) denenir; en yakın koşul seçilir,
 * standart kadrolarda doğrudan eşleşen koşulun (k<kod>) seçilip seçilmediği ayrıca yazılır.
 * Çıktı: artifacts/kaynak-onbellek/capraz/kiyas.json ve özet satırları.
 */
import fs from 'node:fs';
import { memurMaas, type MaasGirdi } from '../../src/lib/memur-maas.ts';
import { baslangicGirdi, maasKatsayilari, donem, parametreler, dereceler } from '../../src/lib/maas-veri.ts';

const K = 'artifacts/kaynak-onbellek/capraz/';
const oku = (f: string) => {
  const parca = f.replace('.json', '');
  const dosyalar = fs.readdirSync(K).filter(x => x === f || new RegExp(`^${parca}-\\d+\\.json$`).test(x));
  if (!dosyalar.length) return null;
  if (dosyalar.length === 1 && dosyalar[0] === f && !f.match(/^(memurlar|mahep)\.json$/)) return JSON.parse(fs.readFileSync(K + f, 'utf8'));
  const veri: any = { profiller: {}, reddedilen: {} };
  for (const x of dosyalar) { const v = JSON.parse(fs.readFileSync(K + x, 'utf8')); Object.assign(veri.profiller, v.profiller); Object.assign(veri.reddedilen, v.reddedilen); }
  return veri;
};
const hedefler: any[] = oku('hedefler.json');
const kriterler: Record<string, any> = oku('kriterler.json') ?? {
  giris: { kademe: 1, hizmetYili: 0, es: 'bekar', kucuk: 0, buyuk: 0, sendika: false, kanun: 5510 },
  aile: { kademe: 3, hizmetYili: 12, es: 'calismiyor', kucuk: 1, buyuk: 1, sendika: true, kanun: 5510 },
  kidem: { kademe: 3, hizmetYili: 25, es: 'calisiyor', kucuk: 0, buyuk: 2, sendika: false, kanun: 5434 },
};
const kat = maasKatsayilari(donem, 'maas');
const r2 = (x: number) => Math.round(x * 100) / 100;
const fold = (s: string) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/[^a-z0-9]/g, '');
const KATEGORI: [RegExp, string][] = [
  [/^gostergeayligi|^ayliktutar/, 'gosterge'], [/ekgosterge/, 'ekGosterge'], [/tabanaylikilave/, 'tabanIlave'], [/taban/, 'taban'],
  [/kidem/, 'kidem'], [/yanodeme/, 'yanOdeme'], [/aile|cocuk|esyardim/, 'aile'], [/ozelhizmet/, 'ozelHizmet'],
  [/seyyanen|ek40|ekmadde40/, 'seyyanen'], [/^ekodeme|^sabitekodeme/, 'ekOdeme'], [/toplusozlesme|ikramiye|^tsi$/, 'tis'], [/adalet/, 'adalet'],
  [/makam/, 'makam'], [/temsil/, 'temsil'], [/gorevtazminat/, 'gorev'], [/denetim/, 'denetim'], [/dil/, 'dil'],
];
const kategori = (ad: string) => { const f = fold(ad); return KATEGORI.find(([re]) => re.test(f))?.[1] ?? f; };
const sayiMn = (s: string) => Math.abs(Number(String(s).replace(/[₺,\s]/g, '')) || 0);
const sayiMh = (s: string) => Number(String(s).replace(/\./g, '').replace(',', '.')) || 0;

interface Kaynak { gelirler: Record<string, number>; toplam: Record<string, number>; etiketler: Record<string, string[]> }
function memurlarOku(satirlar: string[][]): Kaynak {
  const gelirler: Record<string, number> = {}, etiketler: Record<string, string[]> = {}, t: Record<string, number> = {};
  let bolum = 'gelir';
  for (const [ad, oran, tutar] of satirlar) {
    if (ad === 'İstihaklar') continue;
    if (ad === 'Kesintiler') { bolum = 'kesinti'; continue; }
    if (ad === 'Toplam') { bolum = 'toplam'; continue; }
    const v = sayiMn(tutar ?? oran);
    if (bolum === 'gelir') { const k = kategori(ad); gelirler[k] = r2((gelirler[k] ?? 0) + v); (etiketler[k] ??= []).push(`${ad} [${oran}]`); }
    else if (bolum === 'kesinti') {
      const f = fold(ad);
      if (f.startsWith('gelirvergisi')) t.gv = v; else if (f.startsWith('damga')) t.damga = v; else if (f.startsWith('gss')) t.gss = v;
      else if (f.startsWith('myo') || f.includes('emeklikesen')) t.myo = (t.myo ?? 0) + v; else if (f.includes('sendika')) t.sendika = v; else t['k:' + f] = v;
    } else {
      const f = fold(ad);
      if (f === 'istihaklartoplami') t.gelir = v; else if (f === 'netmaas') t.net = v; else if (f.includes('matrah')) t.gvMatrah = v;
    }
  }
  return { gelirler, toplam: t, etiketler };
}
function mahepOku(s: Record<string, string>): Kaynak {
  const gelirler: Record<string, number> = {}, etiketler: Record<string, string[]> = {}, t: Record<string, number> = {};
  let bolum = 'gelir';
  for (const [ad, deger] of Object.entries(s)) {
    const v = sayiMh(deger);
    if (ad === 'GelirlerToplami') { bolum = 'kesinti'; t.brut = v; continue; }
    if (ad === 'KesintilerToplami') { bolum = 'bilgi'; t.kesintiBrut = v; continue; }
    if (bolum === 'gelir') {
      if (/Devlet|EmKesKarsiligi/.test(ad)) { t.devlet = (t.devlet ?? 0) + v; continue; }
      if (!v) continue;
      const k = kategori(ad); gelirler[k] = r2((gelirler[k] ?? 0) + v); (etiketler[k] ??= []).push(ad);
    } else if (bolum === 'kesinti') {
      if (/Devlet/.test(ad)) continue;
      if (ad === 'GelirVergisi') t.gv = v; else if (ad === 'DamgaVergisi') t.damga = v; else if (ad === 'GenSagSigPirKisi') t.gss = v;
      else if (ad === 'MalulYasVeOlKisi' || ad === 'EmekliKesenegiKisi') t.myo = (t.myo ?? 0) + v; else if (ad === 'SendikaAidati') t.sendika = v;
      else if (v) t['k:' + ad] = v;
    } else if (ad === 'AylikVergiMatrahi') t.gvMatrah = v;
  }
  t.gelir = r2((t.brut ?? 0) - (t.devlet ?? 0));
  t.net = r2((t.brut ?? 0) - (t.kesintiBrut ?? 0));
  return { gelirler, toplam: t, etiketler };
}
function bizimki(h: any, mez: 1 | 2, derece: string, k: any) {
  const g: MaasGirdi = { ...baslangicGirdi, unvan: h.kod, unvanKosulu: h.kosul || undefined, derece, mezuniyet: mez, hizmetYili: k.hizmetYili, teknikBesYil: k.teknikBesYil, kanun: k.kanun,
    esCalismiyor: k.es === 'calismiyor', cocuk: { kucuk: k.kucuk, buyuk: k.buyuk, engelliKucuk: 0, engelliBuyuk: 0 }, sendika: k.sendika, bes: false,
    gorevYeri: 'buyuksehir', ay: 12, oncekiMatrah: 0 };
  const r: any = memurMaas(g, kat, parametreler, dereceler);
  if (r.eksik) return null;
  const gelirler: Record<string, number> = {}, etiketler: Record<string, string[]> = {};
  for (const x of r.gelirler) { if (!x.tutar) continue; const c = kategori(x.ad); gelirler[c] = r2((gelirler[c] ?? 0) + x.tutar); (etiketler[c] ??= []).push(`${x.ad} [${x.oran}]`); }
  const ks = (re: RegExp) => r2(r.kesintiler.filter((x: any) => re.test(fold(x.ad))).reduce((s: number, x: any) => s + x.tutar, 0));
  return { gelirler, etiketler, toplam: { gelir: r2(r.gelir), myo: ks(/emeklikesen|myo/), gss: ks(/gss/), damga: r2(r.damga), sendika: ks(/sendika/), gv: r2(r.gelirVergisi), gvMatrah: r2(r.vergiMatrahi), net: r2(r.net) } };
}
const TOPLAMLAR = ['gelir', 'myo', 'gss', 'damga', 'sendika', 'gvMatrah', 'netOncesiGv'] as const;
function kiyasla(kaynakAdi: string, anahtar: string, src: Kaynak, adaylar: any[], derece: string, k: any, dogrudan?: string) {
  src.toplam.netOncesiGv = r2((src.toplam.net ?? 0) + (src.toplam.gv ?? 0));
  let en: any = null;
  for (const h of adaylar) for (const mez of Object.keys(h.destek).map(Number) as (1 | 2)[]) {
    if (!h.destek[mez].includes(Number(derece.split('/')[0]))) continue;
    // MAHEP'te teknik hizmetler sınıfı süresi girdisi yok, 5 yıl artışını uygulamaz (K-982): o kaynakta 5 yıl altı puanla kıyaslanır.
    const b = bizimki(h, mez, derece, kaynakAdi === 'mahep' ? { ...k, teknikBesYil: false } : k); if (!b) continue;
    (b.toplam as any).netOncesiGv = r2(b.toplam.net + b.toplam.gv);
    const kat = new Set([...Object.keys(src.gelirler), ...Object.keys(b.gelirler)]);
    let skor = 0; for (const c of kat) skor += Math.abs((src.gelirler[c] ?? 0) - (b.gelirler[c] ?? 0));
    skor += Math.abs((src.toplam.gelir ?? 0) - b.toplam.gelir);
    if (dogrudan && h.kosul === dogrudan) skor -= 0.001;
    if (!en || skor < en.skor) en = { skor, h, mez, b };
  }
  if (!en) return { kaynak: kaynakAdi, anahtar, derece, durum: 'motorda-hesap-yok', adaylar: adaylar.map(h => h.kod + '/' + h.kosul) };
  const kalem: Record<string, [number, number]> = {};
  for (const c of new Set([...Object.keys(src.gelirler), ...Object.keys(en.b.gelirler)])) {
    const a = src.gelirler[c] ?? 0, b = en.b.gelirler[c] ?? 0; if (Math.abs(a - b) > 0.011) kalem[c] = [a, b];
  }
  const toplam: Record<string, [number, number]> = {};
  // memurlar.net damga istisnasını 33.000 TL'den, biz GİB'in 33.030 TL asgari brütünden düşeriz: 30 × binde 7,59 = 0,23 TL.
  const dvFark = (src.toplam.damga ?? 0) - en.b.toplam.damga;
  const bilinenDv = kaynakAdi === 'memurlar' && Math.abs(dvFark - 0.2277) < 0.015 ? dvFark : 0;
  for (const t of TOPLAMLAR) {
    if (t === 'gvMatrah' && src.toplam.gvMatrah === undefined) continue;
    let a = src.toplam[t] ?? 0; const b = (en.b.toplam as any)[t] ?? 0;
    if (t === 'damga') a -= bilinenDv; if (t === 'netOncesiGv') a += bilinenDv;
    if (Math.abs(a - b) > 0.011) toplam[t] = [r2(a), b];
  }
  const buyuk = Math.max(0, ...Object.values(kalem).map(([a, b]) => Math.abs(a - b)), ...Object.values(toplam).map(([a, b]) => Math.abs(a - b)));
  return { kaynak: kaynakAdi, anahtar, derece, kod: en.h.kod, ad: en.h.ad, kosul: en.h.kosul, kosulAd: en.h.kosulAd, mezuniyet: en.mez, dogrudan: dogrudan ? en.h.kosul === dogrudan : null,
    durum: buyuk <= 0.011 ? 'ayni' : buyuk < 1.5 ? 'kurus' : 'fark', enBuyukFark: r2(buyuk), kalem, toplam,
    kaynakEtiket: Object.fromEntries(Object.keys(kalem).map(c => [c, src.etiketler[c] ?? []])), bizEtiket: Object.fromEntries(Object.keys(kalem).map(c => [c, en.b.etiketler[c] ?? []])),
    kaynakDiger: Object.fromEntries(Object.entries(src.toplam).filter(([x]) => x.startsWith('k:'))), gv: [src.toplam.gv ?? 0, en.b.toplam.gv] };
}
const sonuc: any[] = [];
const mn = oku('memurlar.json');
if (mn) for (const [a, p] of Object.entries<any>(mn.profiller)) {
  const ad = hedefler.filter(h => h.memurlar === p.slug);
  const src = memurlarOku(p.satirlar);
  if (p.gvMatrahi) src.toplam.gvMatrah = sayiMn(p.gvMatrahi);
  sonuc.push({ ...kiyasla('memurlar', a, src, ad, p.derece, kriterler[p.kriter]), kriter: p.kriter, kaynakKosul: p.kosul });
}
const mh = oku('mahep.json');
if (mh) for (const [a, p] of Object.entries<any>(mh.profiller)) {
  const ad = hedefler.filter(h => h.ozkan === p.kod);
  const dog = ad.find(h => h.kosul === 'k' + p.kosul || (!p.kosul && h.kosul === 'kstandart'))?.kosul;
  sonuc.push({ ...kiyasla('mahep', a, mahepOku(p.sonuc), ad, p.derece, kriterler[p.kriter], dog), kriter: p.kriter, kaynakKosul: p.kosul });
}
fs.writeFileSync(K + 'kiyas.json', JSON.stringify(sonuc, null, 1));
const ozet: Record<string, Record<string, number>> = {};
for (const s of sonuc) { (ozet[s.kaynak] ??= {})[s.durum] = (ozet[s.kaynak][s.durum] ?? 0) + 1; }
console.log(JSON.stringify(ozet));
const farkUnvan: Record<string, Set<string>> = {};
for (const s of sonuc.filter(s => s.durum === 'fark')) (farkUnvan[s.kaynak] ??= new Set()).add(s.ad);
console.log(Object.fromEntries(Object.entries(farkUnvan).map(([k, v]) => [k, v.size])));
