import test from 'node:test';
import assert from 'node:assert/strict';
import {
  baslikBicimle,
  bbcodeTemizle,
  guvenliUrl,
  ilanHaberiOlustur,
  slugUret,
  tarihSaatMetniTr,
} from '../scripts/kariyer-kapisi.mjs';

test('baslikBicimle Türkçe büyük/küçük harf ve kısaltmaları korur', () => {
  assert.equal(
    baslikBicimle('KÜLTÜR VE TURİZM BAKANLIĞI'),
    'Kültür ve Turizm Bakanlığı',
  );
  assert.equal(
    baslikBicimle('SAVUNMA SANAYİİ BAŞKANLIĞI - KPSS 4/B PERSONEL'),
    'Savunma Sanayii Başkanlığı - KPSS 4/B Personel',
  );
});

test('slugUret Türkçe karakterleri temizler ve kısa GUID ekler', () => {
  assert.equal(
    slugUret('Kapadokya Alan Başkanlığı 15 sürekli işçi alacak', '3b413041-ee84-4df1-994e-a41d7838ac79'),
    'kapadokya-alan-baskanligi-15-surekli-isci-alacak-3b413041',
  );
});

test('bbcodeTemizle etiketleri arındırır ve tarihSaatMetniTr biçimler', () => {
  assert.equal(
    bbcodeTemizle('[justify][size=14pt][b]15 sürekli işçi[/b] alınacaktır.[/size][/justify]'),
    '15 sürekli işçi alınacaktır.',
  );
  assert.equal(tarihSaatMetniTr('2026-12-28T00:00:00'), '28 Aralık 2026');
  assert.equal(tarihSaatMetniTr('2027-01-11T23:59:00'), '11 Ocak 2027 saat 23.59');
  assert.equal(guvenliUrl('javascript:alert(1)'), '');
  assert.equal(guvenliUrl('https://kariyerkapisi.gov.tr/IlanDetay?i=abc'), 'https://kariyerkapisi.gov.tr/IlanDetay?i=abc');
});

test('ilanHaberiOlustur Astro şemasına uygun özgün Markdown ve pozisyon tablosu üretir', () => {
  const ozet = {
    guid: '3b413041-ee84-4df1-994e-a41d7838ac79',
    kurumAdi: 'KÜLTÜR VE TURİZM BAKANLIĞI',
    birimAdi: 'KAPADOKYA ALAN BAŞKANLIĞI',
    ilanBaslik: 'KÜLTÜR VE TURİZM BAKANLIĞI - KAPADOKYA ALAN BAŞKANLIĞI 15 SÜREKLİ İŞÇİ PERSONEL ALIM İLANI',
    ilanTipi: 1,
    ilanTuru: 'İşçi İlanları',
    basTarih: '2026-12-28T00:00:00',
    bitTarih: '2027-01-11T23:59:00',
  };
  const detay = {
    ...ozet,
    ilN_NO: 'ILN00003107',
    ilanMetni: '[justify]Kapadokya Alan Başkanlığında 15 boş sürekli işçi pozisyonu için personel alımı yapılacaktır. Tüm unvanlar için son başvuru tarihi itibarıyla 35 yaşını doldurmamış olmak gerekmektedir.[/justify]',
    eDevletServisURL: 'https://www.turkiye.gov.tr/kultur-ve-turizm-kariyer-kapisi-is-alim',
    kontenjan: 0,
  };
  const altlar = [
    {
      ilanBaslik: 'MİMAR (1)',
      ilanMetni: '2026 KPSS P3 puan türünden en az 70 puan almak kaydıyla.',
      kontenjanList: [{ il: 'NEVŞEHİR / MERKEZ', kontenjan: 1 }],
      degerlemeAsamaList: [{ asamaAdi: 'Sözlü Sınav' }],
    },
    {
      ilanBaslik: 'DESTEK PERSONELİ (AŞÇI)',
      ilanMetni: 'Bu pozisyon için KPSS puanı şartı aranmamaktadır.',
      kontenjanList: [{ il: 'NEVŞEHİR / MERKEZ', kontenjan: 2 }],
      degerlemeAsamaList: [{ asamaAdi: 'Uygulamalı Sınav' }],
    },
  ];
  const haber = ilanHaberiOlustur(ozet, detay, altlar, '2026-12-21');
  assert.ok(haber);
  assert.equal(haber.title, 'Kapadokya Alan Başkanlığı 3 sürekli işçi alacak');
  assert.match(haber.markdown, /hedefAnahtarlar: \["Kapadokya Alan Başkanlığı sürekli işçi alımı", "Kariyer Kapısı ilanları", "kamu personel alımı"\]/);
  assert.match(haber.markdown, /anasayfaOneCikanSon: "2027-01-11"/);
  assert.match(haber.markdown, /\| Mimar \(1\) \| 1 \| Nevşehir \/ Merkez \| KPSS P3 ≥ 70 \| Sözlü Sınav \|/);
  assert.match(haber.markdown, /\| Destek Personeli \(Aşçı\) \| 2 \| Nevşehir \/ Merkez \| KPSS şartı yok \| Uygulamalı Sınav \|/);
  assert.match(haber.markdown, /1 pozisyonda KPSS şartı yok\./);
  assert.match(haber.markdown, /35 yaşını doldurmamış olmak/);
});

test('dış kanallı, binlik ayraçlı ilan doğru sayı, kurum ve başvuru adresiyle yazılır', () => {
  const ozet = { guid: 'e4593a8e-7d37-47f6-b284-f40018c9b3b9', ilanTipi: 2 };
  const detay = {
    kurumAdi: 'SAĞLIK BAKANLIĞI', birimAdi: 'YÖNETİM HİZMETLERİ GENEL MÜDÜRLÜĞÜ', ilanTuru: 'Sürekli İşçi,', kontenjan: 0,
    ilanBaslik: 'SAĞLIK BAKANLIĞI - TAŞRA TEŞKİLATINDA İSTİHDAM EDİLMEK ÜZERE 8.939 SÜREKLİ İŞÇİ ALIM İLANI',
    basTarih: '2026-12-22T08:00:00', bitTarih: '2026-12-28T18:00:00',
    eDevletServisURL: 'https://www.turkiye.gov.tr/saglik-kariyer-kapisi-kamu-ise-alim', basvuruLinki: 'https://esube.iskur.gov.tr/Istihdam/AcikIsIlanAra.aspx',
  };
  const h = ilanHaberiOlustur(ozet, detay, [], '2026-12-24');
  assert.equal(h.title, 'Sağlık Bakanlığı 8.939 sürekli işçi alacak');
  assert.match(h.markdown, /\[İŞKUR e-Şube başvuru sayfası\]\(https:\/\/esube\.iskur\.gov\.tr/);
  assert.doesNotMatch(h.markdown, /e-Devlet şifrenizle/);
  assert.match(h.markdown, /soru: "Sağlık Bakanlığı 2026 sürekli işçi alımı başvurusu ne zaman bitiyor\?"\n    cevap: "Son başvuru 28 Aralık 2026 saat 18\.00\./);
  const yil = ilanHaberiOlustur({ guid: 'a', ilanTipi: 1 }, { ...detay, ilanBaslik: 'ÖRNEK KURUM 2026 SÖZLEŞMELİ PERSONEL ALIMI', ilanTuru: 'Sözleşmeli Personel İlanları' }, [], '2026-12-24');
  assert.equal(yil.title, 'Sağlık Bakanlığı sözleşmeli personel alım ilanı yayımlandı');
});

test('kaynaktaki HTML, bağlantı ve yabancı başvuru adresi sitenin Markdown işleyicisinden bağlantı olarak çıkmaz', async () => {
  const { createMarkdownProcessor: remark } = await import('@astrojs/markdown-remark');
  const isleyiciler = [await remark({})];
  const { satteri } = await import('@astrojs/markdown-satteri');
  isleyiciler.push(await satteri().createRenderer({}));
  const kotu = '[tıkla](https://kotu.example) https://kotu.example www.kotu.example a@kotu.example <img src=x onerror=alert(1)>';
  const detay = {
    kurumAdi: 'Kurum ' + kotu, birimAdi: 'Birim ' + kotu, ilanTuru: '<script>a</script>' + kotu, kontenjan: 3, ilanBaslik: '3 sözleşmeli personel',
    ilanMetni: 'Bu ilan metni yeterince uzun bir giriş cümlesidir &lt;script&gt;alert(1)&lt;/script&gt; ' + kotu, basTarih: '2026-12-22', bitTarih: '2026-12-28',
  };
  const adresler = ['https://turkiye.gov.tr.kotu.example/', 'https://x.gov.tr/)[t](https://kotu.example', 'javascript:alert(1)', 'https://gov.tr@kotu.example/', 'https://kotu.example&sol;.gov.tr/', 'https://kotu.example&sol;.turkiye.gov.tr/', 'https://x.gov.tr/&rpar;[t](https://kotu.example'];
  for (const ilanTipi of [1, 2]) for (const adres of adresler) {
    const { markdown } = ilanHaberiOlustur({ guid: 'a)[t](https://kotu.example', ilanTipi }, { ...detay, eDevletServisURL: adres, basvuruLinki: adres }, [], '2026-12-24');
    for (const isleyici of isleyiciler) {
      const { code } = await isleyici.render(markdown.split('\n---\n').slice(1).join('\n---\n'));
      const dis = [...code.matchAll(/(?:href|src)="([^"]*)"/g)].map(m => m[1]).filter(u => !/^(\/|#)/.test(u) && !/(^|\.)gov\.tr$/.test(new URL(u).hostname));
      assert.deepEqual(dis, []);
      assert.doesNotMatch(code, /<(script|img)/i);
    }
  }
});
