// Hesaplama düğmesine basılınca (veya form gönderilince) sonucu gösteren alana gidilir ve odaklanılır.
// Araçlar farklı biçimde sonuç üretir: gizli panel açılır, metin değişir, çıktı kutusunun değeri değişir.
// Bu yüzden tıklamadan sonra main içinde ilk değişen görünür alan izlenir; sonuç zaten ekrandaysa kaydırılmaz.

// Arama ve kart çevirme düğmeleri bilerek dışarıda: yalnız hesap/çıktı üreten eylemler.
const TETIK = /hesapla|hesabı|sorgula|dönüştür|üret|çekiliş yap|sonucu gör|karşılaştır|kontrol et/i;
const HARIC = /kopyala|paylaş|indir|yazdır|temizle|sıfırla|sil|kaydet|ekle/i;
// Önce bütün sonuç kutusu (başlığıyla), bulunamazsa sonuç parçası aranır.
const SONUC_KUTU = '.sonuc, [data-sonuc], section[class*="sonuc"], section[aria-labelledby*="sonuc"], [data-diger-sonuc]';
const SONUC_PARCA = '[class*="sonuc"], output, [role="status"]:not(.visually-hidden):not(.sr-only)';
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');

function gorunur(e: Element) {
  if (!e.isConnected || e.closest('.visually-hidden, .sr-only, [hidden], dialog, header, nav, .htr-fab, [class*="toast"]')) return false;
  const r = e.getBoundingClientRect();
  return r.height > 0 && r.width > 0 && (e as HTMLElement).checkVisibility?.() !== false;
}

function hedefSec(e: Element, dugme: Element) {
  for (const secici of [SONUC_KUTU, 'section.panel, .panel', SONUC_PARCA]) {
    const k = e.closest(secici);
    if (k && !k.contains(dugme) && gorunur(k)) return k as HTMLElement;
  }
  return (e.closest('table, dl, ol, ul, p, div') ?? e) as HTMLElement;
}

function odaklan(hedef: HTMLElement) {
  const r = hedef.getBoundingClientRect();
  const ust = (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0) + 12;
  // Sonucun başı ekranın üst kısmında görünüyorsa yeterli; değilse başına kaydır.
  if (r.top < ust || r.top > innerHeight * 0.6) {
    scrollTo({ top: r.top + scrollY - ust, behavior: azHareket.matches ? 'auto' : 'smooth' });
  }
  if (!hedef.matches('a[href], button, input, select, textarea, [tabindex]')) hedef.tabIndex = -1;
  hedef.classList.add('sonuc-odak');
  hedef.focus({ preventScroll: true });
}

function izle(dugme: HTMLElement) {
  const main = document.querySelector('main');
  if (!main || dugme.closest('[data-sonuca-odak="hayir"], dialog, header, nav')) return;
  const ciktilar = [...main.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('textarea[readonly], input[readonly], output')];
  const once = ciktilar.map(e => e.value);
  const degisen: Element[] = [];
  const mo = new MutationObserver(ms => {
    for (const m of ms) {
      const e = m.target.nodeType === 1 ? m.target as Element : m.target.parentElement;
      if (e && !dugme.contains(e) && !e.closest('[data-hesap-sayaci], [data-sayfa-okunma], .sayfa-sayac-alt')) degisen.push(e);
    }
  });
  mo.observe(main, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open', 'class', 'style'] });
  setTimeout(() => {
    mo.disconnect();
    ciktilar.forEach((e, i) => { if (e.value !== once[i]) degisen.push(e); });
    const adaylar = degisen.filter(gorunur).filter(e => !e.matches('input:not([readonly]), select, label, button') && !e.closest('form label, .adim'));
    let hedef: HTMLElement | undefined;
    if (adaylar.length) {
      // Sayfada en üstte duran değişen alan sonucun başıdır.
      adaylar.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
      hedef = hedefSec(adaylar[0], dugme);
    } else {
      // Sonuç aynı kaldıysa (ör. varsayılan metin zaten çevrilmiş) düğmeden sonraki ilk sonuç alanı.
      hedef = [...main.querySelectorAll<HTMLElement>(`${SONUC_KUTU}, textarea[readonly], output`)].find(k =>
        !k.contains(dugme) && gorunur(k) && (dugme.compareDocumentPosition(k) & Node.DOCUMENT_POSITION_FOLLOWING));
    }
    if (!hedef) return;
    if (gorunur(hedef)) odaklan(hedef);
  }, 450);
}

document.addEventListener('submit', e => {
  const form = e.target as HTMLFormElement;
  if (!form.closest('main')) return;
  const dugme = ((e as SubmitEvent).submitter ?? form.querySelector('[type=submit]') ?? form) as HTMLElement;
  const ad = (dugme.textContent || (dugme as HTMLInputElement).value || '').trim();
  // Araç formları POST yazılır; GET arama formları sonuca kaydırılmaz.
  if (!HARIC.test(ad) && (form.method === 'post' || TETIK.test(ad))) izle(dugme);
}, true);
document.addEventListener('click', e => {
  const dugme = (e.target as Element).closest<HTMLElement>('main button, main input[type=button]');
  if (!dugme || (dugme as HTMLButtonElement).type === 'submit' && (dugme as HTMLButtonElement).form) return;
  const ad = (dugme.textContent || (dugme as HTMLInputElement).value || dugme.getAttribute('aria-label') || '').trim();
  if (TETIK.test(ad) && !HARIC.test(ad)) izle(dugme);
}, true);
// Not: dinleyiciler yakalama aşamasında; aracın kendi işleyicisi sonucu yazmadan gözlem başlar.
