import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
test('secondary pages contain waterfall target and honest empty state',async()=>{
 for(const path of ['categories/sunglasses/aviator/index.html','categories/belts/leather/index.html','categories/jewelry/rings/index.html','categories/accessories/hats/index.html']){
  const html=await read(path);assert.match(html,/class="shoe-brand-products" data-product-grid/);assert.match(html,/No verified .* to display/);
 }
});
test('waterfall is clearly noncommercial and responsive',async()=>{
 const nav=await read('assets/navigation.js'),css=await read('assets/shoes-category.css'),build=await read('build-site.mjs');
 assert.match(nav,/Image placeholder/);assert.match(nav,/Not for sale/);assert.match(nav,/no prices, stock or purchase options/);
 assert.match(css,/columns:4/);assert.match(css,/columns:3/);assert.match(css,/columns:2/);assert.ok(build.includes('waterfall-slot-art'));
});

test('mobile waterfall refinement has protected card widths and spacing',async()=>{
 const css=await read('assets/shoes-category.css');
 assert.match(css,/break-inside:avoid/);
 assert.match(css,/overflow-wrap:anywhere/);
 assert.match(css,/column-gap:12px/);
 assert.match(css,/column-gap:10px/);
 const qa=await read('scripts/responsive-visual-qa.mjs');
 assert.match(qa,/320/);
 assert.match(qa,/cardOverflow/);
 assert.match(qa,/clipped/);
});

test('live waterfall resolves actual taxonomy and handles missing images safely',async()=>{
 const nav=await read('assets/navigation.js');
 const catalog=await read('assets/catalog.js');
 const css=await read('assets/shoes-category.css');
 assert.match(nav,/dataset\.wcStoreApi/);
 assert.match(catalog,/item\.parent === parent/);
 assert.match(catalog,/loading = 'lazy'/);
 assert.match(catalog,/decoding = 'async'/);
 assert.match(catalog,/Image unavailable/);
 assert.match(catalog,/searchParams\.set\('product_id',String\(product\.id\)\)/);
 assert.match(catalog,/image\.replaceWith\(fallback\)/);
 assert.match(css,/height:auto/);
 assert.match(css,/object-fit:contain/);
});

test('preview cards navigate to noncommercial detail and back',async()=>{
 const nav=await read('assets/navigation.js');
 const demo=await read('product-demo/index.html');
 const js=await read('assets/demo-detail.js');
 assert.match(nav,/waterfall-demo-link/);
 assert.ok(nav.includes('product-demo/index.html'));
 assert.match(demo,/not for sale/i);
 assert.match(demo,/data-demo-back/); assert.match(demo,/gallery-thumbs/); assert.match(demo,/data-size-option/);
 assert.ok(demo.includes('assets/demo-detail.js'));
 assert.match(js,/sample>=1/);
 assert.match(js,/Back to category/);
});
