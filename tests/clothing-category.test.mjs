import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const types=['tops','outerwear','bottoms','sets'];
const read=(path)=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('Clothing landing has navigation and honest catalog state',async()=>{
 const html=await read('categories/clothing/index.html');
 assert.match(html,/<h1 class="page-title">Wear your point of view\.<\/h1>/);
 assert.match(html,/data-category-slug="clothing"/);
 assert.match(html,/Product catalog is not connected/);
 assert.match(html,/noindex,nofollow/);
 for(const type of types)assert.match(html,new RegExp('href="'+type+'/"'));
});
test('Clothing type pages link to each other and show no invented inventory',async()=>{
 for(const type of types){
  const html=await read('categories/clothing/'+type+'/index.html');
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.match(html,/href="\.\.\/">← Back to Clothing<\/a>/);
  assert.match(html,/No verified .* products to display/);
  assert.match(html,/noindex,nofollow/);
  assert.doesNotMatch(html,/\$[0-9]+|Add to cart|Checkout/i);
  for(const peer of types)assert.match(html,new RegExp('href="../'+peer+'/"'));
 }
});
test('Clothing generator and responsive category styles are present',async()=>{
 const build=await read('build-site.mjs');
 const css=await read('assets/clothing-category.css');
 const shared=await read('assets/shoes-category.css');
 assert.match(build,/function clothingLandingBody\(/);
 assert.match(build,/function clothingTypeBody\(/);
 assert.match(build,/categories\/clothing\/\$\{type\.slug\}\/index\.html/);
 assert.match(css,/clothing-frame/);
 assert.match(shared,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(shared,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
