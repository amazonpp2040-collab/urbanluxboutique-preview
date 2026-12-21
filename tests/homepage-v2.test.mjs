import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../assets/homepage-sections.css', import.meta.url), 'utf8');
const baseCss = await readFile(new URL('../assets/urbanlux.css', import.meta.url), 'utf8');
const storeApi = await readFile(new URL('../assets/woocommerce-products.js', import.meta.url), 'utf8');
const allDesign = html + baseCss + css;
const matchValues = (pattern, source) => [...source.matchAll(pattern)].map(match => match[1]);

test('hero preserves approved palette and required copy', () => {
  for (const token of ['--blue:#1457ff','--red:#ff3038','--ink:#101820','--white:#fff']) assert.ok(allDesign.toLowerCase().includes(token));
  assert.match(html, /<h1 id="hero-title">Curate Your Style\. Define Your World\.<\/h1>/);
  assert.ok(html.includes('Discover a curated selection of fashion, footwear and lifestyle essentials.'));
  assert.ok(html.includes('Explore Collections'));
});
test('four footwear cards remain subordinate to the eight departments', () => {
  assert.equal((html.match(/class="category-card"/g)||[]).length,4);
  assert.ok(html.includes('one focused edit within our eight main departments'));
  assert.deepEqual(matchValues(/<span>(Sneakers|Boots|Heels|Casual)<\/span>/g,html),['Sneakers','Boots','Heels','Casual']);
});
test('eight departments keep their exact order and responsive layout', () => {
  assert.deepEqual(matchValues(/<strong>(Watches|Bags|Shoes|Clothing|Sunglasses|Belts|Jewelry|Accessories)<\/strong>/g,html),['Watches','Bags','Shoes','Clothing','Sunglasses','Belts','Jewelry','Accessories']);
  assert.equal((html.match(/class="department-card"/g)||[]).length,8);
  assert.match(baseCss,/\.department-grid\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(baseCss,/@media\(max-width:900px\)\{\.department-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
test('four editorial themes link to departments without claiming stocked collections', () => {
  for(const title of ['Urban Streetwear','Everyday Edit','Modern Essentials','Statement Pieces']) assert.ok(html.includes('<strong>'+title+'</strong>'));
  assert.equal((html.match(/class="collection-card /g)||[]).length,4);
  assert.ok(html.includes('not stocked product collections'));
  for(const slug of ['shoes','bags','watches','sunglasses']) assert.ok(html.includes('categories/'+slug+'/index.html'));
});
test('Our Story stays within the approved factual scope', () => {
  assert.ok(html.includes('multi-category fashion and lifestyle boutique'));
  assert.ok(html.includes('fashion, footwear and accessories together'));
  assert.doesNotMatch(html,/founded in|since 20\d\d|founder|our team|our suppliers|worldwide shipping/i);
});
test('Why section includes all four practical points and no unverified promises', () => {
  for(const title of ['Curated Departments','Clear Product Information','Easy Browsing Experience','Direct Customer Inquiries']) assert.ok(html.includes('<h3>'+title+'</h3>'));
  assert.doesNotMatch(html,/authenticity guaranteed|worldwide shipping|delivery in \d+ days|response within \d+ hours/i);
});
test('three useful Style Notes link to relevant departments', () => {
  assert.ok(html.includes('id="journal-title">Style Notes.'));
  assert.equal((html.match(/class="note-index"/g)||[]).length,3);
  for(const slug of ['shoes','accessories','clothing']) assert.ok(html.includes('categories/'+slug+'/index.html'));
});
test('desktop and mobile navigation expose all requested destinations', () => {
  const nav=html.match(/<nav class="primary-nav"[\s\S]*?<\/nav>/)?.[0]||'';
  for(const label of ['Shop','New arrivals','Categories','Collections','About','Contact']) assert.ok(nav.includes('>'+label+'<'));
  assert.match(html,/aria-expanded="false" aria-controls="primary-navigation"/);
  assert.ok(html.includes('aria-label="Footer"')); assert.ok(html.includes('aria-label="Information"'));
});
test('each department points to its matching category destination', () => {
  const destinations = {Watches:'watches',Bags:'bags',Shoes:'shoes',Clothing:'clothing',Sunglasses:'sunglasses',Belts:'belts',Jewelry:'jewelry',Accessories:'accessories'};
  for (const [name,slug] of Object.entries(destinations)) {
    assert.ok(html.includes('href="categories/'+slug+'/index.html">'), name+' category link missing');
  }
});
test('all original and new visual assets have alt text', () => {
  const images=html.split('<img ').slice(1).map(item=>item.split('>')[0]);
  assert.ok(images.length>=5);
  for(const image of images) assert.ok(image.includes('alt="'));
});
test('homepage CSS braces are balanced', () => {
  assert.equal(css.split('{').length,css.split('}').length);
});
test('same-page navigation targets existing IDs', () => {
  const ids=new Set(matchValues(/\bid="([^"]+)"/g,html));
  for(const target of matchValues(/href="#([^"]+)"/g,html)) assert.ok(ids.has(target),'missing anchor '+target);
});
test('newsletter form and its styles are absent', () => {
  assert.doesNotMatch(html,/newsletter|type="email"|subscribe/i);
  assert.doesNotMatch(css,/newsletter/i);
});
test('New Arrivals shows an empty state unless real Store API products exist', () => {
  assert.ok(html.includes('Product cards appear only when an approved Store API feed supplies genuine published products'));
  assert.match(storeApi,/No published products in this preview/);
  assert.match(storeApi,/fetch\(endpoint, \{ headers: \{ Accept: 'application\/json' \}, credentials: 'omit' \}\)/);
  assert.match(storeApi,/products\.map\(productCard\)/);
  assert.doesNotMatch(storeApi,/demo product|sample product|fake price/i);
});
test('no cart, checkout, payment, or purchase submission is added', () => {
  assert.doesNotMatch(html,/add.to.cart|checkout|payment|shopping-cart/i);
  assert.doesNotMatch(storeApi,/add.to.cart|checkout|payment|POST/i);
});
test('mobile, keyboard-focus, and reduced-motion rules are retained', () => {
  assert.match(css,/@media\s*\(prefers-reduced-motion:reduce\)/);
  assert.match(css,/@media\(max-width:700px\)/);
  assert.match(baseCss,/:focus-visible/);
});

