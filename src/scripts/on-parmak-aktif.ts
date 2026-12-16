import { klavyeKimligi, KLAVYE_SERVIS } from '../lib/klavye-kimlik';

async function nabiz() {
  if (document.hidden) return;
  try {
    const yanit = await fetch(`${KLAVYE_SERVIS}/nabiz`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kimlik: klavyeKimligi() }),
    });
    if (!yanit.ok) return;
    const { aktif } = (await yanit.json()) as { aktif: number };
    for (const satir of document.querySelectorAll<HTMLElement>('[data-op-aktif]')) {
      satir.querySelector('[data-op-aktif-sayi]')!.textContent = String(aktif);
      satir.hidden = !(aktif > 0);
    }
  } catch {
    // Servise ulaşılamadı: sayaç gizli kalır.
  }
}

void nabiz();
setInterval(nabiz, 30_000);
document.addEventListener('visibilitychange', () => void nabiz());
