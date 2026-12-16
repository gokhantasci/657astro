export const KLAVYE_SERVIS = '/_657-servis/api/klavye';
const ANAHTAR = '657:onparmak:kimlik';

/** Bu tarayıcıya ait rastgele kimlik; kişisel bilgi içermez, takma ad bundan türetilir. */
export function klavyeKimligi(): string {
  try {
    let kimlik = localStorage.getItem(ANAHTAR);
    if (!kimlik) localStorage.setItem(ANAHTAR, (kimlik = rastgele()));
    return kimlik;
  } catch {
    return (gecici ||= rastgele());
  }
}

let gecici = '';
// randomUUID yalnız güvenli bağlamda vardır; getRandomValues yerel ağda da çalışır.
const rastgele = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
