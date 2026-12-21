interface DepremKayit {
  id: string;
  kaynak: string;
  tarih: string;
  enlem: number;
  boylam: number;
  derinlik: number;
  buyukluk: number;
  tip: string;
  yer: string;
  il: string;
  ilce?: string;
}

interface BaslangicVeri {
  guncelleme: string;
  kaynak: string;
  afad: DepremKayit[];
  kandilli: DepremKayit[];
  proj: { ax: number; bx: number; ay: number; by: number };
}

const el = document.querySelector('#dep-baslangic');
if (el) {
  const init = JSON.parse(el.textContent || '{}') as BaslangicVeri;
  const veriHavuzu: Record<'afad' | 'kandilli', DepremKayit[]> = {
    afad: init.afad ?? [],
    kandilli: init.kandilli ?? [],
  };
  let sonGuncelleme = init.guncelleme;
  let aktifKaynak: 'afad' | 'kandilli' = 'afad';
  let aktifSaat = 24;
  let seciliId = new URLSearchParams(location.search).get('id') ?? '';

  const durumEl = document.querySelector<HTMLElement>('[data-dep-durum]')!;
  const guncelEl = document.querySelector<HTMLElement>('[data-dep-guncel]')!;
  const yenileBtn = document.querySelector<HTMLButtonElement>('[data-dep-yenile]')!;
  const otoChk = document.querySelector<HTMLInputElement>('[data-dep-oto]')!;

  const kaynakSel = document.querySelector<HTMLSelectElement>('[data-dep-kaynak]')!;
  const saatSel = document.querySelector<HTMLSelectElement>('[data-dep-saat]')!;
  const minSel = document.querySelector<HTMLSelectElement>('[data-dep-min]')!;
  const siralaSel = document.querySelector<HTMLSelectElement>('[data-dep-sirala]')!;
  const araInput = document.querySelector<HTMLInputElement>('[data-dep-ara]')!;
  const temizleBtn = document.querySelector<HTMLButtonElement>('[data-dep-temizle]')!;

  const enBuyukKart = document.querySelector<HTMLElement>('[data-dep-enbuyuk-kart]')!;
  const enBuyukMag = document.querySelector<HTMLElement>('[data-dep-enbuyuk-mag]')!;
  const enBuyukYer = document.querySelector<HTMLElement>('[data-dep-enbuyuk-yer]')!;
  const enBuyukDetay = document.querySelector<HTMLElement>('[data-dep-enbuyuk-detay]')!;
  const enBuyukOdak = document.querySelector<HTMLButtonElement>('[data-dep-enbuyuk-odak]')!;

  const kpiToplam = document.querySelector<HTMLElement>('[data-dep-kpi-toplam]')!;
  const kpiSure = document.querySelector<HTMLElement>('[data-dep-kpi-sure]')!;
  const kpi3Ust = document.querySelector<HTMLElement>('[data-dep-kpi-3ust]')!;
  const kpi3Oran = document.querySelector<HTMLElement>('[data-dep-kpi-3oran]')!;
  const kpiSon = document.querySelector<HTMLElement>('[data-dep-kpi-son]')!;
  const kpiSonGoreli = document.querySelector<HTMLElement>('[data-dep-kpi-son-goreli]')!;
  const kpiDerinlik = document.querySelector<HTMLElement>('[data-dep-kpi-derinlik]')!;

  const pinGrup = document.querySelector<SVGGElement>('#dep-pinler')!;
  const seciliEl = document.querySelector<HTMLElement>('[data-dep-secili]')!;
  const dagilimEl = document.querySelector<HTMLElement>('[data-dep-dagilim]')!;
  const topIllerEl = document.querySelector<HTMLElement>('[data-dep-top-iller]')!;
  const saatSvg = document.querySelector<SVGSVGElement>('#dep-saat-svg')!;
  const listeOzetEl = document.querySelector<HTMLElement>('[data-dep-liste-ozet]')!;
  const govdeEl = document.querySelector<HTMLElement>('[data-dep-govde]')!;

  const norm = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').trim();
  const magSinif = (m: number) => m >= 4 ? 'm4' : m >= 3 ? 'm3' : m >= 2 ? 'm2' : 'm1';
  const magRenk = (m: number) => m >= 4 ? '#dc2626' : m >= 3 ? '#d97706' : m >= 2 ? '#0284c7' : '#64748b';
  const fmtMag = (m: number) => m.toFixed(1).replace('.', ',');
  const fmtTarih = (iso: string) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const fmtSaat = (iso: string) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const goreliZaman = (iso: string) => {
    const dk = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (dk < 1) return 'az önce';
    if (dk < 60) return `${dk} dk önce`;
    const sa = Math.floor(dk / 60);
    if (sa < 24) return `${sa} saat önce`;
    return `${Math.floor(sa / 24)} gün önce`;
  };
  const svgEl = (tag: string, attrs: Record<string, string>) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  };

  function guncelListe(): DepremKayit[] {
    const ham = veriHavuzu[aktifKaynak] ?? [];
    const esikMs = Date.now() - aktifSaat * 3600 * 1000;
    const minM = Number(minSel.value || '0');
    const q = norm(araInput.value || '');
    const out = ham.filter(d => {
      if (aktifKaynak === 'afad' && new Date(d.tarih).getTime() < esikMs && ham.length > 0) {
        // Build snapshot eskidiyse tamamen boş görünmemesi için snapshot yaşını gözet
        const maxT = new Date(ham[0].tarih).getTime();
        if (maxT > esikMs) return false;
      }
      if (d.buyukluk < minM) return false;
      if (q && !norm(`${d.il} ${d.ilce ?? ''} ${d.yer}`).includes(q)) return false;
      return true;
    });
    const sirala = siralaSel.value;
    if (sirala === 'buyukluk') out.sort((a, b) => b.buyukluk - a.buyukluk || b.tarih.localeCompare(a.tarih));
    else if (sirala === 'derinlik') out.sort((a, b) => a.derinlik - b.derinlik);
    else out.sort((a, b) => b.tarih.localeCompare(a.tarih));
    return out;
  }

  function seciliKartiGuncelle(d: DepremKayit | undefined) {
    seciliEl.replaceChildren();
    if (!d) {
      const p = document.createElement('p');
      p.className = 'dep-secili__bos';
      p.textContent = 'Bir depreme veya ile tıklayarak ayrıntıları ve koordinat bağlantılarını görebilirsiniz.';
      seciliEl.append(p);
      return;
    }
    const row = document.createElement('div');
    row.className = 'dep-secili__satir';
    const info = document.createElement('div');
    const st = document.createElement('strong');
    st.textContent = `${fmtMag(d.buyukluk)} ${d.tip} · ${d.yer}`;
    const p = document.createElement('div');
    p.className = 'dep-muted';
    p.textContent = `${fmtTarih(d.tarih)} TSİ (${goreliZaman(d.tarih)}) · Derinlik ${fmtMag(d.derinlik)} km · ${d.enlem.toFixed(4)}°K, ${d.boylam.toFixed(4)}°D · Kaynak: ${d.kaynak}`;
    info.append(st, p);

    const links = document.createElement('div');
    links.className = 'dep-secili__linkler';
    const osm = document.createElement('a');
    osm.href = `https://www.openstreetmap.org/?mlat=${d.enlem}&mlon=${d.boylam}#map=10/${d.enlem}/${d.boylam}`;
    osm.target = '_blank';
    osm.rel = 'noopener noreferrer';
    osm.textContent = 'OpenStreetMap ↗';
    const gm = document.createElement('a');
    gm.href = `https://www.google.com/maps?q=${d.enlem},${d.boylam}`;
    gm.target = '_blank';
    gm.rel = 'noopener noreferrer';
    gm.textContent = 'Google Haritalar ↗';
    links.append(osm, gm);
    row.append(info, links);
    seciliEl.append(row);
  }

  function ciz() {
    const tumu = veriHavuzu[aktifKaynak] ?? [];
    const liste = guncelListe();

    // Son güncelleme
    guncelEl.textContent = `Güncelleme: ${fmtTarih(sonGuncelleme)} TSİ · ${aktifKaynak === 'afad' ? 'AFAD' : 'Kandilli'}`;

    // En büyük deprem
    const enBuyuk = tumu.reduce<DepremKayit | null>((m, x) => (!m || x.buyukluk > m.buyukluk ? x : m), null);
    if (enBuyuk) {
      enBuyukKart.hidden = false;
      enBuyukMag.textContent = `${fmtMag(enBuyuk.buyukluk)} ${enBuyuk.tip}`;
      enBuyukYer.textContent = enBuyuk.yer;
      enBuyukDetay.textContent = `${fmtTarih(enBuyuk.tarih)} TSİ (${goreliZaman(enBuyuk.tarih)}) · Derinlik ${fmtMag(enBuyuk.derinlik)} km`;
      enBuyukOdak.onclick = () => {
        seciliId = enBuyuk.id;
        ciz();
        document.querySelector('#dep-svg')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
    } else {
      enBuyukKart.hidden = true;
    }

    // KPI'lar
    kpiToplam.textContent = liste.length.toLocaleString('tr-TR');
    kpiSure.textContent = aktifKaynak === 'afad' ? `son ${aktifSaat} saat` : 'son 300 kayıt';
    const ucUst = liste.filter(d => d.buyukluk >= 3).length;
    kpi3Ust.textContent = ucUst.toLocaleString('tr-TR');
    kpi3Oran.textContent = liste.length ? `%${((ucUst / liste.length) * 100).toFixed(1).replace('.', ',')} oranında` : '%0';
    const enYeni = [...liste].sort((a, b) => b.tarih.localeCompare(a.tarih))[0];
    kpiSon.textContent = enYeni ? fmtSaat(enYeni.tarih) : '—';
    kpiSonGoreli.textContent = enYeni ? goreliZaman(enYeni.tarih) : 'kayıt yok';
    const ortDer = liste.length ? liste.reduce((s, d) => s + d.derinlik, 0) / liste.length : 0;
    kpiDerinlik.textContent = liste.length ? fmtMag(ortDer) : '—';

    // Büyüklük dağılımı
    const gruplar = [
      ['4,0 ve üzeri', liste.filter(d => d.buyukluk >= 4).length, '#dc2626'],
      ['3,0 – 3,9', liste.filter(d => d.buyukluk >= 3 && d.buyukluk < 4).length, '#d97706'],
      ['2,0 – 2,9', liste.filter(d => d.buyukluk >= 2 && d.buyukluk < 3).length, '#0284c7'],
      ['2,0 altı', liste.filter(d => d.buyukluk < 2).length, '#64748b'],
    ] as const;
    const maxG = Math.max(1, ...gruplar.map(g => g[1]));
    dagilimEl.replaceChildren();
    for (const [ad, adet, renk] of gruplar) {
      const row = document.createElement('div');
      row.className = 'dep-bar-row';
      const lbl = document.createElement('span');
      lbl.textContent = ad;
      const track = document.createElement('div');
      track.className = 'dep-bar-track';
      const fill = document.createElement('div');
      fill.className = 'dep-bar-fill';
      fill.style.width = `${(adet / maxG) * 100}%`;
      fill.style.background = renk;
      track.append(fill);
      const val = document.createElement('strong');
      val.className = 'num';
      val.style.textAlign = 'right';
      val.textContent = String(adet);
      row.append(lbl, track, val);
      dagilimEl.append(row);
    }

    // En hareketli iller (tüm havuz üzerinden)
    const ilSayac = new Map<string, number>();
    for (const d of tumu) {
      const il = (d.il || '').trim();
      if (!il) continue;
      ilSayac.set(il, (ilSayac.get(il) ?? 0) + 1);
    }
    const top5 = [...ilSayac.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const aktifQ = norm(araInput.value || '');
    topIllerEl.replaceChildren();
    for (const [il, adet] of top5) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dep-il-chip';
      btn.setAttribute('aria-pressed', String(aktifQ === norm(il)));
      const nm = document.createElement('span');
      nm.textContent = il;
      const st = document.createElement('strong');
      st.textContent = String(adet);
      btn.append(nm, st);
      btn.onclick = () => {
        araInput.value = aktifQ === norm(il) ? '' : il;
        ciz();
      };
      topIllerEl.append(btn);
    }

    // Saatlik grafik (24 saatlik dilimler)
    const simdi = tumu[0] ? Math.max(Date.now(), new Date(tumu[0].tarih).getTime()) : Date.now();
    const kovalar = Array.from({ length: 24 }, () => ({ adet: 0, maxM: 0 }));
    for (const d of liste) {
      const saatFark = Math.floor((simdi - new Date(d.tarih).getTime()) / 3600000);
      if (saatFark >= 0 && saatFark < 24) {
        const idx = 23 - saatFark;
        kovalar[idx].adet++;
        if (d.buyukluk > kovalar[idx].maxM) kovalar[idx].maxM = d.buyukluk;
      }
    }
    const maxK = Math.max(1, ...kovalar.map(k => k.adet));
    saatSvg.replaceChildren();
    kovalar.forEach((k, i) => {
      const h = Math.max(k.adet > 0 ? 4 : 1, Math.round((k.adet / maxK) * 82));
      const rect = svgEl('rect', {
        x: String(6 + i * 14.5),
        y: String(92 - h),
        width: '11',
        height: String(h),
        rx: '2',
        fill: k.adet > 0 ? magRenk(k.maxM) : '#94a3b844',
      });
      const t = svgEl('title', {});
      t.textContent = `${23 - i} saat önce: ${k.adet} deprem`;
      rect.append(t);
      saatSvg.append(rect);
    });
    const tSol = svgEl('text', { x: '6', y: '106', 'font-size': '10', fill: 'currentColor', opacity: '0.65' });
    tSol.textContent = '24s önce';
    const tSag = svgEl('text', { x: '354', y: '106', 'font-size': '10', fill: 'currentColor', opacity: '0.65', 'text-anchor': 'end' });
    tSag.textContent = 'Şimdi';
    saatSvg.append(tSol, tSag);

    // Harita pinleri (büyükler üstte kalsın)
    pinGrup.replaceChildren();
    const { ax, bx, ay, by } = init.proj;
    const haritaSirali = [...liste].sort((a, b) => a.buyukluk - b.buyukluk);
    for (const d of haritaSirali) {
      const cx = ax * d.boylam + bx;
      const cy = ay * d.enlem + by;
      if (cx < -10 || cx > 1446 || cy < -10 || cy > 639) continue;
      const r = d.buyukluk >= 5 ? 16 : d.buyukluk >= 4 ? 12 : d.buyukluk >= 3 ? 9 : d.buyukluk >= 2 ? 6.5 : 4.5;
      const c = svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: String(r),
        fill: magRenk(d.buyukluk),
        'fill-opacity': d.id === seciliId ? '0.95' : '0.78',
        class: d.id === seciliId ? 'dep-pin dep-pin--secili' : 'dep-pin',
      });
      const ttl = svgEl('title', {});
      ttl.textContent = `${fmtMag(d.buyukluk)} ${d.tip} · ${d.yer} (${fmtTarih(d.tarih)})`;
      c.append(ttl);
      c.addEventListener('click', () => {
        seciliId = d.id;
        ciz();
      });
      pinGrup.append(c);
    }

    // Seçili deprem
    const secili = liste.find(x => x.id === seciliId) ?? tumu.find(x => x.id === seciliId);
    seciliKartiGuncelle(secili);

    // Tablo
    listeOzetEl.textContent = `${liste.length} kayıt gösteriliyor · satıra tıklayınca haritada işaretlenir`;
    govdeEl.replaceChildren();
    if (!liste.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = 'Seçili filtrelerle eşleşen deprem kaydı bulunamadı.';
      tr.append(td);
      govdeEl.append(tr);
      return;
    }
    for (const d of liste.slice(0, 200)) {
      const tr = document.createElement('tr');
      tr.dataset.id = d.id;
      if (d.id === seciliId) tr.dataset.secili = '1';
      tr.addEventListener('click', () => {
        seciliId = d.id;
        ciz();
      });

      const tdT = document.createElement('td');
      tdT.textContent = fmtTarih(d.tarih);
      const sp = document.createElement('span');
      sp.className = 'dep-goreli';
      sp.textContent = goreliZaman(d.tarih);
      tdT.append(sp);

      const tdM = document.createElement('td');
      tdM.className = 'num';
      const pill = document.createElement('span');
      pill.className = `dep-mag-pill dep-mag-pill--${magSinif(d.buyukluk)}`;
      pill.textContent = `${fmtMag(d.buyukluk)} ${d.tip}`;
      tdM.append(pill);

      const tdY = document.createElement('td');
      const stY = document.createElement('strong');
      stY.textContent = d.yer;
      tdY.append(stY);
      if (d.il && !norm(d.yer).includes(norm(d.il))) {
        const spIl = document.createElement('span');
        spIl.className = 'dep-goreli';
        spIl.textContent = d.il;
        tdY.append(spIl);
      }

      const tdD = document.createElement('td');
      tdD.className = 'num';
      tdD.textContent = `${fmtMag(d.derinlik)} km`;

      const tdH = document.createElement('td');
      const lnk = document.createElement('a');
      lnk.href = `https://www.openstreetmap.org/?mlat=${d.enlem}&mlon=${d.boylam}#map=10/${d.enlem}/${d.boylam}`;
      lnk.target = '_blank';
      lnk.rel = 'noopener noreferrer';
      lnk.textContent = 'Harita ↗';
      lnk.addEventListener('click', e => e.stopPropagation());
      tdH.append(lnk);

      tr.append(tdT, tdM, tdY, tdD, tdH);
      govdeEl.append(tr);
    }
  }

  async function canliCek() {
    durumEl.textContent = 'Güncelleniyor…';
    delete durumEl.dataset.durum;
    try {
      const r = await fetch(`/_657-servis/api/deprem?kaynak=${aktifKaynak}&saat=${aktifSaat}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = (await r.json()) as { kaynak: string; guncelleme: string; kayitlar: DepremKayit[] };
      if (data.kayitlar?.length) {
        const hedef = data.kaynak === 'Kandilli' ? 'kandilli' : 'afad';
        veriHavuzu[hedef] = data.kayitlar;
        if (aktifKaynak !== hedef) aktifKaynak = hedef;
        kaynakSel.value = aktifKaynak;
        sonGuncelleme = data.guncelleme || new Date().toISOString();
        durumEl.textContent = `Canlı · ${data.kaynak}`;
        ciz();
        return;
      }
      throw new Error('Boş liste');
    } catch {
      durumEl.dataset.durum = 'hata';
      durumEl.textContent = 'Kayıtlı anlık görüntü';
      ciz();
    }
  }

  // Haritada il tıklanınca filtrele
  document.querySelectorAll<SVGPathElement>('.dep-il').forEach(p => {
    p.addEventListener('click', () => {
      const ad = p.dataset.ilAd || '';
      araInput.value = norm(araInput.value) === norm(ad) ? '' : ad;
      ciz();
    });
  });

  kaynakSel.addEventListener('change', () => {
    aktifKaynak = kaynakSel.value === 'kandilli' ? 'kandilli' : 'afad';
    saatSel.disabled = aktifKaynak === 'kandilli';
    ciz();
    canliCek();
  });
  saatSel.addEventListener('change', () => {
    aktifSaat = Number(saatSel.value || '24');
    ciz();
    canliCek();
  });
  minSel.addEventListener('change', ciz);
  siralaSel.addEventListener('change', ciz);
  araInput.addEventListener('input', ciz);
  temizleBtn.addEventListener('click', () => {
    minSel.value = '0';
    siralaSel.value = 'tarih';
    araInput.value = '';
    seciliId = '';
    ciz();
  });
  yenileBtn.addEventListener('click', canliCek);

  ciz();
  canliCek();
  window.setInterval(() => {
    if (otoChk.checked && !document.hidden) canliCek();
  }, 60000);
}
