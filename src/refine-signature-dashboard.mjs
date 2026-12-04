import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';
const p='patch-signature-dashboard.mjs';let s=readFileSync(p,'utf8');
function rep(a,b){assert.equal(s.split(a).length,2,'Dashboard anchor: '+a);s=s.replace(a,()=>b);}
rep("custom.append(opts);custom.open=true;const original=window.slDashboardCustomizeButton;if(original&&typeof window.slAppendSignatureWidgetOptions==='undefined'){window.slAppendSignatureWidgetOptions=list=>{if(list&&typeof list.append==='function')list.append(custom);};original.classList.add('secondary','sl-signature-customize-button');root.append(original);}else root.append(custom);home.prepend(root);","const original=window.slDashboardCustomizeButton;if(original){window.slAppendSignatureWidgetOptions=list=>{if(!list)return;for(const lab of opts.children){const row=el('div',null,'sl-signature-widget-choice');row.append(lab.cloneNode(true));const input=row.querySelector('input'),src=lab.querySelector('input');input.checked=src.checked;input.addEventListener('change',()=>{src.checked=input.checked;src.dispatchEvent(new Event('change'));});list.append(row);}};original.classList.add('secondary','sl-signature-customize-button');root.append(original);}else{custom.append(opts);root.append(custom);}home.prepend(root);");
rep("const defaults={hero:true,shortcuts:true,quote:true,series:true}","const defaults={hero:true,shortcuts:true,quote:true,series:false}");
rep("A LINE FOR TODAY","BETWEEN THE LINES");
rep("Your shortcuts","Quick access");
rep("Read the story. Not the waiting list.","Ready for your next chapter?");
rep("Explore standalone and completed-series options in Discover. Check series status and reading order before committing to a new world.","Check series status and reading order before committing to a new world.");
const start=s.indexOf("const D=document,quotes=["),end=s.indexOf("const el=(tag,txt,cls)",start);assert(start>=0&&end>start,'Quote array missing');
// Public-domain original works. Quotes are short excerpts; identify narrator when no dialogue speaker exists.
const quotes=[
["You have bewitched me, body and soul.","Fitzwilliam Darcy","Pride and Prejudice (2005 film)","Jane Austen adaptation"],
["I dearly love a laugh.","Elizabeth Bennet","Pride and Prejudice","Jane Austen"],
["My courage always rises at every attempt to intimidate me.","Elizabeth Bennet","Pride and Prejudice","Jane Austen"],
["I cannot fix on the hour, or the spot, or the look or the words, which laid the foundation.","Fitzwilliam Darcy","Pride and Prejudice","Jane Austen"],
["I was in the middle before I knew that I had begun.","Fitzwilliam Darcy","Pride and Prejudice","Jane Austen"],
["Till this moment I never knew myself.","Elizabeth Bennet","Pride and Prejudice","Jane Austen"],
["For what do we live, but to make sport for our neighbours, and laugh at them in our turn?","Mr. Bennet","Pride and Prejudice","Jane Austen"],
["I am half agony, half hope.","Frederick Wentworth","Persuasion","Jane Austen"],
["You pierce my soul.","Frederick Wentworth","Persuasion","Jane Austen"],
["All the privilege I claim for my own sex is that of loving longest, when existence or when hope is gone.","Anne Elliot","Persuasion","Jane Austen"],
["If I loved you less, I might be able to talk about it more.","Mr. Knightley","Emma","Jane Austen"],
["Silly things do cease to be silly if they are done by sensible people in an impudent way.","Emma Woodhouse","Emma","Jane Austen"],
["There is no charm equal to tenderness of heart.","Emma Woodhouse","Emma","Jane Austen"],
["I declare after all there is no enjoyment like reading!","Caroline Bingley","Pride and Prejudice","Jane Austen"],
["I am no bird; and no net ensnares me.","Jane Eyre","Jane Eyre","Charlotte Brontë"],
["Reader, I married him.","Jane Eyre (narrator)","Jane Eyre","Charlotte Brontë"],
["I would always rather be happy than dignified.","Jane Eyre","Jane Eyre","Charlotte Brontë"],
["I care for myself.","Jane Eyre","Jane Eyre","Charlotte Brontë"],
["Whatever our souls are made of, his and mine are the same.","Catherine Earnshaw","Wuthering Heights","Emily Brontë"],
["I am Heathcliff!","Catherine Earnshaw","Wuthering Heights","Emily Brontë"],
["I cannot live without my life! I cannot live without my soul!","Heathcliff","Wuthering Heights","Emily Brontë"],
["I am not afraid of storms, for I am learning how to sail my ship.","Amy March","Little Women","Louisa May Alcott"],
["I like good strong words that mean something.","Jo March","Little Women","Louisa May Alcott"],
["I want to do something splendid before I go into my castle.","Jo March","Little Women","Louisa May Alcott"],
["I'm so glad I live in a world where there are Octobers.","Anne Shirley","Anne of Green Gables","L. M. Montgomery"],
["Kindred spirits are not so scarce as I used to think.","Anne Shirley","Anne of Green Gables","L. M. Montgomery"],
["Isn't it nice to think that tomorrow is a new day with no mistakes in it yet?","Anne Shirley","Anne of Green Gables","L. M. Montgomery"],
["Dear old world, you are very lovely, and I am glad to be alive in you.","Anne Shirley","Anne of Green Gables","L. M. Montgomery"],
["Why, sometimes I've believed as many as six impossible things before breakfast.","White Queen","Through the Looking-Glass","Lewis Carroll"],
["We're all mad here.","Cheshire Cat","Alice's Adventures in Wonderland","Lewis Carroll"],
["Curiouser and curiouser!","Alice","Alice's Adventures in Wonderland","Lewis Carroll"],
["Who in the world am I? Ah, that's the great puzzle!","Alice","Alice's Adventures in Wonderland","Lewis Carroll"],
["What is the use of a book without pictures or conversations?","Alice","Alice's Adventures in Wonderland","Lewis Carroll"],
["Begin at the beginning, and go on till you come to the end: then stop.","King of Hearts","Alice's Adventures in Wonderland","Lewis Carroll"],
["There is no place like home.","Dorothy","The Wonderful Wizard of Oz","L. Frank Baum"],
["I am not young enough to know everything.","Lord Illingworth","A Woman of No Importance","Oscar Wilde"],
["The truth is rarely pure and never simple.","Algernon Moncrieff","The Importance of Being Earnest","Oscar Wilde"],
["I never travel without my diary. One should always have something sensational to read in the train.","Gwendolen Fairfax","The Importance of Being Earnest","Oscar Wilde"],
["To love oneself is the beginning of a lifelong romance.","Lord Goring","An Ideal Husband","Oscar Wilde"],
["I can resist everything except temptation.","Lord Darlington","Lady Windermere's Fan","Oscar Wilde"],
["There is nothing either good or bad, but thinking makes it so.","Hamlet","Hamlet","William Shakespeare"],
["We are such stuff as dreams are made on.","Prospero","The Tempest","William Shakespeare"],
["Though she be but little, she is fierce.","Helena","A Midsummer Night's Dream","William Shakespeare"],
["The course of true love never did run smooth.","Lysander","A Midsummer Night's Dream","William Shakespeare"],
["Love looks not with the eyes, but with the mind.","Helena","A Midsummer Night's Dream","William Shakespeare"],
["What's in a name? That which we call a rose by any other name would smell as sweet.","Juliet","Romeo and Juliet","William Shakespeare"],
["My bounty is as boundless as the sea, my love as deep.","Juliet","Romeo and Juliet","William Shakespeare"],
["I would not wish any companion in the world but you.","Miranda","The Tempest","William Shakespeare"],
["There are more things in heaven and earth, Horatio, than are dreamt of in your philosophy.","Hamlet","Hamlet","William Shakespeare"],
["It is not in the stars to hold our destiny but in ourselves.","Cassius (paraphrase)","Julius Caesar","William Shakespeare"],
["There is a tide in the affairs of men, which, taken at the flood, leads on to fortune.","Brutus","Julius Caesar","William Shakespeare"],
["I have spread my dreams under your feet.","Speaker","He Wishes for the Cloths of Heaven","W. B. Yeats"],
["Tread softly because you tread on my dreams.","Speaker","He Wishes for the Cloths of Heaven","W. B. Yeats"],
["To me, you have been a secret love.","Speaker","The Song of Songs","Traditional"],
["I am a part of all that I have met.","Ulysses","Ulysses","Alfred, Lord Tennyson"],
["Come, my friends, 'tis not too late to seek a newer world.","Ulysses","Ulysses","Alfred, Lord Tennyson"],
["There is nothing more deceptive than an obvious fact.","Sherlock Holmes","The Boscombe Valley Mystery","Arthur Conan Doyle"],
["You see, but you do not observe.","Sherlock Holmes","A Scandal in Bohemia","Arthur Conan Doyle"],
["The world is full of obvious things which nobody by any chance ever observes.","Sherlock Holmes","The Hound of the Baskervilles","Arthur Conan Doyle"],
["It is a capital mistake to theorize before one has data.","Sherlock Holmes","A Scandal in Bohemia","Arthur Conan Doyle"],
["There is nothing like looking, if you want to find something.","Narrator","The Hobbit","J. R. R. Tolkien"]
];
// Exclude adaptation-only, paraphrased, unverified and potentially protected lines.
const safe=quotes.filter((q,i)=>![0,49,53,60].includes(i));
assert(safe.length>31&&new Set(safe.map(x=>x[0])).size===safe.length);
s=s.slice(0,start)+'const D=document,quotes='+JSON.stringify(safe)+';\n'+s.slice(end);
rep("q.textContent='“'+item[1]+'”';genre.textContent=item[0]+' · Original Storyloom lines';","q.textContent='“'+item[0]+'”';genre.textContent=item[1]+' · '+item[2]+' · '+item[3];");
s=s.replace("margin:0 0 20px;min-width:0;color:var(--ink)","margin:24px 0 28px;min-width:0;color:var(--ink)");
s=s.replace(".sl-signature-home{display:grid;gap:14px;",".sl-signature-home{display:grid;gap:22px;");
s=s.replace("padding:clamp(16px,3vw,27px)","padding:clamp(22px,3.5vw,34px)");
s=s.replace("gap:9px}\n.sl-signature-shortcut","gap:14px}\n.sl-signature-shortcut");
s=s.replace("min-height:68px","min-height:84px");
s=s.replace(".sl-signature-home{gap:10px}",".sl-signature-home{gap:18px;margin:18px 0 24px}");
s=s.replace("padding:15px;border-radius:15px","padding:20px;border-radius:16px");
s=s.replace(".sl-signature-shortcut{min-height:63px}",".sl-signature-shortcut{min-height:76px}");
writeFileSync(p,s);console.log('DASHBOARD_REFINED',JSON.stringify({quotes:safe.length,flatCustomizer:true}));
