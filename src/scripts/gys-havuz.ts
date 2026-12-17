import type { GysSoru } from '../lib/gys-motor';

export function gysHavuzKur(surum: string, sorular: Map<string, GysSoru>) {
  const parcalar = new Map<string, Promise<GysSoru[]>>();
  let kimlikler: Promise<Record<string, string>> | undefined;
  let bolumler: Promise<Record<string, string>> | undefined;

  async function al<T>(ad: string): Promise<T> {
    const r = await fetch(`/veri/gys-havuz/${encodeURIComponent(ad)}.json?v=${encodeURIComponent(surum)}`);
    if (!r.ok) throw Error(`GYS verisi: HTTP ${r.status}`);
    const g = await r.json() as { surum: string; veri: T };
    if (g.surum !== surum) throw Error('GYS veri sürümü değişti.');
    return g.veri;
  }

  function parca(ad: string) {
    let sonuc = parcalar.get(ad);
    if (!sonuc) {
      sonuc = al<GysSoru[]>(ad).then((liste) => {
        for (const soru of liste) sorular.set(soru.id, soru);
        return liste;
      }).catch((hata) => {
        parcalar.delete(ad);
        throw hata;
      });
      parcalar.set(ad, sonuc);
    }
    return sonuc;
  }

  function dizin() {
    return kimlikler ??= al<Record<string, string>>('kimlik').catch((hata) => {
      kimlikler = undefined;
      throw hata;
    });
  }

  /** Soru kimliği → mevzuat bölümü (konu ilerlemesi için). */
  function bolumDizini() {
    return bolumler ??= al<Record<string, string>>('bolum').catch((hata) => {
      bolumler = undefined;
      throw hata;
    });
  }

  async function dersleriAl(dersler: string[]) {
    await Promise.all([...new Set(dersler)].map((ders) => parca(`ders-${ders}`)));
  }

  const baslangic = (id: string) => parca(`baslangic-${id}`);

  async function sorulariAl(ids: string[], baslangicParcalari: string[] = []) {
    let eksikler = ids.filter((id) => !sorular.has(id) && !id.startsWith('mul-') && !id.startsWith('ozel-') && !id.startsWith('usr-'));
    if (eksikler.length && baslangicParcalari.length) {
      // Küçük paketlerde bulunamayan sorular ders dizininden tamamlanır.
      await Promise.allSettled(baslangicParcalari.map(baslangic));
      eksikler = eksikler.filter((id) => !sorular.has(id));
    }
    if (!eksikler.length) return;
    const harita = await dizin();
    await dersleriAl(eksikler.map((id) => harita[id]).filter(Boolean));
  }

  async function etkinSurumuDogrula() {
    const r = await fetch('/veri/gys-etkin-surum.json', { cache: 'no-store', signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw Error('Etkin soru sürümüne ulaşılamadı.');
    const veri = await r.json() as { surum: string };
    if (veri.surum !== surum) throw Error('Soru havuzu güncellendi.');
  }

  return { dizin, bolumDizini, dersleriAl, sorulariAl, etkinSurumuDogrula, baslangic };
}
