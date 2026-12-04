/* Storyloom intelligence: conservative, deterministic metadata classification; no title guessing. */
function slIntelligence(input={}){
 const arr=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'):typeof v==='string'?v.split(/\s*[;|]\s*/):[];
 const fold=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").replace(/[-_–—]/g,' ').replace(/\s+/g,' ').trim();
 const unique=xs=>[...new Map(xs.filter(Boolean).map(v=>[fold(v),v])).values()];
 const blocked=s=>/\b(?:not|non|without|avoid|dislike|hate|dnf|unread|to read|read in|favorite|favourite|new york times reviewed|book reviews|reviewed books|kindle|audiobook|owned|tbr|books i own)\b/i.test(s);
 const safe=v=>typeof v==='string'&&v.trim().length>1&&v.length<=100&&!blocked(fold(v));
 const tagSources=[...arr(input.genres),...arr(input.categories),...arr(input.subjects),...arr(input.tags),...arr(input.bookshelves),...arr(input.goodreadsShelves)].flatMap(v=>v.split(/\s*(?:,|\/|--)\s*/)).filter(safe);
 const tags=unique(tagSources),norm=tags.map(fold),evidence={genres:{},moods:{},tropes:{}},genres=[],moods=[],tropes=[];
 const add=(type,label,source,confidence)=>{const list=type==='genres'?genres:type==='moods'?moods:tropes;const prior=evidence[type][label];if(!prior){list.push(label);evidence[type][label]={source,confidence};}else if(prior.confidence!=='high'&&confidence==='high')evidence[type][label]={source,confidence};};
 const genreRules=[
 ['Dark Romance',/\bdark romance\b/],['Romantasy',/\b(romantasy|fantasy romance|romantic fantasy)\b/],['Romance',/\b(romance|romantasy|romantic comedy|rom com|romantic suspense|romantic fantasy)\b/],['Fantasy',/\b(fantasy|romantasy|sword and sorcery)\b/],['Science fiction',/\b(science fiction|sci fi|space opera)\b/],['Mystery',/\b(mystery|detective fiction|crime investigation|whodunit)\b/],['Thriller',/\b(thriller|psychological suspense|suspense fiction)\b/],['Horror',/\bhorror\b/],['Gothic Fiction',/\bgothic (?:fiction|romance|horror)\b/],['Crime',/\b(crime fiction|crime thriller|crime novel|detective fiction)\b/],['Historical Fiction',/\bhistorical fiction\b/],['Historical Romance',/\bhistorical romance\b/],['Contemporary Romance',/\bcontemporary romance\b/],['Sports Romance',/\bsports romance\b/],['Romantic Comedy',/\b(romantic comedy|rom com)\b/],['Young Adult',/\b(young adult|ya fiction)\b/],['New Adult',/\bnew adult\b/],['Dystopian',/\b(dystopia|dystopian)\b/],['Adventure',/\b(adventure fiction|adventure novel|adventure stories)\b/],['Literary Fiction',/\bliterary fiction\b/],['Nonfiction',/\b(nonfiction|non fiction)\b/],['Memoir',/\bmemoir\b/],['Biography',/\bbiograph(?:y|ies)\b/],['Poetry',/\bpoetry\b/],['Graphic Novel',/\b(graphic novel|manga|comics)\b/],['Classics',/^(classic|classics|classic literature)$/],['Short Stories',/\bshort stories\b/],['Contemporary',/^contemporary(?: fiction)?$/],['Drama',/^drama$/]
 ];
 for(const [label,re] of genreRules)if(norm.some(v=>re.test(v)))add('genres',label,'catalogue metadata','high');
 const moodRules=[
 ['Dark',/\b(dark romance|dark fantasy|grimdark|gothic|horror|noir|psychological thriller|serial killers?|organized crime|organised crime|mafia)\b/],
 ['Intense',/\b(dark romance|psychological thriller|dark suspense|high stakes|intense)\b/],
 ['Tense',/\b(revenge|suspense|survival thriller|high stakes|tense)\b/],
 ['Suspenseful',/\b(thriller|suspense|murder investigation|race against time)\b/],
 ['Romantic',/\b(romance|romantasy|romantic comedy|love story|romantic suspense|enemies to lovers|fated mates|slow burn)\b/],
 ['Funny',/\b(comedy|humou?r|satire|rom com|funny)\b/],['Lighthearted',/\b(lighthearted|light hearted|romantic comedy|rom com|feel good)\b/],
 ['Cozy',/\b(cozy|cosy|wholesome|comfort read|slice of life)\b/],['Heartwarming',/\b(heartwarming|heart warming|feel good|wholesome)\b/],
 ['Atmospheric',/\b(gothic fiction|gothic romance|gothic horror|atmospheric)\b/],['Scary',/\b(horror|haunted house|ghost stories)\b/],
 ['Emotional',/\b(grief|bereavement|heartbreak|emotional journey|tearjerker|emotional)\b/],['Reflective',/\b(philosophical fiction|introspective|reflective)\b/],
 ['Adventurous',/\b(adventure|expedition|quest)\b/],['Epic',/\b(epic fantasy|high fantasy|space opera|sword and sorcery)\b/],
 ['Magical',/\b(magic|magical realism|witchcraft|fae|fantasy|romantasy)\b/],['Mystery',/\b(mystery|detectives?|whodunit|murder investigation)\b/],
 ['Fast-paced',/\b(fast paced|action packed|race against time|page turner)\b/],['Angsty',/\b(angsty|angst|emotional turmoil)\b/],
 ['Gritty',/\b(gritty|noir|grimdark|organized crime|organised crime)\b/],['Mind-bending',/\b(mind bending|unreliable narrator|plot twists)\b/],
 ['Hopeful',/\b(hopeful|uplifting|inspirational fiction)\b/],['Bittersweet',/\b(bittersweet|tragic romance)\b/],['Melancholic',/\b(melancholic|tragic romance)\b/],
 ['Whimsical',/\b(whimsical|fairy tale retelling)\b/],['Steamy',/\b(steamy|spicy romance|erotic romance)\b/],['Playful',/\b(playful|banter|romantic comedy)\b/],['Mysterious',/\b(mystery|secret society|mysterious)\b/]
 ];
 const tropeRules=[
 ['Enemies to lovers',/\benemies to lovers\b/,/\b(?:enemies|rivals) (?:become|turn into|turned into) lovers\b/],
 ['Friends to lovers',/\bfriends to lovers\b/,/\b(?:best friends|childhood friends) (?:fall in love|become lovers)\b/],
 ['Fake dating',/\b(fake dating|fake relationship|pretend relationship)\b/,/\bpretend to (?:be (?:a couple|dating|in love)|date each other)\b/],
 ['Forced proximity',/\bforced proximity\b/,/\b(?:forced|trapped|stranded) to (?:share a room|live together|stay together)\b/],
 ['Slow burn',/\bslow burn\b/,/\bslow burn romance\b/],
 ['Found family',/\bfound family\b/,/\b(?:forms?|finds?|builds?) (?:a|their|her|his) found family\b/],
 ['Second chance',/\b(second chance romance|second chance love|second chance)\b/,/\b(?:former lovers|ex lovers|ex spouses) (?:reunite|rekindle their romance)\b/],
 ['Forbidden romance',/\b(forbidden romance|forbidden love)\b/,/\b(?:forbidden romance|forbidden love|love that is forbidden)\b/],
 ['Fated mates',/\b(fated mates|soulmates|soul mates)\b/,/\b(?:fated mates|destined to be mates)\b/],
 ['Marriage of convenience',/\bmarriage of convenience\b/,/\b(?:marriage of convenience|marry for convenience)\b/],
 ['Arranged marriage',/\barranged marriage\b/,/\b(?:arranged marriage|arranged to marry)\b/],
 ['Grumpy sunshine',/\b(grumpy sunshine|grumpy x sunshine)\b/,/\bgrumpy sunshine romance\b/],
 ['Morally grey',/\b(morally gr[ae]y|morally ambiguous protagonist)\b/,/\bmorally gr[ae]y (?:hero|heroine|protagonist|love interest)\b/],
 ['Revenge',/\b(revenge|vengeance|revenge plots?)\b/,/\b(?:seeks?|seeking|swears?|sworn|plots?|plotting|vows?|vowed|out for|quest for|set on) (?:her |his |their |bloody )?(?:revenge|vengeance)\b/],
 ['Love triangle',/\blove triangle\b/,/\b(?:caught in|trapped in) a love triangle\b/],
 ['One bed',/\b(one bed|only one bed)\b/,/\b(?:only one bed|there is only one bed)\b/],
 ['Secret identity',/\bsecret identity\b/,/\b(?:hides?|conceals?) (?:her|his|their) (?:true|secret) identity\b/],
 ['Rivals to lovers',/\brivals to lovers\b/,/\brivals (?:become|turn into) lovers\b/],
 ['Opposites attract',/\bopposites attract\b/,/\bopposites attract\b/],
 ['Age gap',/\bage gap romance\b/,/\bage gap romance\b/],
 ['Brother’s best friend',/\b(?:brother's|brothers) best friend\b/,/\b(?:falls? for|in love with) (?:her|his) brother's best friend\b/]
 ];
 for(const [label,re] of moodRules)if(norm.some(v=>re.test(v)))add('moods',label,'genre or subject','medium');
 for(const [label,re] of tropeRules)if(norm.some(v=>re.test(v)))add('tropes',label,'explicit subject or tag','high');
 const desc=typeof input.description==='string'?input.description.slice(0,16000).replace(/(?:\r?\n|[.]\s+)Source:\s*(?:Wikipedia contributors|CMU Book Summary Dataset|Open Library|Wikimedia)[\s\S]*$/i,''):'';
 const sentences=desc.split(/(?:[.!?]\s+|\n+)/).map(fold).filter(v=>v.length>=15&&!/\b(?:not|never|without|no longer|isn't|is not|unlike|avoid|doesn't|does not)\b/.test(v));
 for(const [label,,re] of tropeRules)if(sentences.some(v=>re.test(v)))add('tropes',label,'synopsis phrase','medium');
 const synopsisMoods=[['Tense',/\b(?:seeks?|seeking|out for|quest for|vows?) (?:her |his |their )?(?:revenge|vengeance)\b/],['Suspenseful',/\b(?:race against time|deadly conspiracy|hunt for (?:a|the) killer|solve a murder)\b/],['Romantic',/\b(?:fall(?:s|ing)? in love|rekindle (?:their|her|his) romance)\b/],['Atmospheric',/\bgothic (?:mansion|estate|romance|horror)\b/],['Emotional',/\b(?:grapples? with grief|grieving the loss|healing from heartbreak)\b/]];
 for(const [label,re] of synopsisMoods)if(sentences.some(v=>re.test(v)))add('moods',label,'synopsis phrase','medium');
 const knownGenre=v=>genreRules.some(([,r])=>r.test(fold(v)))||/^(fiction|general|literature|novels|fictional works)$/.test(fold(v));
 const subjects=unique([...arr(input.subjects),...tags.filter(v=>!knownGenre(v))].filter(safe)).filter(v=>!knownGenre(v)).slice(0,30);
 for(const v of arr(input.moods).filter(safe))if(!moods.some(x=>fold(x)===fold(v)))add('moods',v,'explicit metadata','high');
 for(const v of arr(input.tropes).filter(safe))if(!tropes.some(x=>fold(x)===fold(v)))add('tropes',v,'explicit metadata','high');
 return {version:1,genres:unique(genres),subjects,moods:unique(moods),tropes:unique(tropes),evidence};
}
