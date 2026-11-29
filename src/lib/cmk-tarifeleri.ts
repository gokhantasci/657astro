import guncel from '../data/cmk-tarifeleri.json' with {type:'json'};
import gecmis from '../data/cmk-tarife-gecmisi.json' with {type:'json'};

export const cmkKalemAdlari = [
  'Soruşturma evresi',
  'Sulh ceza hâkimliği',
  'Asliye ceza mahkemesi',
  'Seri muhakeme',
  'Ağır ceza mahkemesi',
  'Çocuk mahkemesi',
  'Çocuk ağır ceza mahkemesi',
  'İcra ceza, fikrî ve sınaî haklar ceza / infaz hâkimliği',
  'Bölge adliye mahkemesinde duruşmalı dava',
  'Yargıtayda duruşmalı dava',
];

const kayitlar = [
  ...gecmis,
  ...guncel.map(t => ({
    ad: `${t.yil} CMK tarifesi`,
    baslangic: `${t.yil}-01-01`,
    yayim: t.yayim,
    sayi: t.sayi,
    kaynak: t.kaynak,
    notu: 'Tarife, 1 Ocak’tan geçerli olmak üzere yayım tarihinde yürürlüğe girdi.',
    ekKaynak: t.ekKaynak,
    kalemler: t.tutarlar.map((tutar, i) => ({ad: cmkKalemAdlari[i], tutar, birim: 'TL'})),
  })),
].sort((a, b) => a.baslangic.localeCompare(b.baslangic));

export const cmkDonemleri = kayitlar.map((kayit, i) => {
  const sonraki = kayitlar[i + 1]?.baslangic;
  const bitis = sonraki
    ? new Date(Date.parse(sonraki + 'T00:00:00Z') - 86_400_000).toISOString().slice(0, 10)
    : `${kayit.baslangic.slice(0, 4)}-12-31`;
  return {...kayit, bitis};
});
