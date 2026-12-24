// Öğretmenlik kariyer basamakları (uzman öğretmen, başöğretmen) rehberinin verisi ve uygunluk hesabı.
// Dayanak: 7528 sayılı Öğretmenlik Mesleği Kanunu m.20 ve Geçici m.3 (RG 18.10.2024, 32696);
// Aday Öğretmenlik ve Öğretmenlik Mesleği Kariyer Basamakları Yönetmeliği (RG 21.12.2024, 32759);
// MEB Personel GM 2026, 2026/3 ve 2027 kılavuzları. Yazılı sınav yoktur: şartlar hizmet süresi, ceza ve eğitimdir.
// Bağımlılıksız saf modül; sayfada derleme anında ve tarayıcıda aynı fonksiyon çalışır.

export const KANUN_YURURLUK = '2024-10-18';

export const KAYNAKLAR = {
  kanun: 'https://www.resmigazete.gov.tr/eskiler/2024/10/20241018-1.htm',
  kilavuz2027: 'https://personel.meb.gov.tr/www/2027-yili-ogretmenlik-meslegi-kariyer-basamaklarinda-ilerlemeye-iliskin-kilavuz/icerik/1802/tr',
  duyuru2027: 'https://www.meb.gov.tr/2027-yili-ogretmenlik-meslegi-kariyer-basamaklarinda-ilerlemeye-iliskin-kilavuz-yayimlandi/haber/42940/tr',
  kilavuz20263: 'https://personel.meb.gov.tr/www/20263-ogretmenlik-meslegi-kariyer-basamaklarinda-ilerlemeye-iliskin-kilavuz/icerik/1765/tr',
  kilavuz2026: 'https://personel.meb.gov.tr/meb_iys_dosyalar/2025_12/26094952_2026yiliogretmenlikmeslegikariyerbasamaklarikilavuzu.pdf',
  duyuru20263: 'https://www.meb.gov.tr/20263-ogretmenlik-meslegi-kariyer-basamaklarinda-ilerlemeye-iliskin-kilavuz-yayimlandi/haber/41761/tr',
} as const;

export interface TakvimAdimi {
  ad: string;
  bas: string;
  bit: string;
}

export interface KariyerDonemi {
  id: string;
  ad: string;
  /** Kılavuzun kapağındaki ay. */
  kilavuzAyi: string;
  kaynak: string;
  /** Kılavuzun yayımlandığı gün. */
  yayim: string;
  /** Hizmet süresinin hesaplandığı tarih (bu tarih dâhil). */
  sureTarihi: string;
  takvim: TakvimAdimi[];
  bakanlikDisiTakvim?: TakvimAdimi[];
}

/** Bakanlığa bağlı resmî ve özel öğretim kurumları için EK-1 takvimleri (en yeni önce). */
export const DONEMLER: KariyerDonemi[] = [
  {
    id: '2027-1',
    ad: '2027 yılı ilk dönemi',
    kilavuzAyi: 'Aralık 2026',
    kaynak: KAYNAKLAR.kilavuz2027,
    yayim: '2026-12-23',
    sureTarihi: '2027-04-30',
    takvim: [
      { ad: 'MEBBİS kayıtlarının güncellenmesi', bas: '2026-12-28', bit: '2027-01-08' },
      { ad: 'İl değerlendirme komisyonunun oluşturulması', bas: '2026-12-28', bit: '2026-12-29' },
      { ad: 'Eğitim programına başvuru (MEBBİS)', bas: '2026-12-30', bit: '2027-01-08' },
      { ad: 'Başvuruların değerlendirilmesi ve onayı', bas: '2026-12-30', bit: '2027-01-12' },
      { ad: 'Eğitimler (ÖBA)', bas: '2027-01-04', bit: '2027-04-16' },
      { ad: 'Ek başvuru (MEBBİS)', bas: '2027-02-15', bit: '2027-02-19' },
      { ad: 'Ek başvuruların değerlendirilmesi ve onayı', bas: '2027-02-15', bit: '2027-02-23' },
      { ad: 'Ek başvuru sahiplerinin eğitimleri (ÖBA)', bas: '2027-02-16', bit: '2027-04-16' },
      { ad: 'Sertifikaların düzenlenmesi', bas: '2027-01-04', bit: '2027-05-07' },
    ],
    bakanlikDisiTakvim: [
      { ad: 'Eğitime katılacakların listesinin MEB’e gönderilmesi', bas: '2026-12-30', bit: '2027-03-19' },
      { ad: 'Eğitimler (ÖBA)', bas: '2027-01-04', bit: '2027-04-16' },
      { ad: 'Sertifika alacakların listesinin MEB’e gönderilmesi', bas: '2027-01-04', bit: '2027-05-14' },
      { ad: 'Sertifikaların düzenlenmesi', bas: '2027-01-04', bit: '2027-05-28' },
    ],
  },
  {
    id: '2026-3',
    ad: '2026/3 dönemi',
    kilavuzAyi: 'Ağustos 2026',
    kaynak: KAYNAKLAR.kilavuz20263,
    yayim: '2026-08-31',
    sureTarihi: '2026-12-31',
    takvim: [
      { ad: 'MEBBİS kayıtlarının güncellenmesi', bas: '2026-08-31', bit: '2026-09-09' },
      { ad: 'İl değerlendirme komisyonunun oluşturulması', bas: '2026-08-31', bit: '2026-08-31' },
      { ad: 'Eğitim programına başvuru (MEBBİS)', bas: '2026-09-01', bit: '2026-09-09' },
      { ad: 'Başvuruların değerlendirilmesi ve onayı', bas: '2026-09-01', bit: '2026-09-11' },
      { ad: 'Eğitimler (ÖBA)', bas: '2026-09-04', bit: '2026-12-18' },
      { ad: 'Ek başvuru (MEBBİS)', bas: '2026-11-02', bit: '2026-11-06' },
      { ad: 'Ek başvuruların değerlendirilmesi ve onayı', bas: '2026-11-02', bit: '2026-11-11' },
      { ad: 'Ek başvuru sahiplerinin eğitimleri (ÖBA)', bas: '2026-11-03', bit: '2026-12-18' },
      { ad: 'Sertifikaların düzenlenmesi', bas: '2026-09-04', bit: '2027-01-29' },
    ],
    bakanlikDisiTakvim: [
      { ad: 'Eğitime katılacakların listesinin MEB’e gönderilmesi', bas: '2026-09-01', bit: '2026-09-11' },
      { ad: 'Eğitimler (ÖBA)', bas: '2026-09-04', bit: '2026-12-18' },
      { ad: 'Ek başvuru listesinin MEB’e gönderilmesi', bas: '2026-11-02', bit: '2026-11-11' },
      { ad: 'Ek başvuru sahiplerinin eğitimleri (ÖBA)', bas: '2026-11-03', bit: '2026-12-18' },
      { ad: 'Sertifika alacakların listesinin MEB’e gönderilmesi', bas: '2026-09-04', bit: '2027-01-29' },
      { ad: 'Sertifikaların düzenlenmesi', bas: '2026-09-04', bit: '2027-02-12' },
    ],
  },
  {
    id: '2026-1',
    ad: '2026 yılı ilk dönemi',
    kilavuzAyi: 'Aralık 2025',
    kaynak: KAYNAKLAR.kilavuz2026,
    yayim: '2025-12-26',
    sureTarihi: '2026-04-30',
    takvim: [
      { ad: 'MEBBİS kayıtlarının güncellenmesi', bas: '2025-12-26', bit: '2026-01-09' },
      { ad: 'Eğitim programına başvuru (MEBBİS)', bas: '2025-12-29', bit: '2026-01-09' },
      { ad: 'Başvuruların değerlendirilmesi ve onayı', bas: '2025-12-29', bit: '2026-01-12' },
      { ad: 'Eğitimler (ÖBA)', bas: '2026-01-02', bit: '2026-04-15' },
      { ad: 'Ek başvuru (MEBBİS)', bas: '2026-02-02', bit: '2026-02-06' },
      { ad: 'Ek başvuruların değerlendirilmesi ve onayı', bas: '2026-02-02', bit: '2026-02-10' },
      { ad: 'Ek başvuru sahiplerinin eğitimleri (ÖBA)', bas: '2026-02-03', bit: '2026-04-15' },
      { ad: 'Sertifikaların düzenlenmesi', bas: '2026-01-02', bit: '2026-05-15' },
    ],
  },
];

export type AdimDurumu = 'bitti' | 'suruyor' | 'gelecek';

/** Tarihler gün olarak karşılaştırılır (ISO gg); bitiş günü dâhildir. */
export function adimDurumu(adim: TakvimAdimi, bugun: string): AdimDurumu {
  if (bugun > adim.bit) return 'bitti';
  if (bugun < adim.bas) return 'gelecek';
  return 'suruyor';
}

/** Başvurusu açık ya da henüz başlamamış dönem; yoksa null (yeni dönem duyurusu beklenir). */
export function acikBasvuruDonemi(bugun: string): KariyerDonemi | null {
  return (
    [...DONEMLER].reverse().find((d) => d.takvim.some((a) => /başvuru \(MEBBİS\)/i.test(a.ad) && adimDurumu(a, bugun) !== 'bitti')) ?? null
  );
}

export interface UygunlukGirdisi {
  /** Şu anki unvan. */
  unvan: 'ogretmen' | 'uzman';
  /** Hizmet süresi tarihi itibarıyla öğretmenlik ve uzman öğretmenlikte geçen toplam yıl (aday öğretmenlik ve kılavuzun geçmiş saydığı süreler dâhil). */
  ogretmenlikYili: number;
  /** Uzman öğretmen olarak geçen yıl (yalnız unvan 'uzman' ise anlamlı). */
  uzmanlikYili: number;
  /** 18.10.2024 tarihinde öğretmen ya da uzman öğretmen olarak görevde miydi? */
  kanunTarihindeGorevde: boolean;
  /** Özlük dosyasından silinmemiş kademe ilerlemesinin durdurulması cezası var mı? */
  kademeCezasi: boolean;
}

export interface UygunlukSonucu {
  hedef: 'uzman' | 'basogretmen' | null;
  uygun: boolean;
  yol: 'm20-2' | 'm20-3' | 'gecici-3' | null;
  gerekce: string[];
}

/**
 * 7528 m.20/2-4 ve Geçici m.3'e göre bir sonraki basamağın eğitim programına başvuru uygunluğu.
 * Öğretmen için hedef uzman öğretmenliktir; Geçici m.3 ise 20 yılını dolduran öğretmene de
 * uzmanlık beklemeden başöğretmenlik yolunu açar. Eğitim programını tamamlamak sertifika şartıdır, başvuru şartı değildir.
 */
export function uygunluk(g: UygunlukGirdisi): UygunlukSonucu {
  const gerekce: string[] = [];
  const toplam = g.ogretmenlikYili;
  if (g.kademeCezasi) {
    gerekce.push('Kademe ilerlemesinin durdurulması cezası özlük dosyasından silinene kadar başvurulamaz (7528 m.20/4).');
    return { hedef: g.unvan === 'uzman' ? 'basogretmen' : 'uzman', uygun: false, yol: null, gerekce };
  }
  // Geçici m.3: kanun yürürlüğünde görevde + öğretmenlik ve/veya uzmanlıkta 20 yıl → başöğretmenlik eğitimine doğrudan.
  if (g.kanunTarihindeGorevde && toplam >= 20) {
    gerekce.push('Kanunun yürürlüğe girdiği 18.10.2024 tarihinde görevdesiniz ve öğretmenlik/uzman öğretmenlikte 20 yılı doldurdunuz (7528 Geçici m.3).');
    gerekce.push('Uzman öğretmenlikte on yıl şartı aranmaz; Başöğretmenlik Eğitim Programına başvurabilirsiniz.');
    return { hedef: 'basogretmen', uygun: true, yol: 'gecici-3', gerekce };
  }
  if (g.unvan === 'uzman') {
    if (g.uzmanlikYili >= 10) {
      gerekce.push('Uzman öğretmenlikte en az on yıl hizmetiniz var (7528 m.20/3).');
      return { hedef: 'basogretmen', uygun: true, yol: 'm20-3', gerekce };
    }
    gerekce.push(`Uzman öğretmenlikte on yıl gerekir; ${(10 - g.uzmanlikYili).toLocaleString('tr-TR')} yıl eksik (7528 m.20/3).`);
    if (!g.kanunTarihindeGorevde) gerekce.push('Geçici m.3 yalnız 18.10.2024 tarihinde görevde olanlara uygulanır.');
    else gerekce.push(`Geçici m.3 için toplam 20 yıl gerekir; ${(20 - toplam).toLocaleString('tr-TR')} yıl eksik.`);
    return { hedef: 'basogretmen', uygun: false, yol: null, gerekce };
  }
  if (g.ogretmenlikYili >= 10) {
    gerekce.push('Öğretmenlikte en az on yıl hizmetiniz var (7528 m.20/2).');
    return { hedef: 'uzman', uygun: true, yol: 'm20-2', gerekce };
  }
  gerekce.push(`Öğretmenlikte on yıl gerekir; ${(10 - g.ogretmenlikYili).toLocaleString('tr-TR')} yıl eksik (7528 m.20/2).`);
  return { hedef: 'uzman', uygun: false, yol: null, gerekce };
}
