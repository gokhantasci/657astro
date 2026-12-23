import klavyeOzet from '../data/klavye-ozet.json';

/** PGM, CTE ve HSK'nın yayımladığı sınav metinleri; kalan gruplar çalışma metnidir. */
const sinavMi = (g: { kurum: string }) => ['PGM', 'CTE', 'HSK'].includes(g.kurum);

export const SINAV_METNI = klavyeOzet.gruplar.filter(sinavMi).reduce((t, g) => t + g.adet, 0);
export const CALISMA_METNI = klavyeOzet.toplamMetin - SINAV_METNI;
