export const norm=x=>String(x??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
export const workId=x=>/^ol:(OL\d+W)$/.exec(x)?.[1]||'';
export function candidate(row,b,entries){
 const id=workId(row.id);if(!id)return null;
 const authors=Array.isArray(b.authors)&&b.authors.length?b.authors:[b.author||row.author_text];
 if(authors.length!==1||typeof authors[0]!=='string'||!norm(authors[0]))return null;
 const all=entries.filter(e=>e.ol===id),matches=all.filter(e=>norm(e.title)===norm(b.title||row.title)&&norm(e.author)===norm(authors[0]));
 const ids=new Set(all.map(e=>e.item));if(ids.size!==1||matches.length===0)return null;
 const e=matches[0];if(!/^https:\/\/www\.wikidata\.org\/entity\/Q\d+$/.test(e.item)||!/^https:\/\/en\.wikipedia\.org\/wiki\/[^?#]+$/.test(e.article||''))return null;
 if(all.some(x=>norm(x.author)!==norm(authors[0])))return null;
 return e;
}
export function leadDescription(page,expected){
 if(!page||page.missing||page.pageprops?.disambiguation!==undefined||!page.extract||!page.fullurl||page.fullurl!==expected.article)return null;
 const text=String(page.extract).replace(/\s+/g,' ').trim();
 if(text.length<100||text.length>3000)return null;
 const low=text.toLowerCase();if(!/\b(?:novel|book|novella|memoir|collection|anthology|short story|poem|play|literary work|graphic novel|autobiography)\b/.test(low))return null;
 const url=new URL(page.fullurl);if(url.hostname!=='en.wikipedia.org'||url.protocol!=='https:')return null;
 // Include credit in the displayed field as well as structured attribution, since older clients only read description.
 return {description:text+'\n\nSource: Wikipedia contributors, '+page.title+' ('+page.fullurl+'). CC BY-SA 4.0; introductory extract.',descriptionSource:page.fullurl,descriptionLicense:'https://creativecommons.org/licenses/by-sa/4.0/',descriptionAttribution:'Wikipedia contributors, '+page.title,descriptionKind:'article introduction'};
}
