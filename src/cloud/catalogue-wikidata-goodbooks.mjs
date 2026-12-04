import {norm,leadDescription} from './catalogue-wikimedia.mjs';
export const grWorkId=x=>/^grw:([1-9]\d*)$/.exec(x)?.[1]||'';
export function matchWork(row,b,entries){
 const key=grWorkId(row.id);if(!key)return null;
 const names=Array.isArray(b.authors)&&b.authors.length?b.authors:[b.author||row.author_text];
 if(names.length!==1||typeof names[0]!=='string'||!norm(names[0]))return null;
 const titles=[b.originalTitle,b.title,row.title].filter(Boolean).map(norm);
 const all=entries.filter(e=>e.gr===key);
 if(!all.length||new Set(all.map(e=>e.item)).size!==1)return null;
 if(all.some(e=>norm(e.author)!==norm(names[0])))return null;
 const matched=all.filter(e=>titles.includes(norm(e.title))&&/^https:\/\/www\.wikidata\.org\/entity\/Q\d+$/.test(e.item));
 if(!matched.length)return null;
 const articles=[...new Set(matched.map(e=>e.article).filter(x=>/^https:\/\/en\.wikipedia\.org\/wiki\/[^?#]+$/.test(x||'')))],ol=[...new Set(matched.map(e=>e.ol).filter(x=>/^OL\d+W$/.test(x||'')))];
 return {item:matched[0].item,article:articles.length===1?articles[0]:null,ol:ol.length===1?ol[0]:null};
}
export function coverFromLinkedWork(target,peer,match){
 if(!match?.ol||peer?.id!=='ol:'+match.ol)return null;
 const b=peer.book;
 const u=String(b?.coverUrl||b?.cover||'');
 if(!/^https:\/\/covers\.openlibrary\.org\/b\/id\/[1-9]\d*-[SML]\.jpg(?:\?default=false)?$/.test(u))return null;
 const author=x=>norm(Array.isArray(x.authors)&&x.authors.length===1?x.authors[0]:x.author||'');
 if(!author(target)||author(target)!==author(b))return null;
 if(![target.title,target.originalTitle].filter(Boolean).some(t=>[b.title,b.originalTitle].filter(Boolean).some(p=>norm(t)===norm(p))))return null;
 return {coverUrl:u.includes('?')?u:u+'?default=false',coverSource:'Open Library representative work cover',coverSourceRecord:peer.id,coverEvidence:match.item,coverKind:'representative work cover'};
}
export {leadDescription};
