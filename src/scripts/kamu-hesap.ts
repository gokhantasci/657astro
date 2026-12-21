import { aracSonucu, aracSonucuIptal, otomatikHesapla } from './arac-kullanim';
import {
  MAZERET_IZIN_SURELERI,
  hesaplaAdaylikAsalet,
  hesaplaBedelliAskerlik,
  hesaplaDisiplinKesintisi,
  hesaplaDogumIzni,
  hesaplaDogumYardimi,
  hesaplaEgitimOgretimOdenegi,
  hesaplaHastalikIzni,
  hesaplaMaasHaczi,
  hesaplaMazeretIzni,
  hesaplaMemurFazlaCalisma,
  hesaplaOlumYardimi,
  hesaplaRaporKesintisi,
  hesaplaSendika,
  hesaplaVekaletAyligi,
  hesaplaYabanciDil,
  hesaplaYas,
  hesaplaYillikIzinUcreti,
} from '../lib/kamu-hesaplar';

const tl = (n: number) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
const tarihTr = (iso: string) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
};

const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const gunAdi = (iso: string) => GUNLER[new Date(iso + 'T00:00:00Z').getUTCDay()] ?? '';

const form = document.querySelector<HTMLFormElement>('#kamu-hesap-form');
const veriEl = document.querySelector('#kamu-hesap-veri');

if (form && veriEl) {
  const ctx = JSON.parse(veriEl.textContent || '{}') as {
    id: string;
    aylikKatsayi: number;
    bedelliGosterge: number;
    sendikaGosterge: number;
    damgaBinde: number;
    tatiller: { tarih: string; yarim: boolean; ad: string }[];
  };
  const anaEl = document.querySelector<HTMLElement>('[data-kh-ana]')!;
  const notEl = document.querySelector<HTMLElement>('[data-kh-not]')!;
  const dokumEl = document.querySelector<HTMLElement>('[data-kh-dokum]')!;
  const hataEl = document.querySelector<HTMLElement>('[data-kh-hata]')!;
  const sifirlaBtn = document.querySelector<HTMLButtonElement>('[data-kh-sifirla]');

  const val = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null)?.value ?? '';
  const num = (name: string) => {
    const raw = val(name).trim().replace(/\./g, '').replace(',', '.');
    return raw === '' ? 0 : Number(raw);
  };

  function satirlarYaz(satirlar: [string, string][]) {
    dokumEl.replaceChildren();
    for (const [k, v] of satirlar) {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = k;
      const td = document.createElement('td');
      td.className = 'num';
      td.textContent = v;
      tr.append(th, td);
      dokumEl.append(tr);
    }
  }

  const hesapla = () => {
    try {
      hataEl.hidden = true;
      const k = ctx.aylikKatsayi;
      switch (ctx.id) {
        case 'memur-olum-yardimi': {
          const r = hesaplaOlumYardimi(val('durum') as 'es-cocuk' | 'memur', k);
          anaEl.textContent = tl(r.tutar);
          notEl.textContent = r.aciklama;
          satirlarYaz([
            ['Memur aylık katsayısı', k.toFixed(6).replace('.', ',')],
            ['En yüksek Devlet memuru aylığı (9.500)', tl(r.enYuksek)],
            ['Ödenek katı', `${r.kat} kat`],
            ['Ödenecek net tutar', tl(r.tutar)],
          ]);
          break;
        }
        case 'bedelli-askerlik-ucreti': {
          const g = num('gosterge') || ctx.bedelliGosterge;
          const ay = num('yoklamaAy');
          const r = hesaplaBedelliAskerlik(g, k, ay);
          anaEl.textContent = tl(r.toplam);
          notEl.textContent = ay > 0 ? `Ana bedel + ${Math.floor(ay)} ay yoklama kaçağı/bakaya ek bedeli` : `${g.toLocaleString('tr-TR')} gösterge × memur aylık katsayısı (7577 SK.)`;
          satirlarYaz([
            ['Gösterge rakamı', g.toLocaleString('tr-TR')],
            ['Memur aylık katsayısı', k.toFixed(6).replace('.', ',')],
            ['Ana bedelli tutarı', tl(r.anaTutar)],
            ['Aylık ek bedel (3.500)', tl(r.aylikEk)],
            ['Toplam ek bedel', tl(r.ekToplam)],
            ['Toplam ödenecek', tl(r.toplam)],
          ]);
          break;
        }
        case 'yabanci-dil-tazminati': {
          const duzey = val('duzey') as 'A1' | 'A2' | 'B' | 'C';
          const yarar = val('yararlanma') === '1';
          const r = hesaplaYabanciDil(duzey, yarar, k, ctx.damgaBinde);
          anaEl.textContent = tl(r.net);
          notEl.textContent = `${duzey} düzeyi · ${yarar ? 'Dilinden yararlanılan kadro' : 'Diğer personel'} (gelir vergisi ve SGK kesilmez)`;
          satirlarYaz([
            ['Gösterge', String(r.gosterge)],
            ['Brüt aylık tazminat', tl(r.brut)],
            [`Damga vergisi (binde ${ctx.damgaBinde})`, `−${tl(r.damga)}`],
            ['Aylık net tazminat', tl(r.net)],
            ['Yıllık net (12 ay)', tl(r.yillikNet)],
          ]);
          break;
        }
        case 'disiplin-cezasi-kesintisi': {
          const oran = Number(val('oran')) as 30 | 8 | 10 | 15 | 20;
          const r = hesaplaDisiplinKesintisi(num('brutAylik'), oran);
          anaEl.textContent = tl(r.kesinti);
          notEl.textContent = `Bir defaya mahsus brüt aylığın ${r.oranMetin} kesintisi (sicilden silinme: ${r.silinmeYili} yıl)`;
          satirlarYaz([
            ['Brüt aylık', tl(num('brutAylik'))],
            ['Kesinti oranı', r.oranMetin],
            ['Kesilecek tutar', tl(r.kesinti)],
            ['Kalan brüt aylık', tl(r.kalanBrut)],
          ]);
          break;
        }
        case 'sendika-aidati-ikramiye': {
          const r = hesaplaSendika(num('brutGelir'), num('binde'), ctx.sendikaGosterge, k, ctx.damgaBinde);
          anaEl.textContent = tl(r.ikramiyeNet);
          notEl.textContent = `Aylık toplu sözleşme ikramiyesi net · Aidat yasal sınır ${r.sinirIci ? 'içinde' : 'dışında'}`;
          satirlarYaz([
            ['Aylık sendika aidatı', tl(r.aidat)],
            ['Yasal alt sınır (binde 4)', tl(r.altSinir)],
            ['Yasal üst sınır (1/30)', tl(r.ustSinir)],
            [`İkramiye brüt (${ctx.sendikaGosterge} gösterge)`, tl(r.ikramiyeBrut)],
            ['İkramiye damga vergisi', `−${tl(r.ikramiyeDamga)}`],
            ['İkramiye net', tl(r.ikramiyeNet)],
            ['Net fark (ikramiye − aidat)', tl(r.aylikNetFark)],
          ]);
          break;
        }
        case 'maas-haczi': {
          const r = hesaplaMaasHaczi(num('netMaas'), num('aileYardimi'), num('nafaka'));
          anaEl.textContent = tl(r.eleGecen);
          notEl.textContent = `Toplam kesinti ${tl(r.toplamKesinti)} · Aile yardımı haczedilemez (İİK m.83)`;
          satirlarYaz([
            ['Hacze esas net maaş', tl(r.haczeEsas)],
            ['Öncelikli nafaka kesintisi', tl(num('nafaka'))],
            ['Nafaka sonrası kalan', tl(r.nafakaSonrasi)],
            ['Diğer icra (1/4 üst sınır)', tl(r.icraKesintisi)],
            ['Toplam kesinti', tl(r.toplamKesinti)],
            ['Ele geçen net tutar', tl(r.eleGecen)],
          ]);
          break;
        }
        case 'dogum-yardimi': {
          const r = hesaplaDogumYardimi(Math.round(num('sira')), num('ay'));
          anaEl.textContent = r.tekSeferlik > 0 ? tl(r.tekSeferlik) : `${tl(r.aylik)} / ay`;
          notEl.textContent = r.aciklama;
          satirlarYaz([
            ['Tek seferlik ödeme', tl(r.tekSeferlik)],
            ['Aylık ödeme', tl(r.aylik)],
            ['Seçilen süre toplamı', tl(r.toplamBesYil)],
          ]);
          break;
        }
        case 'dogum-izni': {
          const r = hesaplaDogumIzni(val('tahmini'), val('cogul') === '1', num('erken'));
          anaEl.textContent = `${tarihTr(r.donus)} (${gunAdi(r.donus)})`;
          notEl.textContent = `Toplam ${r.toplamHafta} hafta (${r.onceHafta} önce + ${r.sonraHafta} sonra) · 7578 SK.`;
          satirlarYaz([
            ['İzin başlangıcı', `${tarihTr(r.baslangic)} ${gunAdi(r.baslangic)}`],
            ['Göreve dönüş tarihi', `${tarihTr(r.donus)} ${gunAdi(r.donus)}`],
            ['Toplam süre', `${r.toplamHafta} hafta (${r.toplamHafta * 7} gün)`],
            ['Süt izni (ilk 6 ay)', `Günde ${r.sutIlk6AySaat} saat`],
            ['Süt izni (sonraki 6 ay)', `Günde ${r.sutSonraki6AySaat} saat`],
          ]);
          break;
        }
        case 'mazeret-izni': {
          const tur = val('izinTuru') as keyof typeof MAZERET_IZIN_SURELERI;
          const statu = val('statu') as 'memur' | 'isci';
          const r = hesaplaMazeretIzni(tur, statu, val('baslangic'));
          anaEl.textContent = `${tarihTr(r.donus)} (${gunAdi(r.donus)})`;
          notEl.textContent = `${r.ad} · ${r.gun} takvim günü`;
          satirlarYaz([
            ['Statü', statu === 'memur' ? '657 Devlet Memuru' : '4857 İşçi'],
            ['İzin süresi', `${r.gun} gün`],
            ['Başlangıç', `${tarihTr(r.baslangic)} ${gunAdi(r.baslangic)}`],
            ['İşe dönüş', `${tarihTr(r.donus)} ${gunAdi(r.donus)}`],
          ]);
          break;
        }
        case 'hastalik-izni': {
          const tur = val('raporTuru') as 'tek-hekim' | 'diger-kurul' | 'agir-hastalik';
          const r = hesaplaHastalikIzni(tur, val('baslangic'), num('gun'), num('onceki'));
          anaEl.textContent = `${tarihTr(r.donus)} (${gunAdi(r.donus)})`;
          notEl.textContent = r.azamiNot;
          const rows: [string, string][] = [
            ['Rapor son günü', `${tarihTr(r.bitis)} ${gunAdi(r.bitis)}`],
            ['Göreve dönüş', `${tarihTr(r.donus)} ${gunAdi(r.donus)}`],
          ];
          if ('toplamTekHekim' in r && r.toplamTekHekim !== undefined) {
            rows.push(['Yıl içi toplam tek hekim günü', `${r.toplamTekHekim} / 40 gün`]);
            rows.push(['40 gün kontrolü', r.asimVar ? 'Aşıldı — sağlık kurulu onayı gerekir' : 'Sınır içinde']);
          }
          if ('azamiIlk' in r && r.azamiIlk) {
            rows.push(['Azami ilk süre sonu', tarihTr(r.azamiIlk)]);
            rows.push(['Uzatma dahil azami son', tarihTr(r.azamiUzatma!)]);
          }
          satirlarYaz(rows);
          break;
        }
        case 'memur-rapor-kesintisi': {
          const r = hesaplaRaporKesintisi(num('zamTaz'), num('onceki'), num('yeni'));
          anaEl.textContent = tl(r.kesinti);
          notEl.textContent = r.kesintiliGun > 0 ? `Yılda 7 günü aşan ${r.kesintiliGun} gün için %25 brüt zam/tazminat kesintisi` : 'Yıllık 7 günlük muafiyet aşılmadı — kesinti yok';
          satirlarYaz([
            ['Yıl içi toplam tek hekim raporu', `${r.toplam} gün`],
            ['Kesintiye tabi gün', `${r.kesintiliGun} gün`],
            ['Günlük kesinti (%25)', tl(r.gunlukKesinti)],
            ['Toplam brüt kesinti', tl(r.kesinti)],
          ]);
          break;
        }
        case 'memur-fazla-calisma': {
          const r = hesaplaMemurFazlaCalisma(num('saatUcreti'), num('saat'), ctx.damgaBinde);
          anaEl.textContent = tl(r.net);
          notEl.textContent = `${num('saat')} saat × ${tl(num('saatUcreti'))} · damga vergisi düşüldü`;
          satirlarYaz([
            ['Brüt toplam', tl(r.brut)],
            [`Damga vergisi (binde ${ctx.damgaBinde})`, `−${tl(r.damga)}`],
            ['Net tutar', tl(r.net)],
          ]);
          break;
        }
        case 'vekalet-ayligi': {
          const r = hesaplaVekaletAyligi(num('gosterge'), num('ekGosterge'), k, num('gun') || 30, ctx.damgaBinde);
          anaEl.textContent = tl(r.net);
          notEl.textContent = `Vekâlet edilen kadro göstergesinin 1/3’ü (657 m.175)`;
          satirlarYaz([
            ['Tam aylık vekâlet brüt (1/3)', tl(r.aylikBrut)],
            [`${num('gun') || 30} günlük brüt`, tl(r.donemBrut)],
            [`Damga vergisi (binde ${ctx.damgaBinde})`, `−${tl(r.damga)}`],
            ['Net vekâlet aylığı', tl(r.net)],
          ]);
          break;
        }
        case 'adaylik-asalet-tarihi': {
          const r = hesaplaAdaylikAsalet(val('baslangic'));
          anaEl.textContent = `${tarihTr(r.enErken)} – ${tarihTr(r.enGec)}`;
          notEl.textContent = 'En az 1 yıl sonunda, en geç 2 yıl içinde asalet tasdiki (657 m.54)';
          satirlarYaz([
            ['Göreve başlama', `${tarihTr(r.baslangic)} ${gunAdi(r.baslangic)}`],
            ['En erken asalet (1 yıl)', `${tarihTr(r.enErken)} ${gunAdi(r.enErken)}`],
            ['En geç asalet (2 yıl)', `${tarihTr(r.enGec)} ${gunAdi(r.enGec)}`],
          ]);
          break;
        }
        case 'yillik-izin-ucreti': {
          const r = hesaplaYillikIzinUcreti(num('brut'), num('gun'), num('gv') || 15, ctx.damgaBinde);
          anaEl.textContent = tl(r.net);
          notEl.textContent = `${num('gun')} gün kullanılmayan yıllık izin alacağı (4857 m.59)`;
          satirlarYaz([
            ['Brüt izin ücreti', tl(r.brut)],
            ['SGK işçi payı (%14)', `−${tl(r.sgk)}`],
            ['İşsizlik sigortası (%1)', `−${tl(r.issizlik)}`],
            ['Gelir vergisi matrahı', tl(r.gvMatrah)],
            [`Gelir vergisi (%${num('gv') || 15})`, `−${tl(r.gv)}`],
            [`Damga vergisi (binde ${ctx.damgaBinde})`, `−${tl(r.damga)}`],
            ['Net ödenecek', tl(r.net)],
          ]);
          break;
        }
        case 'resmi-tatil-takvimi': {
          const yil = val('yil') || '2026';
          const liste = ctx.tatiller.filter(t => t.tarih.startsWith(yil));
          let tam = 0, yarim = 0, haftaIci = 0;
          const rows: [string, string][] = [];
          for (const t of liste) {
            const gun = new Date(t.tarih + 'T00:00:00Z').getUTCDay();
            if (t.yarim) yarim++; else tam++;
            if (gun !== 0 && gun !== 6) haftaIci += t.yarim ? 0.5 : 1;
            rows.push([`${tarihTr(t.tarih)} ${gunAdi(t.tarih)}`, `${t.ad}${t.yarim ? ' (½ gün)' : ''}`]);
          }
          anaEl.textContent = `${yil}: ${tam + yarim * 0.5} gün`;
          notEl.textContent = `${tam} tam, ${yarim} yarım gün · hafta içine denk gelen ${haftaIci} iş günü (2429 SK.)`;
          satirlarYaz(rows);
          break;
        }
        case 'yas-hesaplama': {
          const r = hesaplaYas(val('dogum'), val('referans'));
          anaEl.textContent = `${r.yil} yıl, ${r.ay} ay, ${r.gun} gün`;
          notEl.textContent = `Toplam ${r.toplamGun.toLocaleString('tr-TR')} gün · sonraki doğum gününe ${r.kalanGun} gün`;
          satirlarYaz([
            ['Tam yaş', `${r.yil} yıl, ${r.ay} ay, ${r.gun} gün`],
            ['Toplam yaşanılan gün', r.toplamGun.toLocaleString('tr-TR')],
            ['Sonraki doğum günü', `${tarihTr(r.sonraki)} ${gunAdi(r.sonraki)}`],
            ['35 yaşını doldurma tarihi', `${tarihTr(r.otuzBesSon)} ${gunAdi(r.otuzBesSon)}`],
          ]);
          break;
        }
        case 'egitim-ogretim-odenegi': {
          const r = hesaplaEgitimOgretimOdenegi(num('brutTutar'), ctx.damgaBinde);
          anaEl.textContent = tl(r.net);
          notEl.textContent = 'Gelir vergisi ve SGK kesintisi yapılmaz; yalnızca damga vergisi kesilir (657 ek m.32)';
          satirlarYaz([
            ['Brüt ödenek', tl(r.brut)],
            [`Damga vergisi (binde ${ctx.damgaBinde})`, `−${tl(r.damga)}`],
            ['Net ödenek', tl(r.net)],
          ]);
          break;
        }
        default: return;
      }
      aracSonucu(form);
    } catch (e) {
      aracSonucuIptal();
      hataEl.textContent = e instanceof Error ? e.message : 'Bilgileri kontrol edin.';
      hataEl.hidden = false;
    }
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    hesapla();
  });
  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  sifirlaBtn?.addEventListener('click', () => {
    form.reset();
    hesapla();
  });
  otomatikHesapla(form, hesapla);
}
