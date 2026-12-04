// Presentation-only categories. Each canonical label belongs to exactly one group.
const slDiscoverGroups=[
 ['relationship','💞','Relationship dynamics'],['romance','💌','Romance setups'],['characters','👑','Character types'],
 ['magic','🔮','Magic & supernatural'],['dark','🖤','Dark, crime & danger'],['adventure','🗺️','Mystery & adventure'],
 ['family','🤝','Family & friendship'],['setting','🏰','Worlds & settings'],['themes','🌱','Life & emotional themes'],['other','📚','Other themes']
];
function slDiscoverVibeKey(value){return String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").replace(/[\u2010-\u2015_\-]+/g,' ').replace(/\s+/g,' ').trim();}
function slDiscoverTropeGroup(value){
 const n=slDiscoverVibeKey(value);
 const rules=[
 ['relationship',/enemies to lovers|friends to lovers|rivals to lovers|strangers to lovers|friends with benefits|slow burn|insta love|instalove|second chance|love triangle|unrequited|forbidden (?:love|romance)|opposites attract|grumpy.{0,12}sunshine|hate to love|love hate|soulmate|fated mate|reverse harem|why choose|age gap|queer romance|secret (?:love|relationship)|one sided love/],
 ['romance',/fake dat|fake relation|marriage|forced proximity|only one bed|one bed|workplace romance|office romance|sports romance|college romance|small town romance|holiday romance|dating|matchmak|roommates|accidental pregnan|secret baby|pregnancy|wedding|blind date|romance|courtship/],
 ['magic',/magic|witch|wizard|sorcer|fae|fairy|vampire|werewolf|shifter|dragon|demon|angel|ghost|supernatural|paranormal|curse|prophec|immortal|mytholog|necromanc|enchanted|portal|reincarnat|time travel|elemental|gods?\b|deit|monster|spell/],
 ['dark',/revenge|mafia|crime|criminal|assassin|serial killer|murder|kidnap|captiv|stalk|obsess|violence|abuse|dark academia|dark romance|dark fantasy|gang|prison|betrayal|traffick|corruption|bully|danger|psychopath|villain/],
 ['characters',/morally gr[ea]y|antihero|anti hero|billionaire|millionaire|single (?:dad|mom|mother|father|parent)|royal|prince|princess|king|queen|duke|nobility|strong female|female lead|chosen one|underdog|hero|heroine|bodyguard|athlete|doctor|soldier|detective|pirate|outcast|bad boy|good girl/],
 ['adventure',/mystery|investigat|quest|adventure|survival|heist|war|battle|rebellion|competition|tournament|games|conspirac|espionage|treasure|escape|journey|action|secrets?|disaster|apocalypse/],
 ['family',/found family|family|friendship|siblings?|brothers?|sisters?|parents?|motherhood|fatherhood|parenthood|adoption|loyalty|community/],
 ['setting',/academy|academia|school|college|university|small town|historical|victorian|medieval|regency|kingdom|court|palace|island|ocean|space|dystopia|utopia|urban|rural|city|sport|hockey|football|baseball|basketball|travel|workplace|office|books|bookstore/],
 ['themes',/grief|loss|trauma|healing|redemption|identity|self discovery|coming of age|mental health|illness|disability|justice|freedom|power|courage|hope|faith|religion|forgiveness|trust|love|emotional|addiction|growth|ambition|class|politic|social|feminism|sexuality|lgbt|racism|poverty|death|sacrifice|resilience|memory/]];
 return rules.find(([,re])=>re.test(n))?.[0]||'other';
}
const slDiscoverVibeIcons=Object.freeze({
 'cozy':'☕','cosy':'☕','dark':'🌙','fast paced':'⚡','romantic':'💗','epic':'🌌','mystery':'🔎','emotional':'💧','funny':'😄','humorous':'😄','adventurous':'🧭','suspenseful':'⏳','tense':'🫣','reflective':'🪞','hopeful':'🌱','atmospheric':'🕯️','scary':'👻','melancholic':'🌧️','whimsical':'🪄','lighthearted':'🫧','uplifting':'🌤️','heartwarming':'🫶','heartbreaking':'💔','intense':'🔥','sad':'🥀','chilling':'🧊','playful':'🎈','comforting':'🧸','thought provoking':'💭','dramatic':'🎭','bittersweet':'🍂','gritty':'🪨','action packed':'💥','dreamy':'☁️','peaceful':'🍃','spicy':'🌶️','slow paced':'🐢','mysterious':'🔍','inspiring':'🌟',
 'enemies to lovers':'⚔️','friends to lovers':'🫂','rivals to lovers':'🏆','strangers to lovers':'👋','found family':'🤝','slow burn':'🔥','fake dating':'🎭','forced proximity':'🔗','morally grey':'♟️','morally gray':'♟️','forbidden romance':'🔒','forbidden love':'🔒','second chance':'🔄','love triangle':'🔺','grumpy sunshine':'🌦️','opposites attract':'🧲','age gap':'⏳','fated mates':'🧵','soulmates':'💫','marriage of convenience':'💍','arranged marriage':'💍','one bed':'🛏️','only one bed':'🛏️','secret baby':'🍼','single dad':'🧸','single mom':'🧸','billionaire':'💎','mafia':'🕶️','revenge':'🗡️','betrayal':'🐍','redemption':'🕊️','magic':'✨','magical':'🪄','witches':'🧙','witch':'🧙','vampires':'🧛','vampire':'🧛','dragons':'🐉','dragon':'🐉','fae':'🧚','werewolves':'🐺','shifters':'🐾','supernatural':'🔮','prophecy':'📜','curse':'🕯️','royalty':'👑','princess':'👑','bodyguard':'🛡️','assassin':'🗡️','murder mystery':'🕵️','murder':'🔍','crime':'🚨','friendship':'🤝','family':'🏡','siblings':'🫂','grief':'🥀','loss':'🍂','healing':'❤️‍🩹','trauma':'🩹','identity':'🪞','coming of age':'🌱','survival':'🧭','war':'⚔️','competition':'🏆','adventure':'🗺️','secrets':'🤫','small town':'🏘️','dark academia':'🕯️','hockey':'🏒','sports':'🏅','college':'🎓','historical':'🏛️','time travel':'⏳','dystopia':'🌆','mythology':'🏺','books':'📖','pirates':'🏴‍☠️','pirate':'🏴‍☠️'
});
function slDiscoverVibeIcon(label,mode){
 const key=slDiscoverVibeKey(label);
 if(Object.hasOwn(slDiscoverVibeIcons,key))return slDiscoverVibeIcons[key];
 if(mode==='trope')return slDiscoverGroups.find(x=>x[0]===slDiscoverTropeGroup(label))?.[1]||'📚';
 return mode==='mood'?'🎨':'✦';
}
function slDiscoverVibeSearch(label,query){const q=slDiscoverVibeKey(query);return !q||q.split(' ').every(x=>slDiscoverVibeKey(label).includes(x));}
