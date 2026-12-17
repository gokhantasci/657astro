import type { APIRoute, GetStaticPaths } from 'astro';
import { gysBaslangicParcalari, gysHavuzSurumu, gysSoruBolumleri, gysSoruKimlikleri, gysSoruParcalari } from '../../../lib/gys-havuz-yayini';

export const getStaticPaths: GetStaticPaths = () => [
  { params: { parca: 'kimlik' }, props: { veri: gysSoruKimlikleri } },
  { params: { parca: 'bolum' }, props: { veri: gysSoruBolumleri } },
  ...[...gysSoruParcalari].map(([id, veri]) => ({ params: { parca: `ders-${id}` }, props: { veri } })),
  ...[...gysBaslangicParcalari].map(([id, veri]) => ({ params: { parca: `baslangic-${id}` }, props: { veri } })),
];

export const GET: APIRoute = ({ props }) => new Response(JSON.stringify({ surum: gysHavuzSurumu, veri: props.veri }), {
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
});
