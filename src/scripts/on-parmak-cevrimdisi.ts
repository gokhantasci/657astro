import { PAKET_ONEK, paketIndir } from '../lib/onparmak-cevrimdisi';

const kap = document.querySelector<HTMLElement>('[data-op-paket]');
if (kap && 'caches' in window && 'serviceWorker' in navigator) {
  const dugme = kap.querySelector<HTMLButtonElement>('[data-paket-indir]')!;
  const durum = kap.querySelector<HTMLElement>('[data-paket-durum]')!;
  kap.hidden = false;
  void caches.keys().then((adlar) => {
    const ad = adlar.filter((a) => a.startsWith(PAKET_ONEK)).sort().at(-1);
    if (!ad) return;
    dugme.textContent = 'Paketi yenile';
    durum.textContent = `${new Date(Number(ad.slice(PAKET_ONEK.length))).toLocaleDateString('tr-TR')} tarihinde indirildi; internetsiz çalışabilirsiniz.`;
  });
  dugme.addEventListener('click', async () => {
    dugme.disabled = true;
    try {
      const s = await paketIndir((biten, toplam) => { durum.textContent = `İndiriliyor: ${biten} / ${toplam} dosya`; });
      durum.textContent = s.hatali.length
        ? `${s.hatali.length} dosya indirilemedi, paket kaydedilmedi. Bağlantınızı denetleyip yeniden deneyin.`
        : `Hazır: ${s.dosya} dosya, ${(s.bayt / 1_048_576).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB. İnternetsiz çalışabilirsiniz.`;
      dugme.textContent = s.hatali.length ? 'Yeniden dene' : 'Paketi yenile';
    } catch {
      durum.textContent = 'Paket kaydedilemedi. Tarayıcınızın depolama iznini ve boş alanı denetleyin.';
      dugme.textContent = 'Yeniden dene';
    }
    dugme.disabled = false;
  });
}
