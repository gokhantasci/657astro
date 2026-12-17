import {test,expect} from '@playwright/test';

// Düello sunucusu yokken oda bu tarayıcıda kurulur; tek oyuncu metni bitirince yarış biter.
test('yarış sonucu toplam kelimeyi ve yanlış kelimeyi gösterir',async({page})=>{
 await page.route('http://127.0.0.1:3025/**',r=>r.abort());
 await page.goto('/on-parmak-app/duello/');
 const metin=(await page.locator('#duText').inputValue()).trim();
 await page.locator('#duCreateBtn').click();
 await page.locator('#rmStartBtn').click();
 await expect(page.locator('#rmInput')).toBeEditable({timeout:20_000});
 // İlk kelimenin ilk harfi bozulur: 1 yanlış kelime, 1 harf hatası.
 await page.locator('#rmInput').fill('x'+metin.slice(1));
 const hucre=page.locator('#rmResultBody tr').first().locator('td');
 await expect(hucre).toHaveCount(9);
 await expect(hucre.nth(2)).toHaveText(String(metin.split(/\s+/).length));
 await expect(hucre.nth(3)).toHaveText('1');
 await expect(hucre.nth(7)).toHaveText('1');
 await expect(page.locator('[data-du-sonuc-not]')).toContainText('Yarış süresi: 3 dk');
 await page.locator('.du-table').first().screenshot({path:'test-results/duello-sonuc.png'});
});
