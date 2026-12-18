const ONE_DAY = 86_400_000;
const ISTANBUL_OFFSET = 3 * 3_600_000;
const PREFIX = '657:onparmak:gunluk:v1:';
const HISTORY = '657:onparmak:gecmis';
const OZET = '657:onparmak:dun-gosterildi:v1';
type Depo = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;
type Olcum = {
  tus?: number; dogruTus?: number; yanlisTus?: number; backspaceTus?: number; bilinmeyenTus?: number; eskiTus?: number; tusSurumu?: number; gorunurMs?: number;
  dogruKelime?: number; yanlisKelime?: number;
};
export type Gunluk = Olcum & { gun: string };

export function gunKimligi(ms: number): string {
  return new Date(ms + ISTANBUL_OFFSET).toISOString().slice(0, 10);
}

function sayi(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function oku(depo: Depo, anahtar: string): unknown {
  try { return JSON.parse(depo.getItem(anahtar) || 'null'); } catch { return null; }
}

function olcumOku(depo: Depo, gun: string): Olcum {
  const ham = oku(depo, PREFIX + gun) as Record<string, unknown> | null;
  const sonuc: Olcum = {};
  for (const alan of ['tus', 'dogruTus', 'yanlisTus', 'backspaceTus', 'bilinmeyenTus', 'eskiTus', 'tusSurumu', 'gorunurMs', 'dogruKelime', 'yanlisKelime'] as const) {
    if (sayi(ham?.[alan])) sonuc[alan] = ham[alan];
  }
  return sonuc;
}

function ekle(depo: Depo, gun: string, fark: Olcum, tusOlcumu = false) {
  const sonuc = olcumOku(depo, gun);
  if (tusOlcumu && sonuc.tusSurumu !== 2) {
    if (sonuc.tus) sonuc.eskiTus = sonuc.tus;
    delete sonuc.dogruTus;
    delete sonuc.yanlisTus;
    delete sonuc.bilinmeyenTus;
    delete sonuc.backspaceTus;
    sonuc.tusSurumu = 2;
  }
  for (const anahtar of Object.keys(fark) as (keyof Olcum)[]) {
    sonuc[anahtar] = (sonuc[anahtar] ?? 0) + (fark[anahtar] ?? 0);
  }
  try {
    depo.setItem(PREFIX + gun, JSON.stringify(sonuc));
    return true;
  } catch {
    return false;
  }
}

type TusSinifi = boolean | 'backspace' | undefined;

export function gunlukTusSay(depo: Depo, dogru: TusSinifi, an = Date.now()) {
  ekle(depo, gunKimligi(an), {
    tus: 1, dogruTus: dogru === true ? 1 : 0, yanlisTus: dogru === false ? 1 : 0,
    backspaceTus: dogru === 'backspace' ? 1 : 0, bilinmeyenTus: dogru === undefined ? 1 : 0,
  }, true);
}

/** Hatalı kelime boyu sonraki kelimenin harf konumunu kaydırmamalı. */
export function tusSinifiniBelirle(yazilan: string, konum: number, tus: string, hedef: string): TusSinifi {
  if (tus === 'Backspace') return 'backspace';
  const onceki = yazilan.slice(0, konum);
  const kelimeler = onceki.match(/\S+/g) ?? [];
  const ayrildi = /\s$/.test(onceki);
  const tamamlanan = ayrildi ? kelimeler : kelimeler.slice(0, -1);
  const parca = ayrildi ? '' : kelimeler.at(-1) ?? '';
  const hedefler = hedef.trim().match(/\S+/g) ?? [];
  if (!hedefler.length) return undefined;
  let kelimeIdx = 0;
  for (let i = 0; i < tamamlanan.length && kelimeIdx < hedefler.length; i++) {
    const kelime = tamamlanan[i];
    if (kelime === hedefler[kelimeIdx]) {
      kelimeIdx++;
      continue;
    }
    const atlama = hedefler.slice(kelimeIdx + 1, kelimeIdx + 4).indexOf(kelime);
    if (atlama >= 0) kelimeIdx += atlama + 2;
    else if (tamamlanan[i + 1] !== hedefler[kelimeIdx]) kelimeIdx++;
  }
  const beklenen = hedefler[kelimeIdx];
  if (!beklenen) return false;
  if (/\s/.test(tus)) return parca.length > 0 && parca.length === beklenen.length && (kelimeIdx < hedefler.length - 1 || /\s$/.test(hedef));
  return tus === beklenen[parca.length];
}

export function gunlukMetinGirisiniOlc(
  alan: HTMLInputElement | HTMLTextAreaElement,
  etkin: () => boolean,
  hedef: () => string,
  vurus?: (tus: string, sinif: TusSinifi) => void,
) {
  let fiziksel = false;
  function say(tus: string) {
    const konum = alan.selectionStart ?? alan.value.length;
    const sinif = tusSinifiniBelirle(alan.value, konum, tus, hedef());
    try { gunlukTusSay(localStorage, sinif); } catch { /* Yerel depolama kapalı. */ }
    vurus?.(tus, sinif);
  }
  alan.addEventListener('keydown', ham => {
    const olay = ham as KeyboardEvent;
    if (!etkin() || olay.isComposing || olay.metaKey) return;
    if ((olay.ctrlKey || olay.altKey) && !olay.getModifierState('AltGraph')) return;
    if (olay.key !== 'Backspace' && [...olay.key].length !== 1) return;
    fiziksel = true;
    setTimeout(() => { fiziksel = false; }, 0);
    say(olay.key);
  });
  alan.addEventListener('beforeinput', ham => {
    const olay = ham as InputEvent;
    if (fiziksel) {
      fiziksel = false;
      return;
    }
    if (!etkin() || olay.isComposing) return;
    if (olay.inputType === 'deleteContentBackward') say('Backspace');
    if (olay.inputType === 'insertText' && olay.data && [...olay.data].length === 1) say(olay.data);
  });
}

export function gunlukKelimeSay(depo: Depo, dogruKelime: number, yanlisKelime: number, an = Date.now()) {
  return ekle(depo, gunKimligi(an), { dogruKelime, yanlisKelime });
}

export function gunlukZamanSay(depo: Depo, baslangic: number, bitis: number) {
  if (bitis <= baslangic || bitis - baslangic > 15_000) return;
  const sonrakiGun = Math.floor((baslangic + ISTANBUL_OFFSET) / ONE_DAY + 1) * ONE_DAY - ISTANBUL_OFFSET;
  const ara = Math.min(bitis, sonrakiGun);
  if (ara > baslangic) ekle(depo, gunKimligi(baslangic), { gorunurMs: ara - baslangic });
  if (bitis > ara) ekle(depo, gunKimligi(ara), { gorunurMs: bitis - ara });
}

export function gunlukOku(depo: Depo, simdi = Date.now()): Gunluk[] {
  const ilk = gunKimligi(simdi - 89 * ONE_DAY);
  const son = gunKimligi(simdi);
  const gunler = new Map<string, Gunluk>();
  const al = (gun: string) => {
    let kayit = gunler.get(gun);
    if (!kayit) {
      kayit = { gun, ...olcumOku(depo, gun) };
      if (kayit.tusSurumu !== 2 && kayit.tus !== undefined) {
        kayit.eskiTus = kayit.tus;
        delete kayit.dogruTus;
        delete kayit.yanlisTus;
        delete kayit.bilinmeyenTus;
        delete kayit.backspaceTus;
      }
      gunler.set(gun, kayit);
    }
    return kayit;
  };
  const silinecek: string[] = [];
  for (let i = 0; i < depo.length; i++) {
    const anahtar = depo.key(i);
    if (!anahtar?.startsWith(PREFIX)) continue;
    const gun = anahtar.slice(PREFIX.length);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(gun)) continue;
    if (gun < ilk) silinecek.push(anahtar);
    else if (gun <= son) al(gun);
  }
  for (const anahtar of silinecek) {
    try { depo.removeItem(anahtar); } catch { /* Okuma korunur. */ }
  }
  const gecmis = oku(depo, HISTORY);
  if (Array.isArray(gecmis)) {
    for (const satir of gecmis) {
      // Ders ve hız testi geçmişindeki yaklaşık kelime alanları bu ölçüme dahil edilmez.
      if (!satir || satir.gunlukOlcumeEklendi || (satir.tur && !['calisma', 'sinav'].includes(satir.tur))) continue;
      const an = Date.parse(satir.tarih);
      if (!Number.isFinite(an) || !sayi(satir.dogru) || !sayi(satir.hatali)) continue;
      const gun = gunKimligi(an);
      if (gun < ilk || gun > son) continue;
      const kayit = al(gun);
      kayit.dogruKelime = (kayit.dogruKelime ?? 0) + satir.dogru;
      const yanlis = sayi(satir.yazilanKelime) ? Math.max(0, satir.yazilanKelime - satir.dogru) : satir.hatali;
      kayit.yanlisKelime = (kayit.yanlisKelime ?? 0) + yanlis;
    }
  }
  return [...gunler.values()].sort((a, b) => b.gun.localeCompare(a.gun));
}

export function dunOzeti(depo: Depo, simdi = Date.now()): Gunluk | undefined {
  const bugun = gunKimligi(simdi);
  if (depo.getItem(OZET) === bugun) return;
  const dun = gunlukOku(depo, simdi).find(kayit => kayit.gun === gunKimligi(simdi - ONE_DAY));
  if (!dun) return;
  depo.setItem(OZET, bugun);
  return dun;
}

export function gunlukTemizle(depo: Depo) {
  for (let i = depo.length - 1; i >= 0; i--) {
    const anahtar = depo.key(i);
    if (anahtar?.startsWith(PREFIX)) depo.removeItem(anahtar);
  }
  depo.removeItem(OZET);
}
