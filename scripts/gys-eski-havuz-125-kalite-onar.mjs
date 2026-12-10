import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json');
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const edits = new Map([
  ['ADL_GEN125_REBUILD_0035', [2,
    '125 sayılı Genelgeye göre teknik birimlerin görevlerinin denetimi ve aksaklıkların bildirilmesi hakkında hangileri doğrudur?',
    ['Teknik birimleri UYAP birim sorumluları denetler', 'Sistemin sağlıklı ve emniyetli çalışması için tedbir alınır', 'Tespit edilen eksiklik ve aksaklıklar derhâl amirlere bildirilir'],
    ['Denetim yalnız ayniyat memuruna aittir', 'Denetim yalnız yetkili servisçe yapılır', 'Her kullanıcı teknik birimi ayrı ayrı denetler', 'Aksaklıkların bildirilmesi yasaktır', 'Denetim belediye bilgi işlem birimince yapılır', 'Tedbir alma görevi yalnız yüklenici firmaya aittir']]],
  ['ADL_GEN125_REBUILD_0068', [1,
    '125 sayılı Genelgeye göre teknik birimlerin UYAP birim sorumlusuna sunduğu raporlar hakkında hangileri doğrudur?',
    ['Bilgisayar ve Yan Donanımları Kullanım Talimatının uygulanması hakkında aylık rapor verilir', 'Yetkili servislere bildirilen arızalar ve destek talepleri hakkında haftalık rapor verilir', 'Süresinde giderilmeyen arızalara ilişkin belge, teknik rapor ve tutanaklar Bilgi İşlem Dairesi Başkanlığına gönderilir'],
    ['Arızalar yalnız beş yılda bir raporlanır', 'Talimat uygulaması yalnız sözlü bildirilir', 'Haftalık rapor ayniyat memuruna verilir', 'Süresinde giderilmeyen arızalar belediyeye bildirilir', 'Raporlama yükümlülüğü yoktur', 'Yalnız yıllık tek rapor hazırlanır']]],
  ['ADL_GEN125_REBUILD_0084', [2,
    '125 sayılı Genelgeye göre faaliyet raporu ve envanter bildirimi hakkında hangileri doğrudur?',
    ['Faaliyet raporu ayda bir hazırlanır', 'Faaliyet raporu UYAP birim sorumlusuna veya birim amirine sunulur', 'Faaliyet raporunun bir örneği elektronik ortamda Bilgi İşlem Dairesi Başkanlığına gönderilir', 'Envanter kayıtları Temmuz ve Aralık aylarında veya değişiklik olduğunda kurumsal e-posta ile gönderilir'],
    ['Faaliyet raporu yalnız yılda bir hazırlanır', 'Rapor yalnız belediye başkanına sunulur', 'Başkanlığa hiçbir örnek gönderilmez', 'Envanter yalnız on yılda bir bildirilir', 'Bildirim kişisel e-posta hesabından yapılır', 'Envanter değişiklikleri kayda alınmaz']]],
]);

let updated = 0;
for (const q of questions) {
  const edit = edits.get(q.arsivSoruId);
  if (!edit) continue;
  const [page, soru, dogru, yanlis] = edit;
  q.soru = soru;
  q.dogru = dogru;
  q.yanlis = yanlis;
  q.aciklama = `<b>Kaynak:</b> Adalet Bakanlığı Bilgi İşlem Dairesi Başkanlığının 09.02.2006 tarihli 125 sayılı “Teknik Birimlerin Görev, Yetki ve Sorumlulukları” Genelgesi — resmî PDF, sayfa ${page}.<br><b>Hükmün özü:</b> Doğru seçenekler Genelgedeki denetim, raporlama ve bildirim görevlerini birlikte yansıtır.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler kaynak metinde bulunmayan makam, süre veya yöntemlerdir.<br><b>Aklında kalsın:</b> Teknik birim raporlar; UYAP birim sorumlusu denetler.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta`;
  q.guven = 100;
  q.genelgeCevapKapsami = 1;
  q.pasif = false;
  delete q.pasifNeden;
  q.denetimDurumu = 'resmi-kaynakla-dogrulandi';
  q.madde = `Adalet Bakanlığı 125 sayılı Genelge (09.02.2006), resmî PDF s. ${page}`;
  q.mevzuatKaynak = { kanun: 'adalet-genelge-125', madde: `sayfa-${page}` };
  updated += 1;
}

if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ updated, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
