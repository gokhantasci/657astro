import { mevzuatKatalogu } from '../../lib/mevzuat';

export function GET() {
  const payload = {
    surumTarihi: mevzuatKatalogu.guncellemeTarihi,
    // Okuyucunun kendisi değişince artırılır; masaüstü uygulaması paketi yeniden indirir.
    paket: 2,
    kaynak: mevzuatKatalogu.kaynak,
    indirmeUrl: 'https://657.com.tr/dosyalar/657-ceza-mevzuati.html',
    indirmeYolu: 'https://657.com.tr/dosyalar/657-ceza-mevzuati.html',
    sayfaYolu: 'https://657.com.tr/mevzuat/',
    kanunlar: mevzuatKatalogu.kanunlar.map((k) => ({
      no: k.no,
      kisaAd: k.kisaAd,
      ad: k.ad,
      maddeSayisi: k.maddeSayisi,
      surumHash: k.surumHash,
    })),
  };
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
