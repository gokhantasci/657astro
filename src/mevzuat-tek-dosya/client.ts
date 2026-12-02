import { gunzipSync, strFromU8 } from 'fflate';

window.mevzuatTekDosyaGorunumAc = (paket) =>
  strFromU8(gunzipSync(Uint8Array.from(atob(paket), (karakter) => karakter.charCodeAt(0))));

void import('../scripts/mevzuat');
