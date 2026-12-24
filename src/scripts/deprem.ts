import { seciliIlKaydet } from '../lib/secili-il';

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

interface BirlesikKayit extends DepremKayit {
  eslesen: { afad?: DepremKayit; kandilli?: DepremKayit };
  ayniBuyukluk: boolean;
  digerKaynak?: DepremKayit;
}

type KaynakModu = 'birlesik' | 'afad' | 'kandilli';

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
  let aktifKaynak: KaynakModu = 'birlesik';
  let aktifSaat = 24;
  let seciliId = new URLSearchParams(location.search).get('id') ?? '';
  let aktifSayfa = 1;
  let sayfaBoyu = 25;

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
  const pagerOzetEl = document.querySelector<HTMLElement>('[data-dep-pager-ozet]')!;
  const pagerEl = document.querySelector<HTMLElement>('[data-dep-pager]')!;
  const sayfaBoyuSel = document.querySelector<HTMLSelectElement>('[data-dep-sayfa-boyu]')!;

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

  const haritaWrap = document.querySelector<HTMLElement>('[data-dep-harita-wrap]')!;
  const depSvg = document.querySelector<SVGSVGElement>('#dep-svg')!;
  const zoomInBtn = document.querySelector<HTMLButtonElement>('[data-dep-zoom-in]')!;
  const zoomOutBtn = document.querySelector<HTMLButtonElement>('[data-dep-zoom-out]')!;
  const zoomResetBtn = document.querySelector<HTMLButtonElement>('[data-dep-zoom-reset]')!;
  const pinGrup = document.querySelector<SVGGElement>('#dep-pinler')!;
  const seciliEl = document.querySelector<HTMLElement>('[data-dep-secili]')!;
  const dagilimEl = document.querySelector<HTMLElement>('[data-dep-dagilim]')!;
  const topIllerEl = document.querySelector<HTMLElement>('[data-dep-top-iller]')!;
  const saatSvg = document.querySelector<SVGSVGElement>('#dep-saat-svg')!;
  const listeOzetEl = document.querySelector<HTMLElement>('[data-dep-liste-ozet]')!;
  const govdeEl = document.querySelector<HTMLElement>('[data-dep-govde]')!;

  // Harita zoom & pan durumu
  const vbParcalar = (depSvg.getAttribute('viewBox') || '0 0 1436 629').trim().split(/\s+/).map(Number);
  const vbTaban = {
    x: vbParcalar[0] || 0,
    y: vbParcalar[1] || 0,
    w: vbParcalar[2] || 1436,
    h: vbParcalar[3] || 629,
  };
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 8;
  let haritaZoom = 1;
  let vb = { ...vbTaban };
  let suruklemeTikIptal = false;

  function pinOlcekUygula() {
    const olcek = 1 / Math.pow(haritaZoom, 0.52);
    pinGrup.querySelectorAll<SVGCircleElement>('.dep-pin').forEach(c => {
      const tabanR = Number(c.dataset.baseR || c.getAttribute('r') || '6');
      c.setAttribute('r', (tabanR * olcek).toFixed(2));
    });
  }

  function haritaGorunumUygula() {
    haritaZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, haritaZoom));
    vb.w = vbTaban.w / haritaZoom;
    vb.h = vbTaban.h / haritaZoom;
    vb.x = Math.min(vbTaban.x + vbTaban.w - vb.w, Math.max(vbTaban.x, vb.x));
    vb.y = Math.min(vbTaban.y + vbTaban.h - vb.h, Math.max(vbTaban.y, vb.y));
    depSvg.setAttribute('viewBox', `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);

    const yakin = haritaZoom > 1.001;
    if (yakin) haritaWrap.dataset.zoomed = '1';
    else delete haritaWrap.dataset.zoomed;

    const metin = haritaZoom >= 2 || Math.abs(haritaZoom - Math.round(haritaZoom)) < 0.05
      ? `${Math.round(haritaZoom * 10) / 10}×`.replace('.', ',')
      : `${haritaZoom.toFixed(1).replace('.', ',')}×`;
    zoomResetBtn.textContent = metin;
    zoomResetBtn.disabled = !yakin;
    zoomOutBtn.disabled = !yakin;
    zoomInBtn.disabled = haritaZoom >= MAX_ZOOM - 0.001;
    pinOlcekUygula();
  }

  function zoomAyarla(yeniZoom: number, clientX?: number, clientY?: number) {
    const hedef = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, yeniZoom));
    const rect = depSvg.getBoundingClientRect();
    let fx = 0.5;
    let fy = 0.5;
    if (clientX !== undefined && clientY !== undefined && rect.width > 0 && rect.height > 0) {
      fx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      fy = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    }
    const odakX = vb.x + fx * vb.w;
    const odakY = vb.y + fy * vb.h;
    haritaZoom = hedef;
    const yeniW = vbTaban.w / haritaZoom;
    const yeniH = vbTaban.h / haritaZoom;
    vb.x = odakX - fx * yeniW;
    vb.y = odakY - fy * yeniH;
    haritaGorunumUygula();
  }

  function noktayaOdaklan(enlem: number, boylam: number, minZoom = 2.5) {
    const { ax, bx, ay, by } = init.proj;
    const cx = ax * boylam + bx;
    const cy = ay * enlem + by;
    haritaZoom = Math.min(MAX_ZOOM, Math.max(haritaZoom, minZoom));
    vb.w = vbTaban.w / haritaZoom;
    vb.h = vbTaban.h / haritaZoom;
    vb.x = cx - vb.w / 2;
    vb.y = cy - vb.h / 2;
    haritaGorunumUygula();
  }

  const norm = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').trim();
  const magSinif = (m: number) => m >= 4 ? 'm4' : m >= 3 ? 'm3' : m >= 2 ? 'm2' : 'm1';
  const magRenk = (m: number) => m >= 4 ? '#dc2626' : m >= 3 ? '#d97706' : m >= 2 ? '#65a30d' : '#737373';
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

  function mesafeKm(a: DepremKayit, b: DepremKayit): number {
    const rad = Math.PI / 180;
    const p1 = a.enlem * rad;
    const p2 = b.enlem * rad;
    const dp = (b.enlem - a.enlem) * rad;
    const dl = (b.boylam - a.boylam) * rad;
    const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function esitleBirlestir(afadList: DepremKayit[], kandilliList: DepremKayit[]): BirlesikKayit[] {
    const aMs = afadList.map(x => new Date(x.tarih).getTime());
    const kMs = kandilliList.map(x => new Date(x.tarih).getTime());
    const kullanilanK = new Set<number>();
    const sonuc: BirlesikKayit[] = [];

    for (let i = 0; i < afadList.length; i++) {
      const a = afadList[i];
      const ta = aMs[i];
      let enIyi: { j: number; skor: number; k: DepremKayit } | null = null;
      for (let j = 0; j < kandilliList.length; j++) {
        if (kullanilanK.has(j)) continue;
        const dt = Math.abs(ta - kMs[j]) / 1000;
        if (dt > 15) continue;
        const dist = mesafeKm(a, kandilliList[j]);
        if (dist > 45) continue;
        const skor = dt * 3 + dist;
        if (!enIyi || skor < enIyi.skor) {
          enIyi = { j, skor, k: kandilliList[j] };
        }
      }
      if (enIyi) {
        kullanilanK.add(enIyi.j);
        const k = enIyi.k;
        const aYuvar = Number(a.buyukluk.toFixed(1));
        const kYuvar = Number(k.buyukluk.toFixed(1));
        const ayni = aYuvar === kYuvar;
        const dusuk = aYuvar <= kYuvar ? a : k;
        const diger = aYuvar <= kYuvar ? k : a;
        sonuc.push({
          ...a,
          buyukluk: dusuk.buyukluk,
          tip: dusuk.tip,
          kaynak: dusuk.kaynak,
          eslesen: { afad: a, kandilli: k },
          ayniBuyukluk: ayni,
          digerKaynak: ayni ? undefined : diger,
        });
      } else {
        sonuc.push({
          ...a,
          eslesen: { afad: a },
          ayniBuyukluk: false,
        });
      }
    }

    for (let j = 0; j < kandilliList.length; j++) {
      if (kullanilanK.has(j)) continue;
      const k = kandilliList[j];
      sonuc.push({
        ...k,
        eslesen: { kandilli: k },
        ayniBuyukluk: false,
      });
    }

    sonuc.sort((x, y) => y.tarih.localeCompare(x.tarih));
    return sonuc;
  }

  function saatFiltrele(ham: DepremKayit[], esikMs: number): DepremKayit[] {
    if (!ham.length) return [];
    const maxT = Math.max(...ham.map(x => new Date(x.tarih).getTime()));
    if (maxT <= esikMs) return ham;
    return ham.filter(d => new Date(d.tarih).getTime() >= esikMs);
  }

  function kaynakHavuzu(esikMs?: number): BirlesikKayit[] {
    const af = esikMs ? saatFiltrele(veriHavuzu.afad ?? [], esikMs) : (veriHavuzu.afad ?? []);
    const ka = esikMs ? saatFiltrele(veriHavuzu.kandilli ?? [], esikMs) : (veriHavuzu.kandilli ?? []);
    if (aktifKaynak === 'afad') {
      return af.map(x => ({ ...x, eslesen: { afad: x }, ayniBuyukluk: false }));
    }
    if (aktifKaynak === 'kandilli') {
      return (veriHavuzu.kandilli ?? []).map(x => ({ ...x, eslesen: { kandilli: x }, ayniBuyukluk: false }));
    }
    return esitleBirlestir(af, ka);
  }

  function guncelListe(havuz?: BirlesikKayit[]): BirlesikKayit[] {
    const esikMs = Date.now() - aktifSaat * 3600 * 1000;
    const temel = havuz ?? kaynakHavuzu(esikMs);
    const minM = Number(minSel.value || '0');
    const q = norm(araInput.value || '');
    const out = temel.filter(d => {
      if (d.buyukluk < minM) return false;
      if (q) {
        const aramaMetni = `${d.il} ${d.ilce ?? ''} ${d.yer} ${d.eslesen.kandilli?.yer ?? ''} ${d.eslesen.afad?.yer ?? ''}`;
        if (!norm(aramaMetni).includes(q)) return false;
      }
      return true;
    });
    const sirala = siralaSel.value;
    if (sirala === 'buyukluk') out.sort((a, b) => b.buyukluk - a.buyukluk || b.tarih.localeCompare(a.tarih));
    else if (sirala === 'derinlik') out.sort((a, b) => a.derinlik - b.derinlik);
    else out.sort((a, b) => b.tarih.localeCompare(a.tarih));
    return out;
  }

  function kaynakEtiketiOlustur(kaynakAdi: string): HTMLSpanElement {
    const sp = document.createElement('span');
    const afadMi = kaynakAdi.toLocaleLowerCase('tr-TR').includes('afad');
    sp.className = `dep-kaynak-etiket dep-kaynak-etiket--${afadMi ? 'afad' : 'kandilli'}`;
    sp.textContent = afadMi ? 'AFAD' : 'Kandilli';
    return sp;
  }

  function seciliKartiGuncelle(d: BirlesikKayit | undefined) {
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
    p.textContent = `${fmtTarih(d.tarih)} TSİ (${goreliZaman(d.tarih)}) · Derinlik ${fmtMag(d.derinlik)} km · ${d.enlem.toFixed(4)}°K, ${d.boylam.toFixed(4)}°D`;
    info.append(st, p);

    const kaynaklarDiv = document.createElement('div');
    kaynaklarDiv.className = 'dep-secili__kaynaklar';
    if (d.eslesen.afad) {
      const a = d.eslesen.afad;
      const sat = document.createElement('div');
      sat.textContent = `AFAD: ${fmtMag(a.buyukluk)} ${a.tip} · ${fmtMag(a.derinlik)} km · ${a.yer}`;
      kaynaklarDiv.append(sat);
    }
    if (d.eslesen.kandilli) {
      const k = d.eslesen.kandilli;
      const sat = document.createElement('div');
      sat.textContent = `Kandilli: ${fmtMag(k.buyukluk)} ${k.tip} · ${fmtMag(k.derinlik)} km · ${k.yer}`;
      kaynaklarDiv.append(sat);
    }
    info.append(kaynaklarDiv);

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
    const kaldirBtn = document.createElement('button');
    kaldirBtn.type = 'button';
    kaldirBtn.className = 'btn btn--quiet btn--kucuk';
    kaldirBtn.textContent = 'Seçimi sıfırla';
    kaldirBtn.addEventListener('click', () => {
      seciliId = '';
      haritaZoom = 1;
      vb = { ...vbTaban };
      haritaGorunumUygula();
      ciz();
    });
    links.append(kaldirBtn);
    row.append(info, links);
    seciliEl.append(row);
  }

  function ciz() {
    const esikMs = Date.now() - aktifSaat * 3600 * 1000;
    const tumu = kaynakHavuzu(esikMs);
    const liste = guncelListe(tumu);

    // Son güncelleme
    const kaynakLabel = aktifKaynak === 'birlesik' ? 'AFAD + Kandilli' : aktifKaynak === 'afad' ? 'AFAD' : 'Kandilli';
    guncelEl.textContent = `Güncelleme: ${fmtTarih(sonGuncelleme)} TSİ · ${kaynakLabel}`;

    // En büyük deprem
    const enBuyuk = tumu.reduce<BirlesikKayit | null>((m, x) => (!m || x.buyukluk > m.buyukluk ? x : m), null);
    if (enBuyuk) {
      enBuyukKart.hidden = false;
      enBuyukMag.textContent = `${fmtMag(enBuyuk.buyukluk)} ${enBuyuk.tip}`;
      enBuyukYer.textContent = enBuyuk.yer;
      enBuyukDetay.textContent = `${fmtTarih(enBuyuk.tarih)} TSİ (${goreliZaman(enBuyuk.tarih)}) · Derinlik ${fmtMag(enBuyuk.derinlik)} km`;
      enBuyukOdak.onclick = () => {
        seciliId = enBuyuk.id;
        ciz();
        noktayaOdaklan(enBuyuk.enlem, enBuyuk.boylam, 2.5);
        depSvg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
    } else {
      enBuyukKart.hidden = true;
    }

    // KPI'lar
    kpiToplam.textContent = liste.length.toLocaleString('tr-TR');
    kpiSure.textContent = aktifKaynak === 'kandilli'
      ? 'son 300 kayıt'
      : aktifKaynak === 'birlesik'
        ? `son ${aktifSaat} saat · birleşik`
        : `son ${aktifSaat} saat`;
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
      ['2,0 – 2,9', liste.filter(d => d.buyukluk >= 2 && d.buyukluk < 3).length, '#65a30d'],
      ['2,0 altı', liste.filter(d => d.buyukluk < 2).length, '#737373'],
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

    // En hareketli iller (tüm havuz üzerinden, Türkçe normalize ile tekilleştirilmiş)
    const ilSayac = new Map<string, { ad: string; adet: number }>();
    for (const d of tumu) {
      const hamIl = (d.il || '').trim();
      if (!hamIl) continue;
      const key = norm(hamIl);
      const mevcut = ilSayac.get(key);
      if (mevcut) {
        mevcut.adet++;
        // AFAD'ın düzgün büyük/küçük harfli yazımını tercih et (ör. VAN yerine Van)
        if (hamIl !== hamIl.toLocaleUpperCase('tr-TR') && mevcut.ad === mevcut.ad.toLocaleUpperCase('tr-TR')) {
          mevcut.ad = hamIl;
        }
      } else {
        ilSayac.set(key, { ad: hamIl, adet: 1 });
      }
    }
    const top5 = [...ilSayac.values()].sort((a, b) => b.adet - a.adet).slice(0, 5);
    const aktifQ = norm(araInput.value || '');
    topIllerEl.replaceChildren();
    for (const { ad: il, adet } of top5) {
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
        const yeniDeger = aktifQ === norm(il) ? '' : il;
        araInput.value = yeniDeger;
        if (yeniDeger) seciliIlKaydet(yeniDeger);
        aktifSayfa = 1;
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
        fill: k.adet > 0 ? magRenk(k.maxM) : '#a3a3a344',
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
    const pinOlcek = 1 / Math.pow(haritaZoom, 0.52);
    const haritaSirali = [...liste].sort((a, b) => a.buyukluk - b.buyukluk);
    for (const d of haritaSirali) {
      const cx = ax * d.boylam + bx;
      const cy = ay * d.enlem + by;
      if (cx < vbTaban.x - 10 || cx > vbTaban.x + vbTaban.w + 10 || cy < vbTaban.y - 10 || cy > vbTaban.y + vbTaban.h + 10) continue;
      const tabanR = d.buyukluk >= 5 ? 16 : d.buyukluk >= 4 ? 12 : d.buyukluk >= 3 ? 9 : d.buyukluk >= 2 ? 6.5 : 4.5;
      const c = svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: (tabanR * pinOlcek).toFixed(2),
        'data-base-r': String(tabanR),
        fill: magRenk(d.buyukluk),
        'fill-opacity': d.id === seciliId ? '0.95' : '0.78',
        class: d.id === seciliId ? 'dep-pin dep-pin--secili' : 'dep-pin',
      });
      const ttl = svgEl('title', {});
      ttl.textContent = `${fmtMag(d.buyukluk)} ${d.tip} · ${d.yer} (${fmtTarih(d.tarih)})`;
      c.append(ttl);
      c.addEventListener('click', () => {
        if (suruklemeTikIptal) return;
        seciliId = d.id;
        ciz();
      });
      pinGrup.append(c);
    }

    // Seçili deprem
    const secili = liste.find(x => x.id === seciliId) ?? tumu.find(x => x.id === seciliId);
    seciliKartiGuncelle(secili);

    // Tablo ve sayfalama (pager)
    const toplam = liste.length;
    const toplamSayfa = Math.max(1, Math.ceil(toplam / sayfaBoyu));
    if (aktifSayfa > toplamSayfa) aktifSayfa = toplamSayfa;
    if (aktifSayfa < 1) aktifSayfa = 1;
    const basIndex = (aktifSayfa - 1) * sayfaBoyu;
    const dilim = liste.slice(basIndex, basIndex + sayfaBoyu);

    listeOzetEl.textContent = toplam
      ? `${toplam} kayıt · sayfa ${aktifSayfa}/${toplamSayfa} · satıra tıklayınca haritada işaretlenir`
      : '0 kayıt';
    govdeEl.replaceChildren();
    pagerEl.replaceChildren();

    if (!toplam) {
      pagerOzetEl.textContent = 'Gösterilecek kayıt yok';
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = 'Seçili filtrelerle eşleşen deprem kaydı bulunamadı.';
      tr.append(td);
      govdeEl.append(tr);
      return;
    }

    pagerOzetEl.textContent = `${basIndex + 1}–${basIndex + dilim.length} / ${toplam} kayıt`;
    const sayfaDegistir = (yeni: number) => {
      aktifSayfa = Math.min(toplamSayfa, Math.max(1, yeni));
      ciz();
      document.querySelector('#dep-liste-baslik')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const butonEkle = (etiket: string, sayfaNo: number, secenek: { aktif?: boolean; pasif?: boolean; aria?: string } = {}) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dep-sayfa-btn';
      b.textContent = etiket;
      if (secenek.aria) b.setAttribute('aria-label', secenek.aria);
      if (secenek.aktif) b.setAttribute('aria-current', 'page');
      if (secenek.pasif) b.disabled = true;
      else b.addEventListener('click', () => sayfaDegistir(sayfaNo));
      pagerEl.append(b);
    };
    const noktaEkle = () => {
      const s = document.createElement('span');
      s.className = 'dep-sayfa-nokta';
      s.textContent = '…';
      s.setAttribute('aria-hidden', 'true');
      pagerEl.append(s);
    };

    if (toplamSayfa > 1) {
      butonEkle('« Önceki', aktifSayfa - 1, { pasif: aktifSayfa <= 1, aria: 'Önceki sayfa' });
      const numaralar = new Set<number>([1, toplamSayfa]);
      for (let i = aktifSayfa - 1; i <= aktifSayfa + 1; i++) {
        if (i >= 1 && i <= toplamSayfa) numaralar.add(i);
      }
      const siraliSayfalar = [...numaralar].sort((a, b) => a - b);
      let sonNo = 0;
      for (const no of siraliSayfalar) {
        if (sonNo && no - sonNo > 1) noktaEkle();
        butonEkle(String(no), no, { aktif: no === aktifSayfa, aria: `${no}. sayfa` });
        sonNo = no;
      }
      butonEkle('Sonraki »', aktifSayfa + 1, { pasif: aktifSayfa >= toplamSayfa, aria: 'Sonraki sayfa' });
    }

    const gunFormatter = new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    });
    const gunAnahtarFormatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    let oncekiGun = '';
    const tarihSirali = siralaSel.value === 'tarih';

    for (const d of dilim) {
      if (tarihSirali) {
        const gKey = gunAnahtarFormatter.format(new Date(d.tarih));
        if (gKey !== oncekiGun) {
          oncekiGun = gKey;
          const gTr = document.createElement('tr');
          gTr.className = 'dep-gun-satir';
          const gTd = document.createElement('td');
          gTd.colSpan = 5;
          gTd.textContent = gunFormatter.format(new Date(d.tarih));
          gTr.append(gTd);
          govdeEl.append(gTr);
        }
      }

      const tr = document.createElement('tr');
      tr.dataset.id = d.id;
      if (d.id === seciliId) tr.dataset.secili = '1';
      tr.addEventListener('click', () => {
        seciliId = d.id;
        ciz();
      });

      const tdT = document.createElement('td');
      tdT.className = 'dep-saat-hucre';
      const stSaat = document.createElement('span');
      stSaat.className = 'dep-saat-ana';
      stSaat.textContent = tarihSirali ? fmtSaat(d.tarih) : fmtTarih(d.tarih);
      const sp = document.createElement('span');
      sp.className = 'dep-goreli';
      sp.textContent = goreliZaman(d.tarih);
      tdT.append(stSaat, sp);

      const tdM = document.createElement('td');
      tdM.className = 'dep-mag-hucre';
      const satir = document.createElement('div');
      satir.className = 'dep-mag-satir';
      const pill = document.createElement('span');
      pill.className = `dep-mag-pill dep-mag-pill--${magSinif(d.buyukluk)}`;
      const magVal = document.createElement('span');
      magVal.textContent = fmtMag(d.buyukluk);
      const magTip = document.createElement('span');
      magTip.className = 'dep-mag-tip';
      magTip.textContent = d.tip;
      pill.append(magVal, magTip);
      satir.append(pill);

      if (d.eslesen.afad && d.eslesen.kandilli) {
        if (d.ayniBuyukluk) {
          satir.append(kaynakEtiketiOlustur('AFAD'), kaynakEtiketiOlustur('Kandilli'));
        } else if (d.digerKaynak) {
          satir.append(kaynakEtiketiOlustur(d.kaynak));
          const alt = document.createElement('span');
          alt.className = 'dep-alt-kaynak';
          const altAd = d.digerKaynak.kaynak === 'AFAD' ? 'AFAD' : 'Kandilli';
          const altLbl = document.createTextNode(`${altAd}: `);
          const altStrong = document.createElement('strong');
          altStrong.textContent = fmtMag(d.digerKaynak.buyukluk);
          const altTip = document.createTextNode(` ${d.digerKaynak.tip}`);
          alt.append(altLbl, altStrong, altTip);
          satir.append(alt);
        }
      } else {
        satir.append(kaynakEtiketiOlustur(d.kaynak));
      }
      tdM.append(satir);

      const tdY = document.createElement('td');
      const stY = document.createElement('strong');
      stY.className = 'dep-yer-ana';
      stY.textContent = d.yer;
      tdY.append(stY);
      if (d.il && !norm(d.yer).includes(norm(d.il))) {
        const spIl = document.createElement('span');
        spIl.className = 'dep-goreli';
        spIl.textContent = d.il;
        tdY.append(spIl);
      } else if (d.ilce && !norm(d.yer).includes(norm(d.ilce))) {
        const spIlce = document.createElement('span');
        spIlce.className = 'dep-goreli';
        spIlce.textContent = `${d.ilce}, ${d.il}`;
        tdY.append(spIlce);
      }

      const tdD = document.createElement('td');
      tdD.className = 'dep-der-hucre';
      tdD.textContent = `${fmtMag(d.derinlik)} km`;

      const tdH = document.createElement('td');
      tdH.className = 'dep-harita-hucre';
      const lnk = document.createElement('a');
      lnk.className = 'dep-harita-btn';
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

  async function tekKaynakCek(k: 'afad' | 'kandilli'): Promise<boolean> {
    const urls = [
      `/_657-servis/veri/api/deprem?kaynak=${k}&saat=${aktifSaat}`,
      `/_657-servis/api/deprem?kaynak=${k}&saat=${aktifSaat}`,
    ];
    let data: { kaynak: string; guncelleme: string; kayitlar: DepremKayit[] } | null = null;
    for (const u of urls) {
      try {
        const r = await fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
        if (!r.ok) continue;
        const j = (await r.json()) as { kaynak: string; guncelleme: string; kayitlar: DepremKayit[] };
        if (j.kayitlar?.length) { data = j; break; }
      } catch { /* sonraki kaynağı dene */ }
    }
    if (!data?.kayitlar?.length) throw new Error('Boş liste');
    const hedef = data.kaynak === 'Kandilli' ? 'kandilli' : 'afad';
    veriHavuzu[hedef] = data.kayitlar;
    sonGuncelleme = data.guncelleme || new Date().toISOString();
    return true;
  }

  async function canliCek() {
    durumEl.textContent = 'Güncelleniyor…';
    delete durumEl.dataset.durum;
    try {
      if (aktifKaynak === 'birlesik') {
        const [aRes, kRes] = await Promise.allSettled([tekKaynakCek('afad'), tekKaynakCek('kandilli')]);
        const basarili = (aRes.status === 'fulfilled' ? 1 : 0) + (kRes.status === 'fulfilled' ? 1 : 0);
        if (!basarili) throw new Error('İki kaynak da yanıt vermedi');
        durumEl.textContent = basarili === 2 ? 'Canlı · AFAD + Kandilli' : 'Canlı · Kısmi';
        ciz();
        return;
      }
      await tekKaynakCek(aktifKaynak);
      durumEl.textContent = `Canlı · ${aktifKaynak === 'afad' ? 'AFAD' : 'Kandilli'}`;
      ciz();
    } catch {
      durumEl.dataset.durum = 'hata';
      durumEl.textContent = 'Kayıtlı anlık görüntü';
      ciz();
    }
  }

  // Harita zoom butonları, tekerlek (Ctrl/pinch), çift tık ve sürükle-kaydır
  zoomInBtn.addEventListener('click', () => zoomAyarla(haritaZoom * 1.5));
  zoomOutBtn.addEventListener('click', () => zoomAyarla(haritaZoom / 1.5));
  zoomResetBtn.addEventListener('click', () => {
    haritaZoom = 1;
    vb = { ...vbTaban };
    haritaGorunumUygula();
  });
  depSvg.addEventListener('dblclick', e => {
    if (haritaZoom >= MAX_ZOOM - 0.05) {
      haritaZoom = 1;
      vb = { ...vbTaban };
      haritaGorunumUygula();
    } else {
      zoomAyarla(haritaZoom * 1.75, e.clientX, e.clientY);
    }
  });
  depSvg.addEventListener('wheel', e => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const carpan = e.deltaY < 0 ? 1.25 : 0.8;
    zoomAyarla(haritaZoom * carpan, e.clientX, e.clientY);
  }, { passive: false });

  let surukleme: { id: number; startX: number; startY: number; vbX: number; vbY: number; tasindi: boolean } | null = null;
  depSvg.addEventListener('pointerdown', e => {
    if (e.button !== 0 || haritaZoom <= 1.001) return;
    surukleme = { id: e.pointerId, startX: e.clientX, startY: e.clientY, vbX: vb.x, vbY: vb.y, tasindi: false };
  });
  depSvg.addEventListener('pointermove', e => {
    if (!surukleme || e.pointerId !== surukleme.id) return;
    const dx = e.clientX - surukleme.startX;
    const dy = e.clientY - surukleme.startY;
    if (!surukleme.tasindi && Math.hypot(dx, dy) > 4) {
      surukleme.tasindi = true;
      haritaWrap.dataset.dragging = '1';
      depSvg.setPointerCapture(e.pointerId);
    }
    if (!surukleme.tasindi) return;
    const rect = depSvg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    vb.x = surukleme.vbX - dx * (vb.w / rect.width);
    vb.y = surukleme.vbY - dy * (vb.h / rect.height);
    haritaGorunumUygula();
  });
  const suruklemeBitir = (e: PointerEvent) => {
    if (!surukleme || e.pointerId !== surukleme.id) return;
    if (surukleme.tasindi) {
      suruklemeTikIptal = true;
      window.setTimeout(() => { suruklemeTikIptal = false; }, 0);
      if (depSvg.hasPointerCapture(e.pointerId)) depSvg.releasePointerCapture(e.pointerId);
    }
    delete haritaWrap.dataset.dragging;
    surukleme = null;
  };
  depSvg.addEventListener('pointerup', suruklemeBitir);
  depSvg.addEventListener('pointercancel', suruklemeBitir);

  // Haritada il tıklanınca filtrele ve site genelinde ili kaydet
  document.querySelectorAll<SVGPathElement>('.dep-il').forEach(p => {
    p.addEventListener('click', () => {
      if (suruklemeTikIptal) return;
      const ad = p.dataset.ilAd || '';
      const yeniDeger = norm(araInput.value) === norm(ad) ? '' : ad;
      araInput.value = yeniDeger;
      if (yeniDeger) seciliIlKaydet(yeniDeger);
      aktifSayfa = 1;
      ciz();
    });
  });

  kaynakSel.addEventListener('change', () => {
    aktifKaynak = kaynakSel.value === 'kandilli' ? 'kandilli' : kaynakSel.value === 'afad' ? 'afad' : 'birlesik';
    saatSel.disabled = aktifKaynak === 'kandilli';
    aktifSayfa = 1;
    ciz();
    canliCek();
  });
  saatSel.addEventListener('change', () => {
    aktifSaat = Number(saatSel.value || '24');
    aktifSayfa = 1;
    ciz();
    canliCek();
  });
  minSel.addEventListener('change', () => { aktifSayfa = 1; ciz(); });
  siralaSel.addEventListener('change', () => { aktifSayfa = 1; ciz(); });
  araInput.addEventListener('input', () => { aktifSayfa = 1; ciz(); });
  sayfaBoyuSel.addEventListener('change', () => {
    sayfaBoyu = Number(sayfaBoyuSel.value || '25');
    aktifSayfa = 1;
    ciz();
  });
  temizleBtn.addEventListener('click', () => {
    minSel.value = '0';
    siralaSel.value = 'tarih';
    araInput.value = '';
    seciliId = '';
    haritaZoom = 1;
    vb = { ...vbTaban };
    haritaGorunumUygula();
    aktifSayfa = 1;
    ciz();
  });
  yenileBtn.addEventListener('click', canliCek);

  ciz();
  canliCek();
  window.setInterval(() => {
    if (otoChk.checked && !document.hidden) canliCek();
  }, 60000);
}
