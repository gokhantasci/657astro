import { listeyiKonumla } from './arama-konumu';
import { seciliIlOku, seciliIlKaydet, ilBul, SECILI_IL_OLAY, type SeciliIl } from '../lib/secili-il';

interface HavaIl {
  plaka: string;
  ad: string;
  lat: number;
  lon: number;
  anlik: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    weather_code: number;
    cloud_cover: number;
    surface_pressure: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
  };
  gunluk: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    daylight_duration: number[];
    uv_index_max: number[];
    precipitation_probability_max: number[];
  };
}

interface Saatlik {
  time: string[];
  temperature_2m: number[];
  precipitation_probability: number[];
  weather_code: number[];
  wind_speed_10m?: number[];
  visibility: number[];
}

interface BaslangicVeri {
  guncelleme: string;
  kaynak: string;
  iller: HavaIl[];
  proj: { ax: number; bx: number; ay: number; by: number };
}

const el = document.querySelector('#hv-baslangic');
if (el) {
  const init = JSON.parse(el.textContent || '{}') as BaslangicVeri;

  const ilSel = document.querySelector<HTMLSelectElement>('[data-hv-il]')!;
  const araInput = document.querySelector<HTMLInputElement>('[data-hv-ara]')!;
  const araSonucEl = document.querySelector<HTMLElement>('[data-hv-ara-sonuc]')!;
  const konumBtn = document.querySelector<HTMLButtonElement>('[data-hv-konum]')!;
  const durumEl = document.querySelector<HTMLElement>('[data-hv-durum]')!;
  const yerEl = document.querySelector<HTMLElement>('[data-hv-yer]')!;
  const sicaklikEl = document.querySelector<HTMLElement>('[data-hv-sicaklik]')!;
  const durumAdEl = document.querySelector<HTMLElement>('[data-hv-durum-ad]')!;
  const hissedilenOzetEl = document.querySelector<HTMLElement>('[data-hv-hissedilen-ozet]')!;
  const minmaxEl = document.querySelector<HTMLElement>('[data-hv-minmax]')!;
  const gunEl = document.querySelector<HTMLElement>('[data-hv-gun]')!;
  const gunUzunEl = document.querySelector<HTMLElement>('[data-hv-gun-uzun]')!;
  const aqiEl = document.querySelector<HTMLElement>('[data-hv-aqi]')!;
  const aqiDetayEl = document.querySelector<HTMLElement>('[data-hv-aqi-detay]')!;
  const nemEl = document.querySelector<HTMLElement>('[data-hv-nem]')!;
  const nemAltEl = document.querySelector<HTMLElement>('[data-hv-nem-alt]')!;
  const hissedilenEl = document.querySelector<HTMLElement>('[data-hv-hissedilen]')!;
  const ruzgarEl = document.querySelector<HTMLElement>('[data-hv-ruzgar]')!;
  const ruzgarYonEl = document.querySelector<HTMLElement>('[data-hv-ruzgar-yon]')!;
  const basincEl = document.querySelector<HTMLElement>('[data-hv-basinc]')!;
  const bulutEl = document.querySelector<HTMLElement>('[data-hv-bulut]')!;
  const gorusEl = document.querySelector<HTMLElement>('[data-hv-gorus]')!;
  const uvEl = document.querySelector<HTMLElement>('[data-hv-uv]')!;
  const uvAltEl = document.querySelector<HTMLElement>('[data-hv-uv-alt]')!;
  const saatSvg = document.querySelector<SVGSVGElement>('#hv-saat-svg')!;
  const saatSeritEl = document.querySelector<HTMLElement>('[data-hv-saat-serit]')!;
  const haftaGovdeEl = document.querySelector<HTMLElement>('[data-hv-hafta-govde]')!;
  const guncelEl = document.querySelector<HTMLElement>('[data-hv-guncel]')!;

  const haritaWrap = document.querySelector<HTMLElement>('[data-hv-harita-wrap]')!;
  const hvSvg = document.querySelector<SVGSVGElement>('#hv-svg')!;
  const etiketGrup = document.querySelector<SVGGElement>('#hv-etiketler')!;
  const zoomInBtn = document.querySelector<HTMLButtonElement>('[data-hv-zoom-in]')!;
  const zoomOutBtn = document.querySelector<HTMLButtonElement>('[data-hv-zoom-out]')!;
  const zoomResetBtn = document.querySelector<HTMLButtonElement>('[data-hv-zoom-reset]')!;

  const wmoMetin = (c: number): string => {
    if (c === 0) return 'Açık';
    if (c === 1) return 'Çoğunlukla açık';
    if (c === 2) return 'Parçalı bulutlu';
    if (c === 3) return 'Kapalı';
    if (c === 45 || c === 48) return 'Sisli';
    if ([51, 53, 55, 56, 57].includes(c)) return 'Çisenti';
    if ([61, 63, 65, 66, 67].includes(c)) return 'Yağmurlu';
    if ([71, 73, 75, 77].includes(c)) return 'Karlı';
    if ([80, 81, 82].includes(c)) return 'Sağanak yağış';
    if ([85, 86].includes(c)) return 'Kar sağanağı';
    if ([95, 96, 99].includes(c)) return 'Gök gürültülü sağanak';
    return 'Değişken';
  };
  const sicaklikRenk = (t: number) => {
    if (t < 0) return '#1d4ed8';
    if (t <= 5) return '#0284c7';
    if (t <= 12) return '#0d9488';
    if (t <= 18) return '#65a30d';
    if (t <= 25) return '#d97706';
    return '#dc2626';
  };
  const ruzgarYonAd = (deg: number) => {
    const y = ['Kuzeyden', 'Kuzeydoğudan', 'Doğudan', 'Güneydoğudan', 'Güneyden', 'Güneybatıdan', 'Batıdan', 'Kuzeybatıdan'];
    return y[Math.round(deg / 45) % 8];
  };
  const aqiSinif = (v: number) => v <= 20 ? 'İyi' : v <= 40 ? 'Makul' : v <= 60 ? 'Orta' : v <= 80 ? 'Kötü' : 'Çok kötü';
  const uvSinif = (v: number) => v < 3 ? 'Düşük' : v < 6 ? 'Orta' : v < 8 ? 'Yüksek' : 'Çok yüksek';
  const fmtDeg = (n: number) => `${Math.round(n)}°`;
  const fmtDec = (n: number) => n.toFixed(1).replace('.', ',');
  const saatKisa = (iso: string) => iso.slice(11, 16);
  const gunAd = (iso: string) => new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(iso + 'T12:00:00+03:00'));

  let seciliPlaka = '06';
  const kayitliIl = seciliIlOku();
  if (kayitliIl && init.iller.some((x) => x.plaka === kayitliIl.plaka)) {
    seciliPlaka = kayitliIl.plaka;
  }

  // Harita zoom & pan durumu
  const vbParcalar = (hvSvg.getAttribute('viewBox') || '0 0 1436 629').trim().split(/\s+/).map(Number);
  const vbTaban = { x: vbParcalar[0] || 0, y: vbParcalar[1] || 0, w: vbParcalar[2] || 1436, h: vbParcalar[3] || 629 };
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 8;
  let haritaZoom = 1;
  let vb = { ...vbTaban };
  let suruklemeTikIptal = false;

  function haritaOlcekUygula() {
    haritaZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, haritaZoom));
    vb.w = vbTaban.w / haritaZoom;
    vb.h = vbTaban.h / haritaZoom;
    vb.x = Math.min(vbTaban.x + vbTaban.w - vb.w, Math.max(vbTaban.x, vb.x));
    vb.y = Math.min(vbTaban.y + vbTaban.h - vb.h, Math.max(vbTaban.y, vb.y));
    hvSvg.setAttribute('viewBox', `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    const yakin = haritaZoom > 1.001;
    if (yakin) haritaWrap.dataset.zoomed = '1';
    else delete haritaWrap.dataset.zoomed;
    zoomResetBtn.textContent = `${Math.round(haritaZoom * 10) / 10}×`.replace('.', ',');
    zoomResetBtn.disabled = !yakin;
    zoomOutBtn.disabled = !yakin;
    zoomInBtn.disabled = haritaZoom >= MAX_ZOOM - 0.001;
    const fontSize = Math.max(10, 17 / Math.pow(haritaZoom, 0.55));
    etiketGrup.querySelectorAll<SVGTextElement>('.hv-pin-txt').forEach((t) => {
      t.setAttribute('font-size', fontSize.toFixed(1));
    });
  }

  function zoomAyarla(yeni: number, cx?: number, cy?: number) {
    const hedef = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, yeni));
    const rect = hvSvg.getBoundingClientRect();
    let fx = 0.5, fy = 0.5;
    if (cx !== undefined && cy !== undefined && rect.width > 0 && rect.height > 0) {
      fx = Math.min(1, Math.max(0, (cx - rect.left) / rect.width));
      fy = Math.min(1, Math.max(0, (cy - rect.top) / rect.height));
    }
    const ox = vb.x + fx * vb.w;
    const oy = vb.y + fy * vb.h;
    haritaZoom = hedef;
    vb.x = ox - fx * (vbTaban.w / haritaZoom);
    vb.y = oy - fy * (vbTaban.h / haritaZoom);
    haritaOlcekUygula();
  }

  // Harita iki görünüm sunar: sıcaklık ölçeği ya da anlık hava olayı.
  const HAVA_GRUPLARI = [
    { id: 'acik', ad: 'Açık', simge: '☀', renk: '#d97706', kodlar: [0, 1] },
    { id: 'parcali', ad: 'Parçalı bulutlu', simge: '⛅', renk: '#8a7a55', kodlar: [2] },
    { id: 'bulutlu', ad: 'Kapalı', simge: '☁', renk: '#64748b', kodlar: [3] },
    { id: 'sis', ad: 'Sisli', simge: '≡', renk: '#94a3b8', kodlar: [45, 48] },
    { id: 'yagmur', ad: 'Yağmurlu', simge: '☂', renk: '#0e7490', kodlar: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82] },
    { id: 'kar', ad: 'Karlı', simge: '❄', renk: '#6366f1', kodlar: [71, 73, 75, 77, 85, 86] },
    { id: 'firtina', ad: 'Gök gürültülü', simge: '⚡', renk: '#7e22ce', kodlar: [95, 96, 99] },
  ];
  const havaGrubu = (kod: number) => HAVA_GRUPLARI.find((g) => g.kodlar.includes(kod)) ?? HAVA_GRUPLARI[2];
  const GORUNUM_AYAR = '657:hava:harita';
  let haritaGorunum: 'sicaklik' | 'hava' = 'sicaklik';
  try { if (localStorage.getItem(GORUNUM_AYAR) === 'hava') haritaGorunum = 'hava'; } catch {}
  const haritaBaslik = document.querySelector<HTMLElement>('#hv-harita-baslik')!;
  const sicaklikLejant = document.querySelector<HTMLElement>('[data-hv-lejant="sicaklik"]')!;
  const havaLejant = document.querySelector<HTMLElement>('[data-hv-lejant="hava"]')!;
  const gorunumDugmeleri = [...document.querySelectorAll<HTMLButtonElement>('[data-hv-gorunum]')];
  gorunumDugmeleri.forEach((d) => d.addEventListener('click', () => {
    haritaGorunum = d.dataset.hvGorunum === 'hava' ? 'hava' : 'sicaklik';
    try { localStorage.setItem(GORUNUM_AYAR, haritaGorunum); } catch {}
    haritaCiz();
  }));

  function lejantCiz() {
    const hava = haritaGorunum === 'hava';
    gorunumDugmeleri.forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.hvGorunum === haritaGorunum)));
    haritaBaslik.textContent = `Türkiye 81 İl ${hava ? 'Hava Durumu' : 'Sıcaklık'} Haritası`;
    hvSvg.setAttribute('aria-label', `Türkiye 81 il ${hava ? 'hava durumu' : 'sıcaklık'} haritası`);
    sicaklikLejant.hidden = hava;
    havaLejant.hidden = !hava;
    // Yalnız o anda haritada bulunan hava olayları, il sayısıyla listelenir.
    havaLejant.replaceChildren(...HAVA_GRUPLARI.flatMap((g) => {
      const adet = init.iller.filter((il) => havaGrubu(il.anlik.weather_code) === g).length;
      if (!adet) return [];
      const kalem = document.createElement('span'), renk = document.createElement('i');
      renk.style.background = g.renk;
      kalem.append(renk, `${g.simge} ${g.ad} (${adet})`);
      return [kalem];
    }));
  }

  function haritaCiz() {
    lejantCiz();
    const { ax, bx, ay, by } = init.proj;
    const byPlaka = new Map(init.iller.map((x) => [x.plaka, x]));
    hvSvg.querySelectorAll<SVGPathElement>('.hv-il').forEach((p) => {
      const il = byPlaka.get(p.dataset.plaka || '');
      if (!il) return;
      p.setAttribute('fill', haritaGorunum === 'hava' ? havaGrubu(il.anlik.weather_code).renk : sicaklikRenk(il.anlik.temperature_2m));
      if (il.plaka === seciliPlaka) p.dataset.secili = '1';
      else delete p.dataset.secili;
      const ttl = p.querySelector('title');
      if (ttl) ttl.textContent = `${il.ad}: ${fmtDeg(il.anlik.temperature_2m)} (${wmoMetin(il.anlik.weather_code)})`;
    });

    etiketGrup.replaceChildren();
    const fontSize = Math.max(10, 17 / Math.pow(haritaZoom, 0.55));
    for (const il of init.iller) {
      const x = ax * il.lon + bx;
      const y = ay * il.lat + by;
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', x.toFixed(1));
      t.setAttribute('y', y.toFixed(1));
      t.setAttribute('class', 'hv-pin-txt');
      t.setAttribute('font-size', fontSize.toFixed(1));
      t.textContent = `${haritaGorunum === 'hava' ? `${havaGrubu(il.anlik.weather_code).simge} ` : ''}${Math.round(il.anlik.temperature_2m)}°`;
      etiketGrup.append(t);
    }
  }

  const resim = document.querySelector<HTMLElement>('[data-hv-resim]')!;
  const oynat = document.querySelector<HTMLButtonElement>('[data-hv-oynat]')!;
  const zaman = document.querySelector<HTMLElement>('[data-hv-zaman]')!;
  const kontrol = document.querySelector<HTMLElement>('[data-hv-kontrol]')!;
  const aralikEl = document.querySelector<HTMLElement>('[data-hv-aralik]')!;
  const surgu = document.querySelector<HTMLInputElement>('#hv-surgusu')!;
  const isaretler = document.querySelector<HTMLElement>('[data-hv-isaretler]')!;
  const don = document.querySelector<HTMLButtonElement>('[data-hv-don]')!;

  oynat.addEventListener('click', () => {
    const durdu = resim.toggleAttribute('data-duraklat');
    oynat.toggleAttribute('data-durdu', durdu);
    oynat.title = durdu ? 'Hareketi sürdür' : 'Hareketi duraklat';
    oynat.setAttribute('aria-label', oynat.title);
  });

  function havaTuru(kod: number) {
    if (kod === 0) return 'acik';
    if (kod === 1 || kod === 2) return 'parcali';
    if (kod === 45 || kod === 48) return 'sis';
    if ([71, 73, 75, 77, 85, 86].includes(kod)) return 'kar';
    if ([95, 96, 99].includes(kod)) return 'firtina';
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(kod)) return 'yagmur';
    return 'kapali';
  }

  const dakika = (iso: string) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));
  const kisaTarih = (iso: string) => iso.slice(8, 10) + '.' + iso.slice(5, 7);

  function manzaraCiz(gun: HavaIl['gunluk'], i: number, kod: number, saat?: string, ruzgar?: number) {
    const dogus = dakika(gun.sunrise[i]);
    const batis = dakika(gun.sunset[i]);
    // Günlük özetin saatlik ölçümü yoktur, gündüz görünümünü kullan.
    const an = saat ? dakika(saat) : (dogus + batis) / 2;
    const gece = an < dogus || an >= batis;
    const alaca = Math.min(Math.abs(an - dogus), Math.abs(an - batis)) < 50;
    const konum = gece ? .22 : (an - dogus) / (batis - dogus);
    resim.dataset.zaman = gece ? 'gece' : alaca ? 'alaca' : 'gunduz';
    resim.dataset.hava = havaTuru(kod);
    resim.style.setProperty('--x', `${278 + 320 * konum}px`);
    resim.style.setProperty('--y', `${gece ? 44 : 83 - 43 * Math.sin(Math.PI * konum)}px`);
    resim.style.setProperty('--ruzgar', `${Math.max(8, 45 - (ruzgar ?? 0))}s`);
    minmaxEl.textContent = `${fmtDeg(gun.temperature_2m_min[i])} / ${fmtDeg(gun.temperature_2m_max[i])}`;
    gunEl.textContent = `${saatKisa(gun.sunrise[i])} / ${saatKisa(gun.sunset[i])}`;
    const dk = Math.round(gun.daylight_duration[i] / 60);
    gunUzunEl.textContent = `${Math.floor(dk / 60)} sa ${dk % 60} dk`;
  }

  function tahminKur(anlik: HavaIl['anlik'], gun: HavaIl['gunluk'], saatlik?: Saatlik) {
    const saatler = saatlik?.time.flatMap((iso, i) => {
      const gunNo = gun.time.indexOf(iso.slice(0, 10));
      if (iso <= anlik.time || gunNo < 0 || !Number.isFinite(saatlik.temperature_2m[i]) || !Number.isFinite(saatlik.weather_code[i])) return [];
      return [{ iso, i, gunNo }];
    }).slice(0, 24) ?? [];
    const saatModu = saatler.length > 0;
    const son = saatModu ? saatler.length : gun.time.length - 1;
    const ilkGun = Math.max(0, gun.time.indexOf(anlik.time.slice(0, 10)));
    kontrol.hidden = son < 1;
    aralikEl.textContent = saatModu ? 'Saatlik tahmin' : 'Günlük tahmin';
    don.textContent = saatModu ? 'Şimdi' : 'Son kayıt';
    surgu.max = String(son);
    surgu.value = '0';
    isaretler.replaceChildren();
    kontrol.style.setProperty('--adim', 100 / Math.max(son, 1) + '%');
    const bolum = Math.min(6, son);
    for (let k = 0; k <= bolum && bolum > 0; k++) {
      const n = Math.round(k * son / bolum);
      const etiket = document.createElement('span');
      etiket.style.left = `${100 * n / son}%`;
      etiket.textContent = !saatModu ? kisaTarih(gun.time[n])
        : n === 0 ? 'Şimdi' : saatKisa(saatler[n - 1].iso);
      isaretler.append(etiket);
    }

    function goster() {
      const n = surgu.valueAsNumber;
      surgu.style.setProperty('--oran', 100 * n / Math.max(1, son) + '%');
      const saat = saatler[n - 1];
      const gunNo = n === 0 ? ilkGun : saat?.gunNo ?? n;
      const tarih = kisaTarih(gun.time[gunNo]);
      let kod: number;
      if (n === 0) {
        kod = anlik.weather_code;
        zaman.textContent = `${tarih} · ${saatKisa(anlik.time)} TSİ`;
        sicaklikEl.textContent = fmtDeg(anlik.temperature_2m);
        hissedilenOzetEl.textContent = `Hissedilen ${fmtDeg(anlik.apparent_temperature)} · Nem %${Math.round(anlik.relative_humidity_2m)}`;
        manzaraCiz(gun, gunNo, kod, anlik.time, anlik.wind_speed_10m);
      } else {
        const yagis = saat && saatlik ? saatlik.precipitation_probability[saat.i] : gun.precipitation_probability_max[gunNo];
        hissedilenOzetEl.textContent = Number.isFinite(yagis) ? `Yağış ihtimali %${yagis}` : 'Yağış verisi yok';
        if (saat && saatlik) {
          kod = saatlik.weather_code[saat.i];
          zaman.textContent = `${tarih} · ${saatKisa(saat.iso)} TSİ · Tahmin`;
          sicaklikEl.textContent = fmtDeg(saatlik.temperature_2m[saat.i]);
          manzaraCiz(gun, gunNo, kod, saat.iso, saatlik.wind_speed_10m?.[saat.i]);
        } else {
          kod = gun.weather_code[gunNo];
          zaman.textContent = `${tarih} · Günlük tahmin`;
          sicaklikEl.textContent = fmtDeg(gun.temperature_2m_max[gunNo]);
          hissedilenOzetEl.textContent = 'Günün en yükseği · ' + hissedilenOzetEl.textContent;
          manzaraCiz(gun, gunNo, kod);
        }
      }
      durumAdEl.textContent = wmoMetin(kod);
      surgu.setAttribute('aria-valuetext', `${zaman.textContent}, ${sicaklikEl.textContent}, ${durumAdEl.textContent}`);
    }
    surgu.oninput = goster;
    don.onclick = () => { surgu.value = '0'; goster(); };
    goster();
  }

  function ozetCiz(ad: string, anlik: HavaIl['anlik'], gunluk: HavaIl['gunluk'], saatlik?: Saatlik) {
    yerEl.textContent = ad;
    tahminKur(anlik, gunluk, saatlik);

    nemEl.textContent = `%${Math.round(anlik.relative_humidity_2m)}`;
    nemAltEl.textContent = anlik.relative_humidity_2m >= 80 ? 'Çok nemli' : anlik.relative_humidity_2m <= 35 ? 'Kuru' : 'Normal';
    hissedilenEl.textContent = fmtDeg(anlik.apparent_temperature);
    ruzgarEl.textContent = `${Math.round(anlik.wind_speed_10m)} km/s`;
    ruzgarYonEl.textContent = ruzgarYonAd(anlik.wind_direction_10m);
    basincEl.textContent = `${Math.round(anlik.surface_pressure)}`;
    bulutEl.textContent = `%${Math.round(anlik.cloud_cover)}`;
    const uvMax = gunluk.uv_index_max[0] ?? 0;
    uvEl.textContent = fmtDec(uvMax);
    uvAltEl.textContent = uvSinif(uvMax);

    // 7 günlük tablo
    const genelMin = Math.min(...gunluk.temperature_2m_min);
    const genelMax = Math.max(...gunluk.temperature_2m_max);
    const aralik = Math.max(1, genelMax - genelMin);
    haftaGovdeEl.replaceChildren();
    gunluk.time.forEach((t, i) => {
      const tr = document.createElement('tr');
      const tdG = document.createElement('td');
      tdG.textContent = i === 0 ? 'Bugün' : i === 1 ? 'Yarın' : gunAd(t);
      const tdD = document.createElement('td');
      tdD.textContent = wmoMetin(gunluk.weather_code[i]);
      const tdY = document.createElement('td');
      tdY.className = 'num';
      tdY.textContent = `%${gunluk.precipitation_probability_max[i] ?? 0}`;
      const tdA = document.createElement('td');
      const wrap = document.createElement('div');
      wrap.className = 'hv-aralik';
      const minS = document.createElement('span');
      minS.textContent = fmtDeg(gunluk.temperature_2m_min[i]);
      const iz = document.createElement('div');
      iz.className = 'hv-aralik-iz';
      const dolu = document.createElement('div');
      dolu.className = 'hv-aralik-dolu';
      dolu.style.left = `${((gunluk.temperature_2m_min[i] - genelMin) / aralik) * 100}%`;
      dolu.style.width = `${Math.max(8, ((gunluk.temperature_2m_max[i] - gunluk.temperature_2m_min[i]) / aralik) * 100)}%`;
      iz.append(dolu);
      const maxS = document.createElement('strong');
      maxS.textContent = fmtDeg(gunluk.temperature_2m_max[i]);
      wrap.append(minS, iz, maxS);
      tdA.append(wrap);
      const tdU = document.createElement('td');
      tdU.className = 'num';
      tdU.textContent = fmtDec(gunluk.uv_index_max[i] ?? 0);
      const tdS = document.createElement('td');
      tdS.className = 'num';
      tdS.textContent = `${saatKisa(gunluk.sunrise[i])} / ${saatKisa(gunluk.sunset[i])}`;
      tr.append(tdG, tdD, tdY, tdA, tdU, tdS);
      haftaGovdeEl.append(tr);
    });

    guncelEl.textContent = saatlik ? `Güncelleme: ${kisaTarih(anlik.time)} · ${saatKisa(anlik.time)} TSİ` : `Güncelleme: ${new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(init.guncelleme))} TSİ`;
  }

  function saatlikCiz(hourly: Saatlik) {
    const simdiIso = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).format(new Date()).replace(' ', 'T').slice(0, 13);
    let bas = hourly.time.findIndex((t) => t.slice(0, 13) >= simdiIso);
    if (bas < 0) bas = 0;
    const dilim = Array.from({ length: 24 }, (_, k) => bas + k).filter((i) => i < hourly.time.length);
    if (!dilim.length) return;

    const gor = (hourly.visibility[bas] ?? 0) / 1000;
    gorusEl.textContent = gor > 0 ? `Görüş: ${gor.toFixed(0)} km` : 'Görüş: —';

    saatSvg.style.display = '';
    const temps = dilim.map((i) => hourly.temperature_2m[i]);
    const minT = Math.min(...temps) - 1;
    const maxT = Math.max(...temps) + 1;
    const aralik = Math.max(1, maxT - minT);

    saatSvg.replaceChildren();
    const pts: string[] = [];
    dilim.forEach((hi, idx) => {
      const x = 28 + (idx / Math.max(1, dilim.length - 1)) * 824;
      const y = 112 - ((hourly.temperature_2m[hi] - minT) / aralik) * 78;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      if (idx % 3 === 0) {
        const lbl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        lbl.setAttribute('x', x.toFixed(1));
        lbl.setAttribute('y', '138');
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('font-size', '11');
        lbl.setAttribute('fill', 'currentColor');
        lbl.setAttribute('opacity', '0.7');
        lbl.textContent = saatKisa(hourly.time[hi]);
        saatSvg.append(lbl);

        const tv = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        tv.setAttribute('x', x.toFixed(1));
        tv.setAttribute('y', (y - 10).toFixed(1));
        tv.setAttribute('text-anchor', 'middle');
        tv.setAttribute('font-size', '11');
        tv.setAttribute('font-weight', '700');
        tv.setAttribute('fill', 'currentColor');
        tv.textContent = fmtDeg(hourly.temperature_2m[hi]);
        saatSvg.append(tv);
      }
    });
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    line.setAttribute('points', pts.join(' '));
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', '#df4e68');
    line.setAttribute('stroke-width', '3');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('stroke-linejoin', 'round');
    saatSvg.prepend(line);

    saatSeritEl.replaceChildren();
    dilim.filter((_, idx) => idx % 3 === 0).slice(0, 8).forEach((hi, idx) => {
      const card = document.createElement('div');
      card.className = 'hv-saat-kart';
      const s = document.createElement('span');
      s.textContent = idx === 0 ? 'Şimdi' : saatKisa(hourly.time[hi]);
      const d = document.createElement('strong');
      d.textContent = fmtDeg(hourly.temperature_2m[hi]);
      const y = document.createElement('small');
      y.textContent = `${wmoMetin(hourly.weather_code[hi]).split(' ')[0]} · %${hourly.precipitation_probability[hi] ?? 0}`;
      card.append(s, d, y);
      saatSeritEl.append(card);
    });
  }

  let sonIstek = 0;
  let ilYedegi = false;
  async function canliYukle(lat: number, lon: number, ad: string, merkez = false) {
    const istek = ++sonIstek;
    ilYedegi = merkez;
    saatSvg.replaceChildren();
    saatSeritEl.replaceChildren();
    saatSvg.style.display = 'none';
    gorusEl.textContent = 'Görüş: —';
    aqiDetayEl.textContent = 'Hava kalitesi yükleniyor…';
    durumEl.textContent = 'Canlı güncelleniyor…';
    aqiEl.textContent = 'Yükleniyor…';
    try {
      const [hRes, aRes] = await Promise.allSettled([
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
          `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m` +
          `&hourly=temperature_2m,precipitation_probability,weather_code,visibility,wind_speed_10m` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,daylight_duration,uv_index_max,precipitation_probability_max` +
          `&forecast_days=7&timezone=Europe%2FIstanbul`,
          { signal: AbortSignal.timeout(10000) },
        ).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))),
        fetch(
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm10,pm2_5,ozone,nitrogen_dioxide&timezone=Europe%2FIstanbul`,
          { signal: AbortSignal.timeout(10000) },
        ).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))),
      ]);
      if (istek !== sonIstek) return;
      if (hRes.status === 'fulfilled') {
        ilYedegi = false;
        ozetCiz(ad, hRes.value.current, hRes.value.daily, hRes.value.hourly);
        if (hRes.value.hourly?.time?.length) saatlikCiz(hRes.value.hourly);
        else saatSeritEl.textContent = 'Saatlik tahmin alınamadı.';
        durumEl.textContent = 'Canlı · Open-Meteo';
      } else {
        durumEl.textContent = merkez ? 'Son kayıt' : 'Konum verisi alınamadı';
        saatSeritEl.textContent = 'Saatlik tahmin alınamadı.';
      }
      if ((merkez || hRes.status === 'fulfilled') && aRes.status === 'fulfilled' && Number.isFinite(aRes.value?.current?.european_aqi)) {
        const c = aRes.value.current;
        const eAqi = Number(c.european_aqi ?? 0);
        aqiEl.textContent = `${aqiSinif(eAqi)} (${eAqi})`;
        aqiDetayEl.textContent = `Hava kalitesi · PM2.5: ${fmtDec(c.pm2_5 ?? 0)} · PM10: ${fmtDec(c.pm10 ?? 0)} µg/m³ · O₃: ${Math.round(c.ozone ?? 0)} · NO₂: ${Math.round(c.nitrogen_dioxide ?? 0)}`;
      } else {
        aqiEl.textContent = '—';
        aqiDetayEl.textContent = 'Hava kalitesi verisi alınamadı.';
      }
    } catch {
      if (istek !== sonIstek) return;
      durumEl.textContent = 'Güncelleme alınamadı';
      aqiEl.textContent = '—';
      aqiDetayEl.textContent = 'Hava kalitesi verisi alınamadı.';
    }
  }

  function ilSec(plaka: string) {
    const il = init.iller.find((x) => x.plaka === plaka);
    if (!il) return;
    seciliPlaka = plaka;
    ilSel.value = plaka;
    seciliIlKaydet(plaka);
    document.querySelectorAll<HTMLButtonElement>('[data-hv-chip]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.hvChip === plaka));
    });
    ozetCiz(il.ad, il.anlik, il.gunluk);
    haritaCiz();
    canliYukle(il.lat, il.lon, il.ad, true);
  }

  // Canlı ilçe/yer arama (Open-Meteo Geocoding)
  document.body.append(araSonucEl);
  const konumla = () => {
    if (!araSonucEl.hidden) listeyiKonumla(araInput, araSonucEl);
  };
  addEventListener('resize', konumla, {passive:true});
  addEventListener('scroll', konumla, {capture:true, passive:true});
  visualViewport?.addEventListener('resize', konumla, {passive:true});
  visualViewport?.addEventListener('scroll', konumla, {passive:true});
  let araTimer = 0, araSira = 0, vurgu = -1;
  function kapatArama() {
    window.clearTimeout(araTimer);
    araSira++;
    vurgu = -1;
    araSonucEl.hidden = true;
    araInput.setAttribute('aria-expanded','false');
    araInput.removeAttribute('aria-activedescendant');
  }
  araInput.addEventListener('keydown', e => {
    if (e.key === 'Escape' || e.key === 'Tab') { kapatArama(); return; }
    if (araSonucEl.hidden || e.isComposing) return;
    const liste = araSonucEl.querySelectorAll('button');
    if (e.key === 'Enter' && vurgu >= 0) { e.preventDefault(); liste[vurgu]?.click(); return; }
    if (!liste.length || !['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    vurgu = e.key === 'ArrowDown' ? (vurgu + 1) % liste.length : (vurgu <= 0 ? liste.length - 1 : vurgu - 1);
    liste.forEach((b,i)=>b.setAttribute('aria-selected',String(i===vurgu)));
    araInput.setAttribute('aria-activedescendant',liste[vurgu].id);
    liste[vurgu].scrollIntoView({block:'nearest'});
  });
  araInput.addEventListener('input', () => {
    kapatArama();
    const istek = araSira;
    const q = araInput.value.trim();
    if (q.length < 2) return;
    araTimer = window.setTimeout(async () => {
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=tr&countryCode=TR`, { signal: AbortSignal.timeout(7000) });
        if (!r.ok) return;
        const j = await r.json();
        const res = (j.results ?? []) as Array<{ name: string; admin1?: string; latitude: number; longitude: number }>;
        if (istek !== araSira) return;
        araSonucEl.replaceChildren();
        if (!res.length) { kapatArama(); return; }
        for (const item of res) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hv-ara-oge';
          btn.id = 'hv-yer-' + araSonucEl.childElementCount;
          btn.setAttribute('role','option');
          btn.tabIndex = -1;
          btn.addEventListener('mousedown', e=>e.preventDefault());
          const nm = document.createElement('strong');
          nm.textContent = item.name;
          const ad = document.createElement('span');
          ad.textContent = item.admin1 ?? 'Türkiye';
          btn.append(nm, ad);
          btn.addEventListener('click', () => {
            kapatArama();
            araInput.value = item.name;
            const seciliAd = item.admin1 ? `${item.name} (${item.admin1})` : item.name;
            const eslesenIl = ilBul(item.admin1 || item.name);
            if (eslesenIl) seciliIlKaydet(eslesenIl.plaka);
            canliYukle(item.latitude, item.longitude, seciliAd);
          });
          araSonucEl.append(btn);
        }
        araSonucEl.hidden = false;
        konumla();
        araInput.setAttribute('aria-expanded','true');
      } catch {}
    }, 260);
  });
  document.addEventListener('click', (e) => {
    if (!araInput.contains(e.target as Node) && !araSonucEl.contains(e.target as Node)) kapatArama();
  });

  // Zoom / Pan
  zoomInBtn.addEventListener('click', () => zoomAyarla(haritaZoom * 1.5));
  zoomOutBtn.addEventListener('click', () => zoomAyarla(haritaZoom / 1.5));
  zoomResetBtn.addEventListener('click', () => { haritaZoom = 1; vb = { ...vbTaban }; haritaOlcekUygula(); });
  hvSvg.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    zoomAyarla(haritaZoom * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX, e.clientY);
  }, { passive: false });
  hvSvg.addEventListener('dblclick', (e) => {
    if (haritaZoom >= MAX_ZOOM - 0.05) { haritaZoom = 1; vb = { ...vbTaban }; haritaOlcekUygula(); }
    else zoomAyarla(haritaZoom * 1.75, e.clientX, e.clientY);
  });
  let surukleme: { id: number; sx: number; sy: number; vx: number; vy: number; moved: boolean } | null = null;
  hvSvg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || haritaZoom <= 1.001) return;
    surukleme = { id: e.pointerId, sx: e.clientX, sy: e.clientY, vx: vb.x, vy: vb.y, moved: false };
  });
  hvSvg.addEventListener('pointermove', (e) => {
    if (!surukleme || e.pointerId !== surukleme.id) return;
    const dx = e.clientX - surukleme.sx;
    const dy = e.clientY - surukleme.sy;
    if (!surukleme.moved && Math.hypot(dx, dy) > 4) {
      surukleme.moved = true;
      haritaWrap.dataset.dragging = '1';
      hvSvg.setPointerCapture(e.pointerId);
    }
    if (!surukleme.moved) return;
    const rect = hvSvg.getBoundingClientRect();
    vb.x = surukleme.vx - dx * (vb.w / rect.width);
    vb.y = surukleme.vy - dy * (vb.h / rect.height);
    haritaOlcekUygula();
  });
  const suruklemeBit = (e: PointerEvent) => {
    if (!surukleme || e.pointerId !== surukleme.id) return;
    if (surukleme.moved) {
      suruklemeTikIptal = true;
      window.setTimeout(() => { suruklemeTikIptal = false; }, 0);
      if (hvSvg.hasPointerCapture(e.pointerId)) hvSvg.releasePointerCapture(e.pointerId);
    }
    delete haritaWrap.dataset.dragging;
    surukleme = null;
  };
  hvSvg.addEventListener('pointerup', suruklemeBit);
  hvSvg.addEventListener('pointercancel', suruklemeBit);

  hvSvg.querySelectorAll<SVGPathElement>('.hv-il').forEach((p) => {
    p.addEventListener('click', () => {
      if (suruklemeTikIptal) return;
      if (p.dataset.plaka) ilSec(p.dataset.plaka);
    });
  });
  ilSel.addEventListener('change', () => ilSec(ilSel.value));
  document.querySelectorAll<HTMLButtonElement>('[data-hv-chip]').forEach((b) => {
    b.addEventListener('click', () => ilSec(b.dataset.hvChip || '06'));
  });
  konumBtn.addEventListener('click', () => {
    if (!navigator.geolocation) return;
    konumBtn.textContent = 'Konum alınıyor…';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        konumBtn.textContent = 'Konumumu kullan';
        canliYukle(pos.coords.latitude, pos.coords.longitude, 'Bulunduğunuz konum');
      },
      () => { konumBtn.textContent = 'Konum izni verilmedi'; },
      { timeout: 8000 },
    );
  });

  window.addEventListener(SECILI_IL_OLAY, (e) => {
    const yeni = (e as CustomEvent<SeciliIl>).detail;
    if (yeni?.plaka && yeni.plaka !== seciliPlaka) ilSec(yeni.plaka);
  });

  ilSec(seciliPlaka);

  // 657 Veri Merkezi'nden güncel 81 il harita ve anlık sıcaklık verisini al
  fetch('/_657-servis/veri/hava.json', { signal: AbortSignal.timeout(7000) })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { guncelleme?: string; iller?: HavaIl[] } | null) => {
      if (!Array.isArray(d?.iller) || d.iller.length < 75) return;
      if (d.guncelleme && Date.parse(d.guncelleme) <= Date.parse(init.guncelleme || '')) return;
      init.guncelleme = d.guncelleme || init.guncelleme;
      init.iller = d.iller;
      haritaCiz();
      const guncel = init.iller.find((x) => x.plaka === seciliPlaka);
      if (ilYedegi && guncel) ozetCiz(guncel.ad, guncel.anlik, guncel.gunluk);
    })
    .catch(() => {});
}

export {};
