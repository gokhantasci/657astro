import { gun, tarihSaat } from '../lib/bicim';
import { kaynakSinifi } from '../lib/personel-etiket';
import { yerelYol } from '../lib/site-yolu';
import type { KurumHaberi } from '../lib/kurum-haberleri';

type Haber = Partial<KurumHaberi> & Pick<KurumHaberi, 'source' | 'url' | 'date' | 'title'>;
type Ozet = { kontrolTarihi: string; toplam: number; adet: number; haberler: Haber[] };
const taban = 'https://raw.githubusercontent.com/gokhantasci/657astro/main/src/data/';
const aralik = 300_000;
const saat = document.querySelector<HTMLElement>('[data-haber-tarama]');
const ana = document.querySelector<HTMLElement>('#duyurular .sade-notices');
const arsiv = document.querySelector<HTMLUListElement>('[data-yeni-duyurular]');
let son = Date.parse(saat?.dataset.haberTarama ?? ana?.dataset.sonTarama ?? '');
let calisiyor = false;
let dizin: Set<string> | undefined;

function uygun(h: Haber) {
  if (!h || typeof h.url !== 'string' || typeof h.title !== 'string' || !h.title.trim() ||
      typeof h.source !== 'string' || !/^\d{4}-\d\d-\d\d/.test(h.date) ||
      (h.tags && !Array.isArray(h.tags))) return false;
  const u = new URL(h.url);
  return u.protocol === 'https:' && !u.username && !u.password &&
    (u.hostname.endsWith('.gov.tr') || u.hostname === 'x.com' || u.hostname === 'www.x.com');
}

async function oku(url: string) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

function metin(tur: string, sinif: string, yazi: string) {
  const el = document.createElement(tur);
  el.className = sinif;
  el.textContent = yazi;
  return el;
}

function baglanti(h: Haber) {
  const a = document.createElement('a');
  a.href = h.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  if (h.source === 'X' || h.source.startsWith('X · ')) {
    a.setAttribute('interestfor', 'tweet-onizleme');
    a.setAttribute('aria-describedby', 'tweet-onizleme');
    Object.assign(a.dataset, {tweetKart:'', tweetKaynak:h.source, tweetKurum:h.institution ?? '',
      tweetTarih:gun(h.date), tweetBaslik:h.title, tweetOzet:h.summary ?? '', tweetGorsel:h.media ?? ''});
  }
  return a;
}

function anasayfaSatiri(h: Haber) {
  const a = baglanti(h);
  a.className = 'sade-notice';
  const sol = metin('span', 'sade-notice__left', '');
  const baslik = metin('span', 'sade-notice__title', h.title);
  if (h.institution) baslik.prepend(metin('strong', 'sade-notice__kurum', h.institution.replace(/Bilirkişilik Bölge Kurulu$/i, 'BBK') + ' : '));
  sol.append(metin('span', 'sade-badge', h.source), baslik);
  const tarih = metin('time', 'sade-notice__date', gun(h.date));
  tarih.setAttribute('datetime', h.date);
  a.append(sol, tarih);
  return a;
}

function arsivSatiri(h: Haber) {
  const li = document.createElement('li');
  const a = baglanti(h);
  const meta = metin('span', 'haber-satir__meta', '');
  meta.append(metin('span', 'chip chip--' + kaynakSinifi(h.source), h.source));
  if (h.institution) meta.append(metin('span','haber-satir__kurum', h.institution));
  const tarih = metin('time','num',gun(h.date));
  tarih.setAttribute('datetime',h.date);
  meta.append(tarih);
  for (const t of h.tags ?? []) meta.append(metin('span','haber-satir__tag',t));
  a.append(meta, metin('span','haber-satir__baslik',h.title), metin('span','visually-hidden',' (resmî kaynak, yeni sekmede açılır)'));
  li.append(a);
  return li;
}

async function arsiviGuncelle(ozet: Ozet, tur: number) {
  // Eski sayfaların sırasını ve 657 yazılarına yönlenen kayıtları koru.
  const akis = await oku(taban + 'haber-akisi.json?v=' + tur);
  if (akis.kontrolTarihi !== ozet.kontrolTarihi || !Array.isArray(akis.haberler) ||
      !akis.haberler.length || !akis.haberler.every(uygun)) return false;
  if (!dizin) {
    const rows: string[][] = await oku(yerelYol('/kurum-haberleri/arama.json'));
    dizin = new Set(rows.map(k => k[7] || k[3]));
  }
  const yeni = new Map<string, Haber>();
  for (const h of akis.haberler as Haber[]) if (!dizin.has(h.url)) yeni.set(h.url,h);
  const haberler = [...yeni.values()];
  const kaynak = document.querySelector<HTMLElement>('[data-haber-arama]')?.dataset.kaynak;
  if (arsiv) {
    const uygunlar = haberler.filter(h => !kaynak || h.source === kaynak ||
      (kaynak === 'X' && h.source.startsWith('X · ')) || (kaynak === 'Personel' && h.personel));
    arsiv.replaceChildren(...uygunlar.map(arsivSatiri));
    arsiv.hidden = !uygunlar.length;
    arsiv.previousElementSibling?.toggleAttribute('hidden', !uygunlar.length);
  }
  document.dispatchEvent(new CustomEvent('657:duyurular', { detail: haberler }));
  if (saat) {
    saat.dataset.haberTarama = ozet.kontrolTarihi;
    if (saat.firstChild) saat.firstChild.textContent = 'Son kaynak kontrolü: ' + tarihSaat(ozet.kontrolTarihi) +
      '. Tüm kaynaklarda ' + ozet.adet + '/' + ozet.toplam + ' hatasız tarama. ';
    const gecikme = saat.querySelector<HTMLElement>('[data-haber-tarama-gecikme]');
    if (gecikme) gecikme.hidden = Date.now() - Date.parse(ozet.kontrolTarihi) <= 7200000;
  }
  return true;
}

async function yenile() {
  if (calisiyor || document.hidden) return;
  calisiyor = true;
  try {
    const tur = Math.floor(Date.now() / aralik);
    const ozet: Ozet = await oku(taban + 'duyuru-ozeti.json?v=' + tur);
    const zaman = Date.parse(ozet.kontrolTarihi);
    if (!Number.isFinite(zaman) || zaman <= son || zaman > Date.now() + aralik ||
      !Number.isInteger(ozet.toplam) || !Number.isInteger(ozet.adet) || ozet.toplam < 1 ||
      ozet.adet > ozet.toplam || ozet.adet * 100 < ozet.toplam * 95 ||
      !Array.isArray(ozet.haberler) || ozet.haberler.length !== 5 || !ozet.haberler.every(uygun)) return;
    if (ana) ana.replaceChildren(...ozet.haberler.map(anasayfaSatiri));
    if (saat && !await arsiviGuncelle(ozet, tur)) return;
    son = zaman;
  } catch { /* Erişim kesilirse görünen son liste korunur. */ }
  finally { calisiyor = false; }
}

if (ana || saat) {
  void yenile();
  window.setInterval(yenile, aralik);
  document.addEventListener('visibilitychange', yenile);
}
