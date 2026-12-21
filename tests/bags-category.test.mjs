import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=(path)=>readFile(resolve(root,path),'utf8');
const types=['handbags','crossbody','backpacks','travel'];

test('Bags landing has four working type destinations and an honest catalog state',async()=>{
 const html=await read('categories/bags/index.html');
 assert.match(html,/<h1[^>]*>Carry your style\.<\/h1>/);
 assert.match(html,/data-category-slug="bags"/);
 assert.match(html,/Product catalog is not connected/);
 assert.match(html,/noindex,nofollow/);
 for(const slug of types)assert.match(html,new RegExp('href="'+slug+'/"'),slug);
});

test('Bags type pages have correct navigation, single H1, and no fictional inventory',async()=>{
 for(const slug of types){
  const html=await read('categories/bags/'+slug+'/index.html');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,slug);
  assert.match(html,/href="\.\.\/">← Back to Bags<\/a>/,slug);
  assert.match(html,/No verified .* products to display/,slug);
  assert.match(html,/data-wc-store-api=""/,slug);
  assert.match(html,/noindex,nofollow/,slug);
  assert.doesNotMatch(html,/\$[0-9]+|Add to cart|Checkout/i,slug);
  for(const peer of types)assert.match(html,new RegExp('href="../'+peer+'/"'),slug+' -> '+peer);
 }
});

test('Bags category is reproducible from the site generator and has responsive styles',async()=>{
 const generator=await read('build-site.mjs');
 const css=await read('assets/bags-category.css');
 const shared=await read('assets/shoes-category.css');
 assert.match(generator,/function bagLandingBody\(/);
 assert.match(generator,/function bagTypeBody\(/);
 assert.match(generator,/categories\/bags\/\$\{type\.slug\}\/index\.html/);
 assert.match(generator,/assets\/bags-category\.css/);
 assert.match(css,/bag-hero-graphic/);
 assert.match(shared,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(shared,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
