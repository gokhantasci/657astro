import { aracKullanildi } from './hesaplama-sayaci';
import { GECMIS_KAYIT_SINIRI } from '../lib/onparmak-gecmis-yedek';
import { SEVIYE_SAYISI, SEVIYE_SURE_SN, seviyeHedefi } from '../lib/klavye-kelime-gruplari';
import { EN_SIK_TURKCE_KELIMELER } from '../lib/klavye-calisma-modlari';
import { KLAVYE_E, KLAVYE_F, KLAVYE_Q, PARMAK_ADLARI, type KlavyeDuzeni } from '../lib/klavye-analiz';
import { tercihKaydet, tercihOku, zayifTuslarV2Oku } from '../lib/onparmak-depo';
import { hataliCalismaKaydet } from '../lib/klavye-hatali-kelimeler';
import { telemetriHataOzetKaydet } from '../lib/onparmak-telemetri';
import { platformSayacYenile } from './platform-sayac';
import { yazmaBaslangicKaydet, yazmaSonucGuncelle } from '../lib/onparmak-istatistik';

type OyunTuru = 'yagmur' | 'jet' | 'refleks' | 'yaris' | 'ngram' | 'seviye';
type HavuzTuru = 'katiplik' | 'sik-turkce' | 'zor-turkce';

const TURKCE_NGRAMLAR: readonly string[] = [
  'lar', 'ler', 'lık', 'lik', 'mek', 'mak', 'yor', 'dan', 'den', 'tir', 'dır', 'miş',
  'cak', 'cek', 'ile', 'bir', 'ara', 'kar', 'hak', 'kan', 'mah', 'dev', 'let', 'yür',
  'çöz', 'öğr', 'şef', 'ağır', 'tar', 'ver', 'kal', 'gel', 'son', 'işl', 'hük', 'dav',
  'karar', 'kanun', 'belge', 'dava', 'süre', 'madde', 'yargı', 'kurul', 'yetki', 'görev',
];

const REKOR_KEY = '657:onparmak:oyun-rekor';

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

import { elRehberi } from './on-parmak-eller';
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
  let duzen: KlavyeDuzeni = tercihOku().klavye;
  let calisiyor = false;
  const eller = elRehberi(root,elGiris);
  function hedefKelime() {
    if (aktifOyun==='yagmur') {
      const onEk=elGiris.value.toLocaleLowerCase('tr-TR').trim();
      return yagmurListesi.filter(k=>k.kelime.startsWith(onEk)).sort((a,b)=>b.yPct-a.yPct)[0]?.kelime ?? '';
    }
    if (aktifOyun==='yaris') return yarisKelimeler[yarisIdx] ?? '';
    if (aktifOyun==='refleks') return refleksHedef;
    return jetSira[jetIndeks] ?? '';
  }
  function parmakGoster() {
    eller.goster(calisiyor ? hedefKelime()[elGiris.value.trim().length] || '' : '',duzen);
  }
  elGiris.addEventListener('beforeinput', e=>{
    const tus=e.data?.toLocaleLowerCase('tr-TR');
    if (!calisiyor || tus?.length!==1) return;
    const onEk=elGiris.value.slice(0,elGiris.selectionStart ?? 0).toLocaleLowerCase('tr-TR')+tus;
    const dogru=aktifOyun==='yagmur' ? yagmurListesi.some(k=>k.kelime.startsWith(onEk)) : hedefKelime().startsWith(onEk);
    eller.say(tus,dogru,duzen);
  });
  elDuzenBtns.forEach((b) => {
    const secili = b.dataset.oyunDuzen === duzen;
    b.setAttribute('aria-pressed', String(secili));
    b.classList.toggle('btn--quiet', !secili);
  });

  let puan = 0;
  let kombo = 0;
  let enYuksekKombo = 0;
  let dogruAdet = 0;
  let yanlisAdet = 0;
  let dalga = 1;
  let can = 3;
  // Açık olan son seviyeden devam edilir.
  let seviye = Math.min(SEVIYE_SAYISI, rekorlariOku().seviye + 1);
  let kalanSn = 60;
  let oyunBaslangicMs = 0;
  let oyunDetay: { hedef: string; yazilan: string; durum: string }[] = [];
  let oyunHataliTuslar = new Map<string, number>();

  function oyunHataIsle(hedef: string, yazilan = '') {
    if (!hedef) return;
    oyunDetay.push({ hedef, yazilan, durum: 'yanlis' });
    for (let i = 0; i < hedef.length; i++) {
      if (yazilan[i] !== hedef[i]) {
        const ch = hedef[i].toLocaleLowerCase('tr-TR');
        if (/^[a-zçğıöşü]$/.test(ch)) oyunHataliTuslar.set(ch, (oyunHataliTuslar.get(ch) ?? 0) + 1);
      }
    }
  }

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

  // Jet / Refleks / Yarış / N-Gram durumları
  let jetSira: string[] = [];
  let jetIndeks = 0;
  let refleksHedef = 'a';
  let refleksTepkiToplam = 0;
  let refleksBaslangic = 0;
  let yarisKelimeler: string[] = [];
  let yarisIdx = 0;
  let yarisBaslangic = 0;
  let yarisBotlar = [
    { ad: 'Baraj Botu (90 Net)', wpm: 30, pct: 0 },
    { ad: 'Hızlı Kâtip (120 Net)', wpm: 40, pct: 0 },
    { ad: 'Şampiyon Bot (156 Net)', wpm: 52, pct: 0 },
  ];

  const ACIKLAMALAR: Record<OyunTuru, string> = {
    yagmur: 'Yukarıdan inen Türkçe ve kâtiplik kelimelerini tabana ulaşmadan yazın. Hızlı yazarak kombo çarpanını artırın.',
    jet: 'M5 Yaz-Jet tarzı 60 saniyelik kelime yarışı: kısa kelimelerden uzun terimlere doğru hızlanın, jetinizi bitişe ulaştırın.',
    refleks: 'F/Q/E klavye parmak rehberiyle tek harf ve kısa Türkçe hece hedeflerine gecikmeden basın (Enter veya Boşluk gerekmez).',
    yaris: 'TypeRacer & Kâtip Düellosu tarzı: 30 kelimelik Türkçe parkurda 3 farklı hızdaki rakip kâtip botuna karşı canlı yarışın.',
    ngram: 'Ngram Type tarzı: Türkçenin en sık ikili/üçlü harf ve ek kalıplarını arka arkaya yüksek ritimle yazarak parmak geçişlerini hızlandırın.',
    seviye: '21 seviyeli kelime yarışı: her seviyede 3 dakikada hedeflenen sayıda kelimeyi doğru yazın. 7. seviye, uygulama sınavındaki 90 kelimeye denktir.',
  };

  function rekorlariOku(): Record<OyunTuru, number> {
    try {
      const r = JSON.parse(localStorage.getItem(REKOR_KEY) || '{}') as Partial<Record<OyunTuru, number>>;
      return { yagmur: r.yagmur ?? 0, jet: r.jet ?? 0, refleks: r.refleks ?? 0, yaris: r.yaris ?? 0, ngram: r.ngram ?? 0, seviye: r.seviye ?? 0 };
    } catch {
      return { yagmur: 0, jet: 0, refleks: 0, yaris: 0, ngram: 0, seviye: 0 };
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
    const satirlar = duzen === 'q' ? KLAVYE_Q : duzen === 'e' ? KLAVYE_E : KLAVYE_F;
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
    elRekor.previousElementSibling!.textContent = aktifOyun === 'seviye' ? 'Geçilen Seviye' : 'En Yüksek Skor';
    const toplam = dogruAdet + yanlisAdet;
    elDogruluk.textContent = `%${toplam > 0 ? Math.round((dogruAdet / toplam) * 100) : 100}`;
    if (aktifOyun === 'yagmur') {
      elCanSureEtiket.textContent = `Can · Dalga ${dalga}`;
      elCanSureDeger.textContent = '♥'.repeat(Math.max(0, can)) || '0';
    } else {
      // Seviye oyununda rekor, geçilen en yüksek seviyedir.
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

  let oyunIstekId: string | null = null;
  let oyunMetinId = '';
  function oyunuBitir(baslik = 'Oyun Tamamlandı!') {
    eller.goster('',duzen);
    if (calisiyor && dogruAdet + yanlisAdet > 0) void aracKullanildi('on-parmak-oyunlar');
    calisiyor = false;
    donguyuDurdur();
    elGiris.disabled = true;
    elBaslatBtn.disabled = false;
    elDurdurBtn.disabled = true;
    const oynananSeviye = seviye;
    const seviyeGecildi = aktifOyun === 'seviye' && dogruAdet >= seviyeHedefi(seviye);
    if (aktifOyun !== 'seviye') rekorKaydet(aktifOyun, puan);
    else if (seviyeGecildi) {
      rekorKaydet('seviye', seviye);
      seviye = Math.min(SEVIYE_SAYISI, seviye + 1);
    }
    hudGuncelle();

    const toplam = dogruAdet + yanlisAdet;
    const dogrulukPct = toplam > 0 ? Math.round((dogruAdet / toplam) * 100) : 100;
    const ortTepki =
      aktifOyun === 'refleks' && dogruAdet > 0
        ? ` · Ort. tepki: ${Math.round(refleksTepkiToplam / dogruAdet)} ms`
        : '';

    const gecenSn = Math.max(1, Math.round((performance.now() - (oyunBaslangicMs || performance.now())) / 1000));
    const oyunDks = Math.round((dogruAdet / gecenSn) * 60);
    const net = Math.max(0, dogruAdet - yanlisAdet);
    const basarili = aktifOyun === 'seviye' ? seviyeGecildi : dogrulukPct >= 85 && dogruAdet >= 5;
    if (toplam > 0 && oyunIstekId) {
      yazmaSonucGuncelle(oyunIstekId, oyunMetinId, {
        net, basarili, dks: oyunDks, dogruluk: dogrulukPct, hataOrani: 100 - dogrulukPct,
      });
    }
    oyunIstekId = null;
    const zayifTuslar = [...oyunHataliTuslar.entries()].map(([tus, hataSayisi]) => ({ tus, hata: hataSayisi }));
    try {
      if (oyunDetay.length || zayifTuslar.length) {
        hataliCalismaKaydet(localStorage, oyunDetay, zayifTuslar, duzen);
      }
      if (zayifTuslar.length) {
        telemetriHataOzetKaydet(localStorage, duzen, zayifTuslar);
      }
      if (toplam > 0) {
        const oyunAdlari: Record<OyunTuru, string> = {
          yagmur: 'Kelime Yağmuru',
          jet: 'Hız Jeti',
          refleks: 'Parmak Refleksi',
          yaris: 'Kâtip Yarışı',
          ngram: 'N-Gram Akış',
          seviye: `Seviye Oyunu · ${oynananSeviye}. seviye`,
        };
        const hataliKelimeler = oyunDetay
          .filter((d) => d.durum !== 'dogru')
          .slice(0, 20)
          .map((d) => ({ beklenen: d.hedef, yazilan: d.yazilan }));
        const cur = JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]');
        cur.unshift({
          tarih: new Date().toISOString(),
          grup: 'Klavye Oyunları',
          metin: oyunAdlari[aktifOyun],
          sure: gecenSn,
          net,
          dogru: dogruAdet,
          hatali: yanlisAdet,
          atlanan: 0,
          dks: oyunDks,
          dogruluk: dogrulukPct,
          basarili,
          klavye: duzen,
          stil: 'klasik',
          tur: 'oyun',
          imla: 'imlasiz',
          yontem: aktifOyun,
          hataliKelimeler,
        });
        localStorage.setItem('657:onparmak:gecmis', JSON.stringify(cur.slice(0, GECMIS_KAYIT_SINIRI)));
      }
    } catch {
      /* depolama kapalıysa geç */
    }

    elSonuc.innerHTML = `
      <strong>${baslik}</strong>
      <p>Puan: <b>${puan}</b> · Doğru: <b>${dogruAdet}</b>${aktifOyun === 'seviye' ? ` / ${seviyeHedefi(oynananSeviye)} · Yanlış: <b>${yanlisAdet}</b>` : ''} · En yüksek kombo: <b>${enYuksekKombo}x</b> · Doğruluk: <b>%${dogrulukPct}</b>${ortTepki}</p>
      <div class="oyun-sonuc__eylem">
        <button type="button" class="btn btn--kucuk" data-oyun-tekrar>${seviyeGecildi && seviye > oynananSeviye ? `${seviye}. Seviyeye Geç` : 'Tekrar Oyna'}</button>
        <a class="btn btn--quiet btn--kucuk" href="/">3 Dk Resmî Sınava Geç →</a>
      </div>
    `;
    elSonuc.hidden = false;
    elSonuc.querySelector('[data-oyun-tekrar]')?.addEventListener('click', () => oyunuBaslat());
    platformSayacYenile();
  }

  function yagmurCiz() {
    parmakGoster();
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

  function yarisCiz() {
    const benimPct = Math.min(100, Math.round((yarisIdx / Math.max(1, yarisKelimeler.length)) * 100));
    const aktif = yarisKelimeler[yarisIdx] ?? '';
    const sonraki = yarisKelimeler.slice(yarisIdx + 1, yarisIdx + 7);
    const seritler = [
      { ad: 'Sen', pct: benimPct, ben: true },
      ...yarisBotlar.map((b) => ({ ad: b.ad, pct: Math.min(100, Math.round(b.pct)), ben: false })),
    ];
    elSahne.innerHTML = `
      <div style="display:grid;gap:14px;padding:14px 16px">
        <div style="display:grid;gap:8px">
          ${seritler
            .map(
              (s) => `
            <div style="display:grid;gap:4px">
              <div style="display:flex;justify-content:space-between;font-size:12.5px;color:${s.ben ? 'var(--op-accent)' : 'var(--op-muted)'};font-weight:${s.ben ? '700' : '500'}">
                <span>${s.ben ? '▸ ' : ''}${s.ad}</span><span>%${s.pct}</span>
              </div>
              <div style="height:10px;border-radius:999px;background:var(--op-bg);border:1px solid var(--op-line);overflow:hidden">
                <div style="height:100%;width:${s.pct}%;background:${s.ben ? 'var(--op-accent)' : 'var(--op-muted)'};transition:width .18s ease"></div>
              </div>
            </div>`
            )
            .join('')}
        </div>
        <div style="padding:12px 14px;border:1px solid var(--op-line);border-radius:8px;background:var(--op-bg);display:flex;flex-wrap:wrap;gap:8px;align-items:baseline">
          <strong style="font-size:1.35rem;color:var(--op-accent);padding:2px 8px;border-radius:5px;background:var(--op-tint)">${aktif || '✓ Bitiş!'}</strong>
          ${sonraki.map((w) => `<span style="font-size:1.05rem;color:var(--op-muted)">${w}</span>`).join('')}
        </div>
      </div>`;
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
      const zayifMap = zayifTuslarV2Oku(localStorage, duzen);
      zayiflar = Object.entries(zayifMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([t]) => t);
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
      yaris: 'Kâtip Yarışı (Bot Düellosu)',
      ngram: 'N-Gram Akış (Bigram & Trigram)',
      seviye: 'Seviye Oyunu',
    };
    elSahne.innerHTML = `
      <div class="oyun-bekleme">
        <strong>${etiketler[aktifOyun]}</strong>
        <p>${ACIKLAMALAR[aktifOyun]}</p>
        ${aktifOyun === 'seviye' ? seviyeSecimi() : ''}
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
        oyunHataIsle(k.kelime, '');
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

  function seviyeSecimi() {
    const acik = Math.min(SEVIYE_SAYISI, rekorlariOku().seviye + 1);
    const dugmeler = Array.from({ length: SEVIYE_SAYISI }, (_, i) => i + 1).map((n) =>
      `<button type="button" class="btn btn--kucuk${n === seviye ? '' : ' btn--quiet'}" data-seviye="${n}" aria-pressed="${n === seviye}" ${n > acik ? 'disabled' : ''} title="${seviyeHedefi(n)} kelime">${n}</button>`
    ).join('');
    return `<div class="oyun-seviyeler" role="group" aria-label="Seviye seçimi">${dugmeler}</div>
      <p><strong>${seviye}. seviye:</strong> 3 dakikada ${seviyeHedefi(seviye)} doğru kelime</p>`;
  }

  function seviyeCiz() {
    const hedef = seviyeHedefi(seviye);
    elSahne.innerHTML = `
      <div class="oyun-jet-alan" data-oyun-tur="seviye">
        <div class="oyun-jet-pist"><span>${seviye}. seviye · ${dogruAdet} / ${hedef} kelime</span>
          <div class="oyun-jet-pist__ray"><div class="oyun-jet-pist__dolgu" style="width:${Math.min(100, (dogruAdet / hedef) * 100)}%"></div></div>
        </div>
        <div class="oyun-jet-hedef" data-oyun-hedef>${jetSira[jetIndeks] ?? ''}</div>
        <div class="oyun-jet-kuyruk">${jetSira.slice(jetIndeks + 1, jetIndeks + 7).map((k) => `<span>${k}</span>`).join('')}</div>
      </div>`;
  }

  function seviyeKelimeleri() {
    const havuz = havuzKelimeleri();
    const sira: string[] = [];
    // Hedefin iki katı kelime hazır dursun; yanlış yazılan kelime de sıradan düşer.
    while (sira.length < seviyeHedefi(seviye) * 2) sira.push(...karistir(havuz));
    return sira;
  }

  function oyunuBaslat() {
    eller.sifirla();
    queueMicrotask(parmakGoster);
    donguyuDurdur();
    calisiyor = true;
    oyunMetinId = `oyun-${aktifOyun}:${duzen}`;
    oyunIstekId = yazmaBaslangicKaydet(oyunMetinId);
    puan = 0;
    kombo = 0;
    enYuksekKombo = 0;
    dogruAdet = 0;
    yanlisAdet = 0;
    dalga = 1;
    can = 3;
    kalanSn = aktifOyun === 'refleks' ? 45 : aktifOyun === 'seviye' ? SEVIYE_SURE_SN : 60;
    oyunBaslangicMs = performance.now();
    oyunDetay = [];
    oyunHataliTuslar = new Map<string, number>();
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

    if (aktifOyun === 'yaris') {
      yarisKelimeler = karistir(havuzKelimeleri()).slice(0, 30);
      yarisIdx = 0;
      yarisBaslangic = performance.now();
      yarisBotlar = [
        { ad: 'Baraj Botu (90 Net)', wpm: 30, pct: 0 },
        { ad: 'Hızlı Kâtip (120 Net)', wpm: 40, pct: 0 },
        { ad: 'Şampiyon Bot (156 Net)', wpm: 52, pct: 0 },
      ];
      kalanSn = 90;
      yarisCiz();
      hudGuncelle();
      timerId = window.setInterval(() => {
        if (!calisiyor) return;
        const gecenSn = (performance.now() - yarisBaslangic) / 1000;
        kalanSn = Math.max(0, 90 - Math.floor(gecenSn));
        yarisBotlar.forEach((b) => {
          const yazdigiKelime = (b.wpm / 60) * gecenSn;
          b.pct = Math.min(100, (yazdigiKelime / yarisKelimeler.length) * 100);
        });
        yarisCiz();
        hudGuncelle();
        if (kalanSn <= 0) oyunuBitir('Yarış Süresi Doldu!');
      }, 250);
      return;
    }

    if (aktifOyun === 'seviye') {
      jetSira = seviyeKelimeleri();
      jetIndeks = 0;
      seviyeCiz();
    } else if (aktifOyun === 'ngram') {
      jetSira = [...karistir([...TURKCE_NGRAMLAR]), ...karistir([...TURKCE_NGRAMLAR])];
      jetIndeks = 0;
      kalanSn = 60;
      jetCiz();
    } else if (aktifOyun === 'jet') {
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
    queueMicrotask(parmakGoster);
    if (!calisiyor) return;
    const ham = elGiris.value.toLocaleLowerCase('tr-TR');
    const temiz = ham.trim();

    if (aktifOyun === 'yagmur') {
      const idx = yagmurListesi.findIndex((k) => k.kelime === temiz);
      if (idx !== -1) {
        const eslesen = yagmurListesi[idx];
        yagmurListesi.splice(idx, 1);
        oyunDetay.push({ hedef: eslesen.kelime, yazilan: temiz, durum: 'dogru' });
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

    if (aktifOyun === 'yaris') {
      const aktif = yarisKelimeler[yarisIdx] ?? '';
      if (temiz === aktif || (ham.endsWith(' ') && temiz === aktif)) {
        oyunDetay.push({ hedef: aktif, yazilan: temiz, durum: 'dogru' });
        elGiris.value = '';
        dogruAdet++;
        kombo++;
        if (kombo > enYuksekKombo) enYuksekKombo = kombo;
        puan += aktif.length * 4 + kombo * 2;
        yarisIdx++;
        if (yarisIdx >= yarisKelimeler.length) {
          const gecenDk = Math.max((performance.now() - yarisBaslangic) / 60000, 1 / 60);
          const benimDks = Math.round(yarisKelimeler.length / gecenDk);
          const sira = 1 + yarisBotlar.filter((b) => b.pct >= 100).length;
          yarisCiz();
          oyunuBitir(`Yarış Tamamlandı — ${sira}. Sıradasın! (${benimDks} DKS)`);
          return;
        }
      } else if (ham.endsWith(' ') && temiz.length > 0) {
        yanlisAdet++;
        kombo = 0;
        oyunHataIsle(aktif, temiz);
        elGiris.value = '';
      }
      yarisCiz();
      hudGuncelle();
      return;
    }

    if (aktifOyun === 'jet' || aktifOyun === 'ngram') {
      const aktif = jetSira[jetIndeks] ?? '';
      if (temiz === aktif || (ham.endsWith(' ') && temiz === aktif)) {
        oyunDetay.push({ hedef: aktif, yazilan: temiz, durum: 'dogru' });
        elGiris.value = '';
        dogruAdet++;
        kombo++;
        if (kombo > enYuksekKombo) enYuksekKombo = kombo;
        puan += aktif.length * 3 + kombo * 2;
        jetIndeks = (jetIndeks + 1) % jetSira.length;
      } else if (ham.endsWith(' ') && temiz.length > 0) {
        yanlisAdet++;
        kombo = 0;
        oyunHataIsle(aktif, temiz);
        elGiris.value = '';
      }
      jetCiz();
      hudGuncelle();
      return;
    }

    if (aktifOyun === 'seviye') {
      const aktif = jetSira[jetIndeks] ?? '';
      if (temiz === aktif) {
        oyunDetay.push({ hedef: aktif, yazilan: temiz, durum: 'dogru' });
        dogruAdet++;
        kombo++;
        if (kombo > enYuksekKombo) enYuksekKombo = kombo;
        puan += aktif.length * 3 + kombo * 2;
      } else if (ham.endsWith(' ') && temiz.length > 0) {
        yanlisAdet++;
        kombo = 0;
        oyunHataIsle(aktif, temiz);
      } else {
        return;
      }
      elGiris.value = '';
      jetIndeks++;
      if (jetIndeks >= jetSira.length) jetSira.push(...karistir(havuzKelimeleri()));
      seviyeCiz();
      hudGuncelle();
      if (dogruAdet >= seviyeHedefi(seviye)) oyunuBitir('Seviye Geçildi!');
      return;
    }

    // Parmak Refleks: harf/hece tam eşleştiğinde otomatik geç
    if (ham === refleksHedef) {
      const sureMs = performance.now() - refleksBaslangic;
      refleksTepkiToplam += sureMs;
      oyunDetay.push({ hedef: refleksHedef, yazilan: ham, durum: 'dogru' });
      dogruAdet++;
      kombo++;
      if (kombo > enYuksekKombo) enYuksekKombo = kombo;
      puan += (sureMs < 700 ? 15 : 10) + Math.min(25, kombo * 2);
      elGiris.value = '';
      refleksHedefSec();
    } else if (ham && !refleksHedef.startsWith(ham)) {
      yanlisAdet++;
      kombo = 0;
      oyunHataIsle(refleksHedef, ham);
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

  elSahne.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-seviye]');
    if (!btn || calisiyor) return;
    seviye = Number(btn.dataset.seviye);
    beklemeEkraniniCiz();
  });

  elHavuzSec.addEventListener('change', () => {
    aktifHavuz = (elHavuzSec.value as HavuzTuru) || 'katiplik';
  });

  elDuzenBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      duzen = (btn.dataset.oyunDuzen as KlavyeDuzeni) || 'f';
      tercihKaydet({ klavye: duzen });
      elDuzenBtns.forEach((b) => {
        const secili = b === btn;
        b.setAttribute('aria-pressed', String(secili));
        b.classList.toggle('btn--quiet', !secili);
      });
      if (calisiyor && aktifOyun === 'refleks') refleksCiz();
    })
  );

  // URL parametresi ile doğrudan oyun seçimi (?oyun=yaris | ?oyun=ngram)
  const qOyun = new URLSearchParams(window.location.search).get('oyun') as OyunTuru | null;
  if (qOyun && ['yagmur', 'jet', 'refleks', 'yaris', 'ngram', 'seviye'].includes(qOyun)) {
    aktifOyun = qOyun;
    elOyunBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.oyunSec === aktifOyun)));
  }

  elBaslatBtn.addEventListener('click', oyunuBaslat);
  elDurdurBtn.addEventListener('click', () => {
    if (calisiyor) oyunuBitir('Oyun Sonlandırıldı');
  });

  beklemeEkraniniCiz();
}
