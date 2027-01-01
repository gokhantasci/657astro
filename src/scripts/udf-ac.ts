// "UDF'de aç": ekrandaki metni udf.657.com.tr editörüne taşır. Metin adresin # kısmındadır; sunucuya gönderilmez.
// Bağlantı yerine düğme kullanılır: ölçüm araçları dış bağlantı adresini (metinle birlikte) kaydetmesin.
export function udfAdresi(ad: string, metin: string): string {
  const bayt = new TextEncoder().encode(JSON.stringify({ ad, metin }));
  let ham = '';
  for (const b of bayt) ham += String.fromCharCode(b);
  return 'https://udf.657.com.tr/#metin=' + btoa(ham).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

document.addEventListener('click', e => {
  const dugme = (e.target as Element).closest<HTMLButtonElement>('[data-udf-metin]');
  if (!dugme) return;
  const metin = document.querySelector(dugme.dataset.udfMetin!)?.textContent?.trim();
  if (metin) window.open(udfAdresi(dugme.dataset.udfAd || 'Belge', metin), '_blank', 'noopener');
});
