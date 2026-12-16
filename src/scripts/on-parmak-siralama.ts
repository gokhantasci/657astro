import { klavyeKimligi, KLAVYE_SERVIS } from '../lib/klavye-kimlik';

const kok = document.querySelector<HTMLElement>('[data-ys]')!;
const bul = <T extends HTMLElement>(s: string) => kok.querySelector<T>(s)!;
const durum = bul('[data-ys-durum]');
const basla = bul<HTMLButtonElement>('[data-ys-basla]');
const alan = bul('[data-ys-alan]');
const yazi = bul<HTMLTextAreaElement>('[data-ys-yazi]');
const liste = bul('[data-ys-liste]');
let donem = 'gun';

const gonder = (yol: string, veri: object) =>
  fetch(`${KLAVYE_SERVIS}/${yol}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kimlik: klavyeKimligi(), ...veri }),
  });

function satir(hucreler: (string | number)[]) {
  const tr = document.createElement('tr');
  for (const h of hucreler) tr.insertCell().textContent = String(h);
  return tr;
}

function bilgiSatiri(metin: string) {
  const tr = satir([metin]);
  tr.cells[0].colSpan = 4;
  liste.replaceChildren(tr);
}

async function listeyiYukle() {
  try {
    const yanit = await fetch(`${KLAVYE_SERVIS}/liderlik?donem=${donem}`);
    if (!yanit.ok) throw new Error();
    const veri = (await yanit.json()) as { liste: { ad: string; dogru: number; yanlis: number }[] };
    if (!veri.liste.length) return bilgiSatiri('Bu dönemde henüz sonuç yok.');
    liste.replaceChildren(...veri.liste.map((k, i) => satir([i + 1, k.ad, k.dogru, k.yanlis])));
  } catch {
    bilgiSatiri('Sıralama şu an alınamıyor.');
  }
}

async function bitir(id: string) {
  yazi.disabled = true;
  durum.textContent = 'Sonuç hesaplanıyor…';
  try {
    const yanit = await gonder('yaris/bitir', { id, yazilan: yazi.value });
    const s = await yanit.json();
    if (!yanit.ok) throw new Error();
    durum.textContent = `${s.ad}: ${s.dogru} doğru, ${s.yanlis} yanlış kelime.` +
      (s.listede ? '' : ' Bu deneme listeye girmedi.');
  } catch {
    durum.textContent = 'Sonuç gönderilemedi. Yeniden yarışabilirsiniz.';
  }
  basla.disabled = false;
  void listeyiYukle();
}

basla.addEventListener('click', async () => {
  basla.disabled = true;
  durum.textContent = 'Metin hazırlanıyor…';
  let yaris: { id: string; metin: string; sure: number; ad: string };
  try {
    const yanit = await gonder('yaris/basla', {});
    if (!yanit.ok) throw new Error();
    yaris = await yanit.json();
  } catch {
    durum.textContent = 'Yarış şu an başlatılamıyor.';
    basla.disabled = false;
    return;
  }
  bul('[data-ys-metin]').textContent = yaris.metin;
  bul('[data-ys-metin]').scrollTop = 0;
  alan.hidden = false;
  yazi.disabled = false;
  yazi.value = '';
  yazi.focus();
  durum.textContent = `Takma adınız: ${yaris.ad}`;
  const bitis = performance.now() + yaris.sure * 1000;
  const sayac = bul('[data-ys-sure]');
  const tik = setInterval(() => {
    const kalan = Math.max(0, Math.ceil((bitis - performance.now()) / 1000));
    sayac.textContent = `${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, '0')}`;
    if (!kalan) {
      clearInterval(tik);
      void bitir(yaris.id);
    }
  }, 200);
});

for (const olay of ['paste', 'drop'] as const) yazi.addEventListener(olay, (e) => e.preventDefault());

for (const dugme of kok.querySelectorAll<HTMLButtonElement>('[data-ys-donem]')) {
  dugme.addEventListener('click', () => {
    donem = dugme.dataset.ysDonem!;
    for (const d of kok.querySelectorAll('[data-ys-donem]')) d.setAttribute('aria-pressed', String(d === dugme));
    void listeyiYukle();
  });
}

void listeyiYukle();
