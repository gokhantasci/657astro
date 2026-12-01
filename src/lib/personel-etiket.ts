export const PERSONEL_ETIKETLERI = [
  'Personel Alımı',
  'Sınav & Mülakat',
  'Sonuç & İlan',
  'Görevde Yükselme',
  'Atama & Nakil',
  'Eğitim & Staj',
  'Zabıt Kâtibi',
  'İKM',
  'Hâkim & Savcı',
  'İcra',
  'Bilirkişi & Uzlaştırmacı',
] as const;

export type PersonelEtiketi = (typeof PERSONEL_ETIKETLERI)[number];

export function kaynakSinifi(k: string): string {
  return k
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]/g, '');
}

const norm = (s: string) =>
  s
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/\s+/g, ' ')
    .trim();

const KURALLAR: ReadonlyArray<{ etiket: PersonelEtiketi; desen: RegExp; personel: boolean }> = [
  {
    etiket: 'Personel Alımı',
    desen: /personel alim|sozlesmeli.*alim|alim ilani|sozlesmeli personel|kadrolu.*alim|isci alim|yerlestirme.*ilan|istihdam|\bkpss\b/,
    personel: true,
  },
  {
    etiket: 'Görevde Yükselme',
    desen: /gorevde yukselme|unvan degisikligi|\bgys\b/,
    personel: true,
  },
  {
    etiket: 'Sınav & Mülakat',
    desen: /(?:^|[^a-z0-9])(?:sinav|mulakat|sozlu|uygulama sinav|klavye sinav)/,
    personel: true,
  },
  {
    etiket: 'Sonuç & İlan',
    desen: /(?:^|[^a-z0-9])(?:sonuc|nihai basari|kazanan|siralama liste|yerlestirme sonuc|yedek.*asil|asil.*yedek)/,
    personel: true,
  },
  {
    etiket: 'Atama & Nakil',
    desen: /(?:^|[^a-z0-9])(?:atama|nakil|tayin|kura|yer degistirme|yetki)/,
    personel: true,
  },
  {
    etiket: 'Zabıt Kâtibi',
    desen: /zabit katib|\bkatip(?:lik|leri)?\b/,
    personel: true,
  },
  {
    etiket: 'İKM',
    desen: /infaz ve koruma|\bikm\b/,
    personel: true,
  },
  {
    etiket: 'Hâkim & Savcı',
    desen: /hakim.*savci|savci.*hakim|hakim aday|savci aday|hakim yardimci|cumhuriyet bassavc/,
    personel: true,
  },
  {
    etiket: 'İcra',
    desen: /icra katib|icra mudur/,
    personel: true,
  },
  {
    etiket: 'Eğitim & Staj',
    desen: /meslek ici egitim|hizmet ici egitim|aday egitim|\bstaj\b|temel egitim/,
    personel: false,
  },
  {
    etiket: 'Bilirkişi & Uzlaştırmacı',
    desen: /bilirkisi|uzlastirmaci|arabulucu/,
    personel: false,
  },
];

export function personelEtiketle(title: string, source = ''): { personel: boolean; tags: string[] } {
  const metin = norm(title);
  const tags: string[] = [];
  let personel = source === 'Personel';

  for (const k of KURALLAR) {
    if (k.desen.test(metin)) {
      if (tags.length < 3) tags.push(k.etiket);
      if (k.personel) personel = true;
    }
  }

  return { personel, tags };
}
