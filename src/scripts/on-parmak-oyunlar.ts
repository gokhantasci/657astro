import { EN_SIK_TURKCE_KELIMELER } from '../lib/klavye-calisma-modlari';
import { KLAVYE_F, KLAVYE_Q, PARMAK_ADLARI, type KlavyeDuzeni } from '../lib/klavye-analiz';
import { platformSayacYenile } from './platform-sayac';

type OyunTuru = 'yagmur' | 'jet' | 'refleks';
type HavuzTuru = 'katiplik' | 'sik-turkce' | 'zor-turkce';

const REKOR_KEY = '657:onparmak:oyun-rekor';
const ZAYIF_TUS_KEY = '657:onparmak:zayif-tuslar';

const KATIPLIK_KELIMELER: readonly string[] = [
  'adalet', 'zabıt', 'katip', 'icra', 'karar', 'kanun', 'mahkeme', 'dosya', 'duruşma', 'tebligat',
  'tensip', 'müzekkere', 'hüküm', 'gerekçe', 'bilirkişi', 'tanık', 'delil', 'belge', 'dilekçe', 'savcı',
  'hakim', 'vekil', 'mübaşir', 'harç', 'istinaf', 'temyiz', 'tahkikat', 'ceza', 'tutuklu', 'infaz',
  'kıdem', 'memur', 'uyap', 'sicil', 'komisyon', 'keşif', 'mazeret', 'ilan', 'emanet', 'haciz',
  'takip', 'itiraz', 'ödeme', 'senet', 'tasdik', 'beyan', 'tutanak', 'celse', 'tahliye', 'velayet',
];

const ZOR_TURKCE_KELIMELER: readonly string[] = [
  'muvaffakiyet', 'müteselsil', 'tahakkuk', 'tebligat', 'temerrüt', 'tereddüt', 'teşkilat', 'zamanaşımı',
  'değerlendirme', 'görevlendirme', 'kesinleştirme', 'sınıflandırma', 'soruşturulma', 'yükümlülük', 'tarafsızlık',
  'bağımsızlık', 'şeffaflık', 'ağustos', 'ağırlık', 'öğretmen', 'çözümleme', 'güvenilirlik', 'yetkilendirme',
  'uygulanabilir', 'kararlaştırıldı', 'şikâyet', 'şüpheli', 'çağdaş', 'ğüzel', 'özgürlük', 'yürürlük',
].filter((w) => w !== 'ğüzel');

const TURKCE_HECELER_REFLEKS: readonly string[] = [
  'a', 'e', 'i', 'k', 'm', 't', 'l', 'y', 'r', 'n', 'd', 's', 'ş', 'ü', 'ö', 'ç', 'ğ', 'ı', 'z', 'u',
  'ak', 'el', 'da', 'ka', 'me', 'ta', 'la', 'ra', 'sa', 'şa', 'gö', 'çö', 'iş', 'öz', 'kar', 'hak', 'kat',
];

const root = document.querySelector<HTMLElement>('[data-op-oyunlar]');
if (root) {
  const elOyunBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-oyun-sec]')];
  const elHavuzSec = root.querySelector<HTMLSelectElement>('[data-oyun-havuz]')!;
  const elDuzenBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-oyun-duzen]')];
  const elBaslatBtn = root.querySelector<HTMLButtonElement>('[data-oyun-baslat]')!;
  const elDurdurBtn = root.querySelector<HTMLButtonElement>('[data-oyun-durdur]')!;

  const elPuan = root.querySelector<HTMLElement>('[data-oyun-puan]')!;
  const elKombo = root.querySelector<HTMLElement>('[data-oyun-kombo]')!;
  const elCanSureEtiket = root.querySelector<HTMLElement>('[data-oyun-cansure-etiket]')!;
  const elCanSureDeger = root.querySelector<HTMLElement>('[data-oyun-cansure-deger]')!;
  const elRekor = root.querySelector<HTMLElement>('[data-oyun-rekor]')!;
  const elDogruluk = root.querySelector<HTMLElement>('[data-oyun-dogruluk]')!;

  const elSahne = root.querySelector<HTMLElement>('[data-oyun-sahne]')!;
  const elGiris = root.querySelector<HTMLInputElement>('[data-oyun-giris]')!;
  const elSonuc = root.querySelector<HTMLElement>('[data-oyun-sonuc]')!;
  const elAciklama = root.querySelector<HTMLElement>('[data-oyun-aciklama]')!;

  let aktifOyun: OyunTuru = 'yagmur';
  let aktifHavuz: HavuzTuru = 'katiplik';
  let duzen: KlavyeDuzeni = 'f';
  let calisiyor = false;

  let puan = 0;
  let kombo = 0;
  let enYuksekKombo = 0;
  let dogruAdet = 0;
  let yanlisAdet = 0;
  let dalga = 1;
  let can = 3;
  let kalanSn = 60;

  let rafId: number | null = null;
  let timerId: number | null = null;
  let sonZaman = 0;
  let sonEklemeMs = 0;

  interface YagmurKelime {
    id: number;
    kelime: string;
    xPct: number;
    yPct: number;
    hiz: number;
  }
  let yagmurListesi: YagmurKelime[] = [];
  let sonrakiKelimeId = 1;

  // Jet / Refleks durumları
  let jetSira: string[] = [];
  let jetIndeks = 0;
  let refleksHedef = 'a';
  let refleksTepkiToplam = 0;
  let refleksBaslangic = 0;

  const ACIKLAMALAR: Record<OyunTuru, string> = {
    yagmur: 'Yukarıdan inen Türkçe ve kâtiplik kelimelerini tabana ulaşmadan yazın. Hızlı yazarak kombo çarpanını artırın.',
    jet: 'M5 Yaz-Jet tarzı 60 saniyelik kelime yarışı: kısa kelimelerden uzun terimlere doğru hızlanın, jetinizi bitişe ulaştırın.',
    refleks: 'F/Q klavye parmak rehberiyle tek harf ve kısa Türkçe hece hedeflerine gecikmeden basın (Enter veya Boşluk gerekmez).',
  };

  function rekorlariOku(): Record<OyunTuru, number> {
    try {
      const r = JSON.parse(localStorage.getItem(REKOR_KEY) || '{}') as Partial<Record<OyunTuru, number>>;
      return { yagmur: r.yagmur ?? 0, jet: r.jet ?? 0, refleks: r.refleks ?? 0 };
    } catch {
      return { yagmur: 0, jet: 0, refleks: 0 };
    }
  }

  function rekorKaydet(oyun: OyunTuru, yeniPuan: number) {
    const mevcut = rekorlariOku();
    if (yeniPuan <= mevcut[oyun]) return;
    mevcut[oyun] = yeniPuan;
    try {
      localStorage.setItem(REKOR_KEY, JSON.stringify(mevcut));
    } catch {
      /* depolama yoksa geç */
    }
  }

  function havuzKelimeleri(): string[] {
    if (aktifHavuz === 'sik-turkce') return [...EN_SIK_TURKCE_KELIMELER];
    if (aktifHavuz === 'zor-turkce') return [...ZOR_TURKCE_KELIMELER];
    return [...KATIPLIK_KELIMELER];
  }

  function karistir<T>(dizi: T[]): T[] {
    const kopya = [...dizi];
    for (let i = kopya.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
    }
    return kopya;
  }

  function parmakBilgisiBul(harf: string): { parmakAd: string; parmakNo: number } | null {
    const h = harf.toLocaleLowerCase('tr-TR');
    const satirlar = duzen === 'f' ? KLAVYE_F : KLAVYE_Q;
    for (const s of satirlar) {
      const tus = s.find((t) => t.ch === h);
      if (tus) return { parmakAd: PARMAK_ADLARI[tus.parmak] ?? '', parmakNo: tus.parmak };
    }
    return null;
  }

  function hudGuncelle() {
    elPuan.textContent = String(puan);
    elKombo.textContent = `${kombo}x`;
    elRekor.textContent = String(rekorlariOku()[aktifOyun]);
    const toplam = dogruAdet + yanlisAdet;
    elDogruluk.textContent = `%${toplam > 0 ? Math.round((dogruAdet / toplam) * 100) : 100}`;
    if (aktifOyun === 'yagmur') {
      elCanSureEtiket.textContent = `Can · Dalga ${dalga}`;
      elCanSureDeger.textContent = '♥'.repeat(Math.max(0, can)) || '0';
    } else {
      elCanSureEtiket.textContent = 'Kalan Süre';
      elCanSureDeger.textContent = `${kalanSn} sn`;
    }
  }

  function donguyuDurdur() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function oyunuBitir(baslik = 'Oyun Tamamlandı!') {
    calisiyor = false;
    donguyuDurdur();
    elGiris.disabled = true;
    elBaslatBtn.disabled = false;
    elDurdurBtn.disabled = true;
    rekorKaydet(aktifOyun, puan);
    hudGuncelle();

    const toplam = dogruAdet + yanlisAdet;
    const dogrulukPct = toplam > 0 ? Math.round((dogruAdet / toplam) * 100) : 100;
    const ortTepki =
      aktifOyun === 'refleks' && dogruAdet > 0
        ? ` · Ort. tepki: ${Math.round(refleksTepkiToplam / dogruAdet)} ms`
        : '';

    elSonuc.innerHTML = `
      <strong>${baslik}</strong>
      <p>Puan: <b>${puan}</b> · Doğru: <b>${dogruAdet}</b> · En yüksek kombo: <b>${enYuksekKombo}x</b> · Doğruluk: <b>%${dogrulukPct}</b>${ortTepki}</p>
      <div class="oyun-sonuc__eylem">
        <button type="button" class="btn btn--kucuk" data-oyun-tekrar>Tekrar Oyna</button>
        <a class="btn btn--quiet btn--kucuk" href="/">3 Dk Resmî Sınava Geç →</a>
      </div>
    `;
    elSonuc.hidden = false;
    elSonuc.querySelector('[data-oyun-tekrar]')?.addEventListener('click', () => oyunuBaslat());
    platformSayacYenile();
  }

  function yagmurCiz() {
    const yazilan = elGiris.value.trim().toLocaleLowerCase('tr-TR');
    const html = yagmurListesi
      .map((item) => {
        const eslesme = yazilan && item.kelime.startsWith(yazilan) ? yazilan.length : 0;
        const ilk = item.kelime.slice(0, eslesme);
        const kalan = item.kelime.slice(eslesme);
        const tehlike = item.yPct > 72 ? ' is-danger' : '';
        return `<div class="oyun-yagmur-kelime${eslesme ? ' is-match' : ''}${tehlike}" style="left:${item.xPct}%;top:${item.yPct.toFixed(1)}%;">
          ${ilk ? `<span class="is-ok">${ilk}</span>` : ''}<span>${kalan}</span>
        </div>`;
      })
      .join('');
    elSahne.innerHTML = `<div class="oyun-yagmur-alan" data-oyun-tur="yagmur">${html || '<p class="oyun-bos-mesaj">Kelimeler geliyor…</p>'}<div class="oyun-taban-cizgi" aria-hidden="true"></div></div>`;
  }

  function jetCiz() {
    const aktif = jetSira[jetIndeks] ?? 'tamam';
    const sonraki = jetSira.slice(jetIndeks + 1, jetIndeks + 6);
    const yazilan = elGiris.value.trim().toLocaleLowerCase('tr-TR');
    const eslesme = aktif.startsWith(yazilan) ? yazilan.length : 0;
    const hatali = Boolean(yazilan && !eslesme);
    const ilerleme = Math.min(100, Math.round((dogruAdet / 35) * 100));

    elSahne.innerHTML = `
      <div class="oyun-jet-alan" data-oyun-tur="jet">
        <div class="oyun-jet-pist">
          <span>✈ Hız Pisti (${dogruAdet} kelime)</span>
          <div class="oyun-jet-pist__ray"><div class="oyun-jet-pist__dolgu" style="width:${ilerleme}%"></div></div>
        </div>
        <div class="oyun-jet-hedef${hatali ? ' is-err' : ''}">
          <span class="is-ok">${aktif.slice(0, eslesme)}</span><span>${aktif.slice(eslesme)}</span>
        </div>
        <div class="oyun-jet-kuyruk">${sonraki.map((k) => `<span>${k}</span>`).join('')}</div>
      </div>
    `;
  }

  function refleksHedefSec() {
    let zayiflar: string[] = [];
    try {
      const m = JSON.parse(localStorage.getItem(ZAYIF_TUS_KEY) || '{}') as Record<string, number>;
      zayiflar = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
    } catch {
      zayiflar = [];
    }
    const havuz = [...TURKCE_HECELER_REFLEKS, ...zayiflar, ...zayiflar];
    let secim = havuz[Math.floor(Math.random() * havuz.length)] ?? 'a';
    if (secim === refleksHedef) secim = havuz[(havuz.indexOf(secim) + 1) % havuz.length];
    refleksHedef = secim;
    refleksBaslangic = performance.now();
  }

  function refleksCiz() {
    const yazilan = elGiris.value.toLocaleLowerCase('tr-TR');
    const siradakiHarf = refleksHedef[yazilan.length] ?? refleksHedef[0];
    const parmak = parmakBilgisiBul(siradakiHarf);
    const eslesme = refleksHedef.startsWith(yazilan) ? yazilan.length : 0;

    elSahne.innerHTML = `
      <div class="oyun-refleks-alan" data-oyun-tur="refleks">
        <div class="oyun-refleks-kutu" data-oyun-refleks-hedef>
          <span class="is-ok">${refleksHedef.slice(0, eslesme)}</span><span>${refleksHedef.slice(eslesme)}</span>
        </div>
        <p class="oyun-refleks-ipucu">
          Klavye: <strong>Türkçe ${duzen.toUpperCase()}</strong>
          ${parmak ? ` · Sıradaki tuş <code>${siradakiHarf.toLocaleUpperCase('tr-TR')}</code> → <strong>${parmak.parmakAd}</strong>` : ''}
        </p>
      </div>
    `;
  }

  function beklemeEkraniniCiz() {
    elAciklama.textContent = ACIKLAMALAR[aktifOyun];
    const etiketler: Record<OyunTuru, string> = {
      yagmur: 'Kelime Yağmuru',
      jet: 'Hız Jeti (60 Sn Yarış)',
      refleks: 'Parmak Refleks Oyunu',
    };
    elSahne.innerHTML = `
      <div class="oyun-bekleme">
        <strong>${etiketler[aktifOyun]}</strong>
        <p>${ACIKLAMALAR[aktifOyun]}</p>
        <p><small>Başlamak için yukarıdaki “Oyunu Başlat” düğmesine basın.</small></p>
      </div>
    `;
    hudGuncelle();
  }

  function yagmurKare(zaman: number) {
    if (!calisiyor || aktifOyun !== 'yagmur') return;
    if (!sonZaman) sonZaman = zaman;
    const dt = Math.min(0.1, (zaman - sonZaman) / 1000);
    sonZaman = zaman;

    const aralikMs = Math.max(950, 2300 - (dalga - 1) * 180);
    if (zaman - sonEklemeMs >= aralikMs && yagmurListesi.length < 7) {
      const havuz = havuzKelimeleri();
      const kelime = havuz[Math.floor(Math.random() * havuz.length)] ?? 'adalet';
      yagmurListesi.push({
        id: sonrakiKelimeId++,
        kelime,
        xPct: 10 + Math.random() * 68,
        yPct: 4,
        hiz: 6.8 + (dalga - 1) * 1.4 + Math.random() * 2.2,
      });
      sonEklemeMs = zaman;
    }

    const dusenler: YagmurKelime[] = [];
    for (const k of yagmurListesi) {
      k.yPct += k.hiz * dt;
      if (k.yPct >= 86) {
        can--;
        kombo = 0;
        yanlisAdet++;
      } else {
        dusenler.push(k);
      }
    }
    yagmurListesi = dusenler;
    yagmurCiz();
    hudGuncelle();

    if (can <= 0) {
      oyunuBitir('Canlar Tükendi!');
      return;
    }
    rafId = requestAnimationFrame(yagmurKare);
  }

  function oyunuBaslat() {
    donguyuDurdur();
    calisiyor = true;
    puan = 0;
    kombo = 0;
    enYuksekKombo = 0;
    dogruAdet = 0;
    yanlisAdet = 0;
    dalga = 1;
    can = 3;
    kalanSn = aktifOyun === 'refleks' ? 45 : 60;
    yagmurListesi = [];
    sonZaman = 0;
    sonEklemeMs = 0;
    elSonuc.hidden = true;
    elBaslatBtn.disabled = true;
    elDurdurBtn.disabled = false;
    elGiris.disabled = false;
    elGiris.value = '';
    elGiris.focus();

    if (aktifOyun === 'yagmur') {
      const havuz = havuzKelimeleri();
      yagmurListesi.push({
        id: sonrakiKelimeId++,
        kelime: havuz[Math.floor(Math.random() * havuz.length)] ?? 'adalet',
        xPct: 35,
        yPct: 8,
        hiz: 7.5,
      });
      sonEklemeMs = performance.now();
      yagmurCiz();
      hudGuncelle();
      rafId = requestAnimationFrame(yagmurKare);
      return;
    }

    if (aktifOyun === 'jet') {
      // M5 Yaz-Jet tarzı: kısa kelimelerden uzun kelimelere sıralı karışım
      const kisa = karistir(havuzKelimeleri().filter((k) => k.length <= 5));
      const orta = karistir(havuzKelimeleri().filter((k) => k.length >= 6 && k.length <= 8));
      const uzun = karistir(havuzKelimeleri().filter((k) => k.length >= 9));
      jetSira = [...kisa, ...orta, ...uzun, ...karistir(havuzKelimeleri())];
      jetIndeks = 0;
      jetCiz();
    } else {
      refleksHedefSec();
      refleksCiz();
    }

    hudGuncelle();
    timerId = window.setInterval(() => {
      if (!calisiyor) return;
      kalanSn--;
      hudGuncelle();
      if (kalanSn <= 0) {
        oyunuBitir('Süre Doldu!');
      }
    }, 1000);
  }

  elGiris.addEventListener('input', () => {
    if (!calisiyor) return;
    const ham = elGiris.value.toLocaleLowerCase('tr-TR');
    const temiz = ham.trim();

    if (aktifOyun === 'yagmur') {
      const idx = yagmurListesi.findIndex((k) => k.kelime === temiz);
      if (idx !== -1) {
        yagmurListesi.splice(idx, 1);
        elGiris.value = '';
        dogruAdet++;
        kombo++;
        if (kombo > enYuksekKombo) enYuksekKombo = kombo;
        puan += 10 + Math.min(40, kombo * 2);
        dalga = 1 + Math.floor(dogruAdet / 8);
      }
      yagmurCiz();
      hudGuncelle();
      return;
    }

    if (aktifOyun === 'jet') {
      const aktif = jetSira[jetIndeks] ?? '';
      if (temiz === aktif || (ham.endsWith(' ') && temiz === aktif)) {
        elGiris.value = '';
        dogruAdet++;
        kombo++;
        if (kombo > enYuksekKombo) enYuksekKombo = kombo;
        puan += aktif.length * 3 + kombo * 2;
        jetIndeks = (jetIndeks + 1) % jetSira.length;
      } else if (ham.endsWith(' ') && temiz.length > 0) {
        yanlisAdet++;
        kombo = 0;
        elGiris.value = '';
      }
      jetCiz();
      hudGuncelle();
      return;
    }

    // Parmak Refleks: harf/hece tam eşleştiğinde otomatik geç
    if (ham === refleksHedef) {
      const sureMs = performance.now() - refleksBaslangic;
      refleksTepkiToplam += sureMs;
      dogruAdet++;
      kombo++;
      if (kombo > enYuksekKombo) enYuksekKombo = kombo;
      puan += (sureMs < 700 ? 15 : 10) + Math.min(25, kombo * 2);
      elGiris.value = '';
      refleksHedefSec();
    } else if (ham && !refleksHedef.startsWith(ham)) {
      yanlisAdet++;
      kombo = 0;
      elGiris.value = '';
    }
    refleksCiz();
    hudGuncelle();
  });

  elOyunBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      donguyuDurdur();
      calisiyor = false;
      aktifOyun = (btn.dataset.oyunSec as OyunTuru) || 'yagmur';
      elOyunBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      elSonuc.hidden = true;
      elBaslatBtn.disabled = false;
      elDurdurBtn.disabled = true;
      elGiris.disabled = true;
      elGiris.value = '';
      beklemeEkraniniCiz();
    })
  );

  elHavuzSec.addEventListener('change', () => {
    aktifHavuz = (elHavuzSec.value as HavuzTuru) || 'katiplik';
  });

  elDuzenBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      duzen = (btn.dataset.oyunDuzen as KlavyeDuzeni) || 'f';
      elDuzenBtns.forEach((b) => {
        const secili = b === btn;
        b.setAttribute('aria-pressed', String(secili));
        b.classList.toggle('btn--quiet', !secili);
      });
      if (calisiyor && aktifOyun === 'refleks') refleksCiz();
    })
  );

  elBaslatBtn.addEventListener('click', oyunuBaslat);
  elDurdurBtn.addEventListener('click', () => {
    if (calisiyor) oyunuBitir('Oyun Sonlandırıldı');
  });

  beklemeEkraniniCiz();
}
