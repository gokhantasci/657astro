import { kaynakEslesir, X_KAYNAK, xKaynagiMi, haberTekillestir } from '../lib/haber-kaynagi';
import { xKarti } from './x-gorsel';
import { gun, tarihSaat } from '../lib/bicim';
import { kaynakSinifi } from '../lib/personel-etiket';
import { yerelYol } from '../lib/site-yolu';
import type { KurumHaberi } from '../lib/kurum-haberleri';

type Haber = Partial<KurumHaberi> & Pick<KurumHaberi, 'source' | 'url' | 'date' | 'title'>;
type Ozet = { kontrolTarihi: string; toplam: number; adet: number; haberler: Haber[] };
const veriTaban = yerelYol('/_657-servis/veri/');
const yedekTaban = 'https://raw.githubusercontent.com/gokhantasci/657astro/main/src/data/';
const aralik = 120_000;
const saat = document.querySelector<HTMLElement>('[data-haber-tarama]');
const ana = document.querySelector<HTMLElement>('#duyurular [data-duyuru-serit], #duyurular .sade-notices');
const arsiv = document.querySelector<HTMLUListElement>('[data-yeni-duyurular]');
let son = Date.parse(saat?.dataset.haberTarama ?? ana?.dataset.sonTarama ?? document.querySelector<HTMLElement>('[data-x-arsiv]')?.dataset.xArsiv ?? '');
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
  if (xKaynagiMi(h.source)) {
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

function arsivSatiri(h: Haber, xArsivi: boolean) {
  const li = document.createElement('li');
  if (xArsivi) {
    li.append(xKarti(h));
    return li;
  }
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

function duyuruKarti(h: Haber) {
  const card = document.createElement('x-gonderi');
  card.className = 'x-kart duyuru-kart';
  card.setAttribute('role', 'article');
  const kurumAd = h.institution ? h.institution.replace(/Bilirkişilik Bölge Kurulu$/i, 'BBK') : h.source;
  const harf = kurumAd.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, '').slice(0, 2).toLocaleUpperCase('tr-TR') || '657';
  const meta = metin('span', 'x-meta', '');
  const avatar = metin('span', 'x-avatar', '');
  avatar.setAttribute('aria-hidden', 'true');
  avatar.append(metin('span', '', harf));
  const kimlik = metin('span', 'x-kimlik', '');
  const strong = document.createElement('strong');
  strong.textContent = kurumAd;
  const sub = document.createElement('span');
  sub.textContent = h.source;
  kimlik.append(strong, sub);
  const tarih = metin('time', '', gun(h.date));
  tarih.setAttribute('datetime', h.date);
  meta.append(avatar, kimlik, tarih);
  const govde = metin('span', 'x-metin', h.title);
  const daha = document.createElement('button');
  daha.type = 'button';
  daha.className = 'x-daha';
  daha.setAttribute('aria-haspopup', 'dialog');
  daha.hidden = true;
  daha.textContent = 'Daha';
  const alt = metin('span', 'x-alt', '');
  for (const t of (h.tags ?? []).slice(0, 2)) {
    const s = document.createElement('small');
    s.textContent = t;
    alt.append(s);
  }
  const ac = baglanti(h);
  ac.className = 'x-ac';
  ac.textContent = 'Duyuruyu aç ↗';
  alt.append(ac);
  card.append(meta, govde, daha, alt);
  return card;
}

function anasayfaGuncelle(haberler: Haber[]) {
  if (ana?.hasAttribute('data-duyuru-serit')) {
    const duyurular = haberler.filter(h => !xKaynagiMi(h.source)).slice(0, 10);
    if (duyurular.length === 10) {
      ana.replaceChildren(...duyurular.map(duyuruKarti));
      ana.dispatchEvent(new Event('657:duyurular-yenilendi'));
    }
  } else {
    const duyurular = haberler.filter(h => !xKaynagiMi(h.source)).slice(0, 5);
    if (duyurular.length === 5) ana?.replaceChildren(...duyurular.map(anasayfaSatiri));
  }
  const track = document.querySelector<HTMLElement>('#x-gonderileri [data-x-serit]');
  const son = haberler.filter(h => xKaynagiMi(h.source)).slice(0, 10);
  if (track && son.length >= 1 && son.every(h => uygun(h) && /^https:\/\/x\.com\/\w+\/status\/\d+$/.test(h.url))) {
    track.replaceChildren(...son.map(xKarti));
    track.dispatchEvent(new Event('657:x-yenilendi'));
  }
}

async function arsiviGuncelle(ozet: Ozet, akis: {haberler: Haber[]}) {
  if (!dizin) {
    const rows: string[][] = await oku(yerelYol('/kurum-haberleri/arama.json'));
    dizin = new Set(rows.map(k => k[7] || k[3]));
  }
  const yeni = new Map<string, Haber>();
  for (const h of akis.haberler as Haber[]) if (!dizin.has(h.url)) yeni.set(h.url,h);
  const haberler = [...yeni.values()];
  const kaynak = document.querySelector<HTMLElement>('[data-haber-arama]')?.dataset.kaynak;
  if (kaynak === X_KAYNAK && arsiv) {
    const anaListe = arsiv.nextElementSibling as HTMLUListElement | null;
    const guncelX = (akis.haberler as Haber[])
      .filter(h => kaynakEslesir(X_KAYNAK, h.source, h.personel) && /^https:\/\/x\.com\/\w+\/status\/\d+$/.test(h.url))
      .slice(0, 30);
    if (anaListe && guncelX.length) {
      anaListe.replaceChildren(...guncelX.map(h => arsivSatiri(h, true)));
      arsiv.replaceChildren();
      arsiv.hidden = true;
      arsiv.previousElementSibling?.setAttribute('hidden', '');
    }
  } else if (arsiv) {
    const uygunlar = haberler.filter(h => kaynakEslesir(kaynak ?? '',h.source,h.personel));
    arsiv.replaceChildren(...uygunlar.map(h => arsivSatiri(h, false)));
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
    let ozet: Ozet | null = null;
    let aktifTaban = veriTaban;
    for (const t of [veriTaban, yedekTaban]) {
      try {
        const aday: Ozet = await oku(t + 'duyuru-ozeti.json?v=' + tur);
        const z = Date.parse(aday.kontrolTarihi);
        if (Number.isFinite(z) && z <= Date.now() + aralik &&
            Number.isInteger(aday.toplam) && Number.isInteger(aday.adet) && aday.toplam >= 1 &&
            aday.adet <= aday.toplam && aday.adet * 100 >= aday.toplam * 95 &&
            Array.isArray(aday.haberler) && aday.haberler.length === 5 && aday.haberler.every(uygun)) {
          ozet = aday;
          aktifTaban = t;
          break;
        }
      } catch { /* Yedek kaynağı dene. */ }
    }
    if (!ozet) return;
    const zaman = Date.parse(ozet.kontrolTarihi);
    if (zaman <= son) return;
    // Beş satırlık özet iki sekmeyi doldurmaz. Sadece yeni sağlıklı taramada tam listeyi al.
    const akis = await oku(aktifTaban + 'haber-akisi.json?v=' + tur);
    // X listesi kurum taramasından daha sık yenilenir; saatlerin birebir aynı olması beklenmez, yalnız bayat akış reddedilir.
    if (!(Date.parse(akis.kontrolTarihi) >= zaman - 3_600_000) || !Array.isArray(akis.haberler) ||
        !akis.haberler.length || !akis.haberler.every(uygun)) return;
    const tekilAkis = haberTekillestir(akis.haberler as Haber[]);
    if (ana) anasayfaGuncelle(tekilAkis);
    const bolum = document.querySelector<HTMLElement>('#x-haberleri [data-x-serit], [data-x-arsiv]');
    if (bolum && Array.isArray(akis.xHaberleri)) {
      const liste: Haber[] = akis.xHaberleri.slice(0,bolum.hasAttribute('data-x-serit') ? 10 : 80);
      if (liste.length >= 10 && liste.every(h => uygun(h) && /^https:\/\/x\.com\/\w+\/status\/\d+$/.test(h.url))) {
        bolum.replaceChildren(...liste.map(xKarti));
        bolum.dispatchEvent(new Event('657:x-yenilendi'));
      }
    }
    if (saat) await arsiviGuncelle(ozet, { haberler: tekilAkis });
    son = zaman;
  } catch { /* Erişim kesilirse görünen son liste korunur. */ }
  finally { calisiyor = false; }
}

if (ana || saat || document.querySelector('[data-x-arsiv]')) {
  void yenile();
  window.setInterval(yenile, aralik);
  document.addEventListener('visibilitychange', yenile);
}
