import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const types=['classic','sport','dress','digital'];
const read=(path)=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('Watches landing links to all four watch styles and uses an honest catalog state',async()=>{
 const html=await read('categories/watches/index.html');
 assert.match(html,/<h1 class="page-title">Time, your way\.<\/h1>/);
 assert.match(html,/data-category-slug="watches"/);
 assert.match(html,/Product catalog is not connected/);
 assert.match(html,/noindex,nofollow/);
 for(const type of types)assert.match(html,new RegExp('href="'+type+'/"'),type);
});
test('Watches style pages provide navigation, empty state and no invented products',async()=>{
 for(const type of types){
  const html=await read('categories/watches/'+type+'/index.html');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,type);
  assert.match(html,/href="\.\.\/">← Back to Watches<\/a>/,type);
  assert.match(html,/No verified .* watches to display/,type);
  assert.match(html,/data-wc-store-api=""/,type);
  assert.match(html,/noindex,nofollow/,type);
  assert.doesNotMatch(html,/\$[0-9]+|Add to cart|Checkout/i,type);
  for(const peer of types)assert.match(html,new RegExp('href="../'+peer+'/"'),type+' -> '+peer);
 }
});
test('Watches pages are generated and use responsive four-to-two column styles',async()=>{
 const build=await read('build-site.mjs');
 const css=await read('assets/watches-category.css');
 const shared=await read('assets/shoes-category.css');
 assert.match(build,/function watchesLandingBody\(/);
 assert.match(build,/function watchTypeBody\(/);
 assert.match(build,/categories\/watches\/\$\{type\.slug\}\/index\.html/);
 assert.match(build,/assets\/watches-category\.css/);
 assert.match(css,/watch-dial/);
 assert.match(shared,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(shared,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
