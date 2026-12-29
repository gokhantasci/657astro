const yerel = ['127.0.0.1','localhost'].includes(location.hostname);
const api = yerel ? 'http://127.0.0.1:3025' : 'https://duello.657.com.tr';
const ayar = '657:onparmak:davet-kapali-v2';
let bilet = '';
export const adBileti = () => bilet;
type Kisi = { ad:string; kod:string };
type Liste = { oyuncular:Kisi[]; davet?:{ ad:string; code:string; sure:number } };

export function meydaniBaslat() {
  const lobi = document.getElementById('duLobbyView');
  const liste = document.getElementById('duOnline');
  const izinler = document.querySelectorAll<HTMLInputElement>('[data-du-izin], [data-op-izin]');
  const bildirim = document.querySelector<HTMLElement>('[data-op-davet]')!;
  let kapali = true;
  try { kapali = localStorage.getItem(ayar) !== '0'; } catch {}
  let kod = '', imza = '', yenileme = 0, son = 0;
  function ciz(veri:Liste) {
    kod = veri.davet?.code ?? '';
    bildirim.hidden = !kod;
    if (veri.davet) bildirim.querySelector('strong')!.textContent =
      `${veri.davet.ad} size meydan okudu · ${veri.davet.sure} sn`;
    if (!liste) return;
    const yeni = JSON.stringify(veri.oyuncular);
    if (imza === yeni) return;
    imza = yeni;
    liste.replaceChildren();
    if (!veri.oyuncular.length) liste.textContent = 'Şu an müsait başka oyuncu yok.';
    for (const kisi of veri.oyuncular) {
      const satir = document.createElement('div');
      const ad = document.createElement('strong');
      ad.textContent = kisi.ad;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--kucuk btn--quiet';
      btn.textContent = 'Meydan oku';
      btn.dataset.hedef = kisi.kod;
      satir.append(ad,btn);
      liste.append(satir);
    }
  }
  async function yokla(reddet = '', gizle = false) {
    if (!bilet || (!gizle && (document.hidden || kapali || lobi?.hidden || document.fullscreenElement))) return;
    if (!gizle && !reddet && (document.querySelector('dialog[open]') || (!lobi && document.activeElement?.matches('textarea,input,[contenteditable]')))) return;
    if (Date.now() >= son) {
      son = Date.now() + 30000;
      document.dispatchEvent(new Event('op:ad-yenile'));
      return;
    }
    const s = ++yenileme;
    try {
      const r = await fetch(api+'/api/cevrimici', {method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({bilet,lobi:!!lobi,reddet,gizle}),signal:AbortSignal.timeout(4500)});
      if (!r.ok) throw Error();
      const veri:Liste = await r.json();
      if (s === yenileme && !kapali && !lobi?.hidden && Array.isArray(veri.oyuncular)) ciz(veri);
    } catch {
      if (s !== yenileme) return;
      imza = '';
      if (liste) liste.textContent = 'Çevrimiçi listeye ulaşılamıyor.';
      bildirim.hidden = true;
    }
  }
  function tercih(kapat: boolean) {
    kapali = kapat;
    izinler.forEach(i => { i.checked = !kapali; });
    bildirim.hidden = true;
    imza = kod = '';
    ++yenileme;
    if (liste) liste.textContent = kapali ? 'Davetler kapalı. Listede görünmüyorsunuz.' : 'Liste yenileniyor…';
    void yokla('',kapali);
  }
  izinler.forEach(izin => {
    izin.checked = !kapali;
    izin.addEventListener('change', () => {
      try { localStorage.setItem(ayar, izin.checked ? '0' : '1'); } catch {}
      tercih(!izin.checked);
    });
  });
  if (kapali && liste) liste.textContent = 'Davetler kapalı. Listede görünmüyorsunuz.';
  window.addEventListener('storage', e => {
    if (e.key === ayar || e.key === null) tercih(e.newValue !== '0');
  });
  bildirim.querySelector('[data-ret]')!.addEventListener('click',()=>{
    bildirim.hidden = true;
    void yokla(kod);
  });
  bildirim.querySelector('[data-kabul]')!.addEventListener('click',()=>{
    if (!kod) return;
    bildirim.hidden = true;
    if (lobi) document.dispatchEvent(new CustomEvent('op:davet-kabul',{detail:kod}));
    else location.assign((location.pathname.startsWith('/on-parmak-app/')?'/on-parmak-app':'') + '/duello/?kabul='+encodeURIComponent(kod));
  });
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) void yokla(); });
  window.setInterval(()=>void yokla(), lobi ? 5000 : 15000);
  return (veri:{ad:string;duello?:string})=>{
    bilet = veri.duello || '';
    son = Date.now()+12*60000;
    document.dispatchEvent(new CustomEvent('op:oyuncu',{detail:veri.ad}));
    if (!bilet && liste) liste.textContent = 'Davetler için sıralama bağlantısı bekleniyor.';
    void yokla();
  };
}
