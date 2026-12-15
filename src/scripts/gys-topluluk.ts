// Soruya özel topluluk istatistikleri: her soru için bu tarayıcıdan verilen ilk cevap sunucuya gider,
// dağılım şık metni kimliğine göre okunur. Cevap verilmeden (denemede sonuçtan önce) hiçbir şey gösterilmez.
import { sikKimligi, toplulukZorlugu } from '../lib/gys-calisma';

const SIK_API = '/_657-servis/api/gys/sik';
const ILK_KEY = '657:gys-ilk-cevap:v1';

export interface SikDagilimi {
  ilkCevap: number;
  dogru: number;
  siklar: Record<string, { gosterim: number; secim: number }>;
}

/** Eski uç noktadan gelen bütün-cevap oranı (ilk cevap verisi yoksa yedek). */
export interface GenelOran {
  cozum: number;
  dogru: number;
}

const onbellek = new Map<string, SikDagilimi>();
const bekleyen = new Map<string, string>();

function ilkSet(): Set<string> {
  try {
    const ham = JSON.parse(localStorage.getItem(ILK_KEY) || '[]');
    return new Set(Array.isArray(ham) ? ham.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function ilkCevapGonderildiMi(soruId: string): boolean {
  return ilkSet().has(soruId);
}

/** Bu tarayıcıdan verilen ilk cevabı bir kez gönderir; sonraki cevaplar topluluk dağılımını etkilemez. */
export async function ilkCevapGonder(soruId: string, gosterilen: string[], secilen: string[], dogru: boolean, surum: string): Promise<SikDagilimi | null> {
  if (ilkSet().has(soruId)) return dagilimGetir(soruId);
  const g = [...new Set(gosterilen.map(sikKimligi))];
  const s = [...new Set(secilen.map(sikKimligi))].filter((x) => g.includes(x));
  const istekId = bekleyen.get(soruId) ?? crypto.randomUUID();
  bekleyen.set(soruId, istekId);
  try {
    const r = await fetch(SIK_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ istekId, soruId, gosterilen: g, secilen: s, dogru, surum }),
      keepalive: true,
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) return null;
    const d = (await r.json()) as SikDagilimi;
    onbellek.set(soruId, d);
    bekleyen.delete(soruId);
    try { localStorage.setItem(ILK_KEY, JSON.stringify([...ilkSet().add(soruId)])); } catch { /* Yerel ilk cevap kaydı isteğe bağlıdır. */ }
    return d;
  } catch {
    return null;
  }
}

export async function dagilimGetir(soruId: string): Promise<SikDagilimi | null> {
  const var_ = onbellek.get(soruId);
  if (var_) return var_;
  try {
    const r = await fetch(`${SIK_API}?soruId=${encodeURIComponent(soruId)}`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!r.ok) return null;
    const d = (await r.json()) as SikDagilimi;
    onbellek.set(soruId, d);
    return d;
  } catch {
    return null;
  }
}

const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Açılır/kapanır topluluk bölümü. Veri yoksa boş metin döner (bölüm gösterilmez). */
export function toplulukHtml(
  siklar: { harf: string; metin: string; dogru: boolean }[],
  d: SikDagilimi | null,
  yedek: GenelOran | undefined,
  kisisel: { cozum: number; dogru: number; yanlis: number } | undefined
): string {
  const kisiselMetin = kisisel && kisisel.cozum ? `Sen bu soruyu ${kisisel.cozum} kez cevapladın: ${kisisel.dogru} doğru, ${kisisel.yanlis} yanlış.` : '';
  if (d && d.ilkCevap > 0) {
    const yuzde = Math.round((d.dogru / d.ilkCevap) * 100);
    const zorluk = toplulukZorlugu(d.ilkCevap, d.dogru);
    const satirlar = siklar
      .map((s) => {
        const k = d.siklar[sikKimligi(s.metin)];
        const o = k && k.gosterim ? Math.round((k.secim / k.gosterim) * 100) : null;
        return `<div class="gys-dagilim__satir${s.dogru ? ' is-dogru' : ''}"><span>${s.harf}${s.dogru ? ' · doğru şık' : ''}</span><b class="num">${o === null ? '—' : `%${o}`}</b><i style="width:${o ?? 0}%"></i></div>`;
      })
      .join('');
    return `<details class="gys-topluluk"><summary><b>Topluluk doğru oranı: %${yuzde}</b> · ${d.ilkCevap.toLocaleString('tr-TR')} ilk cevap${zorluk ? ` · ${zorluk}` : ''}</summary>
      <div class="gys-dagilim">${satirlar}</div>
      <p class="gys-topluluk__not">Her tarayıcının bu soruya verdiği ilk cevap sayılır; sayı kişi sayısı değildir. Şıklar her gösterimde yeniden seçildiğinden oran, o şıkkın gösterildiği cevaplar içinde seçilme oranıdır.${kisiselMetin ? ` ${esc(kisiselMetin)}` : ''}</p>
    </details>`;
  }
  if (yedek && yedek.cozum > 0) {
    return `<details class="gys-topluluk"><summary><b>Topluluk doğru oranı: %${Math.round((yedek.dogru / yedek.cozum) * 100)}</b> · ${yedek.cozum.toLocaleString('tr-TR')} cevap</summary>
      <p class="gys-topluluk__not">Bütün cevaplar sayılır (tekrar cevaplar dahil). Şık dağılımı yeterli veri oluşunca görünür.${kisiselMetin ? ` ${esc(kisiselMetin)}` : ''}</p></details>`;
  }
  return kisiselMetin ? `<p class="gys-topluluk__not">${esc(kisiselMetin)}</p>` : '';
}
