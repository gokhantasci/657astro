// Akşam hikâyesinin verisi: üst şeritteki borsa, döviz, kripto ve akaryakıt değerleri (İl: İstanbul).
// Veri eksik veya eskiyse hata verir; o gün yanlış ya da bayat hikâye çıkmaz.
export const AKSAM_KAYNAK = 'https://657.com.tr/_657-servis/veri/piyasa.json';
const ISTANBUL = '34', EN_ESKI_SAAT = 2;
const KALEMLER = [
  ['dolar', 'Dolar', 2, ' TL'], ['euro', 'Euro', 2, ' TL'], ['altin', 'Gram altın', 2, ' TL'], ['bist', 'BIST 100', 0, ''], ['petrol', 'Brent petrol', 2, ' $'],
  ['nasdaq', 'NASDAQ', 0, ''], ['btc', 'Bitcoin', 0, ' $'], ['sol', 'Solana', 2, ' $'], ['xrp', 'XRP', 4, ' $'],
];
const sayi = (n, o) => n.toLocaleString('tr-TR', { minimumFractionDigits: o, maximumFractionDigits: o });
const parca = (d, o) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', ...o }).format(d);

export function aksamVerisi(d, simdi = new Date()) {
  const taze = (iso, ad) => {
    const yas = (simdi - Date.parse(iso)) / 36e5;
    if (!(yas > -0.25 && yas <= EN_ESKI_SAAT)) throw new Error(`${ad} verisi güncel değil: ${iso}`);
  };
  taze(d?.piyasa?.guncelleme, 'Piyasa'); taze(d?.akaryakitPo?.guncelleme, 'Akaryakıt');
  const il = d.akaryakitPo.iller?.[ISTANBUL];
  const yakit = [['Benzin', il?.benzin], ['Motorin', il?.dizel], ['LPG', il?.lpg]];
  if (yakit.some(([, n]) => !(n > 0))) throw new Error('İstanbul akaryakıt fiyatı eksik');
  const piyasa = KALEMLER.map(([id, ad, o, birim]) => {
    const k = d.piyasa.kalemler?.find((x) => x.id === id);
    if (!(k?.deger > 0) || !Number.isFinite(k.degisim)) throw new Error('Piyasa verisi eksik: ' + id);
    return { ad, deger: sayi(k.deger, o) + birim, degisim: k.degisim, yuzde: '%' + sayi(Math.abs(k.degisim), 2) };
  });
  const haftaSonu = ['Sat', 'Sun'].includes(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Istanbul', weekday: 'short' }).format(simdi));
  const an = new Date(d.piyasa.guncelleme);
  return {
    gun: new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(simdi),
    tarihYazi: parca(simdi, { day: 'numeric', month: 'long', weekday: 'long' }),
    saat: parca(an, { hour: '2-digit', minute: '2-digit' }).replace(':', '.'),
    yakit, piyasa,
    not: haftaSonu ? 'Hafta sonu: borsa ve döviz son işlem günü değeridir.' : 'Değişim önceki kapanışa göredir; altında ons, kriptoda 24 saat.',
  };
}
