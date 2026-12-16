// The pinned OCR worker obtains languages from this in-memory adapter only.
// The hosting response must add CSP connect-src 'none' to this script.
'use strict';
importScripts('./traineddata.js');
const encoded = self.__SICIL_TRAINEDDATA;
delete self.__SICIL_TRAINEDDATA;
self.fetch = async (input) => {
  const key = String(input).split('/').at(-1);
  const lang = { 'tur.traineddata.gz':'tur','eng.traineddata.gz':'eng' }[key];
  if (!lang || !encoded[lang]) throw new Error('No network');
  const latin1=atob(encoded[lang]), data=new Uint8Array(latin1.length);
  for(let i=0;i<latin1.length;i++)data[i]=latin1.charCodeAt(i);
  return new Response(data,{status:200});
};
importScripts('./tesseract-worker.min.js');
