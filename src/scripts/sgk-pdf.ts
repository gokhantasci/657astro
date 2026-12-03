// e-Devlet barkodlu SGK PDF'inin metin parçalarını konumlarıyla çıkarır. pdf.js yalnızca PDF seçildiğinde yüklenir.
import type { PdfParca } from '../lib/sgk-hizmet';

export async function pdfParcalari(veri: ArrayBuffer): Promise<PdfParca[][]> {
  const pdfjs = await import('pdfjs-dist');
  const isci = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = isci;
  const gorev = pdfjs.getDocument({ data: new Uint8Array(veri) });
  const belge = await gorev.promise;
  const sayfalar: PdfParca[][] = [];
  try {
    for (let i = 1; i <= belge.numPages; i++) {
      const sayfa = await belge.getPage(i);
      const icerik = await sayfa.getTextContent();
      // Döndürülmüş sayfalarda (İşyeri Ünvan Listesi yatay gelir) ham koordinatlar yer değiştirir; görünüm koordinatına çevrilir.
      const gorunum = sayfa.getViewport({ scale: 1 });
      const parcalar: PdfParca[] = [];
      for (const oge of icerik.items) {
        if (!('str' in oge) || !oge.str.trim()) continue;
        const d = pdfjs.Util.transform(gorunum.transform, oge.transform);
        parcalar.push({ x: d[4], y: gorunum.height - d[5], s: oge.str });
      }
      sayfalar.push(parcalar);
    }
  } finally {
    void gorev.destroy();
  }
  return sayfalar;
}
