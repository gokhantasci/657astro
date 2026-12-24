export interface Tesis {
  ad: string;
  kurum: string;
  ilce: string;
  adres: string;
  telefon: string;
  web: string;
  kurumWeb?: string;
  sosyal: string;
  fiyat: string;
  puan: string;
  googleMaps: string;
  yandexMaps?: string;
  haritaDogrulandi?: boolean;
  lat?: number;
  lng?: number;
  kaynak: string;
  dogrulama: string;
}

// İl sayfalarında ve etkileşimli dizinde aynı satırı kullan.
function metin(deger: string | undefined): string {
  return (deger ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function baglanti(url: string | undefined, ad: string, tamAd?: string): string {
  if (!url || !/^https?:\/\//i.test(url)) return '';
  return `<a href="${metin(url)}" target="_blank" rel="noopener noreferrer"
    title="${metin(tamAd ?? ad)}">${metin(ad)}${tamAd ? `<span class="visually-hidden"> ${metin(tamAd)}</span>` : ''}</a>`;
}

export function tesisSatiri(t: Tesis, il: string, ilSayfasi = false): string {
  const baslik = ilSayfasi ? 'h2' : 'h3';
  const adres = t.web || t.kurumWeb;
  let alan = '';
  if (adres) {
    try { alan = new URL(adres).hostname.replace(/^www\./, ''); } catch { /* Geçersiz adresi gösterme. */ }
  }
  const web = alan ? baglanti(adres, alan, `${t.web ? 'Tesis Web Sitesi' : 'Kurum Portalı'} (${alan})`) : '';
  // Only dial complete numbers. Keep switchboard extensions as visible text.
  const telefon = t.telefon?.split(/\s*\/\s*(?=\+?\(?\d{3,4}\)?[ \d]{7,})/).map((parca) => {
    const numara = parca.match(/^[+() \d-]+/)?.[0].replace(/[^+\d]/g, '') ?? '';
    return /^\+?\d{10,12}$/.test(numara)
      ? `<a class="km-tel num" href="tel:${numara}">${metin(parca)}</a>`
      : `<span>${metin(parca)}</span>`;
  }).join('');
  const puan = t.puan?.includes('Google Maps canlı') ? 'Güncel değerlendirmeler Google Maps’te görülebilir.' : t.puan;
  const yer = [il, t.ilce].filter(Boolean).map(metin).join(' / ');
  return `<article class="km-kart kmi-kart">
    <div class="km-tesis">
      <${baslik}>${metin(t.ad)}</${baslik}>
      <span>${metin(t.kurum)}</span>
    </div>
    <div class="km-adres"><strong>${yer}</strong><span>${metin(t.adres)}</span></div>
    <div class="km-iletisim">
      ${telefon || ''}
      ${web || (!telefon ? '<span>Bilgi yok</span>' : '')}
    </div>
    <div class="km-haritalar">
      ${baglanti(t.googleMaps, 'Google Maps', t.haritaDogrulandi ? 'Google Maps Konumu' : "Google Maps'te Ara")}
      ${baglanti(t.yandexMaps, 'Yandex', t.haritaDogrulandi ? 'Yandex Harita Konumu' : "Yandex'te Ara")}
    </div>
    <details class="km-ayrinti">
      <summary>Ücret ve detaylar<span class="visually-hidden"> · ${metin(t.ad)}</span></summary>
      <div class="km-aciklama">
        <div><strong>Örnek ücret (2026)</strong>${metin(t.fiyat) || 'Tesisle görüşün.'}</div>
        <div><strong>Değerlendirme</strong>${metin(puan) || 'Bilgi yok'}</div>
        <div>${baglanti(t.sosyal, 'Sosyal medya ve duyurular')}${baglanti(t.kaynak, 'Kaynak ↗')}</div>
      </div>
    </details>
  </article>`;
}
