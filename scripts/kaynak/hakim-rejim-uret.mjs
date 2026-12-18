// K-982: 2802 sayılı Kanun m.103 (kıstas oranları) ve m.106 (yargı ödeneği, ek ödeme, ek tazminat) ile
// Hâkim ve Savcı ailesini src/data/ayri-rejim.json'a yazar. Elle düzenleme yerine bu betik çalıştırılır.
import fs from 'node:fs';
import zlib from 'node:zlib';

const yol = 'src/data/ayri-rejim.json';
const veri = JSON.parse(fs.readFileSync(yol, 'utf8'));
const KAYNAK_UYARISI = 'Bu unvanın maaşı mevzuat ve erişilebilen kaynaklara göre bu şekilde hesaplanıyor. Bordronuzla farklılık varsa bildirmeniz hâlinde düzeltilebilecektir.';

// Kıstas aylık bileşenleri (375 sayılı KHK ek 34 ve ek 38; eski Başbakanlık Müsteşarı ödemeleri):
// sözleşme ücreti 56.400 + ikramiyenin aylık payı 28.200 (yılda altı aylık, m.103 son cümle: 1/12) vergiye tabidir;
// makam (15.000'in yarısı), özel hizmet ve fazla çalışma tazminatları 657 m.152 gereği yalnız damga vergisine tabidir.
// Prim matrahı (77.775 gösterge + taban aylığı) Memurlar.net hâkim bordrolarının GSS/MYÖ satırlarından çözüldü.
veri.kistasBilesenleri = { 2026: { vergili: 84600, prim: 77775, primTaban: true } };
veri.kistasBilesenKaynak = 'Vergili kısım: 375 sayılı KHK ek 34 ile en yüksek Devlet memuru Cumhurbaşkanlığı İdari İşler Başkanıdır; ödemeleri eski Başbakanlık Müsteşarı usulündedir (3056 m.35 sözleşme ücreti 56.400 gösterge ve yılda altı ikramiye). Prim matrahı: 2026 Temmuz Memurlar.net hâkim bordrolarında her sınıf oranında GSS ve MYÖ satırlarından çözülen 77.775 gösterge + taban aylığı; resmî bordro örneğiyle doğrulanmadı.';

const satir = (oran, ekTazminat, ekOdeme5 = false) => ({
  ekGosterge: 0, yanOdeme: 0, ozelHizmet: 0, ekOdeme: 0, aylikYok: true, yalniz5510: true,
  ekKalemler: [
    { ad: 'Kıstas aylığı (2802 m.103)', kistasOrani: oran, kistasVergi: true, kistasPrim: true },
    { ad: "Yargı ödeneği (aylığın %10'u)", kistasOrani: Math.round(oran * 10) / 100, yalnizDamga: true },
    ...(ekOdeme5 ? [{ ad: "Müfettiş ek ödemesi (aylığın %5'i)", kistasOrani: Math.round(oran * 5) / 100, yalnizDamga: true }] : []),
    { ad: 'Ek tazminat (2802 m.106)', gosterge: ekTazminat, yalnizDamga: true },
  ],
});
const aciklama = '2802 m.103 kıstas aylık oranı, m.106 yargı ödeneği (%10) ve ek tazminat; 375 sayılı KHK ödemeleri yapılmaz, m.106 ödemeleri yalnız damga vergisine tabidir.';
const KOSULLAR = [
  ['diger', 'Hâkim ve savcı (1.–8. derece)', { 1: 55, 2: 53, 3: 51, 4: 49, 5: 47, 6: 45, 7: 43, 8: 41 }, 22500],
  ['ayrilmis', 'Birinci sınıfa ayrılmış hâkim ve savcı', { 1: 65 }, 26000],
  ['birinci-79', 'Birinci sınıf hâkim ve savcı', { 1: 79 }, 30000],
  ['birinci-81', 'Birinci sınıf hâkim ve savcı (3 yıl, +2 puan)', { 1: 81 }, 30000],
  ['birinci-83', 'Birinci sınıf hâkim ve savcı (6 yıl, +4 puan)', { 1: 83 }, 30000],
  ['birinci-85', 'Birinci sınıf hâkim ve savcı (9 yıl, +6 puan)', { 1: 85 }, 30000],
  ['birinci-86', 'Birinci sınıf hâkim ve savcı (aylık oranı %86)', { 1: 86 }, 35000],
  ['mufettis', 'Adalet Bakanlığı / HSK Teftiş Kurulu müfettişi (birinci sınıf)', { 1: 79 }, 35000, true],
  ['uye', 'Yargıtay ve Danıştay üyesi', { 1: 86 }, 40000],
  ['baskanvekili', 'Yargıtay ve Danıştay birinci başkanvekili, daire başkanı, Yargıtay Cumhuriyet Başsavcıvekili', { 1: 90 }, 40000],
  ['baskan', 'Yargıtay ve Danıştay Başkanı, Yargıtay ve Danıştay başsavcısı', { 1: 100 }, 40000],
];
const id = 'hakim-savci';
const kod = 100000000 + zlib.crc32('ayri:hakim');
veri.unvanlar = veri.unvanlar.filter(u => u.id !== id);
for (const [kid] of KOSULLAR) delete veri.aileler[`${id}-${kid}`];
const varyantlar = [];
for (const [kid, ad, oranlar, et, mufettis] of KOSULLAR) {
  const aile = `${id}-${kid}`;
  veri.aileler[aile] = { dereceler: Object.fromEntries(Object.entries(oranlar).map(([d, o]) => [d, satir(o, et, mufettis)])), adalet: false, mezuniyet: 1, aciklama };
  varyantlar.push({ id: kid, ad, aile });
}
veri.unvanlar.push({
  id, ad: 'Hâkim ve Savcı', kod, aile: `${id}-diger`, varyantlar, dusuk: { derece: '8/1', hizmetYili: 0, mezuniyet: 1 },
  uyari: 'Aylık, 2802 sayılı Kanun m.103 gereği kıstas aylığın sınıf ve dereceye göre oranıdır; yargı ödeneği ve ek tazminat m.106 gereği yalnız damga vergisine tabidir. Kıstas aylığın vergiye tabi kısmı en yüksek Devlet memurunun ücret ve ikramiyesinden, prim matrahı kaynak bordrolardan türetildi; resmî bordro örneğiyle doğrulanmadı. ' + KAYNAK_UYARISI,
  kaynakUyarisi: true,
});
const hy = veri.unvanlar.find(u => u.id === 'hakim-savci-yardimcisi');
if (hy) { hy.kaynakUyarisi = true; if (!hy.uyari.includes(KAYNAK_UYARISI)) hy.uyari += ' ' + KAYNAK_UYARISI; }
fs.writeFileSync(yol, JSON.stringify(veri, null, 1) + '\n');
console.log('hakim kod', kod, 'kosul', varyantlar.length);
