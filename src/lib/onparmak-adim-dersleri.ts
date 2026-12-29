// F klavye "adım adım" dersleri: her adım bir yeni tuş ekler ve öncekileri tekrar ettirir.
// Öğretim sırası MEB "Mesleki Klavye Uygulamaları 9 (Adalet)" materyalindeki sırayı izler; alıştırmalar burada üretilir.
import type { Ders } from './onparmak-ders-akisi';

const ADIMLAR = ['ak', 'em', 'il', 'uy', 't', 'ü', 'ş', '.', ',', 'ı', 'r', 's', 'c', 'o', 'd', 'z', 'ç', 'n', 'ğ', 'v', 'b', 'g', 'h', 'ö', 'f', 'p', 'j', 'x', 'q', 'w'];

const SOZLUK = ('ak ek kek kem ak aka kaka ama ana mama emek meme kama mek ele el il ile ilk kil kile elek ilmek kalem kale lale lila leke ekim imal mail alem amel ' +
  'kul kula yel yele yayla yulaf uyum uyku ayak yakalı kulak mum mutlu yemek yumak tel tat tam tatil talim etek etki tutum umut kutu temel yetki atik ' +
  'tül ütü üye ümit ütülü şal şule şimdi iş eş kuş yaş taş şaka şube şema ışık ılık kış kır kır sıra ısı taşı akıl kayıt ' +
  'rey ara ray yer iri kar tır tarla karar resim sera saat ses sis masa sakin selam cam can ceket cetvel cümle ece ' +
  'ok on oy kol yol okul olay orta dolu dal dil dede adalet dosya dilek zaman zarf kaz yaz yazı zemin mezun çay çam çiçek seçim üç ' +
  'an ne nar not inan sonuç kanun yeni için dağ yağmur ağaç doğru eğitim vakit vekil ev sevinç davet belge baba bilgi başvuru ' +
  'gün gelir görev bilgi hak hakim harç hukuk hasta öz ön önce öneri göz söz özet fikir fil defter taraf pazar kapı parmak pek ' +
  'jüri proje ajanda taksi ekstra qr web wifi').split(' ');

const nokta = (s: string) => s === '.' ? 'nokta' : s === ',' ? 'virgül' : s.toLocaleUpperCase('tr-TR');

function harfCalismasi(yeni: string[], eski: string[]) {
  const esler = yeni.length > 1 ? yeni : [yeni[0], ...eski.slice(-4).reverse()];
  const a = esler[0];
  return esler.slice(1).flatMap(b => [a.repeat(3), b.repeat(3), a + b + a, b + a + b, a + a + b, b + b + a]).join(' ');
}

export function adimDersleri(): Ders[] {
  const bilinen: string[] = [];
  const dersler = ADIMLAR.map((adim, i) => {
    const yeni = [...adim], eski = [...bilinen];
    bilinen.push(...yeni);
    const izin = new Set(bilinen);
    const kelimeler = [...new Set(SOZLUK.filter(k => [...k].every(h => izin.has(h))))];
    const yeniIceren = kelimeler.filter(k => yeni.some(h => k.includes(h)));
    const ek = adim === '.' || adim === ',' ? kelimeler.slice(-24).map((k, n) => n % 3 === 2 ? k + adim : k) : [];
    const sozcuk = (ek.length ? ek : [...yeniIceren, ...kelimeler.slice(-20)]).join(' ');
    const harf = harfCalismasi(yeni, eski);
    const seviyeler = [{ ad: 'Harf tekrarı', metin: harf }];
    if (sozcuk) seviyeler.push({ ad: 'Sözcükler', metin: sozcuk }, { ad: 'Karışık tekrar', metin: [...kelimeler].reverse().slice(0, 40).join(' ') + ' ' + harf.split(' ').slice(0, 6).join(' ') });
    return {
      id: `f-adim-${i + 1}`,
      duzen: 'f',
      baslik: `Adım ${i + 1}: ${yeni.map(nokta).join(' ve ')}`,
      aciklama: i === 0 ? 'Elleri temel sıraya koy: sol serçe A, sağ işaret K. Ekrana bak, klavyeye bakma.' : 'Yeni tuşa uzan, parmağını temel sıraya geri getir.',
      tuslar: yeni.join(' '),
      seviyeler,
      grup: 31,
    } satisfies Ders;
  });
  // Araya tekrar dersleri: o ana kadar öğrenilen tuşlarla karışık sözcük.
  for (const [sonra, ad] of [[30, 'Tüm tuşlar'], [20, 'İkinci ara'], [12, 'İlk ara'], [4, 'Temel sıra']] as const) {
    const tuslar = new Set(ADIMLAR.slice(0, sonra).join(''));
    const kelimeler = [...new Set(SOZLUK.filter(k => [...k].every(h => tuslar.has(h))))];
    const tur = (kaydir: number) => kelimeler.map((_, n) => kelimeler[(n * 7 + kaydir) % kelimeler.length]).slice(0, 40).join(' ');
    dersler.splice(sonra, 0, {
      id: `f-adim-tekrar-${sonra}`, duzen: 'f', baslik: `Tekrar: ${ad}`,
      aciklama: 'Yeni tuş yok. Öğrendiklerini karışık sırayla yaz.', tuslar: [...tuslar].join(' '),
      seviyeler: [0, 1, 2].map(n => ({ ad: `Tekrar ${n + 1}`, metin: tur(n * 3) })), grup: 31,
    });
  }
  return dersler;
}
