import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'index.html';
let html = readFileSync(file, 'utf8');

function replaceOnce(original, replacement, feature) {
  assert.equal(html.split(original).length, 2, `Expected one ${feature} in the release HTML`);
  html = html.replace(original, () => replacement);
}

// V30 already varies the opacity of a palette-based High motion gradient on scroll.
// Remove the later rule and listener that replace it with an unrelated hue sweep.
replaceOnce(
  'html[data-sl-motion=high] #readingPage{background-image:radial-gradient(ellipse at 90% 0%,hsla(var(--sl28-hue,35),65%,55%,.11),transparent 68%)!important}',
  '',
  'High motion homepage hue override'
);
replaceOnce(
  "let scrollFrame=0;window.addEventListener('scroll',()=>{if(!high()||scrollFrame)return;scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;const s=document.scrollingElement;const p=Math.max(0,Math.min(1,s.scrollTop/Math.max(1,s.scrollHeight-s.clientHeight)));root.style.setProperty('--sl28-hue',String(Math.round(25+160*p)))})},{passive:true});",
  '',
  'High motion hue scroll listener'
);

replaceOnce(
  "const motionAnchor=document.getElementById('sl104Palette');const target=motionAnchor?.closest('.sl40-settings-section')||motionAnchor?.closest('.sl104-setting-card');if(!target||target.querySelector('#slMotionMode'))return;",
  "const motionAnchor=document.getElementById('sl104Palette');const target=document.querySelector('#sl105StudioRoot .sl105-quick')||motionAnchor?.closest('.sl40-settings-section')||motionAnchor?.closest('.sl104-setting-card');if(!target)return;const existing=document.getElementById('slMotionMode')?.closest('.sl-motion-pref');if(existing){if(existing.parentElement!==target)target.append(existing);return;}",
  'motion settings mount'
);

writeFileSync(file, html);
