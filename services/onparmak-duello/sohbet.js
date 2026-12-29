'use strict';
// Küçük genel sohbet. Mesajlar yalnız bellekte durur (son 50); sunucu yeniden başlayınca silinir.
// Üyelik yoktur: görünen ad tarayıcıdaki rastgele anahtardan türetilir, kullanıcı ad yazamaz.
const crypto = require('crypto');
const { oyuncu } = require('./meydan');

const AZAMI_MESAJ = 50;
const AZAMI_UZUNLUK = 200;
const ARA_MS = 4000; // iki mesaj arası
const PENCERE_MS = 10 * 60 * 1000;
const PENCERE_AZAMI = 20;
const BILDIRIM_ESIGI = 3; // bu kadar farklı adres bildirirse mesaj gizlenir

const TAM = new Set(['amk', 'aq', 'amq', 'mk', 'am', 'oç', 'sik', 'siki', 'göt', 'götü', 'piç', 'pust']);
const KOK = ['siktir', 'sikey', 'siker', 'sikik', 'sikiş', 'sikim', 'amcık', 'amına', 'orospu', 'orosbu', 'piçl', 'yarrak', 'yarak',
  'götveren', 'götün', 'ibne', 'pezevenk', 'pezeveng', 'kahpe', 'puşt', 'gavat', 'kaltak', 'sürtük', 'yavşak', 'yavşağ', 'şerefsiz', 'gerizekalı', 'ananı'];
// Türkçe harf kullanmadan yazılanlar (yalnız başka kelimeyle karışmayacak olanlar).
const KOK_DUZ = ['orospu', 'orosbu', 'pezevenk', 'yarrak', 'amcik', 'gotveren', 'serefsiz', 'yavsak', 'gerizekali', 'aminako', 'aminak'];

const duzlestir = (s) => s.replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u');
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', '@': 'a', $: 's' };

function uygunsuzMu(metin) {
  const kucuk = metin.toLocaleLowerCase('tr-TR').replace(/â/g, 'a').replace(/î/g, 'i');
  const parcalar = kucuk
    .split(/\s+/)
    .map((p) => (/\p{L}/u.test(p) ? p.replace(/[01345@$]/g, (c) => LEET[c] ?? c) : p))
    .join(' ')
    .replace(/(\p{L})\1{2,}/gu, '$1')
    .split(/[^\p{L}]+/u)
    .filter(Boolean);
  // "s i k t i r" gibi harf harf yazımı birleştir.
  const kelimeler = [];
  let harfler = '';
  for (const p of parcalar) {
    if (p.length === 1) { harfler += p; continue; }
    if (harfler.length > 1) kelimeler.push(harfler);
    harfler = '';
    kelimeler.push(p);
  }
  if (harfler.length > 1) kelimeler.push(harfler);
  if (/am[ıi]na ?(koy|koi)|anan[ıi] ?s[ıi]k/.test(kelimeler.join(' '))) return true;
  return kelimeler.some((k) => TAM.has(k) || KOK.some((kok) => k.startsWith(kok)) || KOK_DUZ.some((kok) => duzlestir(k).startsWith(kok)));
}

/** Reddedilme nedeni; uygun mesajda null. */
function denetle(metin) {
  if (!metin) return 'Mesaj boş.';
  if (metin.length > AZAMI_UZUNLUK) return `Mesaj en fazla ${AZAMI_UZUNLUK} karakter olabilir.`;
  if (/\S+@\S+\.\S+/.test(metin)) return 'E-posta adresi paylaşılamaz.';
  if (/(https?:\/\/|www\.|\b[\p{L}\d-]+\.(com|net|org|tr|io|me|ru|xyz|info|co|ly)\b)/iu.test(metin)) return 'Bağlantı paylaşılamaz.';
  if (/(?:\d[\s().-]*){10,}/.test(metin)) return 'Telefon, kimlik veya hesap numarası paylaşılamaz.';
  if (uygunsuzMu(metin)) return 'Mesajda uygunsuz ifade var.';
  return null;
}

const ON = ['Hızlı', 'Dikkatli', 'Sabırlı', 'Çalışkan', 'Kararlı', 'Neşeli', 'Sakin', 'Azimli'];
const AD = ['Kartal', 'Kalem', 'Daktilo', 'Martı', 'Çınar', 'Pusula', 'Fener', 'Turna'];
function takmaAd(kimlik) {
  const h = crypto.createHash('sha256').update(String(kimlik)).digest();
  return `${ON[h[0] % ON.length]} ${AD[h[1] % AD.length]} ${10 + (h[2] % 90)}`;
}

function sohbetKur(app) {
  const mesajlar = [];
  const gonderimler = new Map(); // adres -> zaman damgaları
  let sira = 0;

  // Adres yalnız hız sınırı ve bildirim sayımı için bellekte tutulur, kaydedilmez.
  const adres = (req) => String(req.headers['x-real-ip'] || req.socket.remoteAddress || '').trim();
  const gorunen = () => mesajlar.filter((m) => m.bildiren.size < BILDIRIM_ESIGI).map(({ id, ad, metin, at }) => ({ id, ad, metin, at }));

  app.get('/api/sohbet', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, mesajlar: gorunen() });
  });

  app.post('/api/sohbet', (req, res) => {
    const kimlik = String(req.body?.kimlik || '').slice(0, 64);
    const metin = String(req.body?.metin || '').replace(/[\u0000-\u001f\u007f​-‏‪-‮]/g, ' ').replace(/\s+/g, ' ').trim();
    if (kimlik.length < 8) return res.status(400).json({ ok: false, error: 'Geçersiz istek.' });
    const neden = denetle(metin);
    if (neden) return res.status(400).json({ ok: false, error: neden });
    const ip = adres(req);
    const simdi = Date.now();
    const gecmis = (gonderimler.get(ip) || []).filter((t) => simdi - t < PENCERE_MS);
    if (gecmis.length && simdi - gecmis[gecmis.length - 1] < ARA_MS) return res.status(429).json({ ok: false, error: 'Biraz yavaş: birkaç saniye bekleyin.' });
    if (gecmis.length >= PENCERE_AZAMI) return res.status(429).json({ ok: false, error: 'Çok fazla mesaj gönderdiniz. Biraz sonra tekrar deneyin.' });
    if (mesajlar.slice(-8).some((m) => m.ip === ip && m.metin === metin)) return res.status(429).json({ ok: false, error: 'Aynı mesajı tekrar gönderemezsiniz.' });
    gecmis.push(simdi);
    gonderimler.set(ip, gecmis);
    const kisi = oyuncu(req.body?.bilet);
    if (req.body?.bilet && !kisi) return res.status(401).json({error:'Sıralama adı güncellenemedi. Sayfayı yenileyin.'});
    mesajlar.push({ id: `${simdi}-${++sira}`, ad: kisi?.ad || takmaAd(kimlik), metin, at: simdi, ip, bildiren: new Set() });
    if (mesajlar.length > AZAMI_MESAJ) mesajlar.shift();
    res.json({ ok: true, mesajlar: gorunen() });
  });

  app.post('/api/sohbet/:id/bildir', (req, res) => {
    const m = mesajlar.find((x) => x.id === req.params.id);
    if (m) m.bildiren.add(adres(req));
    res.json({ ok: true });
  });

  setInterval(() => {
    const simdi = Date.now();
    for (const [ip, t] of gonderimler) if (simdi - t[t.length - 1] > PENCERE_MS) gonderimler.delete(ip);
  }, PENCERE_MS).unref();
}

module.exports = { sohbetKur, denetle, takmaAd };
