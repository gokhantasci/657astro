// Some imported poems lost line breaks inside the stanza. Never split ordinary prose.
export function questionLines(text){
 const source=String(text??'').replace(/\r\n?/g,'\n').trim()
 const match=source.match(/^([\s\S]+?)\s+((?:\*\*)?(?:Bu|Yukarıdaki) (?:dizeler|mısralar|dörtlük|beyit)[^\n]*\?[^\n]*)$/u)
 if(!match)return source
 const verse=match[1].replace(/([,;.!?…])[ \t]+(?=[A-ZÇĞİÖŞÜ])/gu,'$1\n')
 return verse+'\n'+match[2]
}
