// Sıralamadaki bir sonucun tuş akışını ayrı pencerede izletir.
import { KLAVYE_SERVIS } from './klavye-kimlik';
import { tekrarBolumu } from './onparmak-tekrar-video';
import type { KlavyeDuzeni } from './onparmak-ders-akisi';

interface Yanit { k: string; d: string; duzen: KlavyeDuzeni; hedef: string; dogru: number; yanlis: number }

export function kareler(k: string, d: string) {
  const sureler = d.split(',');
  let t = 0, v = '';
  return [...k].map((harf, i) => {
    t += parseInt(sureler[i] ?? '0', 36) || 0;
    v = harf === '\b' ? v.slice(0, -1) : v + harf;
    return { t, v };
  });
}

export async function siralamaTekrariAc(id: string, ad: string, sure = 180) {
  const pencere = document.createElement('dialog');
  pencere.className = 'op-liderlik op-tekrar-pencere';
  const baslik = document.createElement('h2');
  baslik.textContent = ad;
  const kapat = document.createElement('button');
  kapat.type = 'button';
  kapat.className = 'btn btn--quiet';
  kapat.textContent = 'Kapat';
  kapat.addEventListener('click', () => pencere.close());
  const alan = document.createElement('div');
  alan.textContent = 'Yükleniyor…';
  pencere.append(baslik, kapat, alan);
  pencere.addEventListener('close', () => pencere.remove());
  document.body.append(pencere);
  pencere.showModal();
  try {
    const yanit = await fetch(`${KLAVYE_SERVIS}/tekrar?id=${encodeURIComponent(id)}`);
    if (!yanit.ok) throw new Error();
    const y: Yanit = await yanit.json();
    alan.textContent = '';
    tekrarBolumu(alan, {
      kayit: kareler(y.k, y.d), hedef: y.hedef, duzen: y.duzen,
      // Sıralamada puan kelime sayısıdır; kendi süresine bölünür, ayrıca 5 vuruş hesabı yoktur.
      wpm: Math.round((y.dogru * 60) / sure), net: Math.round((y.dogru * 60) / sure), dogruluk: Math.round((100 * y.dogru) / Math.max(1, y.dogru + y.yanlis)),
    });
  } catch {
    alan.textContent = 'Tekrar şu anda alınamıyor.';
  }
}
