import type { GysAgacDugum } from '../lib/gys-motor';

// Yalnız seçim ekranında gruplandırılır. Çalışma, profil ve takvim anahtarları değişmez.
const logolar = import.meta.glob('../assets/gys-kurum/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string,string>;
export const kurumlar: Record<string, [string, string, string]> = {
  'kurum-adalet': ['adalet', 'Adalet Bakanlığı', 'PGM, İcra, CTE ve hukuk sınavları'],
  'kurum-meb': ['meb', 'Millî Eğitim Bakanlığı', 'MEB, EKYS ve ehliyet'],
  'icisleri-bakanligi': ['icisleri', 'İçişleri Bakanlığı', 'Kaymakamlık, GYS ve ÜDS'],
  'saglik-bakanligi': ['saglik', 'Sağlık Bakanlığı', 'YHGM'],
  'sgk': ['sgk', 'Sosyal Güvenlik Kurumu', 'SGK'],
  'tkgm': ['tkgm', 'Tapu ve Kadastro Genel Müdürlüğü', 'TKGM'],
  'dsi': ['dsi', 'Devlet Su İşleri Genel Müdürlüğü', 'DSİ'],
  'gsb': ['gsb', 'Gençlik ve Spor Bakanlığı', 'GSB'],
  'kurum-afad-gys': ['afad', 'Afet ve Acil Durum Yönetimi Başkanlığı', 'AFAD'],
  'kurum-gib-vhki-gys': ['gib', 'Gelir İdaresi Başkanlığı', 'GİB'],
  'kurum-hmb-vhki-gys': ['hmb', 'Hazine ve Maliye Bakanlığı', 'HMB'],
  'kurum-mpi-gys-uds': ['mpi', 'Millî Piyango İdaresi', 'MPİ'],
  'kurum-ticaret-gys': ['ticaret', 'Ticaret Bakanlığı', 'Görevde yükselme'],
  'kurum-gazi-uni-gys-uds': ['gazi', 'Gazi Üniversitesi', 'GYS ve ÜDS'],
  'kurum-uludag-uni-gys-uds': ['uludag', 'Bursa Uludağ Üniversitesi', 'GYS ve ÜDS'],
};
export function logo(id:string) {
  return logolar[`../assets/gys-kurum/${kurumlar[id]?.[0]}.webp`];
}

const gruplar:Record<string, Record<string,string>> = {
  'kurum-adalet': {
    'adalet-bakanligi':'Personel Genel Müdürlüğü · PGM',
    'adalet-iidb-icra':'İcra İşleri · İİDB',
    'cte-genel-mudurlugu':'Ceza ve Tevkifevleri · CTE',
    'osym-hukuk-meslek':'Hukuk sınavları · HMGS, İYÖS, hâkimlik, uzlaştırma ve arabuluculuk',
  },
  'kurum-meb': {
    'meb':'Personel ve yönetici sınavları · GYS ve EKYS',
    'mtsk-ehliyet':'Ehliyet e-Sınavı · MTSK',
  },
};

export function kurumAgaci(kok:GysAgacDugum):GysAgacDugum {
  const kalan = new Map(kok.cocuklar?.map(d => [d.id,d]));
  const liste:GysAgacDugum[] = [];
  for(const [id,[,ad,aciklama]] of Object.entries(kurumlar)) {
    const alt = gruplar[id];
    if (!alt) {
      const d = kalan.get(id);
      if(d) liste.push({...d, ad, aciklama:[d.ad,d.aciklama,aciklama].join(' ')});
      kalan.delete(id);
      continue;
    }
    const cocuklar:GysAgacDugum[] = [];
    for(const [key, baslik] of Object.entries(alt)) {
      const d = kalan.get(key);
      if(d) cocuklar.push({...d, ad:baslik, aciklama:[d.ad,d.aciklama].join(' ')});
      kalan.delete(key);
    }
    if(cocuklar.length) liste.push({id,ad,aciklama,tur:'kurum',cocuklar});
  }
  // Yeni kurumu, logosu henüz tanımlanmasa bile erişilebilir tut.
  return {...kok, cocuklar:[...liste,...kalan.values()]};
}
