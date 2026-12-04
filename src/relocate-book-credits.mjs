import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const details='source/scripts/004-catalogue-or-library-data.js',settings='source/scripts/007-button.js';
const old='Community catalogue labels and inferred reading vibes.';
const re=/if\(groups\.catalogueSource\)\{[^{}]*Community catalogue labels and inferred reading vibes\.[^{}]*\}/g;
let s=readFileSync(details,'utf8');assert.equal([...s.matchAll(re)].length,1,'Expected one repeated credit block');s=s.replace(re,'');assert(!s.includes(old));writeFileSync(details,s);
let ui=readFileSync(settings,'utf8');
const mark="detail.hidden=true;",pos=ui.indexOf(mark,ui.indexOf('function sl40Settings('));assert(pos>=0,'Settings credit anchor missing');
if(!ui.includes('Catalogue credits')){
 const credit="const catalogueCredits=document.createElement('details');catalogueCredits.className='muted';const creditTitle=document.createElement('summary');creditTitle.textContent='Catalogue credits';const creditText=document.createElement('p');creditText.append(document.createTextNode('Classification labels adapted from '));const creditLink=document.createElement('a');creditLink.href='https://github.com/zygmuntz/goodbooks-10k';creditLink.textContent='Goodbooks-10k by Zygmunt Zajac';creditLink.target='_blank';creditLink.rel='noopener noreferrer';const licenseLink=document.createElement('a');licenseLink.href='https://creativecommons.org/licenses/by-sa/4.0/';licenseLink.textContent='CC BY-SA 4.0';licenseLink.target='_blank';licenseLink.rel='noopener noreferrer';creditText.append(creditLink,document.createTextNode(' · '),licenseLink,document.createTextNode('. Labels grouped and adapted by Storyloom.'));catalogueCredits.append(creditTitle,creditText);menu.append(catalogueCredits);";
 ui=ui.slice(0,pos+mark.length)+credit+ui.slice(pos+mark.length);writeFileSync(settings,ui);
}
assert(ui.includes('Catalogue credits')&&ui.includes('https://github.com/zygmuntz/goodbooks-10k')&&ui.includes('https://creativecommons.org/licenses/by-sa/4.0/'));
for(const path of ['classification-index-tests.mjs','tests/catalogue-classification-index.test.mjs']){
 if(!existsSync(path))continue;
 let test=readFileSync(path,'utf8');if(test.includes(old)){test=test.replaceAll(old,'Catalogue credits');writeFileSync(path,test);}
}
console.log('BOOK_CREDITS_RELOCATED_AND_TESTED');
