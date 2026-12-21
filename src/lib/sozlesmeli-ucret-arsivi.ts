import ayarlar from '../data/ayarlar.json' with { type: 'json' };
import kurumlar from '../data/sozlesmeli-kurum-ucret-arsivi.json' with { type: 'json' };
import icisleri from '../data/sozlesmeli-icisleri-ek3-2023.json' with { type: 'json' };
import { sozlesmeliArsivReferansi } from './sozlesmeli-tarife';

const guncelAylikKatsayi = [...ayarlar.donemler]
  .sort((a, b) => b.baslangic.localeCompare(a.baslangic))[0].memur_maas_aylik_katsayi;

const icisleriHizmet = ['5 yıldan az', '5 yıldan 10 yıla kadar', '10 yıldan 15 yıla kadar', '15 yıldan 20 yıla kadar', '20 yıldan fazla'];
const icisleriProgramciHizmet = ['0–1 yıl', '1–3 yıl', '3–5 yıl', '5 yıldan fazla'];

interface ArsivSatiri {
  unvan: string;
  unvanIds: string[];
  kosul: string;
  ucretler: number[];
  hizmet?: string[];
}

interface ArsivKaynagi {
  kurum: string;
  tarih: string;
  katsayi: number | null;
  kaynak: string;
  not?: string;
  donem?: string;
  satirlar: ArsivSatiri[];
}

export function sozlesmeliArsivSatirlari(unvanAdlari: ReadonlyMap<string, string>) {
  const belgeler: ArsivKaynagi[] = [...kurumlar, {
    ...icisleri,
    kurum: 'İçişleri Bakanlığı',
    katsayi: icisleri.aylikKatsayi,
    satirlar: icisleri.satirlar.map(satir => ({
      unvan: unvanAdlari.get(satir.unvanId) ?? 'Kurum ilanındaki unvan',
      unvanIds: satir.id === 'icisleri-silahli' ? ['31', satir.unvanId] : [satir.unvanId],
      kosul: satir.kosul,
      ucretler: satir.ucretler,
      hizmet: satir.ucretler.length === 4 ? icisleriProgramciHizmet : icisleriHizmet,
    })),
  }];

  return belgeler.sort((a, b) => b.tarih.localeCompare(a.tarih))
    .flatMap(({ satirlar, ...belge }) => satirlar.flatMap(satir => satir.ucretler.map((brut, index) => ({
      ...belge,
      unvan: satir.unvan,
      unvanIds: satir.unvanIds.length ? satir.unvanIds : [`arsiv:${satir.unvan}`],
      kosul: satir.kosul,
      hizmet: satir.hizmet?.[index],
      brut,
      referans: sozlesmeliArsivReferansi(brut, belge.katsayi, guncelAylikKatsayi),
    }))));
}
