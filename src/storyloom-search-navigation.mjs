import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';

let html = readFileSync('index.html', 'utf8');
function replaceOnce(before, after) {
  assert.equal(html.split(before).length, 2, 'Expected one V30 anchor: ' + before.slice(0, 70));
  html = html.replace(before, () => after);
}

// Serialized into the application's existing script to share its catalogue and route handlers.
function slBookSeriesAction(actions, book, entry, close) {
  let series = entry?.s;
  if (!series) {
    const title = book.title && seriesTitleNorm(book.title);
    const author = book.author && seriesAuthorNorm(book.author);
    const name = seriesTitleNorm(book.seriesName || book.seriesHint?.name);
    const matches = BASE.series.filter(s =>
      ((book.bookId || book.alternateBookIds?.length || (title && author)) && seriesContains(s, book)) ||
      (name && author && seriesTitleNorm(s.name) === name && seriesAuthorNorm(s.author) === author)
    );
    if (matches.length !== 1) return;
    series = matches[0];
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = 'View series order';
  button.addEventListener('click', () => {
    close();
    openSeries(safeEncode(series.id));
  });
  actions.append(button);
}

replaceOnce('function openBookDetails(enc){', slBookSeriesAction.toString() + '\nfunction openBookDetails(enc){');
replaceOnce('<button type="button" onclick="closeBookDetails();openSeries(\'${safeEncode(entry.s.id)}\')">View series order</button>', '');
replaceOnce(" if(publicBook){const add=document.getElementById('sl28AddExternal');",
  " slBookSeriesAction(document.getElementById('bookDetailsActions'),b,entry,closeBookDetails);\n if(publicBook){const add=document.getElementById('sl28AddExternal');");
replaceOnce("const links=[['Goodreads',bookUrl(book)],",
  "slBookSeriesAction(actions,book,b.catalogueKey?sl115Resolve(decodeURIComponent(b.catalogueKey)):null,()=>dialog.close());const links=[['Goodreads',bookUrl(book)],");
const css = readFileSync(new URL('./storyloom-quick-find-compact.css', import.meta.url), 'utf8');
replaceOnce('</body>', '<style id="sl-quick-find-spacing">' + css + '</style></body>');
writeFileSync('index.html', html);
