import { okunmayiGoster } from './okunma';

interface KuyrukOgesi {
  path: string;
  title: string;
}

const PREF_KEY = '657:sonsuz-akis';
const GECERLI_YOL = /^\/[a-z0-9-]+\/$/i;

const akisKap = document.querySelector<HTMLElement>('[data-yazi-akis]');
const kuyrukEl = document.querySelector<HTMLScriptElement>('[data-yazi-kuyruk]');
const kontrolEl = document.querySelector<HTMLElement>('[data-yazi-akis-kontrol]');
const bekciEl = document.querySelector<HTMLElement>('[data-yazi-akis-bekci]');

if (akisKap && kuyrukEl && kontrolEl && bekciEl) {
  let kuyruk: KuyrukOgesi[] = [];
  try {
    const parsed = JSON.parse(kuyrukEl.textContent || '[]');
    if (Array.isArray(parsed)) {
      kuyruk = parsed.filter(
        (x): x is KuyrukOgesi =>
          typeof x?.path === 'string' &&
          GECERLI_YOL.test(x.path) &&
          typeof x?.title === 'string'
      );
    }
  } catch {
    kuyruk = [];
  }

  const durumEl = kontrolEl.querySelector<HTMLElement>('[data-yazi-akis-durum]');
  const yukleBtn = kontrolEl.querySelector<HTMLButtonElement>('[data-yazi-akis-yukle]');
  const otoBtn = kontrolEl.querySelector<HTMLButtonElement>('[data-yazi-akis-oto]');

  const ilkMakale = akisKap.querySelector<HTMLElement>('article[data-yazi-yol]');
  if (ilkMakale) {
    ilkMakale.dataset.yaziBaslik = document.title;
  }

  let sira = 0;
  let yukleniyor = false;
  let aktifYol = ilkMakale?.dataset.yaziYol || location.pathname;
  let otomatik = true;

  try {
    const kayitli = localStorage.getItem(PREF_KEY);
    if (kayitli === '0') otomatik = false;
  } catch {
    /* gizli pencere: varsayılan açık kalır */
  }

  const bekciGorunurMu = () => {
    const rect = bekciEl.getBoundingClientRect();
    return rect.top <= window.innerHeight + 350;
  };

  function kontrolleriGuncelle(hataMesaji?: string) {
    const kalan = kuyruk.length - sira;
    if (otoBtn) {
      otoBtn.setAttribute('aria-pressed', String(otomatik));
      otoBtn.textContent = otomatik ? 'Otomatik yükleme: Açık' : 'Otomatik yükleme: Kapalı';
    }
    if (yukleBtn) {
      yukleBtn.hidden = kalan <= 0;
      yukleBtn.disabled = yukleniyor;
      yukleBtn.textContent = yukleniyor ? 'Yükleniyor…' : 'Sıradaki haberi yükle';
    }
    if (!durumEl) return;
    if (hataMesaji) {
      durumEl.textContent = hataMesaji;
      return;
    }
    if (yukleniyor && kuyruk[sira]) {
      durumEl.textContent = `Sıradaki haber yükleniyor: ${kuyruk[sira].title}`;
      return;
    }
    if (kalan <= 0) {
      durumEl.textContent = 'Önerilen sıradaki haberlerin tamamı yüklendi.';
      return;
    }
    durumEl.textContent = `Sıradaki haber: ${kuyruk[sira].title}`;
  }

  function makaleIdleriniBenzersizlestir(makale: HTMLElement, no: number) {
    const eslesme = new Map<string, string>();
    makale.querySelectorAll<HTMLElement>('[id]').forEach((el) => {
      const eski = el.id;
      if (!eski) return;
      const yeni = `yazi-${no}-${eski}`;
      eslesme.set(eski, yeni);
      el.id = yeni;
    });
    if (!eslesme.size) return;

    makale.querySelectorAll<HTMLElement>('[aria-labelledby]').forEach((el) => {
      const ref = el.getAttribute('aria-labelledby');
      if (ref && eslesme.has(ref)) el.setAttribute('aria-labelledby', eslesme.get(ref)!);
    });
    makale.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
      const hash = a.getAttribute('href')?.slice(1);
      if (hash && eslesme.has(hash)) a.setAttribute('href', `#${eslesme.get(hash)!}`);
    });
  }

  function h1leriBasligaCevir(makale: HTMLElement) {
    makale.querySelectorAll('h1').forEach((h1) => {
      const h2 = document.createElement('h2');
      for (const attr of h1.attributes) {
        h2.setAttribute(attr.name, attr.value);
      }
      h2.classList.add('article__baslik');
      h2.tabIndex = -1;
      h2.append(...h1.childNodes);
      h1.replaceWith(h2);
    });
  }

  function gorselleriTembellestir(makale: HTMLElement) {
    makale.querySelectorAll('img').forEach((img) => {
      img.loading = 'lazy';
      img.removeAttribute('fetchpriority');
    });
  }

  function ayiriciOlustur(oge: KuyrukOgesi): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'yazi-akis__ayirici';
    wrap.setAttribute('role', 'separator');

    const etiket = document.createElement('span');
    etiket.textContent = 'Sıradaki haber';

    const link = document.createElement('a');
    link.href = oge.path;
    link.textContent = oge.title;

    wrap.append(etiket, link);
    return wrap;
  }

  function aktifMakaleyiGuncelle() {
    const makaleler = [...akisKap!.querySelectorAll<HTMLElement>('article[data-yazi-yol]')];
    if (!makaleler.length) return;

    let secilen = makaleler[0];
    if (window.scrollY > 40) {
      const esik = window.innerHeight * 0.45;
      for (const m of makaleler) {
        if (m.getBoundingClientRect().top <= esik) {
          secilen = m;
        }
      }
    }

    const yeniYol = secilen.dataset.yaziYol;
    const yeniBaslik = secilen.dataset.yaziBaslik;
    if (!yeniYol) return;

    if (secilen !== ilkMakale && secilen.dataset.okunmaBaslatildi !== '1') {
      const rect = secilen.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        secilen.dataset.okunmaBaslatildi = '1';
        const okunmaEl = secilen.querySelector<HTMLElement>('[data-okunma-path]');
        if (okunmaEl) {
          okunmayiGoster(okunmaEl, yeniYol, Number(okunmaEl.dataset.okunmaTaban || 0));
        }
      }
    }

    if (yeniYol === aktifYol) return;
    aktifYol = yeniYol;

    if (yeniBaslik) document.title = yeniBaslik;
    if (location.pathname !== yeniYol) {
      history.replaceState(null, '', `${yeniYol}${location.hash}`);
    }
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      canonical.href = new URL(yeniYol, location.origin).href;
    }
  }

  const makaleIzleyici = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const m = entry.target as HTMLElement;
        const yol = m.dataset.yaziYol;
        if (m !== ilkMakale && yol && m.dataset.okunmaBaslatildi !== '1') {
          m.dataset.okunmaBaslatildi = '1';
          const okunmaEl = m.querySelector<HTMLElement>('[data-okunma-path]');
          if (okunmaEl) {
            okunmayiGoster(okunmaEl, yol, Number(okunmaEl.dataset.okunmaTaban || 0));
          }
        }
      }
      aktifMakaleyiGuncelle();
    },
    { threshold: 0.05 }
  );

  if (ilkMakale) makaleIzleyici.observe(ilkMakale);

  async function siradakiYaziyiYukle(elle = false) {
    if (yukleniyor || sira >= kuyruk.length) return;
    const oge = kuyruk[sira];
    if (!GECERLI_YOL.test(oge.path)) {
      sira++;
      kontrolleriGuncelle();
      return;
    }

    yukleniyor = true;
    kontrolleriGuncelle();

    try {
      const yanit = await fetch(oge.path, {
        headers: { Accept: 'text/html' },
        signal: AbortSignal.timeout(10000),
      });
      if (!yanit.ok) throw new Error(`HTTP ${yanit.status}`);
      const html = await yanit.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const hamMakale = doc.querySelector<HTMLElement>('article.article');
      if (!hamMakale) throw new Error('Makale içeriği bulunamadı');

      sira++;
      const klon = document.importNode(hamMakale, true);
      klon.querySelectorAll('script').forEach((sc) => sc.remove());
      h1leriBasligaCevir(klon);
      makaleIdleriniBenzersizlestir(klon, sira);
      gorselleriTembellestir(klon);

      klon.classList.add('article--akista');
      klon.dataset.yaziYol = oge.path;
      klon.dataset.yaziBaslik = doc.title || oge.title;

      const ayirici = ayiriciOlustur(oge);
      akisKap!.append(ayirici, klon);
      makaleIzleyici.observe(klon);

      if (elle) {
        ayirici.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      kontrolleriGuncelle();
    } catch {
      kontrolleriGuncelle('Sıradaki haber yüklenemedi. Düğmeye basarak yeniden deneyebilirsiniz.');
    } finally {
      yukleniyor = false;
      if (yukleBtn) {
        yukleBtn.disabled = false;
        yukleBtn.textContent = 'Sıradaki haberi yükle';
      }
    }
  }

  let scrollPlanli = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollPlanli) return;
      scrollPlanli = true;
      requestAnimationFrame(() => {
        scrollPlanli = false;
        aktifMakaleyiGuncelle();
        if (otomatik && window.scrollY > 80 && !yukleniyor && sira < kuyruk.length && bekciGorunurMu()) {
          void siradakiYaziyiYukle(false);
        }
      });
    },
    { passive: true }
  );

  const bekciIzleyici = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting) && otomatik && window.scrollY > 80) {
        void siradakiYaziyiYukle(false);
      }
    },
    { rootMargin: '350px 0px' }
  );
  bekciIzleyici.observe(bekciEl);

  yukleBtn?.addEventListener('click', () => void siradakiYaziyiYukle(true));
  otoBtn?.addEventListener('click', () => {
    otomatik = !otomatik;
    try {
      localStorage.setItem(PREF_KEY, otomatik ? '1' : '0');
    } catch {
      /* bu oturumda geçerli kalır */
    }
    kontrolleriGuncelle();
    if (otomatik && window.scrollY > 80 && bekciGorunurMu()) {
      void siradakiYaziyiYukle(false);
    }
  });

  kontrolleriGuncelle();
}
