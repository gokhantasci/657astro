import type { GunlukPlan, PlanAdimi } from './onparmak-gunluk-plan';

const kacis = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function adim(a: PlanAdimi, i: number): string {
  return `<li class="op-plan__adim" data-durum="${a.durum}"${a.durum === 'sirada' ? ' aria-current="step"' : ''}>
    <span class="op-plan__no" aria-hidden="true">${a.durum === 'bitti' ? '✓' : i + 1}</span>
    <div><strong>${kacis(a.baslik)} <small>${a.sureDk} dk</small></strong>
    <p>${a.sonuc ? `<b>${kacis(a.sonuc)}</b>` : kacis(a.neden)}</p></div>
    ${a.href ? `<a class="op-btn-primary" href="${kacis(a.href)}">Başlat →</a>` : ''}
  </li>`;
}

export const planAdimlariHtml = (plan: GunlukPlan) => `<ol class="op-plan__liste">${plan.adimlar.map(adim).join('')}</ol>`;

/** Plandan başlatılan çalışmanın sonuç ekranındaki tek satırlık devam bağlantısı. */
export const planDevamHtml = (plan: GunlukPlan, kok: string) => `<p class="op-plan-devam"><span>${kacis(plan.sirada ? `Bugünkü çalışma · ${plan.ozet}` : plan.ozet)}</span>${plan.sirada?.href
  ? `<a class="op-btn-primary" href="${kacis(plan.sirada.href)}">Sıradaki: ${kacis(plan.sirada.baslik)} (${plan.sirada.sureDk} dk) →</a>`
  : `<a class="op-btn-primary" href="${kok}/gecmis/">Gelişimi gör →</a>`}</p>`;
