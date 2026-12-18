import { createHash } from 'node:crypto';
import kitapciklar from '../data/gys-resmi-kitapciklar.json' with { type: 'json' };
import dogrulamalar from '../data/gys-resmi-soru-dogrulama.json' with { type: 'json' };
import arsivMetinleri from '../data/gys-resmi-arsiv-metinleri.json' with { type: 'json' };
import kaynakSicili from '../data/gys-kaynak-sicili.json' with { type: 'json' };
import { kaynakIzinKarari } from './gys-kaynak-kabul.mjs';
import type { GysSoru } from './gys-motor';

const HARFLER = ['A', 'B', 'C', 'D', 'E'] as const;
type Harf = typeof HARFLER[number];
type Kitapcik = 'A' | 'B';
type Anahtar = Harf | 'iptal';

interface KitapcikOturumu {
  tarih: string;
  kurum: string;
  duyuru?: string;
  gruplar: { ad: string; tur: string; grup?: number; dosyalar: Partial<Record<Kitapcik | 'ZIP' | 'RAR' | 'OZET', string>> }[];
}

interface PdfKaniti {
  no: number;
  sayfa?: number;
  anahtar: Anahtar;
  sha256: string;
  sira?: number[];
}

interface Dogrulama {
  A: PdfKaniti;
  B?: PdfKaniti;
  metinSha256?: string;
}

interface ArsivFormu {
  kitapcik: Kitapcik;
  url: string;
  belgeSha256?: string;
  no: number;
  sayfa?: number;
  ilkAnahtar?: Anahtar;
  metinYayinIzinli: boolean;
  siklar: { id: string; harf: Harf; metin: string }[];
}

export interface ResmiArsivSorusu {
  id: string;
  eskiId: string;
  calismaId?: string;
  kurum: string;
  tarih: string;
  tur: 'GYS' | 'ÜDS';
  grup: number;
  unvan: string;
  duyuru?: string;
  soru?: string;
  durum: 'dogrulandi' | 'incelemede' | 'iptal';
  itiraz: 'sonuc-teyitsiz' | 'iptal-belgeli';
  varyant: 'secenek-yapisi-farkli' | 'standart-yapi' | 'yok';
  formlar: ArsivFormu[];
}

const kanitlar: Readonly<Record<string, Dogrulama>> = dogrulamalar as Record<string, Dogrulama>;
const sabitMetinler: Readonly<Partial<Record<string, { soru: string; siklar: string[] }>>> = arsivMetinleri;
const oturumlar: readonly KitapcikOturumu[] = kitapciklar;
const odsgm = kaynakSicili.kaynaklar.find((kaynak) => kaynak.id === 'odsgm');

export function resmiArsivSorulari(sorular: readonly GysSoru[], kontrolTarihi = new Date().toISOString().slice(0, 10)): ResmiArsivSorusu[] {
  const kaynaklar = new Map(sorular.filter((soru) => soru.kaynakTuru === 'cikmis-varyant').map((soru) => [soru.id, soru]));
  const ids = new Set([...kaynaklar.keys(), ...Object.keys(kanitlar).filter((id) => kanitlar[id].A.anahtar === 'iptal')]);
  const arsiv: ResmiArsivSorusu[] = [];

  for (const eskiId of ids) {
    const parcalar = /^c(23|25)-(gys|uds)(\d+)-(\d+)$/.exec(eskiId);
    if (!parcalar) continue;
    const [, yil, turKodu, grupNo, soruNo] = parcalar;
    const tur = turKodu === 'gys' ? 'GYS' : 'ÜDS';
    const oturum = oturumlar.find((x) => x.tarih === (yil === '23' ? '2023-08-19' : '2025-11-30'));
    const grup = oturum?.gruplar.find((x) => x.tur === tur && x.grup === Number(grupNo));
    if (!oturum || !grup?.dosyalar.A) continue;

    const id = `${eskiId}-resmi`;
    const q = kaynaklar.get(eskiId);
    const kanit = kanitlar[eskiId];
    const metin = sabitMetinler[eskiId] ?? (q && { soru: q.soru, siklar: [...q.dogru, ...q.yanlis] });
    const siklar = metin?.siklar ?? [];
    const imza = metin && createHash('sha256').update(JSON.stringify([metin.soru, ...siklar])).digest('hex');
    const dogruSurum = Boolean(imza && imza === kanit?.metinSha256);
    const iptal = kanit?.A.anahtar === 'iptal';
    const formlar: ArsivFormu[] = [];
    for (const kitapcik of ['A', 'B'] as const) {
      const url = grup.dosyalar[kitapcik];
      if (!url) continue;
      const pdf = kanit?.[kitapcik];
      if (kitapcik === 'B' && !pdf) continue;
      const metinYayinIzinli = odsgm?.izin?.tur === 'yazili-izin' &&
        kaynakIzinKarari(odsgm, url, kontrolTarihi, 'resmi-soru-yayin') === 'allow';
      const sira = dogruSurum && !iptal ? pdf?.sira : undefined;
      const secenekler = sira?.length === 5 && new Set(sira).size === 5 && sira.every((i) => siklar[i])
        ? sira.map((i, j) => ({ id: `${id}-${kitapcik}-${HARFLER[j]}`, harf: HARFLER[j], metin: siklar[i] }))
        : [];
      formlar.push({
        kitapcik, url, belgeSha256: pdf?.sha256, no: pdf?.no ?? Number(soruNo),
        sayfa: pdf?.sayfa, ilkAnahtar: pdf?.anahtar, metinYayinIzinli,
        siklar: metinYayinIzinli ? secenekler : [],
      });
    }
    const ilkSira = dogruSurum && !iptal ? kanit?.A.sira : undefined;
    const dogrulandi = Boolean(ilkSira?.length === 5 && new Set(ilkSira).size === 5 && ilkSira.every((i) => siklar[i]));
    arsiv.push({
      id, eskiId, calismaId: q && !q.pasif ? q.id : undefined,
      kurum: oturum.kurum, tarih: oturum.tarih, tur, grup: Number(grupNo), unvan: grup.ad, duyuru: oturum.duyuru,
      soru: dogrulandi && formlar.some((form) => form.siklar.length > 0) ? metin?.soru : undefined,
      durum: iptal ? 'iptal' : dogrulandi ? 'dogrulandi' : 'incelemede',
      itiraz: iptal ? 'iptal-belgeli' : 'sonuc-teyitsiz',
      varyant: q ? (q.dogru.length === 1 && q.yanlis.length === 4 ? 'standart-yapi' : 'secenek-yapisi-farkli') : 'yok',
      formlar,
    });
  }
  return arsiv;
}
