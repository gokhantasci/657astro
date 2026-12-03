import { aracKullanildi } from './arac-kullanim';
import { analizEt, csvUret, gunMetni, hizmetBelgesiOku, hizmetBelgesiPdfParcalarindan, kolAdi, HEDEF_GUN, type Analiz, type HizmetBelgesi } from '../lib/sgk-hizmet';

const kok = document.querySelector<HTMLElement>('[data-sgk]');
if (kok) {
  const q = <T extends HTMLElement = HTMLElement>(ad: string) => kok.querySelector<T>(`[data-sgk-${ad}]`)!;
  const dosya = q<HTMLInputElement>('dosya');
  const sonuclar = q('sonuclar');
  const durum = q('durum');
  const hata = q('hata');
  const sayi = (n: number) => Math.round(n).toLocaleString('tr-TR');
  const para = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = (s: unknown) =>
    String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const yuzde = (n: number, t: number) => (t ? (n / t) * 100 : 0);
  const gunHucre = (g: number) => `<span class="num">${sayi(g)}</span> <span class="sgk-alt">${esc(gunMetni(g))}</span>`;

  let meslekler: Record<string, string> = {};
  let meslekYuklendi: Promise<void> | null = null;
  const meslekAdi = (kod: string) => (kod === 'Yok' ? 'Meslek kodu bildirilmemiş' : (meslekler[kod] ?? ''));
  function meslekYukle() {
    meslekYuklendi ??= fetch('/data/sgk-meslek-kodlari.json')
      .then(r => (r.ok ? r.json() : {}))
      .then((d: Record<string, string>) => {
        meslekler = d;
      })
      .catch(() => {
        meslekler = {};
      });
    return meslekYuklendi;
  }

  interface Kart {
    id: string;
    ad: string;
    belge: HizmetBelgesi;
    otuz: boolean;
    sekme: string;
  }
  const kartlar: Kart[] = [];
  let sayac = 0;
  let calisma = 0;

  function bar(oran: number, ek = '') {
    return `<span class="sgk-bar${ek}" aria-hidden="true"><span style="width:${Math.min(100, Math.max(0, oran)).toFixed(1)}%"></span></span>`;
  }

  // Sütun hizaları: 'l' sol, 'r' sağ. Başlık ve hücreler aynı sütun hizasını alır (hizala içinde uygulanır).
  const HIZALAR: Record<string, string> = {
    'Yıllık gün': 'lrrl',
    'Dönemler arası kesintiler': 'llr',
    '30 günü aşan aylar': 'lrrr',
    İşyerleri: 'llllllrrllr',
    'Meslek kodları': 'llrr',
    'Sigorta kolu': 'lrr',
    'Satır satır hizmet kayıtları': 'lllllllllrll',
    'Kamu ve özel işyeri dağılımı': 'lrrr',
    'İş koluna göre dağılım': 'lrrr',
    'İle göre kamu hizmeti': 'lrrr',
  };

  function hizala(kok: ParentNode) {
    kok.querySelectorAll<HTMLTableElement>('table[data-hiz]').forEach(t => {
      const hiz = t.dataset.hiz ?? '';
      t.querySelectorAll('tr').forEach(tr => {
        [...tr.children].forEach((h, i) => h.classList.toggle('sgk-r', hiz[i] === 'r'));
      });
    });
  }

  function tablo(baslik: string, basliklar: string[], govde: string, ek = '') {
    return `<div class="maas-tablo sgk-kaydir"><table class="grid sgk-tablo ${ek}" data-hiz="${HIZALAR[baslik] ?? ''}"><caption class="visually-hidden">${esc(baslik)}</caption><thead><tr>${basliklar.map(b => `<th scope="col">${esc(b)}</th>`).join('')}</tr></thead><tbody>${govde}</tbody></table></div>`;
  }

  function dagilimBlogu(baslik: string, ad: string, satirlar: { etiket: string; gun: number; isyeri: number }[], toplam: number) {
    if (!satirlar.length) return '';
    return `<section class="sgk-blok"><h3>${esc(baslik)}</h3>${tablo(baslik, [ad, 'İşyeri', 'Gün', 'Pay'], satirlar.map(x => `<tr><th scope="row">${esc(x.etiket)}</th><td class="num">${x.isyeri}</td><td>${gunHucre(x.gun)}</td><td class="num">${yuzde(x.gun, toplam).toFixed(1)}%${bar(yuzde(x.gun, toplam))}</td></tr>`).join(''))}</section>`;
  }

  function ozetPaneli(a: Analiz) {
    const h = a.hedef;
    const hedefParca = ([['4/a SSK / İşçi', h.gun4a], ['4/b Bağ-Kur', h.gun4b], ['4/c Emekli Sandığı', h.gun4c]] as const)
      .filter(([, g]) => g > 0)
      .map(([ad, g]) => `<div class="sgk-hedef__satir"><span>${ad}</span><span>${gunHucre(g)}</span></div>${bar(yuzde(g, HEDEF_GUN))}`)
      .join('');
    const hedefDurum =
      h.toplam >= HEDEF_GUN
        ? `<p class="sgk-not sgk-not--iyi">${sayi(HEDEF_GUN)} gün göstergesine ulaşıldı.</p>`
        : `<p class="sgk-not">Eksik: <strong class="num">${sayi(h.eksik)} gün</strong> (${esc(gunMetni(h.eksik))}), yaklaşık <span class="num">${Math.ceil(h.eksik / 30)}</span> ay.</p>`;
    const kesinti = a.kesintiler.length
      ? `<p class="sgk-not sgk-not--uyari"><strong class="num">${a.kesintiler.length}</strong> kesinti, toplam <strong class="num">${sayi(a.kesintiler.reduce((t, x) => t + x.ay, 0))}</strong> ay boşluk.</p>` +
        tablo('Dönemler arası kesintiler', ['Önceki son dönem', 'Sonraki dönem', 'Boşluk'], a.kesintiler.map(x => `<tr><td>${esc(x.once)}</td><td>${esc(x.sonra)}</td><td>${x.ay} ay</td></tr>`).join(''))
      : '<p class="sgk-not sgk-not--iyi">Kayıtlı dönemler arasında kesinti görünmüyor.</p>';
    const asan = a.asanAylar.length
      ? `<p class="sgk-not sgk-not--uyari"><strong class="num">${a.asanAylar.length}</strong> ayda toplam 30 günden fazla gün var (en fazla <span class="num">${sayi(a.fazlaToplam)}</span> gün fazla). Bu satırlar Detay sekmesinde vurgulanır.</p>` +
        tablo('30 günü aşan aylar', ['Dönem', 'Kayıt', 'Gün', 'Fazla'], a.asanAylar.map(x => `<tr><td>${esc(x.donem)}</td><td class="num">${x.kayit}</td><td class="num">${sayi(x.gun)}</td><td class="num">+${sayi(x.fazla)}</td></tr>`).join(''))
      : '<p class="sgk-not sgk-not--iyi">Aylık toplamı 30 günü aşan dönem yok.</p>';
    const yillar = tablo(
      'Yıllık gün',
      ['Yıl', 'Gün', 'Eksik', 'Durum'],
      a.yillar.map(y => `<tr><th scope="row">${esc(y.yil)}</th><td>${gunHucre(y.gun)}</td><td class="num">${y.gun < 360 ? sayi(360 - y.gun) : ''}</td><td><span class="chip ${y.gun >= 360 ? 'chip--cte' : ''}">${y.gun >= 360 ? 'Tam' : 'Eksik'}</span></td></tr>`).join(''),
    );
    const isyerleri = a.isyerleri.slice(0, 5).map(i => `<li><span><strong class="num">${esc(i.etiket)}</strong> ${esc(i.ad)}</span><span>${gunHucre(i.gun)}</span></li>`).join('');
    const meslek = a.meslekler.slice(0, 4).map(m => `<li><span><strong class="num">${esc(m.kod)}</strong> ${esc(meslekAdi(m.kod))}</span><span>${gunHucre(m.gun)}</span></li>`).join('');
    return `
     <div class="sgk-iki">
      <section class="sgk-blok"><h3>Emeklilik göstergesi (${sayi(HEDEF_GUN)} gün)</h3>${hedefParca}
       <div class="sgk-hedef__satir sgk-hedef__toplam"><span>Toplam sigortalı gün</span><span>${gunHucre(h.toplam)}</span></div>${bar(h.yuzde, ' sgk-bar--kalin')}
       <p class="panel__not num">%${h.yuzde.toFixed(1)}</p>${hedefDurum}
       ${a.ilk ? `<p class="panel__not">İlk dönem <span class="num">${esc(a.ilk)}</span>, son dönem <span class="num">${esc(a.son)}</span></p>` : ''}</section>
      <section class="sgk-blok"><h3>Yıllar</h3><p class="sgk-not"><strong class="num">${a.tamYil}</strong> tam yıl, <strong class="num">${a.eksikYil}</strong> eksik yıl.</p>${yillar}</section>
     </div>
     <div class="sgk-iki">
      <section class="sgk-blok"><h3>Kesintiler</h3>${kesinti}${a.enUzunSeri.ay ? `<p class="panel__not">En uzun kesintisiz dönem: <strong class="num">${a.enUzunSeri.ay}</strong> ay (<span class="num">${esc(a.enUzunSeri.baslangic)}</span> ile <span class="num">${esc(a.enUzunSeri.bitis)}</span>)</p>` : ''}</section>
      <section class="sgk-blok"><h3>30 günü aşan aylar</h3>${asan}</section>
     </div>
     ${dagiliminHtml(a)}
     <div class="sgk-iki">
      <section class="sgk-blok"><h3>En uzun çalışılan işyerleri</h3><ul class="sgk-liste">${isyerleri}</ul></section>
      <section class="sgk-blok"><h3>Baskın meslek kodları</h3><ul class="sgk-liste">${meslek}</ul></section>
     </div>`;
  }

  function dagiliminHtml(a: Analiz) {
    const bloklar = [
      dagilimBlogu('Kamu ve özel işyeri dağılımı', 'Mahiyet', a.mahiyetler.map(m => ({ etiket: m.mahiyet, gun: m.gun, isyeri: m.isyeri })), a.toplamGun),
      dagilimBlogu('İş koluna göre dağılım', 'İş kolu', a.isKollari.map(m => ({ etiket: m.kod, gun: m.gun, isyeri: m.isyeri })), a.toplamGun),
      dagilimBlogu('İle göre kamu hizmeti', 'İl', a.iller.map(m => ({ etiket: m.il, gun: m.gun, isyeri: m.isyeri })), a.toplamGun),
    ].filter(Boolean);
    return bloklar.length ? `<div class="sgk-iki">${bloklar.join('')}</div>` : '';
  }

  function isyeriPaneli(a: Analiz) {
    return tablo(
      'İşyerleri',
      ['İşyeri no', 'Unvan', 'Mahiyet', 'İş kolu', 'Adres', 'Ünite', 'Gün', 'Pay', 'İlk', 'Son', 'PEK toplamı'],
      a.isyerleri
        .map(i => `<tr><th scope="row" class="num">${esc(i.no || '-')}</th><td class="sgk-unvan">${esc(i.ad)}</td><td>${esc(i.mahiyet || '-')}</td><td class="num">${esc(i.isKolu || '-')}</td><td class="sgk-unvan">${esc(i.adres || '-')}</td><td>${esc(i.sube || '-')}</td><td>${gunHucre(i.gun)}</td><td class="num">${yuzde(i.gun, a.toplamGun).toFixed(1)}%${bar(yuzde(i.gun, a.toplamGun))}</td><td>${esc(i.ilk)}</td><td>${esc(i.son)}</td><td class="num">${para(i.kazanc)}</td></tr>`)
        .join(''),
    );
  }

  function meslekPaneli(a: Analiz) {
    return tablo(
      'Meslek kodları',
      ['Kod', 'Meslek', 'Gün', 'Pay'],
      a.meslekler.map(m => `<tr><th scope="row" class="num">${esc(m.kod)}</th><td class="sgk-unvan">${esc(meslekAdi(m.kod))}</td><td>${gunHucre(m.gun)}</td><td class="num">${yuzde(m.gun, a.toplamGun).toFixed(1)}%${bar(yuzde(m.gun, a.toplamGun))}</td></tr>`).join(''),
    ) + `<p class="panel__not">Toplam <span class="num">${sayi(a.toplamGun)}</span> gün</p>`;
  }

  function kolPaneli(a: Analiz) {
    return tablo(
      'Sigorta kolu',
      ['Kol', 'Gün', 'Pay'],
      a.kollar.map(k => `<tr><th scope="row">${esc(kolAdi(k.kol))}</th><td>${gunHucre(k.gun)}</td><td class="num">${yuzde(k.gun, a.toplamGun).toFixed(1)}%${bar(yuzde(k.gun, a.toplamGun))}</td></tr>`).join(''),
    );
  }

  function detayPaneli(b: HizmetBelgesi, tumAyGunu: Map<string, number>) {
    const govde = b.satirlar
      .map((r, i) => {
        const ay = tumAyGunu.get(r.donem) ?? r.gun;
        const asiyor = ay > 30 || r.gun > 30;
        return `<tr${asiyor ? ' class="sgk-asan"' : ''}><td class="num">${i + 1}</td><td>${esc(r.kol)}</td><td class="num">${esc(r.isyeriNo || '-')}</td><td class="sgk-unvan">${esc(b.isyeriAdlari[r.isyeriNo] ?? '')}</td><td>${esc(r.sube || '-')}</td><td class="sgk-unvan"><span class="num">${esc(r.meslek)}</span> ${esc(meslekAdi(r.meslek))}</td><td class="num">${esc(r.donem)}${ay > 30 ? ` <span class="chip">ay toplamı ${ay}</span>` : ''}</td><td>${esc(r.belge)}</td><td class="num">${esc(r.giris)}</td><td class="num">${r.gun}</td><td class="num">${esc(r.cikis)}</td><td>${esc(r.cikisKodu)}</td></tr>`;
      })
      .join('');
    return `<div class="sgk-ara"><input class="sgk-ara__giris" type="search" aria-label="Tabloda ara" placeholder="Tabloda ara: işyeri, meslek, dönem..." data-sgk-filtre autocomplete="off"/></div>` +
      tablo('Satır satır hizmet kayıtları', ['#', 'Kol', 'İşyeri no', 'Unvan', 'Ünite', 'Meslek', 'Dönem', 'Belge', 'Giriş', 'Gün', 'Çıkış', 'Çıkış kodu'], govde, 'sgk-detay');
  }

  const SEKMELER: [string, string][] = [['analiz', 'Analiz'], ['isyeri', 'İşyeri'], ['meslek', 'Meslek kodu'], ['kol', 'Sigorta kolu'], ['detay', 'Detay']];

  function kartCiz(k: Kart) {
    const a = analizEt(k.belge, k.otuz);
    const ayGunu = new Map<string, number>();
    for (const r of k.belge.satirlar) ayGunu.set(r.donem, (ayGunu.get(r.donem) ?? 0) + r.gun);
    const kisi = k.belge.kisi;
    const paneller: Record<string, string> = {
      analiz: ozetPaneli(a),
      isyeri: isyeriPaneli(a),
      meslek: meslekPaneli(a),
      kol: kolPaneli(a),
      detay: detayPaneli(k.belge, ayGunu),
    };
    const html = `
    <section class="panel sgk-kart" data-solid data-kart="${k.id}" aria-labelledby="${k.id}-b">
     <div class="panel__head"><h2 id="${k.id}-b">${esc(k.ad)}</h2><div class="sgk-eylem"><label class="tik"><input type="checkbox" data-sgk-otuz ${k.otuz ? 'checked' : ''}/> 360 gün (ay en çok 30)</label><button class="btn btn--quiet btn--kucuk" type="button" data-sgk-csv>CSV indir</button><button class="btn btn--quiet btn--kucuk" type="button" data-sgk-yazdir>Yazdır</button><button class="btn btn--quiet btn--kucuk" type="button" data-sgk-kapat>Kapat</button></div></div>
     <p class="sgk-kisi">${kisi.ad ? `<span>${esc(kisi.ad)}</span>` : ''}${kisi.sicil ? `<span>Sicil <span class="num">${esc(kisi.sicil)}</span></span>` : ''}${kisi.kol ? `<span class="chip">${esc(kisi.kol)}</span>` : ''}${kisi.statu ? `<span>${esc(kisi.statu)}</span>` : ''}</p>
     <dl class="olgular sgk-olgular"><div><dt>Toplam gün</dt><dd class="num">${sayi(a.toplamGun)}</dd></div><div><dt>Süre (360 gün = 1 yıl)</dt><dd>${esc(gunMetni(a.toplamGun))}</dd></div><div><dt>Dönem</dt><dd class="num">${a.ilk ? `${esc(a.ilk)} ile ${esc(a.son)}` : '-'}</dd></div><div><dt>İşyeri</dt><dd class="num">${a.isyerleri.length}</dd></div><div><dt>Meslek kodu</dt><dd class="num">${a.meslekler.length}</dd></div><div><dt>Kayıt</dt><dd class="num">${k.belge.satirlar.length}</dd></div>${a.mahiyetler.map(m => `<div><dt>${esc(m.mahiyet)} hizmet</dt><dd class="num">${sayi(m.gun)} gün</dd></div>`).join('')}</dl>
     <div class="sgk-sekmeler" role="tablist" aria-label="Analiz bölümleri">${SEKMELER.map(([id, ad]) => `<button type="button" role="tab" id="${k.id}-t-${id}" aria-controls="${k.id}-p-${id}" aria-selected="${k.sekme === id}" tabindex="${k.sekme === id ? 0 : -1}" data-sgk-sekme="${id}">${ad}${id === 'detay' ? ` (${k.belge.satirlar.length})` : ''}</button>`).join('')}</div>
     ${SEKMELER.map(([id]) => `<div class="sgk-panel" role="tabpanel" id="${k.id}-p-${id}" aria-labelledby="${k.id}-t-${id}" data-sgk-panel="${id}" ${k.sekme === id ? '' : 'hidden'}>${paneller[id]}</div>`).join('')}
    </section>`;
    return html;
  }

  function yenile(k: Kart) {
    const eski = sonuclar.querySelector<HTMLElement>(`[data-kart="${k.id}"]`);
    const tmp = document.createElement('div');
    tmp.innerHTML = kartCiz(k);
    const yeni = tmp.firstElementChild as HTMLElement;
    hizala(yeni);
    if (eski) eski.replaceWith(yeni);
    else sonuclar.prepend(yeni);
  }

  async function isle(dosyalar: File[]) {
    const an = ++calisma;
    hata.hidden = true;
    const uygun = dosyalar.filter(f => /\.(xml|pdf)$/i.test(f.name));
    if (!uygun.length) {
      hata.hidden = false;
      hata.textContent = 'XML veya PDF uzantılı bir dosya seçin.';
      durum.textContent = 'Dosya işlenemedi.';
      return;
    }
    await meslekYukle();
    const sorunlu: string[] = [];
    let eklenen = 0;
    for (const f of uygun) {
      durum.textContent = `${f.name} okunuyor…`;
      if (f.size > 25 * 1024 * 1024) {
        sorunlu.push(`${f.name}: 25 MB sınırını aşıyor.`);
        continue;
      }
      try {
        let belge: HizmetBelgesi;
        if (/\.pdf$/i.test(f.name)) {
          const { pdfParcalari } = await import('./sgk-pdf');
          const sayfalar = await pdfParcalari(await f.arrayBuffer());
          if (an !== calisma) return;
          belge = hizmetBelgesiPdfParcalarindan(sayfalar);
        } else {
          const metin = await f.text();
          if (an !== calisma) return;
          belge = hizmetBelgesiOku(metin);
        }
        if (!belge.satirlar.length) {
          sorunlu.push(`${f.name}: analiz edilebilecek hizmet satırı bulunamadı. SGK hizmet dökümü XML dosyası veya e-Devlet barkodlu belge PDF’i olduğundan emin olun.`);
          continue;
        }
        const k: Kart = { id: `sgk-k${++sayac}`, ad: f.name, belge, otuz: false, sekme: 'analiz' };
        kartlar.push(k);
        yenile(k);
        eklenen++;
        await new Promise(r => setTimeout(r, 0));
      } catch (e) {
        console.warn('SGK dosyası okunamadı', e);
        sorunlu.push(`${f.name}: dosya okunamadı.`);
      }
    }
    if (an !== calisma) return;
    durum.textContent = eklenen ? `${eklenen} dosya analiz edildi. Veri yalnızca bu sayfada, tarayıcınızın belleğinde tutuluyor.` : 'Dosya işlenemedi.';
    if (sorunlu.length) {
      hata.hidden = false;
      hata.textContent = sorunlu.join(' ');
    }
    if (eklenen) void aracKullanildi();
  }

  function temizle() {
    calisma++;
    kartlar.length = 0;
    sonuclar.replaceChildren();
    dosya.value = '';
    hata.hidden = true;
    durum.textContent = 'Henüz dosya seçilmedi.';
  }

  function indir(ad: string, icerik: string) {
    const url = URL.createObjectURL(new Blob(['﻿', icerik], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = ad;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  sonuclar.addEventListener('click', e => {
    const hedef = e.target as HTMLElement;
    const kartEl = hedef.closest<HTMLElement>('[data-kart]');
    const k = kartlar.find(x => x.id === kartEl?.dataset.kart);
    if (!kartEl || !k) return;
    const sekme = hedef.closest<HTMLElement>('[data-sgk-sekme]');
    if (sekme) {
      k.sekme = sekme.dataset.sgkSekme!;
      kartEl.querySelectorAll<HTMLElement>('[data-sgk-sekme]').forEach(b => {
        const secili = b === sekme;
        b.setAttribute('aria-selected', String(secili));
        b.tabIndex = secili ? 0 : -1;
      });
      kartEl.querySelectorAll<HTMLElement>('[data-sgk-panel]').forEach(p => (p.hidden = p.dataset.sgkPanel !== k.sekme));
    } else if (hedef.closest('[data-sgk-csv]')) {
      indir(k.ad.replace(/\.(xml|pdf)$/i, '') + '_analiz.csv', csvUret(k.belge, meslekAdi));
    } else if (hedef.closest('[data-sgk-yazdir]')) {
      kartEl.querySelectorAll<HTMLElement>('[data-sgk-panel]').forEach(p => (p.hidden = false));
      document.body.dataset.sgkYazdir = k.id;
      kartEl.classList.add('sgk-yazdirilan');
      const geri = () => {
        delete document.body.dataset.sgkYazdir;
        kartEl.classList.remove('sgk-yazdirilan');
        kartEl.querySelectorAll<HTMLElement>('[data-sgk-panel]').forEach(p => (p.hidden = p.dataset.sgkPanel !== k.sekme));
        window.removeEventListener('afterprint', geri);
      };
      window.addEventListener('afterprint', geri);
      window.print();
    } else if (hedef.closest('[data-sgk-kapat]')) {
      kartlar.splice(kartlar.indexOf(k), 1);
      kartEl.remove();
      if (!kartlar.length) durum.textContent = 'Henüz dosya seçilmedi.';
    }
  });

  sonuclar.addEventListener('change', e => {
    const hedef = e.target as HTMLInputElement;
    if (!hedef.matches('[data-sgk-otuz]')) return;
    const k = kartlar.find(x => x.id === hedef.closest<HTMLElement>('[data-kart]')?.dataset.kart);
    if (!k) return;
    k.otuz = hedef.checked;
    yenile(k);
  });

  sonuclar.addEventListener('input', e => {
    const hedef = e.target as HTMLInputElement;
    if (!hedef.matches('[data-sgk-filtre]')) return;
    const aranan = hedef.value.toLocaleLowerCase('tr-TR');
    hedef.closest('[data-sgk-panel]')!.querySelectorAll<HTMLElement>('tbody tr').forEach(tr => {
      tr.hidden = !tr.textContent!.toLocaleLowerCase('tr-TR').includes(aranan);
    });
  });

  // Sekmelerde ok tuşlarıyla gezinme
  sonuclar.addEventListener('keydown', e => {
    const hedef = e.target as HTMLElement;
    if (!hedef.matches('[data-sgk-sekme]') || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const liste = [...hedef.parentElement!.querySelectorAll<HTMLElement>('[data-sgk-sekme]')];
    let i = liste.indexOf(hedef);
    i = e.key === 'Home' ? 0 : e.key === 'End' ? liste.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + liste.length) % liste.length;
    liste[i].focus();
    liste[i].click();
    e.preventDefault();
  });

  dosya.addEventListener('change', () => void isle([...(dosya.files ?? [])]));
  q('temizle').addEventListener('click', temizle);
  const birak = q('birak');
  birak.addEventListener('dragover', e => {
    e.preventDefault();
    birak.classList.add('is-uzerinde');
  });
  birak.addEventListener('dragleave', () => birak.classList.remove('is-uzerinde'));
  birak.addEventListener('drop', e => {
    e.preventDefault();
    birak.classList.remove('is-uzerinde');
    void isle([...(e.dataTransfer?.files ?? [])]);
  });

  // Meslek kodu sözlüğü
  const ara = q<HTMLInputElement>('meslek-ara');
  const liste = q('meslek-liste');
  const bilgi = q('meslek-bilgi');
  const sayim = q('meslek-sayi');
  function meslekAra() {
    const sorgu = ara.value.trim().toLocaleLowerCase('tr-TR');
    const tum = Object.entries(meslekler);
    const bulunan = sorgu ? tum.filter(([k, v]) => k.includes(sorgu) || v.toLocaleLowerCase('tr-TR').includes(sorgu)) : tum;
    const gosterilen = bulunan.slice(0, sorgu ? 300 : 50);
    liste.innerHTML = gosterilen.map(([k, v]) => `<tr><th scope="row" class="num">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
    bilgi.textContent = !tum.length
      ? 'Meslek listesi yüklenemedi.'
      : !bulunan.length
        ? 'Sonuç bulunamadı.'
        : `${sayi(bulunan.length)} sonuç${bulunan.length > gosterilen.length ? `, ilk ${sayi(gosterilen.length)} gösteriliyor. Aramayı daraltın.` : '.'}`;
  }
  const meslekBaslat = () =>
    void meslekYukle().then(() => {
      sayim.textContent = `${sayi(Object.keys(meslekler).length)} kayıt`;
      meslekAra();
    });
  ara.addEventListener('focus', meslekBaslat, { once: true });
  ara.addEventListener('input', () => void meslekYukle().then(meslekAra));
}
