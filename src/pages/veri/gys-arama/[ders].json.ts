import type { APIRoute, GetStaticPaths } from 'astro';
import { gysHavuzSurumu } from '../../../lib/gys-havuz-yayini';
import { dersGruplari, SEVIYE_AD, soruDayanak } from '../../../lib/gys-yayin';

export const getStaticPaths: GetStaticPaths = () => {
  const gruplar = dersGruplari().map(({ kanun, ad, sorular }) => ({
    kanun,
    ad,
    sorular: sorular.map((s) => [
      s.id,
      s.soru.replace(/\*\*(.+?)\*\*|__(.+?)__/g, '$1$2'),
      `${soruDayanak(s)} · ${SEVIYE_AD[s.seviye] ?? s.seviye}`,
      `${s.madde ?? ''} ${s.kaynak}`,
      s.kaynakTuru === 'cikmis-varyant' ? 'varyant' : 'calisma',
    ]),
  }));
  return [
    { params: { ders: 'tum' }, props: { gruplar } },
    ...gruplar.map((grup) => ({ params: { ders: `ders-${grup.kanun}` }, props: { gruplar: [grup] } })),
  ];
};

export const GET: APIRoute = ({ props }) => new Response(JSON.stringify({ surum: gysHavuzSurumu, gruplar: props.gruplar }), {
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
});
