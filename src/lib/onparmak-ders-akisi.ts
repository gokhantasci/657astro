export const TEMIZ_TUR_HEDEFI = 2;
export const DOGRULUK_HEDEFI = 95;
export const DERS_MIN_GRUP = 30;
export const DERS_MIN_VURUS = 150;
export const DERS_MIN_SURE_MS = 60_000;

function turuUzunlastir(gruplar: string[], enAz = DERS_MIN_GRUP) {
  if (!gruplar.length) return '';
  const sonuc: string[] = [];
  let vurus = 0;
  while (sonuc.length < enAz || vurus < DERS_MIN_VURUS) {
    const grup = gruplar[sonuc.length % gruplar.length];
    vurus += grup.length + (sonuc.length ? 1 : 0);
    sonuc.push(grup);
  }
  return sonuc.join(' ');
}

export type KlavyeDuzeni = 'f' | 'q' | 'e';
export interface Seviye { ad: string; metin: string; }
export interface Ders {
  id: string;
  duzen: KlavyeDuzeni;
  baslik: string;
  aciklama: string;
  tuslar: string;
  seviyeler: Seviye[];
  /** Bir turda yazılacak en az kelime; verilmezse DERS_MIN_GRUP. */
  grup?: number;
}

// Every group adds physical key positions in a stable order. A later drill may reuse earlier positions.
const temelTuslar = {
  f: [['aküt', 'emil', 'uyşx'], ['fğgoı', 'drnhp', 'qw'], ['jövcç', 'zsb', '']],
  q: [['fjgh', 'dksl', 'aşi'], ['ewrtq', 'yuıopğü', ''], ['zxcvb', 'nmöç', '']],
  e: [['ıgğl', 'eainr', 'dv'], ['qjüof', 'ctmkbsp', ''], ['xwöuh', 'zçyş', '']],
} satisfies Record<KlavyeDuzeni, string[][]>;

export function dersAsamasi(ders: Ders) {
  const no = Number(ders.id.split('-')[1]);
  if (ders.id.includes('-adim-') || (no >= 1 && no <= 8)) return 'Temel';
  if (no >= 17 || ders.id.includes('-ileri-') || ders.id.includes('-sinav-') || ders.id.startsWith('f-hedef-')) return 'İleri';
  return 'Uygulama';
}

export function dersTuru(ders: Ders, seviye: number, deneme: number) {
  const sev = ders.seviyeler[seviye];
  const no = Number(ders.id.split('-')[1]);
  const ham = sev.metin.trim().normalize('NFC').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').split(' ');
  const satirlar = temelTuslar[ders.duzen];
  const satir = satirlar[no - 1];
  if (satir && seviye < 3) {
    const onceki = satirlar.slice(0, no - 1).flat().join('');
    const izinli = new Set(onceki + satir.slice(0, seviye + 1).join(''));
    const odak = satir[seviye] || satir.join('');
    const secim = [...odak];
    const diziler = secim.flatMap((_, i) => {
      const sira = (i + deneme) % secim.length;
      const harf = secim[sira];
      const diger = secim[(sira + 1 + deneme % (secim.length - 1)) % secim.length];
      return [harf + diger, diger + harf];
    });
    const uygulama = ham.filter((kelime) => [...kelime].every((harf) => izinli.has(harf)));
    const donus = [...new Set(uygulama)].slice(deneme % Math.max(uygulama.length, 1));
    const pratik = [...donus, ...uygulama, ...diziler].slice(0, 9);
    return { metin: turuUzunlastir([...diziler, ...pratik]), odak: [...odak], yonerge: 'Önce yeni tuşları dene, sonra tanıdığın tuşlarla birleştir.' };
  }

  // Dönüşler metnin kelime sırasını korur ve yeterli uzunluk sağlanır.
  const baslangic = ham.length ? (deneme * (ders.grup ?? DERS_MIN_GRUP)) % ham.length : 0;
  const metin = turuUzunlastir([...ham.slice(baslangic), ...ham.slice(0, baslangic)], ders.grup);
  return { metin, odak: [], yonerge: 'Ritmini koru ve zorlandığın tuşlara parmak rehberinden bak.' };
}

export function duzeneUyarla(ders: Ders, duzen: 'q' | 'e'): Ders {
  const uyarlanmis = { ...ders, duzen, id: ders.id.replace(/^f-/, `${duzen}-`) };
  if (ders.id === 'f-17') {
    const ciftler = duzen === 'q'
      ? ['fr rf cv vc et te db bd', 'yu uy jm mj lı ıl pö öp', 'fj jf dk kd el le göre görev emek konum']
      : ['ea ae iı ıi go og uh hu', 'lt tl nç çn ry yr dv vd', 'an na el le or ro ince yeni düzen yakın'];
    uyarlanmis.seviyeler = ders.seviyeler.map((s, i) => ({ ...s, metin: ciftler[i] }));
  }
  if (ders.id === 'f-23') {
    const zayif = duzen === 'q'
      ? ['a s l ş a ş i z z a x s', 'p ğ ü o ş i l ç o l p ş', 'aş şa taş şiş çal çöl kıl kaç şal şişe']
      : ['q x e j a w ea ae ex xe aw wa', 'b s p d v r k ş br rb ps sp vş şv', 'dar darbe sar varsa bahar birer ders resim başka'];
    uyarlanmis.tuslar = duzen === 'q' ? 'q a z w s x · p ğ ü ş i l o ç' : 'q e x j a w · b s p d v r k ş';
    uyarlanmis.aciklama = 'Bu düzende serçe ve yüzük parmaklarının hedef tuşlarıyla ritim kur.';
    uyarlanmis.seviyeler = ders.seviyeler.map((s, i) => ({ ...s, metin: zayif[i] }));
  }
  return uyarlanmis;
}

export function ileriDersler(duzen: 'q' | 'e', ilkNo: number): Ders[] {
  const rotalar = duzen === 'q'
    ? ['ra fr vr ad de cd', 'ju hj nj lo lk öl', 'fz dr yc hn şp iü']
    : ['ıo ıu af au ei eö', 'lt lç nk ny rm rş', 'ex ij gq ğz ds vp'];
  const kurslar = [
    { id: 'erisim', baslik: 'Sıralar arasında yön değiştir', aciklama: 'Her uzanımdan sonra aynı parmağı orta sıraya döndür.',
      tuslar: 'Üst sıra · Orta sıra · Alt sıra', metinler: rotalar },
    { id: 'ritim', baslik: 'İki el arasında ritim', aciklama: 'El değiştiren ve aynı ele düşen vuruşlarda temponu eşitle.',
      tuslar: 'Sol ve sağ el geçişleri', metinler: ['yeni servis kısa sıra ince çizgi', 'kıyıda çınar açıklık yeşillik uzaklaşmak', 'küçük dükkân öğleden önce açılırken yoldan geçenler tabelaya baktı'] },
    { id: 'buyuk', baslik: 'Büyük harften cümleye', aciklama: 'Harf tuşunun karşısındaki elin serçe parmağıyla Shift’e bas.',
      tuslar: 'Shift · I · İ · Ş · Ö · Ç · Ü', metinler: ['Işıl İlke Çağla Şirin Özge Ümit', 'İzmir ve Isparta için yeni toplantı günleri belirlendi.', 'Çarşamba günü Şile’den ayrılan ekip, öğleden önce İzmit’e ulaştı.'] },
    { id: 'isaret', baslik: 'İşaretli yazışma', aciklama: 'İşaretten sonra boşluğu ve sonraki kelimeyi doğru sırada yaz.',
      tuslar: 'Nokta · Virgül · İki nokta · Kısa çizgi', metinler: ['Not: tarih, yer, saat. Ek: bir sayfa.', 'Toplantı: 09:45. Salon: 2. Katılım: 18 kişi.', 'Dosya 2026/48 - kontrol tamamlandı. Sonraki işlem: ekleri sırala, bilgileri karşılaştır.'] },
    { id: 'duyuru', baslik: 'Metinde doğruluk ve dayanıklılık', aciklama: 'Rakam ve noktalama geçen bir metinde önce doğruluğu sabitle.',
      tuslar: 'Karma metin · Tarih · Rakam', metinler: ['Başvuru 8 Ocak 2027 günü başlar. Evraklar ilgili birime teslim edilir.', 'İnceleme 10:20’de başlayacak. Katılımcılar 3 numaralı salonda bekleyebilir.', 'Görevli ekip evrakları teslim aldı, deftere kayıt tarihini yazdı ve her başvuru için ayrı bir dosya hazırladı.'] },
  ];
  return kurslar.map((kurs, idx) => ({ id: `${duzen}-ileri-${kurs.id}`, duzen,
    baslik: `Ders ${ilkNo + idx}: ${kurs.baslik}`, aciklama: kurs.aciklama, tuslar: kurs.tuslar,
    seviyeler: kurs.metinler.map((metin, s) => ({ metin, ad: ['Kısa tur', 'Uygulama turu', 'Doğruluk turu'][s] })),
  }));
}
