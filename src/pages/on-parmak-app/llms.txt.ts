import type { APIRoute } from 'astro';
import { ARSIV_SAYFALARI, TEKRAR_YOLU } from '../../lib/onparmak-arsiv-sayfalari';
import { CALISMA_METNI, SINAV_METNI } from '../../lib/onparmak-metin-sayilari';
import { TEKIL_SINAV_METNI, TEKRAR_EDEN_METIN } from '../../lib/onparmak-tekrar';

const K = 'https://onparmak.657.com.tr';

/** Yanıt motorları için kısa özet (onparmak.657.com.tr/llms.txt). */
export const GET: APIRoute = () =>
  new Response(
    `# On Parmak Klavye (onparmak.657.com.tr)

> Türkçe on parmak klavye öğrenme ve kâtiplik klavye sınavına hazırlık sitesi. Ücretsizdir, üyelik istemez, tarayıcıda çalışır. F, Q ve E klavye desteklenir.

- ${SINAV_METNI} resmî sınav metni (Adalet Bakanlığı PGM ve CTE, HSK; 2019–2026) ve ${CALISMA_METNI} çalışma metni.
- ${TEKIL_SINAV_METNI} farklı sınav metninin ${TEKRAR_EDEN_METIN} tanesi birden fazla sınavda çıkmıştır.
- Çalışma kayıtları kullanıcının tarayıcısında saklanır.

## Çalışma
- [Klavye sınavı simülatörü](${K}/sinav/): 3 dakika, 90 net kelime barajı
- [Değerlendirme kriterleri](${K}/kriterler/)
- [Klavye hız testi](${K}/hiz-testi/)
- [F klavye dersleri](${K}/dersler/f-klavye/)
- [Q klavye dersleri](${K}/dersler/q-klavye/)
- [E klavye dersleri](${K}/dersler/e-klavye/)
- [Egzersizler](${K}/egzersizler/)
- [Düello](${K}/duello/)

## Resmî sınav metinleri
- [Birden fazla sınavda çıkan metinler](${K}${TEKRAR_YOLU})
${ARSIV_SAYFALARI.map((s) => `- [${s.baslik}](${K}/arsiv/${s.slug}/)`).join('\n')}
- [Metin yazdırma](${K}/metin-yazdir/)
- [Zorluk sıralaması](${K}/zorluk-siralamasi/)
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
