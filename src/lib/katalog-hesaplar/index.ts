import { astrolojiAraclari } from './astroloji.ts';
import { egitimAraclari } from './egitim.ts';
import { finansAraclari } from './finans.ts';
import { geometriAraclari, matematikAraclari } from './matematik.ts';
import { muhasebeAraclari } from './muhasebe.ts';
import { sinavAraclari } from './sinav.ts';

export const katalogGruplari = [
  { id:'astroloji', baslik:'Astroloji', araclar:astrolojiAraclari },
  { id:'egitim', baslik:'Eğitim', araclar:egitimAraclari },
  { id:'sinav', baslik:'Sınav puanları', araclar:sinavAraclari },
  { id:'finans', baslik:'Finans', araclar:finansAraclari },
  { id:'matematik', baslik:'Matematik', araclar:matematikAraclari },
  { id:'geometri', baslik:'Çevre ve alan', araclar:geometriAraclari },
  { id:'muhasebe', baslik:'Muhasebe', araclar:muhasebeAraclari },
] as const;

export const katalogHesaplari = katalogGruplari.flatMap(grup=>grup.araclar);
