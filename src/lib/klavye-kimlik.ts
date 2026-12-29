export const KLAVYE_SERVIS = '/_657-servis/api/klavye';
const ANAHTAR = '657:onparmak:kimlik';
// Diğer bileşenler ilk istekte kimliği oluşturabileceği için önceki durumu sakla.
export function ilkZiyaret() {
  return document.documentElement.hasAttribute('data-op-yeni-ziyaret');
}

/** Bu tarayıcıya ait rastgele kimlik; kişisel bilgi içermez, takma ad bundan türetilir. */
export function klavyeKimligi(): string {
  try {
    let kimlik = localStorage.getItem(ANAHTAR);
    if (!kimlik) {
      localStorage.setItem(ANAHTAR, (kimlik = rastgele()));
      if (typeof document !== 'undefined') document.documentElement.setAttribute('data-op-yeni-ziyaret', '');
    }
    return kimlik;
  } catch {
    return (gecici ||= rastgele());
  }
}

let gecici = '';
// randomUUID yalnız güvenli bağlamda vardır; getRandomValues yerel ağda da çalışır.
const rastgele = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
