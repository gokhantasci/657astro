// Zamanlı Canlı Sınav & Anlık Sıralama (Leaderboard) ortak istemcisi (GYS ve On Parmak)
interface Etkinlik {
  id: string;
  baslik: string;
  aciklama: string;
  baslangic: string;
  bitis: string;
  durum: 'yaklasan' | 'aktif' | 'bitti';
}

interface GysEtkinlik extends Etkinlik {
  tur: 'gys';
  dagilim: { katilimci: number; ortalamaPuan: number } | null;
}

interface KlavyeEtkinlik extends Etkinlik {
  tur: 'klavye';
  katilimci: number;
  liderlik: Array<{
    sira: number;
    rumuz: string;
    skor: number;
    dogru: number;
    yanlis: number;
    sureSn: number;
    detay: string;
  }>;
}

type CanliSinavKayit = GysEtkinlik | KlavyeEtkinlik;

const API_BASE = '/_657-servis/api/canli-sinav';
const esc = (s: string) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function tarihBicim(iso: string): string {
  try {
    return new Date(iso).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

/** "24 Kasım 23.29 ile 9 Aralık 00.29 arasında" */
function aralik(s: Etkinlik): string {
  const yaz = (iso: string) => new Date(iso).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).replace(':', '.');
  return `${yaz(s.baslangic)} ile ${yaz(s.bitis)} arasında`;
}

function gysEtkinlikHtml(s: GysEtkinlik): string {
  return `<article class="cs-kart">
    <h3>${esc(s.baslik)}</h3>
    <p class="cs-zaman">${s.durum === 'aktif' ? 'Şu an sürüyor, ' : ''}${esc(aralik(s))}</p>
    ${s.aciklama ? `<p class="cs-aciklama">${esc(s.aciklama)}</p>` : ''}
    ${s.durum === 'bitti' ? topluDagilim(s) : ''}
    ${s.durum === 'aktif' ? '<button type="button" class="btn btn--kucuk" data-cs-hafta-coz>Haftanın sınavını çöz</button>' : ''}
  </article>`;
}

/** Süren ve yaklaşan etkinlikler açık, bitenler kapalı listede durur. */
function gysEtkinlikleriCiz(hepsi: GysEtkinlik[]): string {
  const sira = (a: Etkinlik, b: Etkinlik) => Date.parse(a.baslangic) - Date.parse(b.baslangic);
  const gelen = hepsi.filter((s) => s.durum !== 'bitti').sort(sira);
  const biten = hepsi.filter((s) => s.durum === 'bitti').sort((a, b) => sira(b, a));
  return `${gelen.map(gysEtkinlikHtml).join('')}${biten.length ? `<details class="cs-gecmis"><summary>Geçmiş etkinlikler (${biten.length})</summary>${biten.map(gysEtkinlikHtml).join('')}</details>` : ''}`;
}

function topluDagilim(s: GysEtkinlik): string {
  const d = s.dagilim;
  if (s.durum !== 'bitti' || !d || !Number.isSafeInteger(d.katilimci) || d.katilimci < 10 || !Number.isFinite(d.ortalamaPuan)) {
    return '<p class="cs-bos">Etkinlik bitiminde yeterli doğrulanmış girişim varsa toplu sonuç gösterilir.</p>';
  }
  return `<dl class="cs-dagilim"><div><dt>Doğrulanmış girişim</dt><dd class="num">${d.katilimci}</dd></div><div><dt>Yaklaşık ortalama puan</dt><dd class="num">${d.ortalamaPuan}</dd></div></dl>`;
}

export function canliSinavBagla(
  kapsayici: HTMLElement | null,
  tur: 'gys' | 'klavye',
  sonucAl?: () => { skor: number; dogru: number; yanlis: number; sureSn: number; detay: string } | null,
) {
  if (!kapsayici) return;
  if (tur === 'gys') {
    try { localStorage.removeItem('657:canli-anonim:v1'); } catch { /* depolama kapalı */ }
  }
  const listeEl = kapsayici.querySelector<HTMLElement>('[data-cs-liste]');
  const durumEl = kapsayici.querySelector<HTMLElement>('[data-cs-durum]');
  const adminForm = kapsayici.querySelector<HTMLFormElement>('[data-cs-admin-form]');
  const adminMesaj = kapsayici.querySelector<HTMLElement>('[data-cs-admin-mesaj]');
  if (!listeEl) return;

  async function yukle() {
    if (durumEl) durumEl.textContent = tur === 'klavye' ? 'Canlı sınavlar ve sıralama yükleniyor…' : 'Etkinlik takvimi yükleniyor…';
    try {
      const r = await fetch(`${API_BASE}?tur=${tur}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = (await r.json()) as { sinavlar: CanliSinavKayit[] };
      const etkinlikler = (data.sinavlar ?? []).filter((s) => s.tur === tur);
      ciz(etkinlikler);
      if (durumEl) {
        const gelen = etkinlikler.filter((s) => s.durum !== 'bitti').length;
        durumEl.textContent = tur === 'klavye'
          ? `${etkinlikler.length} zamanlı sınav listelendi.`
          : gelen ? '' : 'Şu an duyurulmuş bir etkinlik yok. Yenisi açıklandığında günü ve saati burada yazar.';
      }
    } catch {
      if (durumEl) durumEl.textContent = tur === 'gys' ? 'Etkinlik takvimine şu an ulaşılamıyor.' : 'Canlı sınav servisine şu an ulaşılamıyor; birazdan tekrar deneyin.';
    }
  }

  function ciz(sinavlar: CanliSinavKayit[]) {
    if (tur === 'gys') {
      listeEl!.innerHTML = gysEtkinlikleriCiz(sinavlar as GysEtkinlik[]);
      return;
    }
    if (!sinavlar.length) {
      listeEl!.innerHTML = '<p class="cs-bos">Henüz planlanmış canlı sınav bulunmuyor.</p>';
      return;
    }
    listeEl!.innerHTML = sinavlar
      .map((s) => {
        const rozet =
          s.durum === 'aktif'
            ? `<span class="cs-rozet cs-rozet--aktif">● ${s.tur === 'gys' ? 'Etkinlik sürüyor' : 'Sınav aktif'}</span>`
            : s.durum === 'yaklasan'
              ? '<span class="cs-rozet cs-rozet--yaklasan">⏳ Yaklaşan</span>'
              : '<span class="cs-rozet cs-rozet--bitti">✓ Sona Erdi</span>';
        const tablo = s.tur === 'gys'
          ? topluDagilim(s)
          : s.liderlik.length
          ? `<div class="cs-tablo-sar"><table class="cs-tablo"><thead><tr><th>#</th><th>Rumuz</th><th>Net Kelime</th><th>Doğru / Yanlış</th><th>Detay</th></tr></thead><tbody>${s.liderlik
              .slice(0, 20)
              .map(
                (l) =>
                  `<tr><td><strong>${l.sira}</strong></td><td>${esc(l.rumuz)}</td><td class="num"><strong>${l.skor}</strong></td><td class="num">${l.dogru} / ${l.yanlis}</td><td>${esc(l.detay || '—')}</td></tr>`
              )
              .join('')}</tbody></table></div>`
          : '<p class="cs-bos">İlk skoru gönderen siz olun!</p>';
        const gonderFormu =
          s.tur === 'klavye' && s.durum === 'aktif'
            ? `<form class="cs-gonder-form" data-cs-sonuc-form="${esc(s.id)}">
                 <label>Rumuz <input type="text" name="rumuz" required minlength="2" maxlength="32" placeholder="Örn. Katip_34" /></label>
                 <button type="submit" class="btn btn--kucuk">Güncel Skorumu Sıralamaya Gönder</button>
                 <span class="cs-form-not" data-cs-form-not></span>
               </form>`
            : '';
        return `<article class="cs-kart">
          <div class="cs-kart__ust">
            <div>${rozet}<h3>${esc(s.baslik)}</h3></div>
            ${s.tur === 'klavye' ? `<span class="cs-katilim num">${s.katilimci} katılımcı</span>` : ''}
          </div>
          ${s.aciklama ? `<p class="cs-aciklama">${esc(s.aciklama)}</p>` : ''}
          <p class="cs-zaman"><strong>Zaman aralığı:</strong> ${tarihBicim(s.baslangic)} – ${tarihBicim(s.bitis)}</p>
          ${gonderFormu}
          ${tablo}
        </article>`;
      })
      .join('');

    listeEl!.querySelectorAll<HTMLFormElement>('[data-cs-sonuc-form]').forEach((f) => {
      f.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const notEl = f.querySelector<HTMLElement>('[data-cs-form-not]');
        const sinavId = f.dataset.csSonucForm!;
        const rumuz = String(new FormData(f).get('rumuz') ?? '').trim();
        const skorVeri = sonucAl?.();
        if (!skorVeri) {
          if (notEl) notEl.textContent = 'Önce en az 1 klavye denemesi tamamlayın.';
          return;
        }
        if (notEl) notEl.textContent = 'Gönderiliyor…';
        try {
          const r = await fetch(`${API_BASE}/sonuc`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sinavId, rumuz, ...skorVeri }),
          });
          const j = await r.json();
          if (!r.ok) {
            if (notEl) notEl.textContent = j.error || 'Skor gönderilemedi.';
            return;
          }
          if (notEl) notEl.textContent = 'Skorunuz canlı sıralamaya kaydedildi!';
          void yukle();
        } catch {
          if (notEl) notEl.textContent = 'Bağlantı hatası; tekrar deneyin.';
        }
      });
    });
  }

  adminForm?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(adminForm);
    const adminKey = String(fd.get('adminKey') || '').trim();
    const baslik = String(fd.get('baslik') || '').trim();
    const aciklama = String(fd.get('aciklama') || '').trim();
    const baslangic = String(fd.get('baslangic') || '').trim();
    const bitis = String(fd.get('bitis') || '').trim();
    const kriterNot = String(fd.get('kriter') || '').trim();
    if (adminMesaj) adminMesaj.textContent = 'Sınav oluşturuluyor…';
    try {
      const r = await fetch(`${API_BASE}/olustur`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': adminKey },
        body: JSON.stringify({
          tur,
          baslik,
          aciklama,
          baslangic: baslangic.length === 16 ? `${baslangic}:00+03:00` : baslangic,
          bitis: bitis.length === 16 ? `${bitis}:00+03:00` : bitis,
          kriterler: { ozet: kriterNot },
        }),
      });
      const j = await r.json();
      if (!r.ok) {
        if (adminMesaj) adminMesaj.textContent = j.error || 'Sınav oluşturulamadı.';
        return;
      }
      if (adminMesaj) adminMesaj.textContent = 'Zamanlı sınav yayınlandı!';
      adminForm.reset();
      void yukle();
    } catch {
      if (adminMesaj) adminMesaj.textContent = 'Sunucuya ulaşılamadı.';
    }
  });

  if (tur === 'klavye') void yukle();
  return yukle;
}
