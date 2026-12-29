// Yazılacak metin alanı: tekerlekle büyütülür, tutamaçtan sürüklenip taşınır; tercih cihazda kalır.
const ANAHTAR = '657:onparmak:metin-alani';
interface Ayar { olcek: number; x: number; y: number }
const VARSAYILAN: Ayar = { olcek: 1, x: 0, y: 0 };
const sinirla = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

function oku(): Ayar {
  try { return { ...VARSAYILAN, ...JSON.parse(localStorage.getItem(ANAHTAR) || '{}') }; } catch { return { ...VARSAYILAN }; }
}

export function metinAlaniAyarla(panel: HTMLElement, metinler: HTMLElement[]) {
  const ayar = oku();
  const baslik = panel.querySelector<HTMLElement>('.op-ph, .dr-sahne__eylem');
  if (!baslik) return;
  const tutamac = document.createElement('button');
  tutamac.type = 'button';
  tutamac.className = 'op-kb-btn';
  tutamac.textContent = '⠿ Taşı';
  tutamac.title = 'Sürükleyip taşıyın · çift tıklayınca sıfırlanır · metnin üstünde tekerlek boyutu değiştirir';
  tutamac.style.cssText = 'cursor:move;touch-action:none;margin-left:auto';
  baslik.append(tutamac);

  const uygula = () => {
    for (const el of metinler) el.style.zoom = String(ayar.olcek);
    panel.style.position = 'relative';
    panel.style.zIndex = ayar.x || ayar.y ? '5' : '';
    panel.style.left = ayar.x + 'px';
    panel.style.top = ayar.y + 'px';
  };
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(ayar)); } catch {} };
  uygula();

  for (const el of metinler) el.addEventListener('wheel', e => {
    if (e.ctrlKey || !e.deltaY) return; // Ctrl + tekerlek tarayıcının kendi yakınlaştırmasıdır.
    e.preventDefault();
    ayar.olcek = Math.round(sinirla(ayar.olcek + (e.deltaY < 0 ? 0.1 : -0.1), 0.7, 2) * 10) / 10;
    uygula(); kaydet();
  }, { passive: false });

  tutamac.addEventListener('pointerdown', e => {
    e.preventDefault();
    const bas = { px: e.clientX, py: e.clientY, x: ayar.x, y: ayar.y };
    tutamac.setPointerCapture(e.pointerId);
    const tasi = (m: PointerEvent) => {
      const yarim = window.innerWidth / 2;
      ayar.x = sinirla(bas.x + m.clientX - bas.px, -yarim, yarim);
      ayar.y = sinirla(bas.y + m.clientY - bas.py, -200, 400);
      uygula();
    };
    tutamac.addEventListener('pointermove', tasi);
    tutamac.addEventListener('pointerup', () => { tutamac.removeEventListener('pointermove', tasi); kaydet(); }, { once: true });
  });
  tutamac.addEventListener('dblclick', () => { Object.assign(ayar, VARSAYILAN); uygula(); kaydet(); });
}
