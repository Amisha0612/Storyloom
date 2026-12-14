/* Display-only cleanup. Never mutate library data or discovery labels. */
function slCleanClassificationDisplay(groups={}){
 const kinds=['genres','subjects','moods','tropes'];
 const fold=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[\u2010-\u2015_-]+/g,' ').replace(/\s+/g,' ').trim();
 const aliases={'romantic fantasy':'romantasy','fantasy romance':'romantasy'};
 const key=v=>aliases[fold(v)]||fold(v);
 const format=v=>key(v)==='romantasy'?'Romantasy':String(v).trim().replace(/\s+/g,' ');
 const clean={...groups};
 for(const kind of kinds){
  const seen=new Set();clean[kind]=[];
  for(const v of Array.isArray(groups[kind])?groups[kind]:[]){
   if(typeof v!=='string'||!key(v)||seen.has(key(v)))continue;
   seen.add(key(v));clean[kind].push(kind==='genres'?format(v):v.trim().replace(/\s+/g,' '));
  }
 }
 const genreKeys=new Set(clean.genres.map(key));
 const covered=new Set();
 if(genreKeys.has('romantasy')){covered.add('romance');covered.add('fantasy');}
 if(genreKeys.has('dark romance'))covered.add('romance');
 if(genreKeys.has('dark fantasy'))covered.add('fantasy');
 if(genreKeys.has('historical romance')||genreKeys.has('contemporary romance')||genreKeys.has('paranormal romance')||genreKeys.has('sports romance'))covered.add('romance');
 clean.genres=clean.genres.filter(v=>!covered.has(key(v)));
 // An exact repeated tag belongs to its more descriptive category, not every section.
 const used=new Set();
 for(const kind of ['tropes','genres','moods','subjects']){
  clean[kind]=clean[kind].filter(v=>{const k=key(v);if(used.has(k))return false;used.add(k);return true;});
 }
 // Keep broad genre echoes out of subjects as well.
 clean.subjects=clean.subjects.filter(v=>!covered.has(key(v)));
 return clean;
}

function slBookGenreBoxes(host,values,book,info){
 if(!host)return;host.querySelector(':scope > .sl-book-classifications')?.remove();let groups=slBookGenreGroups(values);if(book){try{groups=slIntelligenceFor({b:book,t:book.sl115Catalogue?{}:getTrack(book)},[{...(info||{}),categories:values}],[]);}catch{}}
 groups=slCleanClassificationDisplay(groups);const kinds=[['Genres',groups.genres],['Subjects',groups.subjects],['Moods',groups.moods],['Tropes',groups.tropes]];if(!kinds.some(([,a])=>a?.length))return;const wrapper=document.createElement('div');wrapper.className='sl-book-classifications';for(const [label,items] of kinds){if(!items?.length)continue;const box=document.createElement('section');box.className='sl-book-classification';const heading=document.createElement('strong');heading.textContent=label;box.append(heading);const chips=document.createElement('div');chips.className='sl-book-chips';chips.style.display='flex';chips.style.flexWrap='wrap';chips.style.gap='6px 8px';for(const item of items.slice(0,12)){const chip=document.createElement('span');chip.textContent=item;chip.style.cursor='default';chips.append(chip);}box.append(chips);wrapper.append(box);}
 if(groups.catalogueSource){const note=document.createElement('small');note.className='muted';note.textContent='Community catalogue labels and inferred reading vibes. ';const a=document.createElement('a');a.href='https://github.com/zygmuntz/goodbooks-10k';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Goodbooks-10k';const license=document.createElement('a');license.href='https://creativecommons.org/licenses/by-sa/4.0/';license.target='_blank';license.rel='noopener noreferrer';license.textContent='CC BY-SA 4.0';note.append(a,document.createTextNode(' · '),license);wrapper.append(note);}host.append(wrapper);
}