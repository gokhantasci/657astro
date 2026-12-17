import {test,expect} from '@playwright/test';
import {kesifTazminati} from '../src/lib/kesif-tazminati';
import {kesif,kesifDonemleri} from '../src/lib/kesif-veri';
import {tarifeler} from '../src/lib/tarife-arsivi';

test('elle türetilmiş tutarlar: gösterge × katsayı, damga ve aylık tavan',()=>{
 // Temmuz 2026 katsayısı 1,575512: 200 × 1,575512 = 315,1024 → 315,10
 expect(kesifTazminati(200,1.575512,1,9500,7.59)).toMatchObject({birim:315.1,brut:315.1,damga:2.39,net:312.71,tavanAsildi:false});
 // 275 × 1,575512 = 433,27; 150 × 1,575512 = 236,33
 expect(kesifTazminati(275,1.575512,1,9500,null)).toMatchObject({birim:433.27,damga:null,net:null});
 expect(kesifTazminati(150,1.575512,10,9500,null)).toMatchObject({birim:236.33,brut:2363.3});
 // Tavan 2 × 9500 × 1,575512 = 29.934,73; 100 keşif × 433,27 = 43.327,00 tavanı aşar.
 expect(kesifTazminati(275,1.575512,100,9500,null)).toMatchObject({toplam:43327,brut:29934.73,tavanAsildi:true});
 // Ağustos 2010: 275 × 0,059445 = 16,35
 expect(kesifTazminati(275,0.059445,1,9500,null).birim).toBe(16.35);
});

test('dönemler yürürlük tarihinden bugüne kesintisizdir',()=>{
 expect(kesifDonemleri[0].baslangic).toBe(kesif.yururluk);
 for(const [i,d] of kesifDonemleri.slice(1).entries())expect(Date.parse(d.baslangic)-Date.parse(kesifDonemleri[i].bitis)).toBe(86_400_000);
 expect(tarifeler.find(t=>t.slug==='kesif-yol-tazminati')!.kayitlar).toHaveLength(kesifDonemleri.length);
});

test('sayfada görev, dönem ve keşif sayısı seçilince tutar değişir',async({page})=>{
 await page.goto('/kesif-harcirahi-hesaplama/');
 await expect(page.locator('[data-kesif-cikti="brut"]')).toHaveText('315,10 TL');
 await page.locator('#kesif-form select[name="gorev"]').selectOption('hakim-savci',{force:true});
 await page.locator('#kesif-form select[name="donem"]').selectOption('2010-08-01',{force:true});
 await expect(page.locator('[data-kesif-cikti="brut"]')).toHaveText('16,35 TL');
 await page.locator('#adet').fill('4');
 await expect(page.locator('[data-kesif-cikti="brut"]')).toHaveText('65,40 TL');
 await expect(page.locator('[data-kesif-cikti="net"]')).toHaveText('—');
});
