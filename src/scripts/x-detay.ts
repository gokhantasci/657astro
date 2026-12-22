// Her arşivde ve ana sayfada bir pencere. Gönderi değişse bile açık kopya korunur.
const pencere = document.createElement('dialog');
pencere.className = 'x-detay';
pencere.setAttribute('aria-label', 'Gönderi ayrıntısı');
const ust = document.createElement('header');
const marka = document.createElement('span');
marka.className = 'x-detay__marka';
const rozet = document.createElement('span');
rozet.className = 'x-detay__rozet';
rozet.textContent = '657';
marka.append(rozet, 'X Gönderisi');
const kapat = document.createElement('button');
kapat.type = 'button';
kapat.textContent = 'Kapat ×';
kapat.autofocus = true;
kapat.addEventListener('click', () => pencere.close());
ust.append(marka, kapat);
const icerik = document.createElement('div');
icerik.className = 'x-kart';
pencere.append(ust, icerik);
pencere.addEventListener('close', () => icerik.replaceChildren());
pencere.addEventListener('click', e => {
  if (e.target !== pencere) return;
  const r = pencere.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) pencere.close();
});

function goster(kart: HTMLElement) {
  const kopya = kart.cloneNode(true) as HTMLElement;
  kopya.querySelector('.x-daha')?.remove();
  kopya.querySelector('.x-ac')?.removeAttribute('tabindex');
  icerik.replaceChildren(...kopya.childNodes);
  if (!pencere.isConnected) document.body.append(pencere);
  pencere.showModal();
  pencere.scrollTop = 0;
}

// Satır sayısı metne, fonta, görsele ve genişliğe bağlıdır. Canlı akışta ve
// arama sonuçlarında yeni eklenen kartlar da aynı ölçümü yapar.
class XGonderi extends HTMLElement {
  private boyut = new ResizeObserver(() => this.olc());
  private olc() {
    const metin = this.querySelector<HTMLElement>('.x-metin')!;
    const daha = this.querySelector<HTMLButtonElement>('.x-daha')!;
    daha.hidden = metin.scrollHeight <= metin.clientHeight + 1;
  }
  private ac = () => goster(this);
  connectedCallback() {
    this.querySelector('.x-daha')!.addEventListener('click', this.ac);
    this.boyut.observe(this.querySelector('.x-metin')!);
    void document.fonts.ready.then(() => { if (this.isConnected) this.olc(); });
  }
  disconnectedCallback() {
    this.boyut.disconnect();
    this.querySelector('.x-daha')?.removeEventListener('click', this.ac);
  }
}
if (!customElements.get('x-gonderi')) customElements.define('x-gonderi', XGonderi);

export {};
