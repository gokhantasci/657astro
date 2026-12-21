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
