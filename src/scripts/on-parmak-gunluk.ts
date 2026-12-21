import { dunOzeti, gunlukOku, gunlukZamanSay } from '../lib/onparmak-gunluk';

const panel = document.querySelector<HTMLElement>('[data-op-dun]');
const tablo = document.querySelector<HTMLTableSectionElement>('[data-op-gunluk-satirlar]');
const tr = new Intl.NumberFormat('tr-TR');
const yaz = (s: number | undefined) => s === undefined ? '—' : tr.format(s);
function sure(ms: number | undefined) {
  if (ms === undefined) return '—';
  const sn = Math.floor(ms / 1000);
  if (sn < 60) return `${tr.format(sn)} sn`;
  const dk = Math.floor(sn / 60);
  if (dk < 60) return `${tr.format(dk)} dk`;
  return `${tr.format(Math.floor(dk / 60))} sa ${dk % 60} dk`;
}

function tabloyuGuncelle() {
  if (!tablo) return;
  try {
    const kayitlar = gunlukOku(localStorage);
    const satirlar = kayitlar.map(kayit => {
      const row = document.createElement('tr');
      const gun = document.createElement('th');
      const zaman = document.createElement('time');
      zaman.dateTime = kayit.gun;
      zaman.textContent = kayit.gun.split('-').reverse().join('.');
      gun.scope = 'row';
      gun.append(zaman);
      row.append(gun);
      const diger = kayit.tus === undefined ? undefined : (kayit.bilinmeyenTus ?? 0) + (kayit.eskiTus ?? 0);
      for (const deger of [yaz(kayit.tus), yaz(kayit.dogruTus), yaz(kayit.yanlisTus), yaz(kayit.backspaceTus), yaz(diger),
        yaz(kayit.dogruKelime), yaz(kayit.yanlisKelime), sure(kayit.gorunurMs)]) {
        row.insertCell().textContent = deger;
      }
      return row;
    });
    if (!satirlar.length) {
      const row = document.createElement('tr');
      const cell = row.insertCell();
      cell.colSpan = 9;
      cell.textContent = 'Henüz günlük kayıt yok.';
      satirlar.push(row);
    }
    tablo.replaceChildren(...satirlar);
  } catch { /* Tarayıcı depolamayı engellemiş olabilir. */ }
}

let oncekiOdak: HTMLElement | null = null;

function dunKapat(odagiGeriVer = false) {
  if (!panel || panel.hidden) return;
  const icerde = panel.contains(document.activeElement);
  panel.hidePopover?.();
  panel.hidden = true;
  if (odagiGeriVer && icerde) {
    const hedef = oncekiOdak?.isConnected ? oncekiOdak : document.getElementById('icerik');
    hedef?.focus({ preventScroll: true });
  }
}

function dunGoster() {
  if (!panel || !panel.hidden || document.visibilityState !== 'visible') return;
  if (document.querySelector('dialog[open]') || document.fullscreenElement) return;
  try {
    const dun = dunOzeti(localStorage);
    if (dun) {
      const parcalar: string[] = [];
      if (dun.tus !== undefined) parcalar.push(`${yaz(dun.tus)} tuşa bastın`);
      if (dun.dogruKelime !== undefined) parcalar.push(`${yaz(dun.dogruKelime)} doğru ve ${yaz(dun.yanlisKelime)} yanlış kelime yazdın`);
      if (dun.gorunurMs !== undefined) parcalar.push(`OnParmak'ta ${sure(dun.gorunurMs)} geçirdin`);
      panel.hidden = false;
      panel.showPopover?.();
      panel.querySelector('[data-op-dun-veri]')!.textContent = `Dün ${parcalar.join(', ')}.`;
    }
  } catch { /* Herhangi bir ölçüm veya mesaj kaydedilemez. */ }
}
panel?.addEventListener('focusin', event => {
  if (event.relatedTarget instanceof HTMLElement && !panel.contains(event.relatedTarget)) {
    oncekiOdak = event.relatedTarget;
  }
});
panel?.querySelector('[data-op-dun-kapat]')?.addEventListener('click', () => dunKapat(true));
panel?.querySelector('a')?.addEventListener('click', () => dunKapat());
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) dunKapat(true);
});
document.addEventListener('input', event => {
  if (event.target instanceof HTMLElement && event.target.matches('textarea, [data-op-giris], [contenteditable=true]')) dunKapat();
});
document.addEventListener('close', dunGoster, true);
document.addEventListener('fullscreenchange', () => document.fullscreenElement ? dunKapat() : dunGoster());

let onceki = document.visibilityState === 'visible' && document.hasFocus() ? Date.now() : null;
function araligiKaydet(devam: boolean) {
  const simdi = Date.now();
  if (onceki !== null) {
    try { gunlukZamanSay(localStorage, onceki, simdi); } catch { /* Yerel depolama kapalı. */ }
  }
  onceki = devam ? simdi : null;
  tabloyuGuncelle();
}
const odakta = () => document.visibilityState === 'visible' && document.hasFocus();
window.setInterval(() => araligiKaydet(odakta()), 5_000);
window.addEventListener('focus', () => { araligiKaydet(odakta()); dunGoster(); });
window.addEventListener('blur', () => araligiKaydet(false));
window.addEventListener('pageshow', () => { araligiKaydet(odakta()); dunGoster(); });
window.addEventListener('pagehide', () => { dunKapat(); araligiKaydet(false); });
document.addEventListener('visibilitychange', () => { araligiKaydet(odakta()); dunGoster(); });
window.addEventListener('storage', tabloyuGuncelle);
window.addEventListener('op-gunluk-temizlendi', () => {
  dunKapat();
  onceki = odakta() ? Date.now() : null;
  tabloyuGuncelle();
});
tabloyuGuncelle();
dunGoster();
