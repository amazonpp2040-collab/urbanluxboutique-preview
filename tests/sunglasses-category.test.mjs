import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const types=['aviator','square','round','cat-eye'];
const read=(path)=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('Sunglasses landing includes all shape links and honest catalog state',async()=>{
 const html=await read('categories/sunglasses/index.html');
 assert.match(html,/See style differently/);
 assert.match(html,/data-category-slug="sunglasses"/);
 assert.match(html,/Product catalog is not connected/);
 assert.match(html,/noindex,nofollow/);
 for(const type of types)assert.match(html,new RegExp('href="'+type+'/"'));
});
test('Sunglasses shape pages retain breadcrumbs and verified-empty state',async()=>{
 for(const type of types){
  const html=await read('categories/sunglasses/'+type+'/index.html');
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.match(html,/Back to Sunglasses/);
  assert.match(html,/No verified .* sunglasses to display/);
  assert.match(html,/noindex,nofollow/);
  assert.doesNotMatch(html,/\$[0-9]+|Add to cart|Checkout/i);
  for(const peer of types)assert.match(html,new RegExp('href="../'+peer+'/"'));
 }
});
test('Sunglasses generator and responsive styles are present',async()=>{
 const build=await read('build-site.mjs');
 const css=await read('assets/sunglasses-category.css');
 assert.match(build,/function sunglassesLandingBody\(/);
 assert.match(build,/function sunglassesTypeBody\(/);
 assert.match(build,/categories\/sunglasses\/\$\{type\.slug\}\/index\.html/);
 assert.match(css,/@media\(max-width:700px\)/);
});
