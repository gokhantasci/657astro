// @657comtr otomatik Instagram yayınları.
//   node scripts/instagram-otomasyon.mjs hikaye            → her sabah 09:00 (İstanbul): en yakın geri sayım hikâyesi
//                                                             (+ enflasyon verisi yarın/bugünse ayrı hikâye; hesap hikâyeleri yalnız veri değişince)
//   node scripts/instagram-otomasyon.mjs aksam             → her akşam 18:00: İstanbul akaryakıt ve piyasa hikâyesi (yalnız Instagram)
//   node scripts/instagram-otomasyon.mjs deprem            → her sabah 08:00: son 24 saatin deprem özeti (yalnız Instagram)
//   node scripts/instagram-otomasyon.mjs enflasyon         → beklenti güncellendiyse beklenti + haber özeti gönderisi, resmî veri girildiyse veri gönderisi
//   node scripts/instagram-otomasyon.mjs tohumla           → mevcut veriyi "paylaşıldı" say (ilk kurulumda geçmişi paylaşmamak için)
//   node scripts/instagram-otomasyon.mjs onizleme <klasör> → bütün görselleri bugünkü veriyle üretir, hiçbir şey göndermez
// IG_KULLANICI_ID ve IG_TOKEN yoksa (ya da IG_DENEME=1) görseller local-inceleme/ig-otomasyon/ altına yazılır, Instagram'a gönderilmez.
// Görsel adresi: Instagram yalnızca herkese açık URL kabul eder; JPEG'ler public/ig-ozel/otomasyon/ altına commit'lenir,
// commit'e sabitlenmiş raw.githubusercontent.com adresi kullanılır, paylaşımdan sonra dosyalar silinir.
// Aynı paylaşım ikinci kez gönderilmez: anahtarlar src/data/instagram-otomasyon.json içinde tutulur.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { hikayeVerisi } from './instagram-hikaye-veri.mjs';
import * as G from './instagram-gorsel.mjs';
import { facebookaGonder, facebookaHikaye } from './facebook-sayfa.mjs';
import { yeniDonem, donemVerisi, haberBasligi, haberOzeti } from './kesif-donem-haberi.mjs';
import { aksamVerisi, AKSAM_KAYNAK } from './instagram-aksam-veri.mjs';
import { depremVerisi, DEPREM_KAYNAK } from './instagram-deprem-veri.mjs';
import { metinKaydet } from './instagram-metin-kaydi.mjs';
import { CAROUSEL_SLAYTLAR, CAROUSEL_ACIKLAMA } from './instagram-personel-carousel.mjs';
import { pgmBekleyenCarouselVerisi, pgmBugunCarouselVerisi } from './instagram-pgm-bekleyen-carousel.mjs';

const KOK = fileURLToPath(new URL('../', import.meta.url));
const DURUM = new URL('../src/data/instagram-otomasyon.json', import.meta.url);
const DEPO = 'gokhantasci/657astro';
const GORSEL_KLASORU = 'public/ig-ozel/otomasyon';
const GRAPH = 'https://graph.facebook.com/v21.0';
const BEKLENEN_KULLANICI = '657comtr';

// ---------- zaman (İstanbul) ----------
const istanbulParcalar = (d = new Date()) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(p => [p.type, p.value]));
const bugunIso = (d = new Date()) => { const p = istanbulParcalar(d); return `${p.year}-${p.month}-${p.day}`; };
const gunFarki = (bugun, tarih) => Math.round((Date.parse(tarih.slice(0, 10) + 'T00:00:00Z') - Date.parse(bugun + 'T00:00:00Z')) / 864e5);
const sayacZamani = s => new Date(s.tarih + (s.tarih.length === 16 ? ':00' : '') + '+03:00');

// ---------- durum ----------
const durumOku = () => { try { return JSON.parse(readFileSync(DURUM, 'utf8')); } catch { return { yayinlanan: [] }; } };
const durumYaz = d => { d.yayinlanan = d.yayinlanan.slice(-300); writeFileSync(DURUM, JSON.stringify(d, null, 1) + '\n'); };
const kisa = s => createHash('sha1').update(s).digest('hex').slice(0, 12);

// ---------- Instagram ----------
async function graph(yol, govde, yontem = 'POST') {
  const r = await fetch(`${GRAPH}${yol}`, yontem === 'POST'
    ? { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(govde) }
    : { method: 'GET', headers: { Authorization: `Bearer ${govde.access_token}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Graph API ${yol}: ${j.error?.message || r.status}`);
  return j;
}
async function hesabiDogrula(kullanici, token) {
  const d = await graph(`/${kullanici}?fields=username`, { access_token: token }, 'GET');
  if (d.username !== BEKLENEN_KULLANICI) throw new Error(`Instagram kimliği @${d.username} hesabına ait; beklenen @${BEKLENEN_KULLANICI}. Paylaşım iptal edildi.`);
}
async function kapsayiciBekle(kapId, token) {
  for (let i = 0; ; i++) {
    const d = await graph(`/${kapId}?fields=status_code`, { access_token: token }, 'GET');
    if (d.status_code === 'FINISHED') return;
    if (d.status_code === 'ERROR' || d.status_code === 'EXPIRED' || i >= 12) throw new Error(`Kapsayıcı durumu: ${d.status_code}`);
    await new Promise(r => setTimeout(r, 3000));
  }
}
async function instagramaGonder({ tur, gorsel, gorseller, aciklama }, kullanici, token) {
  if (tur === 'carousel') {
    const cocuklar = [];
    for (const url of gorseller) {
      const c = await graph(`/${kullanici}/media`, { image_url: url, is_carousel_item: 'true', access_token: token });
      await kapsayiciBekle(c.id, token);
      cocuklar.push(c.id);
    }
    const kap = await graph(`/${kullanici}/media`, { media_type: 'CAROUSEL', children: cocuklar.join(','), caption: aciklama, access_token: token });
    await kapsayiciBekle(kap.id, token);
    const yay = await graph(`/${kullanici}/media_publish`, { creation_id: kap.id, access_token: token });
    metinKaydet(yay.id, aciklama);
    return yay;
  }
  const govde = { image_url: gorsel, access_token: token, ...(tur === 'hikaye' ? { media_type: 'STORIES' } : { caption: aciklama }) };
  const kap = await graph(`/${kullanici}/media`, govde);
  await kapsayiciBekle(kap.id, token);
  const yay = await graph(`/${kullanici}/media_publish`, { creation_id: kap.id, access_token: token });
  if (tur !== 'hikaye') metinKaydet(yay.id, aciklama);
  return yay;
}
const git = (...a) => execFileSync('git', a, { cwd: KOK, encoding: 'utf8' }).trim();

// isler: [{ anahtar, tur: 'hikaye'|'gonderi', ad, olustur: async () => Buffer, aciklama }]
async function calistir(isler, { onizlemeKlasoru } = {}) {
  const durum = durumOku();
  const bekleyen = isler.filter(i => !durum.yayinlanan.includes(i.anahtar));
  if (!bekleyen.length) return console.log('Paylaşılacak yeni içerik yok.');
  const kullanici = process.env.IG_KULLANICI_ID, token = process.env.IG_TOKEN;
  const canli = Boolean(kullanici && token) && !process.env.IG_DENEME && !onizlemeKlasoru;
  const klasor = canli ? join(KOK, GORSEL_KLASORU) : join(KOK, onizlemeKlasoru || 'local-inceleme/ig-otomasyon');
  mkdirSync(klasor, { recursive: true });
  for (const i of bekleyen) {
    if (i.tur === 'carousel') {
      for (const s of i.slaytlar) {
        const f = join(klasor, `${s.ad}.jpg`);
        writeFileSync(f, await s.olustur());
      }
      console.log(`Görsel hazır: ${i.ad} (carousel, ${i.slaytlar.length} slayt)`);
    } else {
      i.dosya = join(klasor, `${i.ad}.jpg`);
      writeFileSync(i.dosya, await i.olustur());
      console.log(`Görsel hazır: ${i.ad} (${i.tur})`);
    }
  }
  if (!canli) { for (const i of bekleyen) console.log(`DENEME: paylaşılacaktı → ${i.tur} ${i.dosya || i.ad}${i.aciklama ? '\n' + i.aciklama : ''}\n`); return; }

  await hesabiDogrula(kullanici, token);
  // Görselleri tek commit'le yayına al; commit'e sabitlenmiş adres kullanılır (Pages kuyruğu beklenmez).
  git('add', GORSEL_KLASORU);
  // Önceki başarısız çalışma aynı görseli depoya işlemiş olabilir; o zaman commit atlanır.
  try { git('diff', '--cached', '--quiet'); } catch { git('commit', '-m', 'Instagram otomasyon görselleri [skip ci]'); }
  git('pull', '--rebase', '--autostash', 'origin', 'main');
  git('push', 'origin', 'HEAD:main');
  const sha = git('rev-parse', 'HEAD');
  let hata = 0;
  for (const i of bekleyen) {
    const gorseller = i.tur === 'carousel'
      ? i.slaytlar.map(s => `https://raw.githubusercontent.com/${DEPO}/${sha}/${GORSEL_KLASORU}/${s.ad}.jpg`)
      : [`https://raw.githubusercontent.com/${DEPO}/${sha}/${GORSEL_KLASORU}/${i.ad}.jpg`];
    const gorsel = gorseller[0];
    try {
      for (const u of gorseller) {
        let tamam = false;
        for (let d = 0; d < 6 && !tamam; d++) {
          const h = await fetch(u, { method: 'HEAD' }).catch(() => null);
          if (h?.ok && /image\/jpeg/.test(h.headers.get('content-type') || '')) tamam = true; else await new Promise(r => setTimeout(r, 5000));
        }
        if (!tamam) throw new Error('Görsel adresi hazır olmadı: ' + u);
      }
      // hedef 'facebook': yalnız Sayfaya gider; kendi anahtarıyla izlendiği için hata olursa sonraki turda yeniden denenir.
      const yay = i.hedef === 'facebook'
        ? await (i.tur === 'hikaye' ? facebookaHikaye({ gorsel }, token) : facebookaGonder({ gorsel, mesaj: i.aciklama }, token))
        : await instagramaGonder({ ...i, gorsel, gorseller }, kullanici, token);
      if (!yay) continue;   // Facebook kapalıysa (FB_KAPALI) kayıt düşülmez
      durum.yayinlanan.push(i.anahtar); durumYaz(durum);   // her paylaşımdan sonra kaydedilir
      console.log(`Paylaşıldı: ${i.ad} (${yay.post_id || yay.id})`);
      if (i.tur === 'gonderi' && !i.hedef) {
        try { const fb = await facebookaGonder({ gorsel, mesaj: i.aciklama }, token); if (fb) console.log(`Facebook'a da gönderildi: ${i.ad} (${fb.post_id || fb.id})`); }
        catch (e) { console.warn(`UYARI: Facebook'a gönderilemedi: ${i.ad} → ${e.message}`); }
      }
    } catch (e) { hata++; console.error(`Paylaşılamadı: ${i.ad} → ${e.message}`); }
    await new Promise(r => setTimeout(r, 4000));
  }
  rmSync(join(KOK, GORSEL_KLASORU), { recursive: true, force: true });   // workflow silinen dosyaları bir sonraki commit'te işler
  if (hata) process.exitCode = 1;
}

// ---------- iş tanımları ----------
const etiketler = '#657 #kamupersoneli';
function sayacIsleri(sayaclar, simdi) {
  const bugun = bugunIso(simdi), isler = [];
  const gelecek = sayaclar.filter(s => s.etkin && sayacZamani(s) > simdi).sort((a, b) => sayacZamani(a) - sayacZamani(b));
  const enflasyonMu = s => /enflasyon|tüfe/i.test(s.baslik);
  const bilgi = s => ({ kalan: gunFarki(bugun, s.tarih), tarih: s.tarih.slice(0, 10), saat: /T00:00(:00)?$/.test(s.tarih) ? '' : s.tarih.slice(11, 16), bugun });
  const yakin = gelecek.find(s => !enflasyonMu(s));
  if (yakin) isler.push({ anahtar: `hikaye:${bugun}:geri-sayim`, tur: 'hikaye', ad: `${bugun}-geri-sayim`, olustur: () => G.geriSayimHikayesi({ baslik: yakin.baslik, ...bilgi(yakin) }) });
  const enf = gelecek.find(enflasyonMu);
  if (enf && gunFarki(bugun, enf.tarih) <= 1) {
    const ay = enf.baslik.match(/(\p{L}+ \d{4})/u)?.[1];
    isler.push({ anahtar: `hikaye:${bugun}:enflasyon`, tur: 'hikaye', ad: `${bugun}-enflasyon-duyuru`, olustur: () => G.enflasyonDuyuruHikayesi({ baslik: ay ? `${ay} enflasyon verisi` : enf.baslik, ...bilgi(enf), saat: bilgi(enf).saat || '10:00' }) });
  }
  return isler;
}
const yuzde = n => '%' + G.virgul(n);
function enflasyonIsleri(v, bugun) {
  const isler = [], b = v.ilkBeklenen, hedef = G.ayEtiket(v.hedef);
  const bk = kisa(v.imza.beklenti), vk = kisa(v.imza.veri);
  if (b && b.oran != null) {
    isler.push({ anahtar: `beklenti:${bk}:beklenti`, tur: 'gonderi', ad: `${bugun}-beklenti-${bk}`, olustur: () => G.beklentiGonderisi(v, bugun),
      aciklama: `${G.ayEtiket(b)} aylık enflasyon beklentisi ${yuzde(b.oran)} (TCMB Piyasa Katılımcıları Anketi, ${v.anket}).\n\n${hedef} için memur ve memur emeklisi zammı görünümü ${yuzde(v.zam.memur)}, SSK ve Bağ-Kur zammı ${yuzde(v.zam.ssk)}.\n\nHesaplama robotu ve haberin tamamı: https://657.com.tr/enflasyon-farki-hesaplama-robotu/\n\n#enflasyon #memurzammı #emekli ${etiketler}` });
    isler.push({ anahtar: `beklenti:${bk}:ozet`, tur: 'gonderi', ad: `${bugun}-haber-ozeti-${bk}`, olustur: () => G.haberOzetiGonderisi(v, bugun),
      aciklama: `${v.baslik}: resmî TÜİK verileri ve güncel beklentiyle aylık TÜFE tablosu.\n\n${hedef} memur ve memur emeklisi zammı görünümü ${yuzde(v.zam.memur)}, SSK ve Bağ-Kur zammı ${yuzde(v.zam.ssk)}.\n\nHaberin tamamı: https://657.com.tr/enflasyon-farki-hesaplama-robotu/\n\n#enflasyon #memurzammı #emekli ${etiketler}` });
  }
  const son = v.aylar.filter(a => a.resmi).at(-1);
  if (son) isler.push({ anahtar: `veri:${vk}`, tur: 'gonderi', ad: `${bugun}-enflasyon-verisi-${vk}`, olustur: () => G.veriGonderisi(v, bugun),
    aciklama: `TÜİK ${G.ayEtiket(son)} enflasyon verisini açıkladı: aylık TÜFE ${yuzde(son.oran)}. ${G.AYLAR[v.aylar[0].ay - 1]}–${G.AYLAR[son.ay - 1]} döneminde toplam artış ${yuzde(v.toplamResmi)}.\n\n${hedef} memur ve memur emeklisi zammı görünümü ${yuzde(v.zam.memur)}.\n\nHesaplama robotu: https://657.com.tr/enflasyon-farki-hesaplama-robotu/\n\n#enflasyon #tüik #memurzammı ${etiketler}` });
  return isler;
}

// ---------- 9) Hikâye: veri değişiminde (bedelli, kira, zabit) + gönderiler (beklenti, veri) ----------
// Geri sayım ve enflasyon duyuru hikâyeleri günlük 09:00 çalışan 'hikaye' komutunda yer alıyor; burada YOK.
function hikayeDegisiklikIsleri(v, bugun, simdi, sayaclar) {
  const durum = durumOku();
  const isler = [];

  // İmza kısaltmaları
  const bkBedelli = kisa(v.imza.bedelli);
  const bkKira = kisa(v.imza.kira);
  const bkZabit = kisa(v.imza.zabit);
  const bkBeklenti = kisa(v.imza.beklenti);
  const bkVeri = kisa(v.imza.veri);

  // 1) Bedelli askerlik - veri değiştiyse
  if (!durum.yayinlanan.includes(`hikaye:${bkBedelli}:bedelli`)) {
    isler.push({ anahtar: `hikaye:${bkBedelli}:bedelli`, tur: 'hikaye', ad: `${bugun}-bedelli`, olustur: () => G.bedelliHikayesi(v, bugun) });
  }

  // 2) Kira artışı - veri değiştiyse
  if (!durum.yayinlanan.includes(`hikaye:${bkKira}:kira`)) {
    isler.push({ anahtar: `hikaye:${bkKira}:kira`, tur: 'hikaye', ad: `${bugun}-kira`, olustur: () => G.kiraHikayesi(v, bugun) });
  }

  // 3) Zabıt katibi maaşı - veri değiştiyse
  if (!durum.yayinlanan.includes(`hikaye:${bkZabit}:zabit`)) {
    isler.push({ anahtar: `hikaye:${bkZabit}:zabit`, tur: 'hikaye', ad: `${bugun}-zabit`, olustur: () => G.zabitHikayesi(v, bugun) });
  }

  // 4) Beklenti güncellendi - iki ayrı gönderi (beklenti + haber özeti)
  if (v.ilkBeklenen && v.ilkBeklenen.oran != null) {
    if (!durum.yayinlanan.includes(`beklenti:${bkBeklenti}:beklenti`)) {
      const hedef = G.ayEtiket(v.hedef);
      isler.push({ anahtar: `beklenti:${bkBeklenti}:beklenti`, tur: 'gonderi', ad: `${bugun}-beklenti-${bkBeklenti}`, olustur: () => G.beklentiGonderisi(v, bugun),
        aciklama: `${G.ayEtiket(v.ilkBeklenen)} aylık enflasyon beklentisi ${yuzde(v.ilkBeklenen.oran)} (TCMB Piyasa Katılımcıları Anketi, ${v.anket}).\n\n${hedef} için memur ve memur emeklisi zammı görünümü ${yuzde(v.zam.memur)}, SSK ve Bağ-Kur zammı ${yuzde(v.zam.ssk)}.\n\nHesaplama robotu ve haberin tamamı: https://657.com.tr/enflasyon-farki-hesaplama-robotu/\n\n#enflasyon #memurzammı #emekli ${etiketler}` });
    }
    if (!durum.yayinlanan.includes(`beklenti:${bkBeklenti}:ozet`)) {
      isler.push({ anahtar: `beklenti:${bkBeklenti}:ozet`, tur: 'gonderi', ad: `${bugun}-haber-ozeti-${bkBeklenti}`, olustur: () => G.haberOzetiGonderisi(v, bugun),
        aciklama: `${v.baslik}: resmî TÜİK verileri ve güncel beklentiyle aylık TÜFE tablosu.\n\n${hedef} memur ve memur emeklisi zammı görünümü ${yuzde(v.zam.memur)}, SSK ve Bağ-Kur zammı ${yuzde(v.zam.ssk)}.\n\nHaberin tamamı: https://657.com.tr/enflasyon-farki-hesaplama-robotu/\n\n#enflasyon #memurzammı #emekli ${etiketler}` });
    }
  }

  // 5) Resmî veri girildi
  const son = v.aylar.filter(a => a.resmi).at(-1);
  if (son && !durum.yayinlanan.includes(`veri:${bkVeri}`)) {
    isler.push({ anahtar: `veri:${bkVeri}`, tur: 'gonderi', ad: `${bugun}-enflasyon-verisi-${bkVeri}`, olustur: () => G.veriGonderisi(v, bugun),
      aciklama: `TÜİK ${G.ayEtiket(son)} enflasyon verisini açıkladı: aylık TÜFE ${yuzde(son.oran)}. ${G.AYLAR[v.aylar[0].ay - 1]}–${G.AYLAR[son.ay - 1]} döneminde toplam artış ${yuzde(v.toplamResmi)}.\n\n${G.ayEtiket(v.hedef)} memur ve memur emeklisi zammı görünümü ${yuzde(v.zam.memur)}.\n\nHesaplama robotu: https://657.com.tr/enflasyon-farki-hesaplama-robotu/\n\n#enflasyon #tüik #memurzammı ${etiketler}` });
  }

  return isler;
}

// ---------- 10) Bakanlık haberleri -> Personel sekmesi gönderileri ----------
const PERSONEL_BASLANGIC = '2026-12-07';
const PERSONEL_YASI_GUN = 2;
const PGM_EKSIK_BASLANGIC = '2026-12-09';
const PGM_VERISI = JSON.parse(readFileSync(new URL('../src/data/pgm-2026-komisyon-durum.json', import.meta.url), 'utf8'));
const PGM_SONUC_HOSTLARI = new Set(PGM_VERISI.komisyonlar.map(k => {
  try { return new URL(k.sonucUrl).hostname; } catch { return ''; }
}).filter(Boolean));
export const pgmSonucuMu = h => {
  if (h.source !== 'Personel') return false;
  const baslik = h.title.toLocaleLowerCase('tr-TR');
  let host = '';
  try { host = new URL(h.url).hostname; } catch {}
  return /sonu[cç]|başarı|sorgu ekranı|sınavına ilişkin duyuru|sözlü sınav ilanı|sözlü mülakat/.test(baslik)
    && PGM_SONUC_HOSTLARI.has(host)
    && !/icra kat|icra kâ|infaz|koruma memuru|ceza infaz|bilirkişi|uzlaştırmacı/.test(baslik);
};
// Personel etiketi taşımayan ama memuru, avukatı ya da vatandaşı doğrudan ilgilendiren resmî duyurular.
// Ziyaret, tören, toplantı ve tebrik haberleri Instagram'a gitmez.
const FAYDALI_BASLANGIC = '2026-12-15';
const FAYDALI_YASI_GUN = 9;
const FAYDALI_KAYNAKLAR = new Set(['UYAP', 'İİDB', 'HİGM', 'Mağdur', 'Teftiş', 'SGB', 'CİGM', 'CTE', 'EDB', 'Adli Sicil', 'ATK', 'Bakanlık', 'TAA', 'İYDB', 'HHGM']);
const FAYDALI_KONU = /tarife|başvuru|staj program|sınav|alım ilan|noterlik|yönetmelik|genelge|tebliğ|e-imza|elektronik imza|harç|ücret|takvim|süre(?:si|sinin| uzat)|kullanım|artık uyap|kurum portal|avukat portal|vatandaş portal|yeni uygulama|kesinti|bakım çalışması/;
const FAYDALI_DEGIL = /ziyaret|tören|kabul etti|teşekkür|toplantı|çalıştay|sempozyum|panel|katılım belge|kutla|taziye|görevlendirildi|operasyon|hitap|bütçe|bülten/;
export function faydaliDuyuruMu(h) {
  if (!FAYDALI_KAYNAKLAR.has(h.source) || h.personel || !h.date || h.date < FAYDALI_BASLANGIC) return false;
  const baslik = String(h.title || '').toLocaleLowerCase('tr-TR');
  return FAYDALI_KONU.test(baslik) && !FAYDALI_DEGIL.test(baslik);
}
// Aynı duyuruyu birden çok birim yayımlayabilir; konu başına tek gönderi çıkar.
const ortakKonu = h => /ulusal staj program/.test(String(h.title).toLocaleLowerCase('tr-TR')) ? 'ulusal-staj' : '';
export function personelIsleri(haberler, bugun) {
  const konular = new Set();
  const adaylar = haberler
    .filter(h => (h.personel || h.source === 'HSK' || faydaliDuyuruMu(h)) && h.url && h.title && h.date && h.date >= PERSONEL_BASLANGIC)
    .filter(h => h.source !== 'BBK')
    // X/Twitter paylaşımları Instagram'da görsel kart olarak yayınlanmaz.
    .filter(h => !String(h.source || '').startsWith('X · ') && !/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\//i.test(String(h.url || '')))
    .filter(h => !pgmSonucuMu(h))
    .filter(h => { const f = gunFarki(h.date, bugun); return f >= 0 && f <= (faydaliDuyuruMu(h) ? FAYDALI_YASI_GUN : PERSONEL_YASI_GUN); })
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, 'tr'))
    .filter(h => { const k = ortakKonu(h); if (!k) return true; if (konular.has(k)) return false; konular.add(k); return true; });
  return adaylar.map(h => {
    const id = kisa(h.url);
    const kurumAd = h.institution || (h.source === 'HSK' ? 'Hâkimler ve Savcılar Kurulu' : 'Adalet Bakanlığı');
    const kurumTag = h.institution ? '#' + h.institution.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, '') : '';
    const etiketSatiri = ['#adaletbakanlığı', faydaliDuyuruMu(h) ? '#adalet' : '#personelalımı', kurumTag, '#657', '#kamupersoneli'].filter(Boolean).join(' ');
    return {
      anahtar: `personel:${id}`,
      tur: 'gonderi',
      ad: `${h.date}-personel-${id}`,
      olustur: () => G.personelHaberiGonderisi(h),
      aciklama: `${kurumAd} — ${h.title}\n\nTarih: ${G.tarihTR(h.date)}\n\nResmî duyuru: ${h.url}\nTüm kurum haberleri: https://657.com.tr/kurum-haberleri/\n\n${etiketSatiri}`,
    };
  });
}

export function pgmSonucIsleri(haberler, durum) {
  const yayinlanan = new Set(durum.yayinlanan);
  const paylasilmisPgmHostlari = new Set(haberler
    .filter(h => pgmSonucuMu(h) && yayinlanan.has(`personel:${kisa(h.url)}`))
    .map(h => { try { return new URL(h.url).hostname; } catch { return ''; } })
    .filter(Boolean));
  return PGM_VERISI.komisyonlar
    .filter(k => k.durum === 'aciklandi' && k.sonucUrl && k.sonucTarihi >= PGM_EKSIK_BASLANGIC)
    .filter(k => !yayinlanan.has(`personel:${kisa(k.sonucUrl)}`) && !yayinlanan.has(`pgm-sonuc:${kisa(k.sonucUrl)}`))
    .filter(k => { try { return !paylasilmisPgmHostlari.has(new URL(k.sonucUrl).hostname); } catch { return true; } })
    .sort((a, b) => a.sonucTarihi.localeCompare(b.sonucTarihi) || a.komisyon.localeCompare(b.komisyon, 'tr'))
    .map(k => {
      const h = {
        source: 'Personel',
        institution: /Bölge (?:Adliye|İdare) Mahkemesi/.test(k.komisyon) ? k.komisyon : `${k.komisyon} Adliyesi`,
        title: k.sonucBaslik || `${k.komisyon} PGM sözleşmeli personel alımı sözlü sınav sonuçları`,
        date: k.sonucTarihi,
        url: k.sonucUrl,
        tags: ['PGM', 'Sözleşmeli Personel', 'Sonuç & İlan'],
      };
      return {
        anahtar: `pgm-sonuc:${kisa(k.sonucUrl)}`,
        tur: 'gonderi',
        ad: `${k.sonucTarihi}-pgm-sonuc-${kisa(k.sonucUrl)}`,
        olustur: () => G.personelHaberiGonderisi(h),
        aciklama: `${k.komisyon} Adalet Komisyonu — PGM sözleşmeli personel alımı sözlü sınav sonuçları yayımlandı.\n\nTarih: ${G.tarihTR(k.sonucTarihi)}\n\nTüm 192 komisyonun güncel sonuç tablosu ve resmî bağlantılar: https://657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/\n\n#AdaletBakanlığı #PGM #SözleşmeliPersonel #ZabıtKâtibi #Mübaşir #657`,
      };
    });
}

// ---------- 10b) 18 Bilirkişilik Bölge Kurulu -> BBK gönderileri ----------
// Başlangıç tarihi, entegrasyon öncesindeki yüzlerce arşiv duyurusunun topluca paylaşılmasını engeller.
const BBK_BASLANGIC = '2026-12-10';
const BBK_YASI_GUN = 7;
const bbkBaslikAnahtari = s => String(s)
  .replace(/İ/g, 'i').replace(/I/g, 'ı').toLocaleLowerCase('tr-TR')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')
  .replace(/[^a-z0-9]+/g, ' ').trim()
  // Kurullar aynı duyuruyu iki yazımla yayımlıyor; tek gönderi çıksın.
  .replace(/\bret edilen/g, 'reddedilen');

function bbkIsleri(haberler, bugun) {
  const gruplar = new Map();
  for (const h of haberler) {
    if (h.source !== 'BBK' || !h.url || !h.title || !h.date || h.date < BBK_BASLANGIC) continue;
    const yas = gunFarki(h.date, bugun);
    if (yas < 0 || yas > BBK_YASI_GUN) continue;
    // Aynı merkezî duyuru birçok kurulda aynı gün yayımlanırsa Instagram akışını tekrarlarla doldurma.
    const anahtar = `${h.date}:${bbkBaslikAnahtari(h.title)}`;
    if (!gruplar.has(anahtar)) gruplar.set(anahtar, []);
    gruplar.get(anahtar).push(h);
  }

  return [...gruplar.entries()]
    .sort(([, a], [, b]) => a[0].date.localeCompare(b[0].date) || a[0].title.localeCompare(b[0].title, 'tr'))
    .map(([grupAnahtari, kayitlar]) => {
      const h = kayitlar[0];
      const kurullar = [...new Set(kayitlar.map(x => x.institution).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));
      const kurum = kurullar.length === 1 ? kurullar[0] : `${kurullar.length} Bilirkişilik Bölge Kurulu`;
      const kurumlarMetni = kurullar.length <= 4 ? kurullar.join(', ') : `${kurullar.slice(0, 3).join(', ')} ve ${kurullar.length - 3} kurul daha`;
      const id = kisa(grupAnahtari);
      const gorselHaberi = { ...h, institution: kurum, tags: ['Bilirkişi & Uzlaştırmacı'] };
      return {
        anahtar: `bbk:${id}`,
        tur: 'gonderi',
        ad: `${h.date}-bbk-${id}`,
        olustur: () => G.personelHaberiGonderisi(gorselHaberi),
        aciklama: `${kurum} — ${h.title}\n\nYayın tarihi: ${G.tarihTR(h.date)}\n${kurumlarMetni ? `Yayımlayan kurullar: ${kurumlarMetni}\n\n` : ''}Resmî bağlantılar ve 18 bölge kurulunun tüm duyuruları: https://657.com.tr/kurum-haberleri/bbk/\n\n#bilirkişilik #bilirkişi #BBK #adaletbakanlığı #657`,
      };
    });
}

// ---------- 11) Özel günler, millî/dinî bayramlar (arefe) ve anma günleri (09:00) ----------
function pazarGunu(y, m, sira) { const ilk = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); return 1 + (7 - ilk) % 7 + 7 * (sira - 1); }
const trBaslik = s => String(s).toLocaleLowerCase('tr-TR').replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('tr-TR'));

function ozelGunIsleri(bugun) {
  const mesajlar = JSON.parse(readFileSync(new URL('../src/data/ozel-gun-mesajlari.json', import.meta.url), 'utf8'));
  const dini = JSON.parse(readFileSync(new URL('../src/data/dini-gunler.json', import.meta.url), 'utf8'));
  const [yil, ay, gun] = bugun.split('-').map(Number);

  for (const s of mesajlar.sabit) {
    if (s.ay === ay && s.gun === gun) {
      const milli = [4, 5, 8, 10].includes(s.ay) && [23, 19, 30, 29].includes(s.gun) && s.ad.includes('Bayram');
      const anma = s.ay === 7 && s.gun === 15;
      const adalet = (s.ay === 12 && s.gun === 8) || (s.ay === 4 && s.gun === 5) || (s.ay === 5 && s.gun === 1);
      const tur = milli ? 'milli' : anma ? 'anma' : adalet ? 'adalet' : 'ozel';
      const rozet = milli ? 'MİLLÎ BAYRAM' : anma ? 'ANMA GÜNÜ' : `${gun} ${G.AYLAR[ay - 1].toLocaleUpperCase('tr-TR')}`;
      return [{
        anahtar: `ozel-gun:${bugun}`,
        tur: 'gonderi',
        ad: `${bugun}-ozel-gun`,
        olustur: () => G.ozelGunGonderisi({ tur, rozet, tarih: bugun, baslik: s.ad, mesaj: s.mesaj }),
        aciklama: `${s.mesaj}\n\n#657 #kamupersoneli`,
      }];
    }
  }
  if (ay === 5 && gun === pazarGunu(yil, 5, 2)) {
    return [{ anahtar: `ozel-gun:${bugun}`, tur: 'gonderi', ad: `${bugun}-ozel-gun`,
      olustur: () => G.ozelGunGonderisi({ tur: 'ozel', rozet: 'ANNELER GÜNÜ', tarih: bugun, baslik: 'Anneler Günü Kutlu Olsun', mesaj: mesajlar.anneler }),
      aciklama: `${mesajlar.anneler}\n\n#annelergünü #657 #kamupersoneli` }];
  }
  if (ay === 6 && gun === pazarGunu(yil, 6, 3)) {
    return [{ anahtar: `ozel-gun:${bugun}`, tur: 'gonderi', ad: `${bugun}-ozel-gun`,
      olustur: () => G.ozelGunGonderisi({ tur: 'ozel', rozet: 'BABALAR GÜNÜ', tarih: bugun, baslik: 'Babalar Günü Kutlu Olsun', mesaj: mesajlar.babalar }),
      aciklama: `${mesajlar.babalar}\n\n#babalargünü #657 #kamupersoneli` }];
  }

  const bugunDini = dini.filter(d => d.tarih === bugun && !/BAYRAMI/i.test(d.ad));
  if (!bugunDini.length) return [];

  const arefe = bugunDini.find(d => d.ad === 'AREFE');
  if (arefe) {
    const yarin = new Date(Date.parse(bugun + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10);
    const ertesi = dini.find(d => d.tarih === yarin && /BAYRAMI/i.test(d.ad));
    const kurban = ertesi && /KURBAN/i.test(ertesi.ad);
    const ad = kurban ? 'Kurban Bayramı' : 'Ramazan Bayramı';
    const mesaj = `Yarın ${ad}. Sevdiklerinizle birlikte sağlık, huzur ve bereket içinde iyi bayramlar dileriz.`;
    return [{
      anahtar: `ozel-gun:${bugun}`,
      tur: 'gonderi',
      ad: `${bugun}-ozel-gun`,
      olustur: () => G.ozelGunGonderisi({ tur: 'bayram', rozet: 'AREFE GÜNÜ', tarih: bugun, baslik: `${ad}nız Mübarek Olsun`, mesaj }),
      aciklama: `${mesaj}\n\n#${kurban ? 'kurbanbayramı' : 'ramazanbayramı'} #arefe #iyibayramlar #657 #kamupersoneli`,
    }];
  }

  const adlar = bugunDini.map(d => trBaslik(d.ad));
  const baslik = adlar.length > 1 ? [...adlar].reverse().join(' ve ') : adlar[0];
  const kandilMi = bugunDini.some(d => /KANDİL|KADİR/i.test(d.ad));
  const mesaj = (kandilMi ? mesajlar.kandil : mesajlar.diger).replace('{ad}', adlar.join(' ve '));
  const rozet = kandilMi ? (adlar.length > 1 ? 'KANDİL & ÜÇ AYLAR' : 'MÜBAREK GÜN') : 'DİNÎ GÜN';
  return [{
    anahtar: `ozel-gun:${bugun}`,
    tur: 'gonderi',
    ad: `${bugun}-ozel-gun`,
    olustur: () => G.ozelGunGonderisi({ tur: 'kandil', rozet, tarih: bugun, baslik, mesaj }),
    aciklama: `${mesaj}\n\n#657 #kamupersoneli`,
  }];
}

// ---------- 10) Yeni katsayı döneminde adliye keşif harcırahı: Instagram ve Facebook, gönderi ve hikâye ----------
const KESIF_PAYLASIM_GUNU = 14;   // haber bu kadar günden eskiyse paylaşılmaz (kayıt kırpılsa da yeniden gitmez)
export async function kesifDonemIsleri(bugun, { ayarlar, klasor, yayindaMi } = {}) {
  const secim = yeniDonem(ayarlar || JSON.parse(readFileSync(new URL('../src/data/ayarlar.json', import.meta.url), 'utf8')), bugun);
  if (!secim) return [];
  const v = donemVerisi(secim);
  const haber = join(klasor || join(KOK, 'src/content/yazilar'), `${v.slug}.md`);
  if (!existsSync(haber)) return [];
  const tarih = readFileSync(haber, 'utf8').match(/^date: "(\d{4}-\d{2}-\d{2})"/m)?.[1];
  if (!tarih || gunFarki(tarih, bugun) > KESIF_PAYLASIM_GUNU) return [];
  const url = `https://657.com.tr/${v.slug}/`;
  if (yayindaMi && !(await yayindaMi(url))) { console.log('Keşif harcırahı haberi henüz yayında değil; sonraki turda denenecek.'); return []; }
  const aciklama = `${haberBasligi(v)}\n\n${haberOzeti(v)}\n\nHaberin tamamı: ${url}\n\n#keşifharcırahı #adliye #zabıtkatibi ${etiketler}`;
  const gonderiOlustur = () => G.kesifDonemGonderisi(v, tarih), hikayeOlustur = () => G.kesifDonemHikayesi(v, tarih);
  // hedef verilen iş yalnız oraya gider (Instagram gönderisi ayrıca Facebook'a iletilmez).
  const is = (ek, tur, olustur, metin, hedef = 'instagram') => ({ anahtar: `kesif-donem:${v.donem}:${ek}`, tur, hedef, ad: `${v.donem}-kesif-${ek}`, olustur, aciklama: metin });
  return [
    is('gonderi', 'gonderi', gonderiOlustur, aciklama),
    is('hikaye', 'hikaye', hikayeOlustur),
    is('facebook-gonderi', 'gonderi', gonderiOlustur, `${haberBasligi(v)}\n\n${haberOzeti(v)}\n\nHaberin tamamı: ${url}`, 'facebook'),
    is('facebook-hikaye', 'hikaye', hikayeOlustur, undefined, 'facebook'),
  ];
}

// ---------- komutlar ----------
const sayaclariOku = () => JSON.parse(readFileSync(new URL('../src/data/sayaclar.json', import.meta.url), 'utf8')).sayaclar;
const haberleriOku = () => JSON.parse(readFileSync(new URL('../src/data/haberler.json', import.meta.url), 'utf8'));
const [, , komut, arg] = process.argv;
const simdi = new Date(), bugun = bugunIso(simdi);
try {
  if (komut === 'hikaye') await calistir(sayacIsleri(sayaclariOku(), simdi));
  else if (komut === 'kesif-donem') await calistir(await kesifDonemIsleri(arg || bugun, { yayindaMi: process.env.IG_DENEME ? null : async u => (await fetch(u, { method: 'HEAD' }).catch(() => null))?.ok }));
  else if (komut === 'aksam') {
    // Yanlışlıkla erken başlatılan çalışma günün hakkını tüketmesin.
    if (!process.env.IG_DENEME && Number(istanbulParcalar(simdi).hour) % 24 < 17) throw new Error('Akşam hikâyesi 17.00’den önce paylaşılmaz.');
    const r = await fetch(AKSAM_KAYNAK, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('Piyasa verisi alınamadı: ' + r.status);
    const v = aksamVerisi(await r.json(), simdi);
    await calistir([{ anahtar: `hikaye:${bugun}:aksam`, tur: 'hikaye', ad: `${bugun}-aksam`, olustur: () => G.aksamHikayesi(v) }]);
  }
  else if (komut === 'deprem') {
    if (!process.env.IG_DENEME && Number(istanbulParcalar(simdi).hour) % 24 < 7) throw new Error('Deprem hikâyesi 07.00’den önce paylaşılmaz.');
    const r = await fetch(DEPREM_KAYNAK, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('Deprem verisi alınamadı: ' + r.status);
    const v = depremVerisi(await r.json(), simdi);
    await calistir([{ anahtar: `hikaye:${bugun}:deprem`, tur: 'hikaye', ad: `${bugun}-deprem`, olustur: () => G.depremHikayesi(v) }]);
  }
  else if (komut === 'ozel-gun') await calistir(ozelGunIsleri(arg || bugun));
  else if (komut === 'enflasyon') await calistir(enflasyonIsleri(await hikayeVerisi(), bugun));
  else if (komut === 'hikaye-degisiklik') await calistir(hikayeDegisiklikIsleri(await hikayeVerisi(), bugun, simdi, sayaclariOku()));
  else if (komut === 'personel') {
    const durum = durumOku();
    const isler = [
      {
        anahtar: 'personel-carousel:2026-12-08',
        tur: 'carousel',
        ad: '2026-12-08-pgm-carousel',
        slaytlar: CAROUSEL_SLAYTLAR,
        aciklama: CAROUSEL_ACIKLAMA,
      },
      ...personelIsleri(haberleriOku(), bugun),
    ];
    const bekleyen = isler.filter(i => !durum.yayinlanan.includes(i.anahtar));
    await calistir(bekleyen);
  }
  else if (komut === 'pgm-bekleyen') {
    const { anahtar, ad, slaytlar, aciklama } = pgmBekleyenCarouselVerisi();
    await calistir([{
      anahtar,
      tur: 'carousel',
      ad,
      slaytlar,
      aciklama,
    }]);
  }
  else if (komut === 'pgm-bugun') {
    const veri = pgmBugunCarouselVerisi();
    if (!veri) console.log('Bugün açıklanan yeni PGM komisyonu yok.');
    else await calistir([{ ...veri, tur: 'carousel' }]);
  }
  else if (komut === 'pgm-eksik') {
    const durum = durumOku();
    await calistir(pgmSonucIsleri(haberleriOku(), durum));
  }
  else if (komut === 'bbk') {
    const durum = durumOku();
    await calistir(bbkIsleri(haberleriOku(), bugun).filter(i => !durum.yayinlanan.includes(i.anahtar)));
  }
  else if (komut === 'tohumla') {
    const v = await hikayeVerisi(), d = durumOku();
    for (const i of enflasyonIsleri(v, bugun)) if (!d.yayinlanan.includes(i.anahtar)) d.yayinlanan.push(i.anahtar);
    for (const i of hikayeDegisiklikIsleri(v, bugun, simdi, sayaclariOku())) if (!d.yayinlanan.includes(i.anahtar)) d.yayinlanan.push(i.anahtar);
    for (const i of personelIsleri(haberleriOku(), bugun)) if (!d.yayinlanan.includes(i.anahtar)) d.yayinlanan.push(i.anahtar);
    for (const i of bbkIsleri(haberleriOku(), bugun)) if (!d.yayinlanan.includes(i.anahtar)) d.yayinlanan.push(i.anahtar);
    durumYaz(d); console.log('Mevcut beklenti, veri, hikâye ve personel haberleri paylaşıldı sayıldı.');
  } else if (komut === 'onizleme') {
    const v = await hikayeVerisi(), k = arg || 'local-inceleme/ig-otomasyon';
    mkdirSync(join(KOK, k), { recursive: true });
    const tum = [...sayacIsleri(sayaclariOku(), simdi), ...enflasyonIsleri(v, bugun), ...personelIsleri(haberleriOku(), bugun), ...bbkIsleri(haberleriOku(), bugun),
      { ad: 'hesap-bedelli', olustur: () => G.bedelliHikayesi(v, bugun) }, { ad: 'hesap-kira', olustur: () => G.kiraHikayesi(v, bugun) }, { ad: 'hesap-zabit', olustur: () => G.zabitHikayesi(v, bugun) }];
    for (const i of tum) { writeFileSync(join(KOK, k, `${i.ad}.jpg`), await i.olustur()); console.log('Yazıldı:', join(k, `${i.ad}.jpg`)); }
  } else { console.error('Kullanım: instagram-otomasyon.mjs hikaye | enflasyon | hikaye-degisiklik | personel | bbk | tohumla | onizleme <klasör>'); process.exitCode = 1; }
} catch (e) { console.error(e.message); process.exitCode = 1; }
process.exit(process.exitCode ?? 0);
