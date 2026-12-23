import type { GysSoru } from './gys-motor';

/**
 * Adaya gösterilen dayanak: önce madde, sonra okunur kaynak.
 * Arşiv sınıflama kodu (ör. ADALET_YAZI_ISLERI_9053) dayanak değildir; yerine resmî bağlantıdaki kanun yazılır.
 * Hiçbiri yoksa boş döner; çağıran konu adını kullanır.
 */
export function dayanakMetni(s: Pick<GysSoru, 'soru' | 'kaynak' | 'madde' | 'mevzuatUrl'>): string {
  if (s.madde) return s.madde;
  const temiz = (s.kaynak || '').replace(/https?:\/\/\S+/gi, '').replace(/\s{2,}/g, ' ').trim();
  if (temiz && !/^[A-Z0-9]+(?:_[A-Z0-9]+)+$/.test(temiz)) return temiz;
  const no = /MevzuatNo=(\d+)&MevzuatTur=1\b/.exec(s.mevzuatUrl ?? '')?.[1];
  if (!no) return '';
  return new RegExp(`\\b${no} sayılı [^’'"“”,;:()]*?(?:Kanunu|Kanun)(?![\\p{L}])`, 'u').exec(s.soru)?.[0] ?? `${no} sayılı Kanun`;
}
