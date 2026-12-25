import type { GysSoru } from './gys-motor';

// Kayıtlardaki iç mevzuat kodlarının okura gösterilen adı. Listede olmayan kod olduğu gibi kalır.
const KANUN_ADLARI: Record<string, string> = {
  '2709': 'Anayasa', anayasa: 'Anayasa',
  '1-cbk': '1 sayılı Cumhurbaşkanlığı Kararnamesi', '1cbk': '1 sayılı Cumhurbaşkanlığı Kararnamesi',
  'adli-yazi': 'Adli Yargı Yazı İşleri Yönetmeliği', 'idari-yazi': 'İdari Yargı Yazı İşleri Yönetmeliği',
  'tebligat-yon': 'Tebligat Yönetmeliği', 'uets-yon': 'Elektronik Tebligat Yönetmeliği', 'resmi-yazisma': 'Resmî Yazışma Yönetmeliği',
};
export const kanunAdiOkunur = (kod: string) => KANUN_ADLARI[kod] ?? (/^\d+$/.test(kod) ? `${kod} sayılı Kanun` : kod);
/** "1-cbk m. 50" gibi kodla başlayan dayanağı okunur ada çevirir. */
const kodluDayanak = (m: string) => m.replace(/^([\w-]+)(?= m\.)/, (kod) => kanunAdiOkunur(kod));

/**
 * Adaya gösterilen dayanak: önce madde, sonra okunur kaynak.
 * Arşiv sınıflama kodu (ör. ADALET_YAZI_ISLERI_9053) dayanak değildir; yerine resmî bağlantıdaki kanun yazılır.
 * Hiçbiri yoksa boş döner; çağıran konu adını kullanır.
 */
export function dayanakMetni(s: Pick<GysSoru, 'soru' | 'kaynak' | 'madde' | 'mevzuatUrl'>): string {
  if (s.madde) return kodluDayanak(s.madde);
  const temiz = (s.kaynak || '').replace(/https?:\/\/\S+/gi, '').replace(/\s{2,}/g, ' ').trim();
  if (temiz && !/^[A-Z0-9]+(?:_[A-Z0-9]+)+$/.test(temiz)) return temiz;
  const no = /MevzuatNo=(\d+)&MevzuatTur=1\b/.exec(s.mevzuatUrl ?? '')?.[1];
  if (!no) return '';
  return new RegExp(`\\b${no} sayılı [^’'"“”,;:()]*?(?:Kanunu|Kanun)(?![\\p{L}])`, 'u').exec(s.soru)?.[0] ?? `${no} sayılı Kanun`;
}

/** Açıklamadaki kanun adı taşımayan "İlgili madde: MADDE 50" satırını aynı maddeyi gösteren dayanakla tamamlar. */
export function aciklamaAtifli(s: Parameters<typeof dayanakMetni>[0] & Pick<GysSoru, 'aciklama'>): string {
  const metin = s.aciklama ?? '';
  const dayanak = dayanakMetni(s).replace(/\.$/, '');
  return metin.replace(/^(İlgili madde:[ \t]*)(?:madde|m\.)[ \t]*(\d+(?:\/[\w-]+)?)(?:[ \t]+ve devamı)?\.?[ \t]*$/imu, (satir, bas: string, no: string) =>
    /sayılı|Yönetmeli|Anayasa|Kararname|s\.K/.test(dayanak) && new RegExp(`(?:m\\.|madde)\\s*${no}(?!\\d)`, 'iu').test(dayanak) ? `${bas}${dayanak}.` : satir);
}
