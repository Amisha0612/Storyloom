import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'index.html';
let html = readFileSync(file, 'utf8');

function replaceOnce(original, replacement, feature) {
  assert.equal(html.split(original).length, 2, `Expected one ${feature} in the release HTML`);
  html = html.replace(original, () => replacement);
}

replaceOnce(
  "glow(moonX,moonY,h*.34,dark?'#c8d5ff32':'#fff0b98a');orb(moonX,moonY,Math.min(w,h)*.055,dark?'#e4e7e9':'#fff0c5',.88)",
  "const warmScene=id==='sunset'||id==='autumn';const halo=dark?'#c8d5ff32':warmScene?'#fff0b98a':mix(p.paper,p.ornament,.30)+'48';const moon=dark?'#e4e7e9':warmScene?'#fff0c5':mix(p.paper,p.ornament,.14);glow(moonX,moonY,h*.34,halo);orb(moonX,moonY,Math.min(w,h)*.055,moon,.88)",
  'scene moon and halo'
);

replaceOnce(
  "const motionAnchor=document.getElementById('sl104Palette');const target=motionAnchor?.closest('.sl40-settings-section')||motionAnchor?.closest('.sl104-setting-card');if(!target||target.querySelector('#slMotionMode'))return;",
  "const motionAnchor=document.getElementById('sl104Palette');const target=document.querySelector('#sl105StudioRoot .sl105-quick')||motionAnchor?.closest('.sl40-settings-section')||motionAnchor?.closest('.sl104-setting-card');if(!target)return;const existing=document.getElementById('slMotionMode')?.closest('.sl-motion-pref');if(existing){if(existing.parentElement!==target)target.append(existing);return;}",
  'motion settings mount'
);

writeFileSync(file, html);
