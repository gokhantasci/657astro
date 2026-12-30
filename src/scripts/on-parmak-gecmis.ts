import { calismaOzeti } from './on-parmak-ozet';
import { gunlukPlan } from '../lib/onparmak-gunluk-plan';
import { planAdimlariHtml } from '../lib/onparmak-plan-gorunum';
import type { MetinGrupOzet } from '../lib/klavye-calisma-modlari';
import { gunlukTemizle } from '../lib/onparmak-gunluk';
import {
  KLAVYE_E,
  KLAVYE_F,
  KLAVYE_Q,
  isiRengi,
  type KlavyeDuzeni,
} from '../lib/klavye-analiz';
import { tercihOku, zayifTuslarV2Oku } from '../lib/onparmak-depo';
import { hataliKelimeDepoOku } from '../lib/klavye-hatali-kelimeler';
import {
  enYavasIkililer,
  sinavHazirlikAnalizi,
  telemetriOku,
  tusGuvenPuani,
} from '../lib/onparmak-telemetri';

import {
  GECMIS_KAYIT_SINIRI, GECMIS_YEDEK_BOYUTU, gecmisYedegiOlustur, gecmisYedegiOku, yeniGecmisKayitlari,
  type GecmisKayit,
} from '../lib/onparmak-gecmis-yedek';
const STORAGE_KEY = '657:onparmak:gecmis';
const root = document.querySelector<HTMLElement>('[data-op-gecmis-root]');

const STIL_AD: Record<string, string> = {
  klasik: '657 Klasik',
  satirici: 'Satır Üzerinde',
  akis: 'Kelime Akışı',
  'kayan-satir': 'Kayan Satır',
  'tek-kelime': 'Tek Kelime',
  rehberli: 'Rehberli',
  kor: 'Kör Yazma',
  zen: 'Zen (Serbest)',
};

const IMLA_AD: Record<string, string> = {
  imlasiz: 'İmlasız (Resmî)',
  'imlasiz-ozel': 'İmlasız (Özel)',
  imlali: 'İmlalı (Yargıtay / Danıştay / HSK)',
};

if (root) {
  const ozetle = calismaOzeti(root);
  let duzen: KlavyeDuzeni | 'all' = tercihOku().klavye;
  let turFiltre = 'all';
  let acikIdx: number | null = null;
  let siraAlan: 'tarih' | 'metin' | 'tur' | 'dks' | 'net' | 'dogruluk' | 'sure' = 'tarih';
  let siraYon: 'asc' | 'desc' = 'desc';

  const elTabs = [...root.querySelectorAll<HTMLButtonElement>('[data-g-kb]')];
  const elTur = root.querySelector<HTMLSelectElement>('[data-g-tur]');
  const elOzet = root.querySelector<HTMLElement>('[data-g-ozet]')!;
  const elGrafik = root.querySelector<HTMLElement>('[data-g-grafik]')!;
  const elGrafikNot = root.querySelector<HTMLElement>('[data-g-grafik-not]');
  const elZayifKart = root.querySelector<HTMLElement>('[data-g-zayif-kart]');
  const elZayif = root.querySelector<HTMLElement>('[data-g-zayif]');
  const elKoc = root.querySelector<HTMLElement>('[data-g-koc]');
  let planGruplari: MetinGrupOzet[] = [];
  const elKocSeviye = root.querySelector<HTMLElement>('[data-g-koc-seviye]');
  const elTelemetri = root.querySelector<HTMLElement>('[data-g-telemetri]');
  const elTelNot = root.querySelector<HTMLElement>('[data-g-tel-not]');
  const elTablo = root.querySelector<HTMLElement>('[data-g-tablo]')!;
  const elCsv = root.querySelector<HTMLButtonElement>('[data-g-csv]');
  const elJson = root.querySelector<HTMLButtonElement>('[data-g-json]');
  const elImport = root.querySelector<HTMLButtonElement>('[data-g-import]');
  const elImportFile = root.querySelector<HTMLInputElement>('[data-g-import-file]');
  const elTemizle = root.querySelector<HTMLButtonElement>('[data-g-temizle]');
  const elStreakVal = root.querySelector<HTMLElement>('[data-g-streak-val]');
  const elTodayVal = root.querySelector<HTMLElement>('[data-g-today-val]');
  const elStreakFill = root.querySelector<HTMLElement>('[data-g-streak-fill]');
  const elGoal = root.querySelector<HTMLSelectElement>('[data-g-goal]');
  const GOAL_KEY = '657:onparmak:gunluk-hedef';
  if (elGoal) {
    try { elGoal.value = localStorage.getItem(GOAL_KEY) || '3'; } catch {}
  }

  function gunAnahtari(raw: string): string {
    if (!raw) return '';
    const tr = raw.match(/^(\d{2})[./](\d{2})[./](\d{4})/);
    if (tr) return `${tr[3]}-${tr[2]}-${tr[1]}`;
    const iso = raw.match(/^(\d{4}-\d{2}-\d{2})/);
    return iso ? iso[1] : '';
  }

  function tarihBicimle(raw: string): string {
    if (!raw) return '';
    if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
      const dt = new Date(raw);
      if (!Number.isNaN(dt.getTime())) {
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Istanbul',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).formatToParts(dt);
        const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
        return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}`;
      }
    }
    const isoOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})(.*)$/);
    if (isoOnly) return `${isoOnly[3]}/${isoOnly[2]}/${isoOnly[1]}${isoOnly[4]}`;
    return raw.replace(/^(\d{2})\.(\d{2})\.(\d{4})/, '$1/$2/$3');
  }

  function seriHesapla(tum: GecmisKayit[]) {
    const gunSayac = new Map<string, number>();
    tum.forEach((r) => {
      const k = gunAnahtari(r.tarih);
      if (k) gunSayac.set(k, (gunSayac.get(k) || 0) + 1);
    });
    const bugun = new Date();
    const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const bugunKey = fmt(bugun);
    const bugunAdet = gunSayac.get(bugunKey) || 0;
    let seri = 0;
    const cursor = new Date(bugun);
    if (!gunSayac.has(bugunKey)) cursor.setDate(cursor.getDate() - 1);
    while (gunSayac.has(fmt(cursor))) {
      seri++;
      cursor.setDate(cursor.getDate() - 1);
    }
    const hedef = Math.max(1, Number(elGoal?.value || 3) || 3);
    const pct = Math.min(100, Math.round((bugunAdet / hedef) * 100));
    if (elStreakVal) elStreakVal.textContent = seri > 0 ? `🔥 ${seri} gün üst üste` : '🔥 Seriyi başlat';
    if (elTodayVal) elTodayVal.textContent = bugunAdet >= hedef ? `Bugün ${bugunAdet} / ${hedef} · Hedef tamam! ✓` : `Bugün ${bugunAdet} / ${hedef} çalışma`;
    if (elStreakFill) elStreakFill.style.width = `${pct}%`;
  }

  function oku(): GecmisKayit[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function kaydet(liste: GecmisKayit[]): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(liste));
      return true;
    } catch {
      return false;
    }
  }

  function esc(v: unknown) {
    return String(v ?? '').replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)
    );
  }

  function turEtiketi(tur?: string) {
    if (tur === 'duello') return 'Düello';
    if (tur === 'hiz') return 'Hız Testi';
    if (tur === 'sinav') return 'Sınav';
    if (tur === 'ders') return 'Ders';
    if (tur === 'oyun') return 'Oyun';
    if (tur === 'deneme') return 'Yarım deneme';
    return 'Çalışma';
  }

  function fmtSure(sn: number) {
    if (!sn) return '0 sn';
    const dk = Math.floor(sn / 60);
    const k = sn % 60;
    return dk ? (k ? `${dk} dk ${k} sn` : `${dk} dk`) : `${k} sn`;
  }

  function detayHTML(r: GecmisKayit, origIdx: number) {
    const kb = (r.klavye || 'f').toUpperCase();
    const stil = r.stil ? STIL_AD[r.stil] || r.stil : '657 Klasik';
    const imla = r.imla ? IMLA_AD[r.imla] || r.imla : '';
    const isHiz = r.tur === 'hiz';
    const durumRozet =
      r.tur === 'sinav'
        ? r.basarili
          ? '<span class="op-g-chip op-g-chip--ok">✓ Barajı Geçti</span>'
          : '<span class="op-g-chip op-g-chip--bad">✕ Baraj Altı</span>'
        : r.tur === 'duello'
          ? `<span class="op-g-chip ${r.basarili ? 'op-g-chip--ok' : ''}">⚔️ ${esc(r.yontem || 'Düello')}</span>`
          : '<span class="op-g-chip">Tamamlandı</span>';

    const metrikler = isHiz
      ? `
        <div class="op-g-mini"><small>Net Kelime/Dk</small><strong>${r.dks}</strong></div>
        <div class="op-g-mini"><small>Ham Kelime/Dk</small><strong>${r.rawWpm ?? '—'}</strong></div>
        <div class="op-g-mini"><small>Karakter/Dk</small><strong>${r.cpm ?? '—'}</strong></div>
        <div class="op-g-mini"><small>Doğruluk</small><strong>${r.dogruluk ? `%${r.dogruluk}` : '—'}</strong></div>
        <div class="op-g-mini"><small>Doğru Karakter</small><strong>${r.dogruKrk ?? '—'}</strong></div>
        <div class="op-g-mini"><small>Hatalı Karakter</small><strong>${r.hataliKrk ?? '—'}</strong></div>
        <div class="op-g-mini"><small>Geri Silme</small><strong>${r.geriSilme ?? '—'}</strong></div>
        <div class="op-g-mini"><small>Tutarlılık</small><strong>${r.tutarlilik != null ? `%${r.tutarlilik}` : '—'}</strong></div>`
      : `
        <div class="op-g-mini"><small>Net Kelime</small><strong>${r.net}</strong></div>
        <div class="op-g-mini"><small>Hız (DKS)</small><strong>${r.dks}</strong></div>
        <div class="op-g-mini"><small>Doğru Kelime</small><strong>${r.dogru}</strong></div>
        <div class="op-g-mini"><small>Hatalı Kelime</small><strong>${r.hatali}</strong></div>
        <div class="op-g-mini"><small>Atlanan Kelime</small><strong>${r.atlanan}</strong></div>
        <div class="op-g-mini"><small>Doğruluk</small><strong>${r.dogruluk ? `%${r.dogruluk}` : '—'}</strong></div>
        <div class="op-g-mini"><small>Hata Oranı</small><strong>${r.hataOrani != null ? `%${r.hataOrani}` : '—'}</strong></div>
        <div class="op-g-mini"><small>Süre</small><strong>${fmtSure(r.sure)}</strong></div>`;

    const hataBolumu =
      r.hataliKelimeler && r.hataliKelimeler.length
        ? `<div>
            <small style="display:block;font-size:12px;color:var(--op-muted);margin-bottom:6px">Hatalı yazılan kelimeler (ilk ${r.hataliKelimeler.length})</small>
            <div class="op-g-hatalar">${r.hataliKelimeler
              .map(
                (h) =>
                  `<span class="op-g-hata">${h.yazilan ? `<del>${esc(h.yazilan)}</del>` : ''}<ins>${esc(h.beklenen)}</ins></span>`
              )
              .join('')}</div>
          </div>`
        : '';

    const tekrarHref =
      r.tur === 'hiz'
        ? '/hiz-testi/'
        : r.tur === 'ders'
          ? '/dersler/'
          : r.tur === 'oyun'
            ? '/oyunlar/'
            : r.tur === 'duello'
              ? '/duello/'
              : r.grupId && r.metinIdx != null
                ? `/sinav/?grup=${encodeURIComponent(r.grupId)}&metin=${r.metinIdx}`
                : '/sinav/';

    return `
      <tr class="op-g-detay-row" data-g-detay-row>
        <td colspan="8">
          <div class="op-g-detay">
            <div class="op-g-meta">
              ${durumRozet}
              <span class="op-g-chip">${kb} Klavye</span>
              <span class="op-g-chip">${esc(stil)}</span>
              ${imla ? `<span class="op-g-chip">${esc(imla)}</span>` : ''}
              ${r.grup ? `<span class="op-g-chip">Grup: ${esc(r.grup)}</span>` : ''}
            </div>
            <div class="op-g-grid">${metrikler}</div>
            ${hataBolumu}
            <div class="op-g-aksiyon">
              <a class="op-kb-btn" style="text-decoration:none" href="${tekrarHref}">Bu çalışmayı tekrarla →</a>
              <button type="button" class="btn btn--quiet btn--kucuk" data-g-sil="${origIdx}">Kaydı sil</button>
            </div>
          </div>
        </td>
      </tr>`;
  }

  let ilkCizim = true;
  function ciz() {
    const tum = oku();
    const yazma = tum.filter(r=>r.tur!=='ders' && r.tur!=='oyun');
    if (ilkCizim && yazma.length && !yazma.some(r=>(r.klavye || 'f')===duzen)) duzen='all';
    ilkCizim=false;
    seriHesapla(tum);

    // Sekme sayıları
    const counts: Record<string, number> = {
      all: tum.length,
      f: tum.filter((k) => (k.klavye || 'f') === 'f').length,
      q: tum.filter((k) => k.klavye === 'q').length,
      e: tum.filter((k) => k.klavye === 'e').length,
    };
    const tabLabels: Record<string, string> = { all: 'Tümü', f: 'F Klavye', q: 'Q Klavye', e: 'E Klavye' };
    elTabs.forEach((b) => {
      const k = b.dataset.gKb || 'f';
      const a = k === duzen;
      b.setAttribute('aria-pressed', String(a));
      b.textContent = counts[k] ? `${tabLabels[k]} (${counts[k]})` : tabLabels[k];
    });

    const eslesen = tum
      .map((r, origIdx) => ({ r, origIdx }))
      .filter(({ r }) => (duzen === 'all' ? true : (r.klavye || 'f') === duzen))
      .filter(({ r }) => (turFiltre === 'all' ? true : (r.tur || 'calisma') === turFiltre));

    const liste = eslesen.map((x) => x.r);
    ozetle(liste, [duzen === 'all' ? 'Tüm klavyeler' : tabLabels[duzen], elTur?.selectedOptions[0]?.textContent].filter(Boolean).join(' · '), !yazma.length);
    const bestDks = liste.reduce((m, r) => Math.max(m, r.dks || 0), 0);
    const avgDks = liste.length ? Math.round(liste.reduce((a, b) => a + (b.dks || 0), 0) / liste.length) : 0;
    const bestNet = liste.reduce((m, r) => Math.max(m, r.net || 0), 0);
    const barajGecen = liste.filter((r) => r.tur === 'sinav' && r.basarili).length;
    const topSure = liste.reduce((m, r) => m + (r.sure || 0), 0);
    const validAcc = liste.filter((r) => Number.isFinite(r.dogruluk) && r.dogruluk > 0);
    const avgAcc = validAcc.length
      ? (validAcc.reduce((a, b) => a + b.dogruluk, 0) / validAcc.length).toFixed(1)
      : '—';

    const kbEtiket = duzen === 'all' ? 'Tümü' : duzen.toUpperCase();
    elOzet.innerHTML = `
      <div class="op-g-stat"><small>En Yüksek Hız (${kbEtiket})</small><strong>${bestDks || '—'}</strong><span>${avgDks ? `Ort. ${avgDks} kelime/dk` : 'Henüz veri yok'}</span></div>
      <div class="op-g-stat"><small>En Yüksek Net</small><strong>${bestNet || '—'}</strong><span>${barajGecen ? `${barajGecen} sınav barajı geçti` : `${liste.length} kayıtlı deneme`}</span></div>
      <div class="op-g-stat"><small>Ortalama Doğruluk</small><strong>${avgAcc === '—' ? '—' : `%${avgAcc}`}</strong><span>${validAcc.length} ölçümlü çalışma</span></div>
      <div class="op-g-stat"><small>Toplam Süre</small><strong>${topSure ? `${Math.max(1, Math.round(topSure / 60))} dk` : '0 dk'}</strong><span>${topSure ? `${topSure} saniye` : '—'}</span></div>`;

    // Gelişmiş SVG grafik
    const son = liste.slice(0, 20).reverse();
    if (elGrafikNot) elGrafikNot.textContent = son.length ? `Son ${son.length} çalışma` : 'Henüz veri yok';
    if (son.length) {
      const maxY = Math.max(100, ...son.map((r) => r.dks || 0));
      const w = 540;
      const h = 115;
      const padL = 32;
      const pts = son.map((r, i) => {
        const x = son.length > 1 ? padL + (i / (son.length - 1)) * (w - padL) : padL + (w - padL) / 2;
        const y = h - ((r.dks || 0) / maxY) * (h - 14);
        return { x, y, r };
      });
      const yMid = h - 0.5 * (h - 14);
      elGrafik.innerHTML = `
        <svg viewBox="0 0 560 135" style="width:100%;height:135px;display:block;overflow:visible" role="img" aria-label="Hız gelişimi grafiği">
          <line x1="${padL}" y1="${h}" x2="${w}" y2="${h}" stroke="var(--op-line)" stroke-width="1"/>
          <line x1="${padL}" y1="${yMid}" x2="${w}" y2="${yMid}" stroke="var(--op-line)" stroke-width="1" stroke-dasharray="3 3"/>
          <line x1="${padL}" y1="14" x2="${w}" y2="14" stroke="var(--op-line)" stroke-width="1" stroke-dasharray="3 3"/>
          <text x="0" y="${h + 4}" font-size="10" fill="var(--op-muted)">0</text>
          <text x="0" y="${yMid + 4}" font-size="10" fill="var(--op-muted)">${Math.round(maxY / 2)}</text>
          <text x="0" y="18" font-size="10" fill="var(--op-muted)">${maxY}</text>
          ${pts.length > 1 ? `<polyline fill="none" stroke="var(--op-accent)" stroke-width="2.5" points="${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}"/>` : ''}
          ${pts
            .map(
              (p) =>
                `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--op-accent)"><title>${esc(tarihBicimle(p.r.tarih))} · ${p.r.dks} hız · ${p.r.net} net · %${p.r.dogruluk || 0}</title></circle>`
            )
            .join('')}
        </svg>`;
    } else {
      elGrafik.innerHTML = `<p style="margin:0;color:var(--op-muted);font-size:13.5px">${kbEtiket} filtresi için henüz tamamlanmış çalışma yok.</p>`;
    }

    // Sınava Hazırlık İndeksi + Kişisel 15 Dk Günlük Koç + Çapraz Oturum Isı Haritası
    const hedefKb: KlavyeDuzeni = duzen === 'all' ? tercihOku().klavye : duzen;
    const prefix = window.location.pathname.startsWith('/on-parmak-app') ? '/on-parmak-app' : '';
    const tel = typeof localStorage !== 'undefined'
      ? telemetriOku(localStorage, hedefKb)
      : { tuslar: {}, ikililer: {}, oturumSayisi: 0, toplamVurus: 0, guncelleme: '' };
    const hataliSayisi = typeof localStorage !== 'undefined'
      ? Object.keys(hataliKelimeDepoOku(localStorage).aktif).length
      : 0;

    if (elKoc) {
      const rapor = sinavHazirlikAnalizi(tum, tel, hedefKb);
      if (elKocSeviye) elKocSeviye.textContent = `${hedefKb.toUpperCase()} Klavye · ${rapor.seviye}`;
      elKoc.innerHTML = `
        <div class="op-koc-ust">
          <div class="op-koc-skor">
            <div><strong>${rapor.puan}</strong><small>/ 100</small></div>
          </div>
          <div>
            <strong style="font-size:15px;color:var(--op-heading)">${esc(rapor.seviye)}</strong>
            <p style="margin:4px 0 0;font-size:13px;color:var(--op-muted)">${esc(rapor.aciklama)}</p>
            <div class="op-koc-meta">
              <span>Son ${rapor.degerlendirilenOturum} oturum · Ort. 3 dk eşdeğer: <strong style="color:var(--op-heading)">${rapor.ortNet} net</strong></span>
              <span>·</span>
              <span>Doğruluk: <strong style="color:var(--op-heading)">%${rapor.ortDogruluk}</strong></span>
              <span>·</span>
              <span>Baraj geçiş: <strong style="color:var(--op-heading)">%${rapor.barajGecisOrani}</strong></span>
              <span>·</span>
              <span>Sonraki hedef: <strong style="color:var(--op-accent)">${rapor.hedefSonrakiNet} net</strong></span>
            </div>
          </div>
        </div>
        <div class="op-plan">${planAdimlariHtml(gunlukPlan({ gecmis: tum, telemetri: tel, duzen: hedefKb, gruplar: planGruplari, hataliKelime: hataliSayisi, kok: prefix }))}
        </div>`;
    }

    if (elTelemetri) {
      const satirlar = hedefKb === 'q' ? KLAVYE_Q : hedefKb === 'e' ? KLAVYE_E : KLAVYE_F;
      const harfSatirlari = satirlar.slice(1, 4);
      const msDegerler = Object.values(tel.tuslar).map((v) => v.emaMs).filter((m) => m > 0);
      const minMs = msDegerler.length ? Math.min(...msDegerler) : 120;
      const maxMs = msDegerler.length ? Math.max(...msDegerler) : 340;
      const yavasIkili = enYavasIkililer(tel, 10);
      const yavasHarfButonu = `<a class="op-kb-btn" style="text-decoration:none;font-size:12px" href="${prefix}/sinav/?yontem=yavas-harf&klavye=${hedefKb}&sure=180">Yavaş Harfleri Çalış →</a>`;
      if (elTelNot) {
        elTelNot.textContent = tel.toplamVurus > 0
          ? `${hedefKb.toUpperCase()} Klavye · ${tel.toplamVurus.toLocaleString('tr-TR')} vuruş · ${tel.oturumSayisi} oturum`
          : `${hedefKb.toUpperCase()} Klavye · Veri toplanıyor`;
      }

      const duzeltme = tel.backspace;
      const backspaceHtml = `<div class="op-hm-duzeltme"><strong>Backspace</strong><span>${duzeltme ? `${duzeltme.adet.toLocaleString('tr-TR')} kullanım${duzeltme.olculen ? ` · ${duzeltme.emaMs} ms` : ''}` : 'Henüz ölçüm yok'}</span></div>`;
      if (tel.toplamVurus < 5) {
        elTelemetri.innerHTML = `<p style="margin:0;font-size:13.5px;color:var(--op-muted)">
          Sınav, Hız Testi veya Dersler modunda bir çalışma tamamladığınızda <strong>${hedefKb.toUpperCase()} klavye</strong> için çapraz oturum harf gecikme ısı haritası (ms), Keybr ustalık güveni (%) ve en yavaş 10 harf ikilisi (bigram) burada otomatik oluşur.
        </p>` + backspaceHtml;
      } else {
        const kbHtml = `<div class="op-hm-kb">${harfSatirlari
          .map(
            (satir) => `<div class="op-hm-row">${satir
              .filter((t) => /^[a-zçğıöşü]$/.test(t.ch))
              .map((t) => {
                const v = tel.tuslar[t.ch];
                if (!v || v.dogru + v.hata === 0) {
                  return `<span class="op-hm-key" data-hm-bos="1" title="${t.ch.toLocaleUpperCase('tr-TR')}: Henüz veri yok"><b>${esc(t.label ?? t.ch.toLocaleUpperCase('tr-TR'))}</b><small>—</small></span>`;
                }
                const renk = isiRengi(v.emaMs, minMs, maxMs);
                const guven = tusGuvenPuani(v);
                return `<span class="op-hm-key" style="--hm-bg:${renk.bg};--hm-fg:${renk.fg};border-color:${renk.border}" title="${t.ch.toLocaleUpperCase('tr-TR')} · ${v.emaMs} ms · Güven %${guven} · ${v.dogru} doğru / ${v.hata} hata"><b>${esc(t.label ?? t.ch.toLocaleUpperCase('tr-TR'))}</b><small>${v.emaMs}ms</small><small>%${guven}</small></span>`;
              })
              .join('')}</div>`
          )
          .join('')}</div>`;

        const ikiliHtml = yavasIkili.length
          ? `<div class="op-hm-ikili-baslik">
              <strong style="font-size:13.5px;color:var(--op-heading)">En Yavaş ${yavasIkili.length} Harf İkilisi (Bigram)</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <a class="op-kb-btn" style="text-decoration:none;font-size:12px" href="${prefix}/sinav/?yontem=zayif-ikili&klavye=${hedefKb}&sure=180">Yavaş İkilileri Çalış →</a>
                <a class="op-kb-btn" style="text-decoration:none;font-size:12px" href="${prefix}/sinav/?yontem=adaptif-koc&klavye=${hedefKb}&sure=180">Adaptif Koç Başlat →</a>
              </div>
            </div>
            <div class="op-hm-ikili-list">${yavasIkili
              .map(
                (ik) => `<span class="op-hm-ikili"><strong>${esc(ik.ikili.toLocaleUpperCase('tr-TR'))}</strong><span>${ik.emaMs} ms (${ik.adet}×)</span>${ik.ayniParmak ? '<span class="op-hm-tag">Aynı parmak</span>' : ''}</span>`
              )
              .join('')}</div>`
          : `<p style="margin:0;font-size:12.5px;color:var(--op-muted)">Bigram (ikili harf geçişi) sıralaması için en az 2 kez ölçülmüş harf geçişleri birikmeye devam ediyor.</p>`;

        elTelemetri.innerHTML = kbHtml + backspaceHtml + `<div class="op-hm-ikili-baslik">${yavasHarfButonu}</div>` + ikiliHtml;
      }
    }

    // Zayıf tuşlar özeti
    if (elZayifKart && elZayif) {
      const zayif = typeof localStorage !== 'undefined' ? zayifTuslarV2Oku(localStorage, hedefKb) : {};
      const entries = Object.entries(zayif).slice(0, 12);
      if (entries.length) {
        elZayifKart.hidden = false;
        elZayif.innerHTML = `<div class="op-g-tus-list">${entries
          .map(([tus, sayi]) => `<span class="op-g-tus"><kbd>${esc(tus === ' ' ? 'Boşluk' : tus.toLocaleUpperCase('tr-TR'))}</kbd><span>${sayi} hata</span></span>`)
          .join('')}</div>`;
      } else {
        elZayifKart.hidden = true;
      }
    }

    // Tablo + sıralama + genişleyen detay satırı
    if (eslesen.length) {
      const carpan = siraYon === 'asc' ? 1 : -1;
      const sirali = [...eslesen].sort((a, b) => {
        if (siraAlan === 'tarih') return (b.origIdx - a.origIdx) * carpan; // origIdx 0 = en yeni
        if (siraAlan === 'metin') return a.r.metin.localeCompare(b.r.metin, 'tr-TR') * carpan;
        if (siraAlan === 'tur') return turEtiketi(a.r.tur).localeCompare(turEtiketi(b.r.tur), 'tr-TR') * carpan;
        return ((a.r[siraAlan] || 0) - (b.r[siraAlan] || 0)) * carpan;
      });
      const thBtn = (alan: typeof siraAlan, etiket: string) => {
        const aktif = siraAlan === alan;
        const ico = aktif ? (siraYon === 'asc' ? '▲' : '▼') : '⇅';
        const aria = aktif ? (siraYon === 'asc' ? 'ascending' : 'descending') : 'none';
        return `<th aria-sort="${aria}"><button type="button" class="op-sort-btn" data-g-sira="${alan}" data-active="${aktif}">${etiket}<span class="op-sort-ico" aria-hidden="true">${ico}</span></button></th>`;
      };
      elTablo.innerHTML = `<div style="overflow-x:auto"><table class="grid op-g-table">
        <thead><tr>${thBtn('tarih', 'Tarih')}${thBtn('metin', 'Metin')}${thBtn('tur', 'Tür')}${thBtn('dks', 'Hız')}${thBtn('net', 'Net')}${thBtn('dogruluk', 'Doğruluk')}${thBtn('sure', 'Süre')}<th style="text-align:right">Detay</th></tr></thead>
        <tbody>${sirali
          .map(({ r, origIdx }) => {
            const open = acikIdx === origIdx;
            const tarihStr = tarihBicimle(r.tarih);
            return `<tr class="op-g-row ${open ? 'is-open' : ''}" data-g-row="${origIdx}">
              <td class="op-g-nowrap">${esc(tarihStr)}</td>
              <td class="op-g-metin"><strong>${esc(r.metin)}</strong>${r.grup && r.grup !== 'Hız Testi' ? `<small>${esc(r.grup)}</small>` : ''}</td>
              <td class="op-g-nowrap">${turEtiketi(r.tur)}</td>
              <td class="op-g-num"><strong>${r.dks}</strong></td>
              <td class="op-g-num">${r.net}</td>
              <td class="op-g-num">${r.dogruluk ? `%${r.dogruluk}` : '—'}</td>
              <td class="op-g-nowrap">${fmtSure(r.sure)}</td>
              <td class="op-g-nowrap" style="text-align:right"><button type="button" class="btn btn--quiet btn--kucuk op-g-detay-btn" data-g-toggle="${origIdx}" aria-expanded="${open}">${open ? 'Gizle ▴' : 'Detay ▾'}</button></td>
            </tr>${open ? detayHTML(r, origIdx) : ''}`;
          })
          .join('')}</tbody>
      </table></div>`;
    } else {
      elTablo.innerHTML = '<p style="margin:0;color:var(--op-muted);font-size:13.5px">Bu filtrede henüz kayıt bulunmuyor.</p>';
    }
  }

  elTabs.forEach((b) =>
    b.addEventListener('click', () => {
      duzen = (b.dataset.gKb as KlavyeDuzeni | 'all') || 'f';
      // Geçmiş filtresi kullanıcının sınav için seçtiği klavyeyi değiştirmesin.
      acikIdx = null;
      ciz();
    })
  );

  elTur?.addEventListener('change', () => {
    turFiltre = elTur.value || 'all';
    acikIdx = null;
    ciz();
  });

  elTablo.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const siraBtn = target.closest<HTMLButtonElement>('[data-g-sira]');
    if (siraBtn) {
      const alan = (siraBtn.dataset.gSira as typeof siraAlan) || 'tarih';
      if (siraAlan === alan) {
        siraYon = siraYon === 'desc' ? 'asc' : 'desc';
      } else {
        siraAlan = alan;
        siraYon = alan === 'metin' || alan === 'tur' ? 'asc' : 'desc';
      }
      ciz();
      return;
    }
    const silBtn = target.closest<HTMLButtonElement>('[data-g-sil]');
    if (silBtn) {
      const idx = Number(silBtn.dataset.gSil);
      const tum = oku();
      tum.splice(idx, 1);
      kaydet(tum);
      acikIdx = null;
      ciz();
      return;
    }
    if (target.closest('a')) return;
    const toggleBtn = target.closest<HTMLButtonElement>('[data-g-toggle]');
    const row = target.closest<HTMLTableRowElement>('[data-g-row]');
    const idxStr = toggleBtn?.dataset.gToggle ?? row?.dataset.gRow;
    if (idxStr != null) {
      const idx = Number(idxStr);
      acikIdx = acikIdx === idx ? null : idx;
      ciz();
    }
  });

  elCsv?.addEventListener('click', () => {
    const liste = oku();
    const rows = ['Tarih,Klavye,Grup,Metin,Tur,Stil,Hiz,Net,Dogru,Hatali,Atlanan,Dogruluk,Sure'];
    liste.forEach((r) =>
      rows.push(
        `"${tarihBicimle(r.tarih)}",${r.klavye || 'f'},"${r.grup || ''}","${r.metin}",${r.tur || 'calisma'},${r.stil || 'klasik'},${r.dks},${r.net},${r.dogru},${r.hatali},${r.atlanan},${r.dogruluk},${r.sure}`
      )
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = '657-onparmak-gecmis.csv';
    a.click();
  });

  elGoal?.addEventListener('change', () => {
    try { localStorage.setItem(GOAL_KEY, elGoal.value); } catch {}
    seriHesapla(oku());
  });

  elJson?.addEventListener('click', () => {
    try {
      const yedek = gecmisYedegiOlustur(oku());
      const tarih = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      const url = URL.createObjectURL(new Blob([yedek], { type: 'application/json;charset=utf-8' }));
      a.href = url;
      a.download = `657-onparmak-yedek-${tarih}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch {
      alert('Geçmiş geçerli bir JSON yedeğine dönüştürülemedi.');
    }
  });
  elImport?.addEventListener('click', () => elImportFile?.click());
  elImportFile?.addEventListener('change', async () => {
    const file = elImportFile.files?.[0];
    if (!file) return;
    try {
      if (file.size > GECMIS_YEDEK_BOYUTU) throw new Error();
      const yedek = gecmisYedegiOku(await file.text());
      let eklenecek: GecmisKayit[];
      let kapasiteAsimi: number;
      try {
        const hamGecmis = localStorage.getItem(STORAGE_KEY);
        const mevcut: GecmisKayit[] = hamGecmis === null ? [] : JSON.parse(hamGecmis);
        if (!Array.isArray(mevcut)) throw new Error();
        const yeniAdaylar = yeniGecmisKayitlari(mevcut, yedek);
        const bosYer = Math.max(0, GECMIS_KAYIT_SINIRI - mevcut.length);
        eklenecek = yeniAdaylar.slice(0, bosYer);
        kapasiteAsimi = yeniAdaylar.length - eklenecek.length;
        if (eklenecek.length) {
          const yeniGecmis = JSON.stringify([...mevcut, ...eklenecek]);
          localStorage.setItem(STORAGE_KEY, yeniGecmis);
          if (localStorage.getItem(STORAGE_KEY) !== yeniGecmis) throw new Error();
        }
      } catch {
        alert('Geçmiş depolaması okunamadı veya yeni kayıtlar doğrulanamadı.');
        return;
      }
      ciz();
      if (kapasiteAsimi > 0) {
        alert(`${eklenecek.length} yeni kayıt geri yüklendi. ${GECMIS_KAYIT_SINIRI} kayıt sınırı nedeniyle ${kapasiteAsimi} kayıt eklenemedi.`);
      } else if (eklenecek.length) {
        alert(`${eklenecek.length} yeni kayıt başarıyla geri yüklendi.`);
      } else {
        alert('Yedekte eklenecek yeni kayıt bulunamadı.');
      }
    } catch {
      alert('Geçerli bir 657 OnParmak JSON yedeği seçin. Geçmişiniz değişmedi.');
    } finally {
      elImportFile.value = '';
    }
  });
  elTemizle?.addEventListener('click', () => {
    if (!window.confirm('Bu tarayıcıdaki çalışma geçmişi ve günlük ölçümler silinsin mi?')) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
      gunlukTemizle(localStorage);
    } catch {}
    window.dispatchEvent(new Event('op-gunluk-temizlendi'));
    acikIdx = null;
    ciz();
  });

  ciz();
  // Metin listesi plan bağlantısına çalışılmamış metni ekler; gelmezse plan listesiz çalışır.
  fetch('/veri/klavye-metin-onizlemeleri.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((paket: { gruplar: MetinGrupOzet[] } | null) => {
      if (paket) { planGruplari = paket.gruplar; ciz(); }
    })
    .catch(() => {});
}
