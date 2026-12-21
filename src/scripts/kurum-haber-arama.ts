import { kaynakEslesir, X_KAYNAK, xKaynagiMi } from '../lib/haber-kaynagi';
import { xKarti } from './x-gorsel';
import { normalize } from '../lib/normalize';
import { gun } from '../lib/bicim';
import { yerelYol } from '../lib/site-yolu';

type Kayit = [kaynak: string, tarih: string, baslik: string, url: string, kurum: string, etiketler: string[], personel: 0 | 1, asilUrl?: string, extra?: Partial<import('../lib/kurum-haberleri').KurumHaberi>];
const tarama = document.querySelector<HTMLElement>('[data-haber-tarama]');
const gecikme = tarama?.querySelector<HTMLElement>('[data-haber-tarama-gecikme]');
if (tarama && gecikme) {
  const guncelle = () => {
    const zaman = Date.parse(tarama.dataset.haberTarama ?? '');
    gecikme.hidden = !(Number.isFinite(zaman) && Date.now() - zaman > 2 * 60 * 60 * 1000);
  };
  guncelle();
  window.setInterval(guncelle, 60_000);
}

const kok = document.querySelector<HTMLElement>('[data-haber-arama]');
if (kok) {
  const girdi = kok.querySelector<HTMLInputElement>('input')!;
  const sonucEl = kok.querySelector<HTMLElement>('[data-haber-sonuc]')!;
  const durum = kok.querySelector<HTMLElement>('[data-haber-durum]')!;
  const kaynak = kok.dataset.kaynak ?? '';
  const gizlenecek = [...document.querySelectorAll<HTMLElement>('[data-haber-liste]')];
  let ekler: (Kayit & { arama: string })[] = [];
  let veri: Promise<(Kayit & { arama: string })[]> | null = null;
  const yukle = () => veri ??= fetch(yerelYol('/kurum-haberleri/arama.json')).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((d: Kayit[]) => d.map(k => ({ ...k, arama: normalize(`${k[2]} ${k[0]} ${k[4]} ${k[5].join(' ')}`) }) as Kayit & { arama: string }));

  const ciz = async () => {
    const q = normalize(girdi.value.trim());
    if (q.length < 2) { sonucEl.replaceChildren(); sonucEl.hidden = true; durum.textContent = ''; gizlenecek.forEach(e => { e.hidden = false; }); return; }
    try {
      const tum = await yukle();
      if (normalize(girdi.value.trim()) !== q) return;
      const terimler = q.split(/\s+/);
      const uygun = [...ekler,...tum].filter(k => kaynakEslesir(kaynak, k[0], k[6] === 1) && terimler.every(t => k.arama.includes(t)));
      gizlenecek.forEach(e => { e.hidden = true; });
      sonucEl.hidden = false;
      durum.textContent = uygun.length ? `${uygun.length.toLocaleString('tr-TR')} sonuç${uygun.length > 100 ? ' (ilk 100 gösteriliyor)' : ''}` : 'Eşleşen haber bulunamadı.';
      sonucEl.replaceChildren(...uygun.slice(0, 100).map(k => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        const dahili = k[3].startsWith('/') && !k[3].startsWith('//');
        a.href = dahili ? yerelYol(k[3]) : k[3];
        if (!dahili) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        if (!dahili && xKaynagiMi(k[0]) && kaynak !== X_KAYNAK) {
          a.setAttribute('interestfor', 'tweet-onizleme');
          a.setAttribute('aria-describedby', 'tweet-onizleme');
          a.dataset.tweetKart = '';
          a.dataset.tweetKaynak = k[0];
          a.dataset.tweetKurum = k[4];
          a.dataset.tweetTarih = gun(k[1]);
          a.dataset.tweetBaslik = k[2];
        a.dataset.tweetGorsel = k[8]?.media ?? '';
        }
        const meta = document.createElement('span'); meta.className = 'news__meta';
        const chip = document.createElement('span'); chip.className = 'chip'; chip.textContent = k[0];
        meta.append(chip);
        if (k[4]) { const s = document.createElement('span'); s.textContent = k[4]; meta.append(s); }
        const t = document.createElement('time'); t.dateTime = k[1]; t.textContent = gun(k[1]); meta.append(t);
        for (const e of k[5]) { const s = document.createElement('span'); s.className = 'news-tag'; s.textContent = e; meta.append(s); }
        const b = document.createElement('span'); b.className = 'news__title'; b.textContent = k[2];
        a.append(meta, b);
        li.append(kaynak === X_KAYNAK ? xKarti({
          ...k[8], url:k[7] || k[3], date:k[1], title:k[2], source:k[0], institution:k[4]
        }) : a);
        return li;
      }));
    } catch { durum.textContent = 'Arama verisi yüklenemedi; sayfayı yenileyin.'; }
  };
  document.addEventListener('657:duyurular', (e) => {
    const yeni: import('../lib/kurum-haberleri').KurumHaberi[] = (e as CustomEvent).detail;
    ekler = yeni.map(h => {
      const k: Kayit = [h.source,h.date,h.title,h.url,h.institution ?? '',h.tags ?? [],h.personel ? 1 : 0,h.url,h];
      return Object.assign(k, { arama: normalize([k[2],k[0],k[4],...k[5]].join(' ')) });
    });
    if (girdi.value) void ciz();
  });
  girdi.addEventListener('focus', () => { void yukle(); }, { once: true });
  girdi.addEventListener('input', ciz);
  if (girdi.value) void ciz();
  kok.querySelector('form')?.addEventListener('submit', e => e.preventDefault());
}
