// Yıllık veri dosyaları (vergi.json, hukuk-tarifeleri.json, yolluk.json, cmk-tarifeleri.json)
// yeni yıla güncellendiğinde idempotent yıllık tarife/vergi/yolluk haberlerini otomatik üretir.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const yazilarDir = new URL('src/content/yazilar/', root);
await mkdir(yazilarDir, { recursive: true });

const okuJson = async (rel) => JSON.parse(await readFile(new URL(rel, root), 'utf8'));
const tl = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
const sayi = (n) => n.toLocaleString('tr-TR');

let yazilan = 0;

async function yaz(slug, { title, description, date, kategori, kaynak, gorsel, gorselAlt, sorular = [] }, body) {
  const url = new URL(`${slug}.md`, yazilarDir);
  let eski = '';
  try {
    eski = await readFile(url, 'utf8');
  } catch {}
  if (eski && !eski.includes('<!-- 657:yillik-otomatik -->')) {
    return; // Elle yazılmış makale varsa üzerine yazılmaz
  }
  const originalDate = eski.match(/^date: "([^"]+)"$/m)?.[1] ?? date;
  const front = {
    title,
    description,
    date: originalDate,
    ...(originalDate !== date ? { updated: date } : {}),
    kategori,
    kaynak,
    gorsel,
    gorselAlt,
    ...(sorular.length ? { sorular: sorular.map(([soru, cevap]) => ({ soru, cevap })) } : {}),
  };
  const text =
    '---\n' +
    Object.entries(front)
      .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
      .join('\n') +
    '\n---\n<!-- 657:yillik-otomatik -->\n\n' +
    body.trimEnd() +
    '\n';
  if (eski !== text) await writeFile(url, text, 'utf8');
  yazilan++;
}

// 1. Gelir Vergisi Dilimleri ve Asgari Ücret İstisnası (vergi.json)
const vergi = await okuJson('src/data/vergi.json');
{
  const yil = vergi.yil;
  let onceki = 0;
  const dilimSatirlari = vergi.dilimler.map((d) => {
    const aralik =
      d.sinir === null
        ? `${sayi(onceki)} TL’den fazlası`
        : onceki === 0
          ? `${sayi(d.sinir)} TL’ye kadar`
          : `${sayi(onceki)} TL – ${sayi(d.sinir)} TL arası`;
    if (d.sinir !== null) onceki = d.sinir;
    return `| ${aralik} | %${d.oran} |`;
  });

  const body = [
    `**${yil} yılı** gelir vergisi tarifesi, brüt asgari ücret (**${tl(vergi.asgariBrut)}**) ve engellilik indirimi tutarları yürürlüğe girdi. Ücret gelirlerine uygulanan vergi dilimleri memur, sözleşmeli personel ve işçi net maaşlarını yıl içinde doğrudan etkilemektedir.`,
    '',
    `## ${yil} Yılı Ücret Gelirleri Gelir Vergisi Dilimleri`,
    '',
    '| Yıllık Kümülatif Matrah Dilimi | Vergi Oranı |',
    '|---|---:|',
    ...dilimSatirlari,
    '',
    `## ${yil} Yılı Engellilik İndirimi ve Diğer Göstergeler`,
    '',
    `- **Brüt Asgari Ücret:** ${tl(vergi.asgariBrut)}`,
    `- **Damga Vergisi Oranı:** Binde ${vergi.damgaOrani.toLocaleString('tr-TR')}`,
    `- **1. Derece Engellilik İndirimi:** ${tl(vergi.engellilikIndirimleri[1] ?? 0)}`,
    `- **2. Derece Engellilik İndirimi:** ${tl(vergi.engellilikIndirimleri[2] ?? 0)}`,
    `- **3. Derece Engellilik İndirimi:** ${tl(vergi.engellilikIndirimleri[3] ?? 0)}`,
    '',
    '## İlgili 657.com.tr Hesaplama Araçları',
    '',
    '- [Asgari Ücret İstisna Oranları](/asgari-ucret-istisna-oranlari/)',
    '- [Memur Maaş Hesaplama Robotu](/memur-maas-hesaplama/)',
    '- [Brütten Nete ve Netten Brüte Hesaplama](/brutten-nete-hesaplama/)',
  ].join('\n');

  await yaz(
    `${yil}-gelir-vergisi-dilimleri-ve-asgari-ucret-istisnasi`,
    {
      title: `${yil} Gelir Vergisi Dilimleri, Brüt Asgari Ücret ve Engellilik İndirimi Tutarları`,
      description: `${yil} yılı ücret gelirleri vergi dilimleri, ${tl(vergi.asgariBrut)} brüt asgari ücret ve 1-2-3. derece engellilik indirimi tablosu.`,
      date: `${yil}-01-01`,
      kategori: ['Ekonomi', 'Maaş', 'Haberler'],
      kaynak: vergi.kaynak?.[0] ?? 'https://gib.gov.tr/',
      gorsel: './gorseller/kapak-tarifeler.jpg',
      gorselAlt: `${yil} yılı gelir vergisi dilimleri ve vergi tarifesi kapak görseli`,
      sorular: [
        [`${yil} gelir vergisi dilimleri kaç TL?`, `Ücret gelirlerinde ${vergi.dilimler.map((d, i, l) => (d.sinir === null ? `${sayi(l[i - 1].sinir)} TL’den fazlası için %${d.oran}` : `${sayi(d.sinir)} TL’ye kadar %${d.oran}`)).join(', ')} oranı uygulanır.`],
        [`${yil} brüt asgari ücret ne kadar?`, `${yil} yılında brüt asgari ücret aylık ${tl(vergi.asgariBrut)}.`],
        [`${yil} engellilik indirimi ne kadar?`, `Aylık engellilik indirimi birinci derecede ${tl(vergi.engellilikIndirimleri[1] ?? 0)}, ikinci derecede ${tl(vergi.engellilikIndirimleri[2] ?? 0)}, üçüncü derecede ${tl(vergi.engellilikIndirimleri[3] ?? 0)}.`],
      ],
    },
    body
  );
}

// 2. Yargı Harçları (hukuk-tarifeleri.json)
const hukukTarifeleri = await okuJson('src/data/hukuk-tarifeleri.json');
{
  const sirali = [...hukukTarifeleri.harclar].sort((a, b) => b.baslangic.localeCompare(a.baslangic));
  const guncel = sirali[0];
  const onceki = sirali[1];
  const yil = Number(guncel.baslangic.slice(0, 4));
  const satir = (ad, simdi, eskiVal) =>
    `| ${ad} | ${eskiVal != null ? tl(eskiVal) : '—'} | **${tl(simdi)}** |`;

  const body = [
    `492 sayılı Harçlar Kanunu uyarınca **${yil} yılı** yargı harçları (${guncel.baslangic} – ${guncel.bitis}) yürürlüğe girdi. Başvuru, maktu karar, istinaf ve temyiz harçlarındaki güncel tutarlar aşağıdaki tabloda özetlenmiştir.`,
    '',
    `## ${yil} Yılı Yargı Harçları Karşılaştırma Tablosu`,
    '',
    `| Harç Kalemi | ${onceki ? onceki.baslangic.slice(0, 4) : 'Önceki Dönem'} | ${yil} Güncel |`,
    '|---|---:|---:|',
    satir('Asliye / İdare Mahkemesi Başvuru Harcı', guncel.basvuruAsliye, onceki?.basvuruAsliye),
    satir('Sulh Mahkemesi Başvuru Harcı', guncel.basvuruSulh, onceki?.basvuruSulh),
    satir('Maktu Karar ve İlam Harcı', guncel.maktu, onceki?.maktu),
    satir('İstinaf Kanun Yolu Başvuru Harcı', guncel.istinafBasvuru, onceki?.istinafBasvuru),
    satir('Temyiz Kanun Yolu Başvuru Harcı', guncel.temyizBasvuru, onceki?.temyizBasvuru),
    satir('Temyiz Maktu Karar Harcı', guncel.temyizMaktu, onceki?.temyizMaktu),
    `| Nispi Karar ve İlam Harcı Oranı | Binde ${onceki?.nisbiBinde ?? guncel.nisbiBinde} | **Binde ${guncel.nisbiBinde}** |`,
    `| Nafaka Nispi Harç Oranı | Binde ${onceki?.nafakaBinde ?? guncel.nafakaBinde} | **Binde ${guncel.nafakaBinde}** |`,
    '',
    '## İlgili 657.com.tr Hesaplama Araçları',
    '',
    '- [Dava Açma Masrafları Hesaplama](/dava-acma-masraflari/)',
    '- [İstinaf ve Temyiz Harcı Hesaplama](/istinaf-temyiz-harci-hesaplama/)',
    '- [Islah Harcı Hesaplama](/islah-harci-hesaplama/)',
    '- [Yargılama Gideri Hesaplama](/yargilamagideri/)',
  ].join('\n');

  await yaz(
    `${yil}-yargi-harclari-basvuru-istinaf-ve-temyiz-harclari`,
    {
      title: `${yil} Yargı Harçları: Dava Başvuru, Maktu, İstinaf ve Temyiz Harcı Tablosu`,
      description: `${yil} yılı 492 sayılı Harçlar Kanunu yargı harçları: Asliye ve Sulh başvuru, maktu karar, istinaf ve temyiz harçları karşılaştırması.`,
      date: guncel.baslangic,
      kategori: ['Tarifeler', 'Hukuk', 'Haberler'],
      kaynak: guncel.kaynak,
      gorsel: './gorseller/kapak-tarifeler.jpg',
      gorselAlt: `${yil} yılı yargı harçları ve mahkeme tarifelerini temsil eden 657.com.tr kapak görseli`,
      sorular: [
        [`${yil} dava açma başvuru harcı ne kadar?`, `Başvuru harcı asliye ve idare mahkemelerinde ${tl(guncel.basvuruAsliye)}, sulh mahkemelerinde ${tl(guncel.basvuruSulh)}. Karar ve ilam harcı ile gider avansı ayrıca yatırılır.`],
        [`${yil} maktu karar ve ilam harcı ne kadar?`, `Maktu karar ve ilam harcı ${tl(guncel.maktu)}. Konusu parayla ölçülen davalarda binde ${guncel.nisbiBinde.toLocaleString('tr-TR')} oranında nispi harç uygulanır.`],
        [`${yil} istinaf başvuru harcı ne kadar?`, `İstinaf kanun yoluna başvurma harcı ${tl(guncel.istinafBasvuru)}. Karar harcı ayrıca hesaplanır.`],
        [`${yil} temyiz başvuru harcı ne kadar?`, `Temyiz kanun yoluna başvurma harcı ${tl(guncel.temyizBasvuru)}. Karar harcı ayrıca hesaplanır.`],
      ],
    },
    body
  );
}

// 3. Harcırah ve Yolluk Gündelikleri (yolluk.json)
const yolluk = await okuJson('src/data/yolluk.json');
{
  const yil = yolluk.yil;
  const body = [
    `${yil} Yılı Merkezi Yönetim Bütçe Kanunu’na bağlı **H-Cetveli** uyarınca kamu personelinin yurt içi geçici ve sürekli görev yolluklarında esas alınan gündelik tutarları belirlendi.`,
    '',
    `## ${yil} Yılı H-Cetveli Yurt İçi Gündelik Tutarları`,
    '',
    '| Kadro / Ek Gösterge Grubu | Günlük Gündelik |',
    '|---|---:|',
    ...yolluk.gundelikler.map((g) => `| ${g.ad} | **${tl(g.tutar)}** |`),
    '',
    '## Konaklama Çarpanları',
    '',
    `- İlk 10 gün için gündeliğin **${yolluk.konaklama[0]?.carpan ?? 1.6} katına** kadar konaklama gideri ödenir.`,
    '- 11–90. günler arası gündeliğin **%50’si**, takip eden 90 gün için **%40’ı** esas alınır.',
    '',
    '## İlgili 657.com.tr Hesaplama Araçları',
    '',
    '- [Geçici Görev Yolluğu Hesaplama](/gecici-gorev-yollugu-hesaplama/)',
    '- [Sürekli Görev Yolluğu Hesaplama](/surekli-gorev-yollugu/)',
    '- [Türkiye Kamu Misafirhaneleri Haritası](/kamu-misafirhaneleri/)',
  ].join('\n');

  await yaz(
    `${yil}-harcirah-ve-yolluk-gundelikleri-h-cetveli`,
    {
      title: `${yil} Harcırah ve Yolluk Gündelikleri (H-Cetveli): Geçici ve Sürekli Görev Tutarları`,
      description: `${yil} yılı H-Cetveli memur yurt içi gündelik tutarları, konaklama tavanları ve geçici/sürekli görev yolluğu hesaplama araçları.`,
      date: `${yil}-01-01`,
      kategori: ['Maaş', 'Tarifeler', 'Haberler'],
      kaynak: yolluk.kaynak,
      gorsel: './gorseller/kapak-tarifeler.jpg',
      gorselAlt: `${yil} yılı harcırah ve yolluk gündelikleri H-Cetveli kapak görseli`,
      sorular: [
        [`${yil} memur harcırahı günlük ne kadar?`, `Yurt içi gündelik, kadro ve ek göstergeye göre ${tl(Math.min(...yolluk.gundelikler.map((g) => g.tutar)))} ile ${tl(Math.max(...yolluk.gundelikler.map((g) => g.tutar)))} arasındadır.`],
        [`Geçici görevde konaklama için ne kadar ödenir?`, `İlk 10 gün için, belgelendirilen konaklama giderinin gündeliğin ${(yolluk.konaklama[0]?.carpan ?? 1.6).toLocaleString('tr-TR')} katına kadar olan kısmı ödenir.`],
      ],
    },
    body
  );
}

// 4. CMK Müdafi ve Vekil Ücret Tarifesi (cmk-tarifeleri.json)
const cmkList = await okuJson('src/data/cmk-tarifeleri.json');
{
  const sirali = [...cmkList].sort((a, b) => b.yil - a.yil);
  const guncel = sirali[0];
  const onceki = sirali[1];
  const kalemler = [
    'Soruşturma evresi takibi',
    'Sulh Ceza Hâkimliği takibi',
    'Asliye Ceza Mahkemesi takibi',
    'Seri muhakeme usulü takibi',
    'Ağır Ceza Mahkemesi takibi',
    'Çocuk Mahkemesi takibi',
    'Çocuk Ağır Ceza Mahkemesi takibi',
    'İcra Ceza / Fikri ve Sınai Haklar Ceza',
    'Bölge Adliye Mahkemesi (İstinaf) duruşmalı',
    'Yargıtay duruşmalı işler',
  ];

  const body = [
    `Ceza Muhakemesi Kanunu (CMK) gereğince görevlendirilen müdafi ve vekillere ödenecek **${guncel.yil} yılı CMK ücret tarifesi** yürürlüğe girdi.`,
    '',
    `## ${guncel.yil} Yılı CMK Ücret Tarifesi Karşılaştırması`,
    '',
    `| Görevlendirme Aşaması | ${onceki ? onceki.yil : 'Önceki Yıl'} | ${guncel.yil} Güncel |`,
    '|---|---:|---:|',
    ...kalemler.map(
      (ad, i) =>
        `| ${ad} | ${onceki?.tutarlar?.[i] != null ? tl(onceki.tutarlar[i]) : '—'} | **${tl(guncel.tutarlar[i])}** |`
    ),
    '',
    '## İlgili 657.com.tr Araçları ve Tarifeler',
    '',
    '- [CMK Müdafi ve Vekil Ücret Tarifesi (Yıllar Karşılaştırması)](/cmk-avukatlik-asgari-ucret-tarifesi/)',
    '- [Avukatlık Asgari Ücret Tarifesi (AAÜT)](/avukatlik-asgari-ucret-tarifesi/)',
    '- [Nispi Vekâlet Ücreti Hesaplama](/nispi-vekalet-ucreti-hesaplama/)',
    '- [Serbest Meslek Makbuzu Hesaplama](/serbest-meslek-makbuzu-hesaplama/)',
  ].join('\n');

  await yaz(
    `${guncel.yil}-cmk-mudafi-ve-vekil-ucret-tarifesi`,
    {
      title: `${guncel.yil} CMK Müdafi ve Vekil Ücret Tarifesi: Soruşturma, Asliye ve Ağır Ceza Ücretleri`,
      description: `${guncel.yil} yılı CMK zorunlu müdafi ve vekil görevlendirme ücretleri ile önceki yıl karşılaştırma tablosu.`,
      date: `${guncel.yil}-01-01`,
      kategori: ['Tarifeler', 'Hukuk', 'Haberler'],
      kaynak: guncel.kaynak,
      gorsel: './gorseller/kapak-adalet-mevzuat.jpg',
      gorselAlt: `${guncel.yil} yılı CMK müdafi ve vekil ücret tarifesini temsil eden 657.com.tr kapak görseli`,
      sorular: [
        ...[[0, 'soruşturma'], [2, 'asliye ceza'], [4, 'ağır ceza']].map(([i, ad]) => [`${guncel.yil} CMK ${ad} ücreti ne kadar?`, `${guncel.yil} tarifesinde ${ad} aşaması için müdafi ve vekile ${tl(guncel.tutarlar[i])} ödenir.`]),
      ],
    },
    body
  );
}

// 5. Avukatlık Asgari Ücret Tarifesi — AAÜT (hukuk-tarifeleri.json -> vekalet)
{
  const sirali = [...hukukTarifeleri.vekalet].sort((a, b) => b.baslangic.localeCompare(a.baslangic));
  const guncel = sirali[0];
  const onceki = sirali[1];
  const yil = Number(guncel.baslangic.slice(0, 4));
  const oncekiMap = new Map((onceki?.mahkemeler ?? []).map((m) => [m.id, m.maktu]));

  const body = [
    `Türkiye Barolar Birliği tarafından yayımlanan **${yil} Avukatlık Asgari Ücret Tarifesi (AAÜT)** (${guncel.baslangic} yürürlük tarihli) ile mahkemelere göre maktu vekâlet ücretleri ve nispi ücret dilimleri güncellendi.`,
    '',
    `## ${yil} AAÜT Maktu Vekâlet Ücretleri Karşılaştırması`,
    '',
    `| Mahkeme / İşlem | ${onceki ? onceki.baslangic.slice(0, 4) : 'Önceki Dönem'} | ${yil} Güncel |`,
    '|---|---:|---:|',
    ...guncel.mahkemeler.map((m) => {
      const eskiTutar = oncekiMap.get(m.id);
      return `| ${m.ad} | ${eskiTutar != null ? tl(eskiTutar) : '—'} | **${tl(m.maktu)}** |`;
    }),
    '',
    `## ${yil} AAÜT Nispi Vekâlet Ücreti Dilimleri`,
    '',
    '| Dilim Tutarı | Oran |',
    '|---|---:|',
    ...guncel.basamaklar.map((b, i) =>
      `| ${b.miktar === null ? 'Kalan kısım için' : i === 0 ? `İlk ${sayi(b.miktar)} TL için` : `Sonra gelen ${sayi(b.miktar)} TL için`} | **%${b.oran}** |`
    ),
    '',
    '## İlgili 657.com.tr Hesaplama Araçları',
    '',
    '- [Nispi Vekâlet Ücreti Hesaplama](/nispi-vekalet-ucreti-hesaplama/)',
    '- [Avukatlık Asgari Ücret Tarifesi (Tüm Dönemler)](/avukatlik-asgari-ucret-tarifesi/)',
    '- [Serbest Meslek Makbuzu Hesaplama](/serbest-meslek-makbuzu-hesaplama/)',
    '- [CMK Müdafi ve Vekil Ücret Tarifesi](/cmk-avukatlik-asgari-ucret-tarifesi/)',
  ].join('\n');

  await yaz(
    `${yil}-avukatlik-asgari-ucret-tarifesi-aaut`,
    {
      title: `${yil} Avukatlık Asgari Ücret Tarifesi (AAÜT): Maktu Ücretler ve Nispi Dilimler`,
      description: `${yil} yılı AAÜT maktu vekâlet ücretleri, nispi dilim oranları ve önceki dönem karşılaştırma tablosu.`,
      date: guncel.baslangic,
      kategori: ['Tarifeler', 'Hukuk', 'Haberler'],
      kaynak: guncel.kaynak,
      gorsel: './gorseller/kapak-adalet-mevzuat.jpg',
      gorselAlt: `${yil} yılı Avukatlık Asgari Ücret Tarifesi AAÜT kapak görseli`,
      sorular: [
        ...[['asliye', 'asliye hukuk mahkemesi'], ['aile', 'aile mahkemesi'], ['sulh', 'sulh hukuk mahkemesi'], ['agir-ceza', 'ağır ceza mahkemesi']].flatMap(([id, ad]) => guncel.mahkemeler.filter((m) => m.id === id).map((m) => [`${yil} ${ad} vekâlet ücreti ne kadar?`, `Avukatlık Asgari Ücret Tarifesi’ne göre ${ad} için maktu vekâlet ücreti ${tl(m.maktu)}.`])),
        [`${yil} nispi vekâlet ücreti nasıl hesaplanır?`, `Dava değeri dilimlere bölünür ve her dilime kendi oranı uygulanır. İlk ${sayi(guncel.basamaklar[0].miktar)} TL için oran %${guncel.basamaklar[0].oran}.`],
      ],
    },
    body
  );
}

// 6. Tapu Harcı ve TKGM Döner Sermaye Ücreti (tapu-tarifesi.json)
const tapu = await okuJson('src/data/tapu-tarifesi.json');
{
  const sirali = [...tapu.donemler].sort((a, b) => b.yil - a.yil);
  const guncel = sirali[0];
  const body = [
    `Tapu ve Kadastro Genel Müdürlüğü (TKGM) **${guncel.yil} yılı** tarifesi uyarınca gayrimenkul alım-satım işlemlerinde uygulanacak tapu harcı oranı, en az harç tutarı ve döner sermaye gösterge bedelleri yürürlüğe girdi.`,
    '',
    `## ${guncel.yil} Yılı Tapu Harcı ve Döner Sermaye Göstergeleri`,
    '',
    '| Kalem | Değer |',
    '|---|---:|',
    `| Alıcı ve Satıcı Tapu Harcı Oranı (Ayrı Ayrı) | **Binde ${guncel.harc_binde}** (%${(guncel.harc_binde / 10).toLocaleString('tr-TR')}) |`,
    `| Toplam Tapu Harcı Oranı (Alıcı + Satıcı) | **Binde ${guncel.harc_binde * 2}** (%${((guncel.harc_binde * 2) / 10).toLocaleString('tr-TR')}) |`,
    `| En Az (Maktu) Tapu Harcı | **${tl(guncel.en_az_harc)}** |`,
    `| Döner Sermaye Temel Gösterge Tutarı | **${tl(guncel.doner_gosterge)}** |`,
    `| İlave Taşınmaz Gösterge Tutarı | **${tl(guncel.ilave_gosterge)}** |`,
    `| Yöresel Katsayı Aralığı | **${guncel.katsayi_min} – ${guncel.katsayi_max}** |`,
    '',
    'İlçe bazlı yöresel katsayı ve satış bedeline göre kesin ödenecek tutarı **[Tapu Harcı Hesaplama](/tapu-harci-hesaplama-2/)** aracımızdan anında hesaplayabilirsiniz.',
  ].join('\n');

  await yaz(
    `${guncel.yil}-tapu-harci-ve-doner-sermaye-ucreti`,
    {
      title: `${guncel.yil} Tapu Harcı Oranları ve TKGM Döner Sermaye Ücretleri`,
      description: `${guncel.yil} yılı alım-satım tapu harcı oranı (binde ${guncel.harc_binde}), en az harç tutarı ve TKGM döner sermaye gösterge ücretleri.`,
      date: `${guncel.yil}-01-01`,
      kategori: ['Tarifeler', 'Ekonomi', 'Haberler'],
      kaynak: guncel.kaynak,
      gorsel: './gorseller/kapak-tarifeler.jpg',
      gorselAlt: `${guncel.yil} yılı tapu harcı ve TKGM döner sermaye ücretlerini temsil eden 657.com.tr kapak görseli`,
      sorular: [
        [`${guncel.yil} tapu harcı yüzde kaç?`, `Tapu harcı alıcı ve satıcı için ayrı ayrı %${(guncel.harc_binde / 10).toLocaleString('tr-TR')}, toplam %${((guncel.harc_binde * 2) / 10).toLocaleString('tr-TR')}.`],
        [`${guncel.yil} en az tapu harcı ne kadar?`, `Hesaplanan harç daha düşük çıksa bile en az ${tl(guncel.en_az_harc)} ödenir.`],
      ],
    },
    body
  );
}

console.log(`${yazilan} yıllık otomatik tarife/vergi/yolluk/AAÜT/tapu haberi hazır.`);
