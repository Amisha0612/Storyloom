const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {chromium} = require('playwright');

async function verify(page, width) {
  const home = 'https://storyloom-cloud.vercel.app/';
  const html = readFileSync(process.argv[2] || 'dist/index.html');
  await page.route('**/*', route => route.request().isNavigationRequest() && route.request().url() === home
    ? route.fulfill({contentType: 'text/html; charset=utf-8', body: html})
    : route.abort());
  await page.goto(home, {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => typeof window.sl47Show === 'function');
  // Exercise the same per-profile setting that activates the production scroll effect.
  await page.evaluate(() => swStorage.setItem('shelfwise.ui.motion', 'high'));
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => document.documentElement.dataset.slMotion === 'high');
  for (const mode of ['Light appearance', 'Dark appearance']) {
    await page.getByRole('button', {name:'Appearance Studio', exact:true}).click();
    await page.getByRole('button', {name:mode, exact:true}).click();
    await page.getByRole('button', {name:'Home', exact:true}).filter({visible:true}).first().click();
    await page.locator('#readingPage').waitFor({state:'visible'});
    for (const fraction of [0, 0.4]) {
      await page.evaluate(f => scrollTo({top:document.documentElement.scrollHeight*f, behavior:'instant'}), fraction);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const matches = await page.locator('#readingPage').evaluate(el => {
        const probe = document.createElement('div');
        probe.style.backgroundImage = 'radial-gradient(ellipse at 90% 0%,color-mix(in srgb,var(--accent,#8076bd) var(--sl-ambient,4%),transparent),transparent 65%)';
        el.append(probe);
        const equal = getComputedStyle(el).backgroundImage === getComputedStyle(probe).backgroundImage;
        probe.remove();
        return equal;
      });
      assert(matches, 'High motion must use the current theme accent, including after scrolling.');
    }
  }
  await page.evaluate(() => {
    const first = {bookId:'fixture-one', title:'The Copper Key', author:'Vera Vale', seriesName:'Copper Gates', number:1};
    const standalone = {bookId:'fixture-alone', title:'A Clear Sky', author:'Vera Vale'};
    BASE.books.push(first, standalone);
    BASE.series.push({id:'fixture-gates', name:'Copper Gates', author:first.author, books:[first],
      meta:{publishedTitles:[first.title,'The Silver Gate'], titleNumbers:{'The Silver Gate':2}}});
  });
  const book = page.locator('#bookDetailsActions');
  const action = (scope) => scope.getByRole('button', {name:'View series order', exact:true});
  async function follow(scope) {
    assert.equal(await action(scope).count(), 1);
    await action(scope).click();
    await page.locator('#backdrop').waitFor({state:'visible'});
    assert.equal(await page.locator('#mTitle').innerText(), 'Copper Gates');
    assert((await page.locator('#backdrop').innerText()).includes('The Silver Gate'));
    assert.equal(await page.locator('#sw878Dialog').evaluate(d => d.open), false);
    await page.evaluate(() => document.querySelector('#close')?.click());
  }
  await page.evaluate(() => openBookDetails(safeEncode('fixture-one')));
  await follow(book);
  await page.evaluate(() => openBookDetails(safeEncode(sl115CatalogueKey(BASE.series.find(s=>s.id==='fixture-gates'), {title:'The Silver Gate'}))));
  await follow(book);
  await page.evaluate(() => sl28OpenExternal({title:'The Silver Gate',author:'Vera Vale'}));
  await follow(book);
  for (const info of [{title:'The Silver Gate',author:'Another Author'}, {title:'A Clear Sky',author:'Vera Vale'}]) {
    await page.evaluate(b => sl28OpenExternal(b), info);
    assert.equal(await action(book).count(), 0);
    await page.evaluate(() => closeBookDetails());
  }

  await page.evaluate(() => sl59OpenBibliography('Vera Vale'));
  const dialog = page.locator('#sw878Dialog');
  await dialog.locator('.sw36-result').filter({hasText:'The Copper Key'}).first().click();
  await follow(dialog);
  await page.evaluate(() => {document.querySelector('#sw878Dialog').close(); sl47Show();});
  await page.locator('#sw878Query').fill('xyznosuchbook');
  const geometry = await dialog.evaluate(d => {
    const field=d.querySelector('input').getBoundingClientRect();
    const results=d.querySelector('#sw878Results').getBoundingClientRect();
    return {gap:results.top-field.bottom, height:field.height, width:d.scrollWidth, viewport:innerWidth};
  });
  assert(geometry.gap >= 0 && geometry.gap <= 12);
  assert(geometry.height >= 44 && geometry.width <= geometry.viewport);
  await page.keyboard.press('Escape');
  assert.equal(await dialog.isVisible(), false);
  console.log('Passed book, catalogue, public, author, standalone and Quick Find checks at '+width+'px');
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    for (const width of [1363, 390]) {
      const page = await browser.newPage({viewport:{width,height:width===390?844:936},serviceWorkers:'block'});
      await verify(page, width);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
