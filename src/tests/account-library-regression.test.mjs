import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('empty Home does not hide dashboard and global search',()=>{const css=readFileSync('source/styles/057-sl63i-onboarding-style.css','utf8');const js=readFileSync('source/scripts/089-sl63i-onboarding-script.js','utf8');assert(!css.includes('sl63i-empty>:not(#sl63iHome)'));assert(js.includes("home.classList.remove('sl63i-empty')"));assert(js.includes('slAccountLibraryStatus'));});
test('pre-restore backup does not wait for images, import has visible status and bounded image restore',()=>{const s=readFileSync('source/scripts/004-catalogue-or-library-data.js','utf8');assert(s.includes("label==='pre-restore'?[]:await exportPortableCovers()"));assert(s.includes("Image restore timed out"));assert(s.includes("window.slAccountImportReport?.('Library saved and verified in cloud.')"));});
