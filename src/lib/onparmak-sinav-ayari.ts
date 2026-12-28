export function sinavAyari(id:string) {
  if (!id.startsWith('hsk-')) return null;
  return {sure:180, imla:'imlali', tarih:id==='hsk-2027' ? '2027-01-09T10:00:00+03:00' : undefined} as const;
}
