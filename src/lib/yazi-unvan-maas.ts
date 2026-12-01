import { unvanlar, guncelYayin, maasHref } from './maas-yazilari';
import { donem, parametreler } from './maas-veri';
import {
  statuYili,
  sozlesmeliYazilari,
  emekliYazilari,
  sozlesmeliOrnekleri,
  emekliOrnekleri,
  statuHesapYolu,
  sozlesmeliKaynak,
} from './maas-statu-yayin';
import { donemAraligi } from './bicim';
import type { MaasGirdi } from './memur-maas';

export interface UnvanEslesmeTanimi {
  kadroluId: string;
  etiket?: string;
  sozlesmeliId?: string;
  sozlesmeliVaryant?: string;
  sozlesmeliNot?: string;
}

export interface YaziUnvanTanimi {
  unvanlar: UnvanEslesmeTanimi[];
  ekNot?: string;
}

export interface YaziUnvanMaasSatiri {
  etiket: string;
  unvanAd: string;
  kadroluId: string;
  unvanKodu: number;
  kadrolu: {
    dusuk: number | null;
    yuksek: number | null;
    dusukProfil: string;
    yuksekProfil: string;
    detayHref: string;
    hesapHref: string;
  };
  sozlesmeli: {
    mevcut: boolean;
    cetvelAd?: string;
    dusuk?: number | null;
    yuksek?: number | null;
    not?: string;
    detayHref?: string;
    hesapHref: string;
  };
  emekli: {
    mevcut: boolean;
    derece?: string;
    aylik25?: number | null;
    aylik30?: number | null;
    ikramiye25?: number | null;
    ikramiye30?: number | null;
    detayHref?: string;
    hesapHref: string;
  };
}

export interface YaziUnvanMaasOzetiVeri {
  donemEtiketi: string;
  donemAraligi: string;
  yil: number;
  kaynakUrl: string;
  ekNot?: string;
  satirlar: YaziUnvanMaasSatiri[];
}

const YAZI_UNVAN_ESLEMELERI: Record<string, YaziUnvanTanimi> = {
  // 14 adet 2026 Adalet Bakanlığı Atanma Şartları serisi
  '2026-yili-adalet-bakanligi-destek-personeli-kaloriferci-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'kaloriferci', etiket: 'Destek Personeli (Kaloriferci)', sozlesmeliId: '12' }],
  },
  '2026-yili-adalet-bakanligi-destek-personeli-asci-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'asci', etiket: 'Destek Personeli (Aşçı)', sozlesmeliId: '12' }],
  },
  '2026-yili-adalet-bakanligi-destek-personeli-hizmetli-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'hizmetli', etiket: 'Destek Personeli (Hizmetli)', sozlesmeliId: '12' }],
  },
  '2026-yili-adalet-bakanligi-destek-personeli-sofor-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [
      {
        kadroluId: 'sofor',
        etiket: 'Destek Personeli (Şoför)',
        sozlesmeliId: '52',
        sozlesmeliNot: '4/B Şoför cetveli esas alınmıştır; Destek Personeli pozisyonlarında cetvel farkı olabilir.',
      },
    ],
  },
  '2026-yili-zabit-katibi-olarak-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'zabit-katibi', etiket: 'Zabıt Kâtibi', sozlesmeliId: '58' }],
  },
  '2026-yili-infaz-ve-koruma-memuru-ikm-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'infaz-ve-koruma-memuru', etiket: 'İnfaz ve Koruma Memuru (İKM)', sozlesmeliId: '27' }],
  },
  '2026-yili-ceza-infaz-kurumu-katibi-cte-buro-personeli-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [
      {
        kadroluId: 'cezaevi-katibi',
        etiket: 'Ceza İnfaz Kurumu Kâtibi (CTE Büro Personeli)',
        sozlesmeliId: '7',
      },
    ],
  },
  '2026-yili-adalet-bakanligi-mubasir-olarak-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'mubasir', etiket: 'Mübaşir', sozlesmeliId: '35' }],
  },
  '2026-yili-adalet-bakanligi-koruma-ve-guvenlik-gorevlisi-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [
      {
        kadroluId: 'koruma-ve-guvenlik-silahli',
        etiket: 'Koruma ve Güvenlik Görevlisi (Silahlı)',
        sozlesmeliId: '60',
        sozlesmeliVaryant: '0',
      },
      {
        kadroluId: 'koruma-ve-guvenlik-silahsiz',
        etiket: 'Koruma ve Güvenlik Görevlisi (Silahsız)',
        sozlesmeliId: '60',
        sozlesmeliVaryant: '1',
      },
    ],
  },
  '2026-yili-adalet-bakanligi-cte-hemsire-olarak-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'hemsire', etiket: 'Hemşire (CTE)', sozlesmeliId: '23' }],
  },
  '2026-yili-adalet-bakanligi-teknisyen-olarak-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'teknisyen', etiket: 'Teknisyen', sozlesmeliId: '54' }],
  },
  '2026-yili-adalet-bakanligi-tekniker-olarak-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [{ kadroluId: 'tekniker', etiket: 'Tekniker', sozlesmeliId: '53' }],
  },
  '2026-yili-adalet-bakanligi-muhendis-ve-istatistikci-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [
      { kadroluId: 'muhendis', etiket: 'Mühendis', sozlesmeliId: '36' },
      { kadroluId: 'istatistikci', etiket: 'İstatistikçi (Diğer Teknik Hizmet Personeli)', sozlesmeliId: '14' },
    ],
  },
  '2026-yili-adalet-bakanligi-sozlesmeli-bilisim-personeli-atanmak-icin-sartlar-nelerdir': {
    unvanlar: [
      { kadroluId: 'cozumleyici', etiket: 'Çözümleyici / Bilişim Uzmanı', sozlesmeliId: '5' },
      { kadroluId: 'programci', etiket: 'Programcı', sozlesmeliId: '40' },
    ],
    ekNot:
      '375 sayılı KHK Ek m. 6 kapsamındaki büyük ölçekli bilgi işlem birimi Sözleşmeli Bilişim Personeli ücretleri pozisyonun brüt tavan katsayısına (2, 3 veya 4 katına kadar) göre belirlenir; aşağıda kıyaslama için 657 4/A ve 4/B bilişim unvanlarının güncel aralıkları yer alır.',
  },

  // 4 adet GYS şartları yazısı
  'adalet-bakanligi-yazi-isleri-muduru-gorevde-yukselme-sinav-sartlari-nelerdir': {
    unvanlar: [
      {
        kadroluId: 'yazi-isleri-muduru',
        sozlesmeliNot: 'Görevde yükselme ile atanan kadrolu (4/A) unvandır.',
      },
    ],
  },
  'adalet-bakanligi-idari-isler-muduru-gorevde-yukselme-sinav-sartlari-nelerdir': {
    unvanlar: [
      {
        kadroluId: 'idari-isler-muduru',
        sozlesmeliNot: 'Görevde yükselme ile atanan kadrolu (4/A) unvandır.',
      },
    ],
  },
  'adalet-bakanligi-sef-gorevde-yukselme-sinav-sartlari-nelerdir': {
    unvanlar: [
      {
        kadroluId: 'sef',
        sozlesmeliNot: 'Görevde yükselme ile atanan kadrolu (4/A) unvandır.',
      },
    ],
  },
  'cte-kurum-ikinci-muduru-idare-memuru-infaz-koruma-basmemuru-gys-sartlari-nelerdir': {
    unvanlar: [
      {
        kadroluId: 'cezaevi-muduru',
        etiket: 'Cezaevi / Kurum Müdürü',
        sozlesmeliNot: 'Görevde yükselme ile atanan kadrolu (4/A) unvandır.',
      },
      {
        kadroluId: 'infaz-ve-koruma-basmemuru',
        sozlesmeliNot: 'Görevde yükselme ile atanan kadrolu (4/A) unvandır.',
      },
    ],
  },

  // 2 adet meslek tanıtım yazısı
  'mubasir-nedir-atanma-sartlari-ozluk-haklari-ve-kariyer-imkanlari': {
    unvanlar: [{ kadroluId: 'mubasir', sozlesmeliId: '35' }],
  },
  'zabit-katibi-ne-is-yapar-gorevleri-nelerdir': {
    unvanlar: [{ kadroluId: 'zabit-katibi', etiket: 'Zabıt Kâtibi', sozlesmeliId: '58' }],
  },

  // 10 adet unvan odaklı personel alımı duyurusu
  'hsk-2026-yili-8-kadrolu-personel-alimi-vhki-ve-istatistikci': {
    unvanlar: [
      { kadroluId: 'veri-hazirlama-ve-kontrol-isletmeni', etiket: 'VHKİ', sozlesmeliId: '7' },
      { kadroluId: 'istatistikci', sozlesmeliId: '14' },
    ],
  },
  '2026-yili-hsk-37-kadrolu-ve-sozlesmeli-personel-alimi-basvuru-tarihleri-ve-sekli': {
    unvanlar: [
      { kadroluId: 'veri-hazirlama-ve-kontrol-isletmeni', etiket: 'VHKİ / Büro Personeli', sozlesmeliId: '7' },
      { kadroluId: 'muhendis', sozlesmeliId: '36' },
      { kadroluId: 'tekniker', sozlesmeliId: '53' },
      { kadroluId: 'teknisyen', sozlesmeliId: '54' },
      { kadroluId: 'hizmetli', etiket: 'Hizmetli / Destek Personeli', sozlesmeliId: '12' },
    ],
  },
  '2026-yili-anayasa-mahkemesi-sozlesmeli-destek-personeli-alimi-basvuru-tarihleri-ve-sekli': {
    unvanlar: [
      { kadroluId: 'asci', etiket: 'Destek Personeli (Aşçı)', sozlesmeliId: '12' },
      { kadroluId: 'hizmetli', etiket: 'Destek Personeli (Temizlik / Hizmetli)', sozlesmeliId: '12' },
    ],
  },
  '2026-yili-anayasa-mahkemesi-temmuz-sozlesmeli-destek-personeli-alimi-basvuru-sekli': {
    unvanlar: [{ kadroluId: 'hizmetli', etiket: 'Destek Personeli (Temizlik / Hizmetli)', sozlesmeliId: '12' }],
  },
  '2026-yili-yargitay-sozlesmeli-bilisim-personeli-alimi-basvuru-tarihleri-ve-sekli': {
    unvanlar: [
      { kadroluId: 'cozumleyici', etiket: 'Çözümleyici / Bilişim Uzmanı', sozlesmeliId: '5' },
      { kadroluId: 'programci', etiket: 'Programcı', sozlesmeliId: '40' },
    ],
    ekNot:
      '375 sayılı KHK Ek m. 6 kapsamındaki büyük ölçekli bilgi işlem birimi Sözleşmeli Bilişim Personeli ücretleri pozisyonun brüt tavan katsayısına (2, 3 veya 4 katına kadar) göre belirlenir; aşağıda kıyaslama için 657 4/A ve 4/B bilişim unvanlarının güncel aralıkları yer alır.',
  },
  '2026-yili-danistay-sozlesmeli-personel-ve-bilisim-personeli-alimi-basvuru-sekli-ve-tarihleri': {
    unvanlar: [
      {
        kadroluId: 'koruma-ve-guvenlik-silahli',
        etiket: 'Koruma ve Güvenlik Görevlisi',
        sozlesmeliId: '60',
        sozlesmeliVaryant: '0',
      },
      { kadroluId: 'hizmetli', etiket: 'Destek Personeli', sozlesmeliId: '12' },
      { kadroluId: 'programci', etiket: 'Bilişim / Programcı', sozlesmeliId: '40' },
    ],
  },
  'adalet-bakanligi-300-aciktan-100-gys-ile-icra-muduru-ilani': {
    unvanlar: [
      { kadroluId: 'icra-muduru', sozlesmeliNot: 'Kadrolu (4/A) statüde atanır.' },
      { kadroluId: 'icra-mudur-yardimcisi', sozlesmeliNot: 'Kadrolu (4/A) statüde atanır.' },
    ],
  },
  'adalet-bakanligi-400-icra-mudur-ve-yardimcisi-alacak': {
    unvanlar: [
      { kadroluId: 'icra-muduru', sozlesmeliNot: 'Kadrolu (4/A) statüde atanır.' },
      { kadroluId: 'icra-mudur-yardimcisi', sozlesmeliNot: 'Kadrolu (4/A) statüde atanır.' },
    ],
  },
  'adalet-bakanligi-32-hizmetli-alacak': {
    unvanlar: [{ kadroluId: 'hizmetli', etiket: 'Hizmetli / Destek Personeli', sozlesmeliId: '12' }],
  },
  'yargitay-70-personel-alacak': {
    unvanlar: [
      { kadroluId: 'zabit-katibi', etiket: 'Zabıt Kâtibi', sozlesmeliId: '58' },
      {
        kadroluId: 'koruma-ve-guvenlik-silahli',
        etiket: 'Koruma ve Güvenlik Görevlisi',
        sozlesmeliId: '60',
        sozlesmeliVaryant: '0',
      },
      { kadroluId: 'sofor', etiket: 'Şoför', sozlesmeliId: '52' },
    ],
  },
};

// Derleme anında tüm eşleşen ID'lerin veri dosyalarında gerçekten mevcut olduğunu doğrula.
for (const [slug, tanim] of Object.entries(YAZI_UNVAN_ESLEMELERI)) {
  for (const u of tanim.unvanlar) {
    if (!unvanlar.some(x => x.id === u.kadroluId)) {
      throw new Error(`yazi-unvan-maas: "${slug}" içinde tanımsız kadroluId "${u.kadroluId}".`);
    }
    if (u.sozlesmeliId && !sozlesmeliKaynak.unvanlar.some(x => x.id === u.sozlesmeliId)) {
      throw new Error(`yazi-unvan-maas: "${slug}" içinde tanımsız sozlesmeliId "${u.sozlesmeliId}".`);
    }
  }
}

export const desteklenenYaziSluglari = Object.keys(YAZI_UNVAN_ESLEMELERI);

function profilOzeti(g: MaasGirdi | undefined, kod: number): string {
  if (!g) return 'Doğrulanmış profil';
  const kosul = g.unvanKosulu ? parametreler.unvanKurallari?.[kod]?.varyantlar?.[g.unvanKosulu]?.ad : '';
  return `${g.derece}, ${g.hizmetYili} yıl, ${g.kanun}${kosul ? ` (${kosul})` : ''}`;
}

function kadroluHesapYolu(kod: number, dusukGirdi: MaasGirdi | undefined): string {
  const q = new URLSearchParams({
    donem: donem.baslangic,
    unvan: String(kod),
  });
  if (dusukGirdi) {
    if (dusukGirdi.unvanKosulu) q.set('unvanKosulu', dusukGirdi.unvanKosulu);
    q.set('derece', dusukGirdi.derece);
    q.set('hizmetYili', String(dusukGirdi.hizmetYili));
    q.set('mezuniyet', String(dusukGirdi.mezuniyet));
    q.set('kanun', String(dusukGirdi.kanun));
  }
  return `/memur-maas-hesaplama/?${q.toString()}`;
}

function satirOlustur(tanim: UnvanEslesmeTanimi): YaziUnvanMaasSatiri {
  const unvan = unvanlar.find(u => u.id === tanim.kadroluId)!;
  const kayit = guncelYayin.kayitlar.find(k => k.unvanId === unvan.id);

  // Kadrolu (4/A)
  const kadrolu = {
    dusuk: kayit?.dusuk ?? null,
    yuksek: kayit?.yuksek ?? null,
    dusukProfil: profilOzeti(kayit?.girdiler?.dusuk, unvan.kod),
    yuksekProfil: profilOzeti(kayit?.girdiler?.yuksek, unvan.kod),
    detayHref: maasHref(unvan.id, guncelYayin.yil),
    hesapHref: kadroluHesapYolu(unvan.kod, kayit?.girdiler?.dusuk),
  };

  // Sözleşmeli (4/B)
  let sozlesmeli: YaziUnvanMaasSatiri['sozlesmeli'] = {
    mevcut: false,
    not: tanim.sozlesmeliNot,
    hesapHref: '/sozlesmeli-memur-maas-hesaplama/',
  };
  if (tanim.sozlesmeliId) {
    const sozKaynak = sozlesmeliKaynak.unvanlar.find(x => x.id === tanim.sozlesmeliId)!;
    const sozYazi = sozlesmeliYazilari.find(s => s.id === tanim.sozlesmeliId);
    const ornekler = sozlesmeliOrnekleri(tanim.sozlesmeliId, statuYili);
    const seciliOrnekler = tanim.sozlesmeliVaryant
      ? ornekler.filter(o => o.id === tanim.sozlesmeliVaryant)
      : ornekler;
    const netler = seciliOrnekler
      .flatMap(v => v.ornekler)
      .map(o => o.sonuc?.net)
      .filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
    const ilkVaryant = tanim.sozlesmeliVaryant ?? seciliOrnekler[0]?.id;
    sozlesmeli = {
      mevcut: netler.length > 0,
      cetvelAd: sozKaynak.ad,
      dusuk: netler.length ? Math.min(...netler) : null,
      yuksek: netler.length ? Math.max(...netler) : null,
      not: tanim.sozlesmeliNot,
      detayHref: sozYazi ? `/${sozYazi.slug}/` : undefined,
      hesapHref: sozYazi ? statuHesapYolu(sozYazi, ilkVaryant) : '/sozlesmeli-memur-maas-hesaplama/',
    };
  }

  // Emekli (5434)
  const emYazi = emekliYazilari.find(e => e.unvanId === unvan.id);
  const emOrnekler = emekliOrnekleri(unvan.id, statuYili);
  const em25 = emOrnekler.find(o => o.girdi.hizmetYili === 25);
  const em30 = emOrnekler.find(o => o.girdi.hizmetYili === 30);
  const emekli: YaziUnvanMaasSatiri['emekli'] = emOrnekler.length
    ? {
        mevcut: true,
        derece: emOrnekler[0]?.girdi.derece,
        aylik25: em25?.sonuc.net ?? null,
        aylik30: em30?.sonuc.net ?? null,
        ikramiye25: em25?.sonuc.ikramiye ?? null,
        ikramiye30: em30?.sonuc.ikramiye ?? null,
        detayHref: emYazi ? `/${emYazi.slug}/` : undefined,
        hesapHref: emYazi ? statuHesapYolu(emYazi) : '/emekli-memur-maas-hesaplama/',
      }
    : {
        mevcut: false,
        detayHref: emYazi ? `/${emYazi.slug}/` : undefined,
        hesapHref: '/emekli-memur-maas-hesaplama/',
      };

  return {
    etiket: tanim.etiket ?? unvan.ad,
    unvanAd: unvan.ad,
    kadroluId: unvan.id,
    unvanKodu: unvan.kod,
    kadrolu,
    sozlesmeli,
    emekli,
  };
}

export function yaziUnvanMaasOzeti(yaziSlug: string): YaziUnvanMaasOzetiVeri | null {
  const tanim = YAZI_UNVAN_ESLEMELERI[yaziSlug];
  if (!tanim) return null;
  return {
    donemEtiketi: guncelYayin.etiket,
    donemAraligi: donemAraligi(donem),
    yil: guncelYayin.yil,
    kaynakUrl: donem.kaynak,
    ekNot: tanim.ekNot,
    satirlar: tanim.unvanlar.map(satirOlustur),
  };
}
