import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../assets/homepage-sections.css', import.meta.url), 'utf8');
const baseCss = await readFile(new URL('../assets/urbanlux.css', import.meta.url), 'utf8');
const storeApi = await readFile(new URL('../assets/woocommerce-products.js', import.meta.url), 'utf8');

const text = html.replace(/<script[\\s\\S]*?<\\/script>/gi, '').replace(/<style[\\s\\S]*?<\\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\\s+/g, ' ');
const matches = (re, value = text) => [...value.matchAll(re)];

test('hero keeps approved palette and required multi-category copy', () => {
  const design = html + baseCss + css;
  for (const color of ['#1457FF','#FF3038','#101820','#FFFFFF']) assert.ok(design.toLowerCase().includes(color.toLowerCase()));
  assert.match(html, /<h1 id="hero-title">Curate Your Style\\. Define Your World\\.<\\/h1>/);
  assert.match(html, /Discover a curated selection of fashion, footwear and lifestyle essentials\\./);
  assert.match(html, /Explore Collections/);
});
test('four footwear entry points remain subordinate to eight departments', () => {
  assert.equal(matches(/class="category-card"/g, html).length, 4);
  assert.match(html, /one focused edit within our eight main departments/);
  assert.deepEqual(matches(/<span>(Sneakers|Boots|Heels|Casual)<\\/span>/g, html).map(m=>m[1]), ['Sneakers','Boots','Heels','Casual']);
});
test('eight departments retain their exact order and responsive grid', () => {
  assert.deepEqual(matches(/<strong>(Watches|Bags|Shoes|Clothing|Sunglasses|Belts|Jewelry|Accessories)<\\/strong>/g, html).map(m=>m[1]), ['Watches','Bags','Shoes','Clothing','Sunglasses','Belts','Jewelry','Accessories']);
  assert.equal(matches(/class="department-card"/g, html).length, 8);
  assert.match(baseCss, /\\.department-grid\\{display:grid;grid-template-columns:repeat\\(4,minmax\\(0,1fr\\)\\)/);
  assert.match(baseCss, /@media\\(max-width:900px\\)\\{\\.department-grid\\{grid-template-columns:repeat\\(2,minmax\\(0,1fr\\)\\)/);
});
test('four editorial browsing themes point to departments and are not stocked collections', () => {
  for (const title of ['Urban Streetwear','Everyday Edit','Modern Essentials','Statement Pieces']) assert.ok(html.includes('<strong>'+title+'</strong>'));
  assert.equal(matches(/class="collection-card /g, html).length, 4);
  assert.match(html, /not stocked product collections/);
  for(const category of ['shoes','bags','watches','sunglasses']) assert.ok(html.includes('categories/'+category+'/index.html'));
});
test('Our Story uses supported multi-category positioning without invented credentials', () => {
  assert.match(html, /multi-category fashion and lifestyle boutique/);
  assert.match(html, /fashion, footwear and accessories together/);
  assert.doesNotMatch(html, /founded in|since 20\\d\\d|founder|our team|our suppliers|worldwide shipping/i);
});
test('Why section contains the four specified practical points', () => {
  for (const point of ['Curated Departments','Clear Product Information','Easy Browsing Experience','Direct Customer Inquiries']) assert.ok(html.includes('<h3>'+point+'</h3>'));
  assert.doesNotMatch(html, /authenticity guaranteed|worldwide shipping|delivery in \\d+ days|response within \\d+ hours/i);
});
test('Style Notes contains three useful tips linked to existing departments', () => {
  assert.match(html, /id="journal-title">Style Notes\\./);
  assert.equal(matches(/class="note-index"/g, html).length, 3);
  for (const category of ['shoes','accessories','clothing']) assert.ok(html.includes('categories/'+category+'/index.html'));
});
test('primary navigation includes six destinations and accessible mobile control', () => {
  for (const label of ['Shop','New arrivals','Categories','Collections','About','Contact']) assert.ok(html.includes('>'+label+'<'));
  assert.match(html, /aria-expanded="false" aria-controls="primary-navigation"/);
  assert.match(html, /aria-label="Footer"/); assert.match(html, /aria-label="Information"/);
});
test('same-page links resolve to existing anchors', () => {
  const ids = new Set([...html.matchAll(/\\bid="([^"]+)"/g)].map(m=>m[1]));
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(match[1]), 'missing anchor '+match[1]);
});
test('newsletter signup markup and styles are removed', () => {
  assert.doesNotMatch(html, /newsletter|type="email"|subscribe/i);
  assert.doesNotMatch(css, /newsletter/);
});
test('New Arrivals uses only the public Store API and discloses static limitation', () => {
  assert.match(html, /no live WooCommerce integration or product data/);
  assert.match(html, /No published products in this preview/);
  assert.match(storeApi, /fetch\\(endpoint, \\{ headers: \\{ Accept: 'application\\/json' \\}, credentials: 'omit' \\}\\)/);
  assert.match(storeApi, /products\\.map\\(productCard\\)/);
  assert.doesNotMatch(storeApi, /demo product|sample product|fake price/i);
});
test('purchase and payment controls remain absent', () => {
  assert.doesNotMatch(html, /add.to.cart|checkout|payment|shopping-cart/i);
  assert.doesNotMatch(storeApi, /add.to.cart|checkout|payment|POST/i);
});
test('responsive, focus, and reduced-motion styles remain present', () => {
  assert.match(css, /@media\\s*\\(prefers-reduced-motion:reduce\\)/);
  assert.match(css, /@media\\(max-width:700px\\)/);
  assert.match(baseCss, /:focus-visible/);
});
