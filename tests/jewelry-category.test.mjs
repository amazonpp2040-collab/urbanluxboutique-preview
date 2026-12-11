import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const types=["necklaces","bracelets","rings","earrings"];
const read=(path)=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('Jewelry landing navigation and honest empty catalog',async()=>{
 const html=await read('categories/jewelry/index.html');
 assert.match(html,/data-category-slug="jewelry"/);
 assert.match(html,/Product catalog is not connected/);
 assert.match(html,/noindex,nofollow/);
 for(const type of types)assert.match(html,new RegExp('href="'+type+'/"'));
});
test('Jewelry subtype pages have working crosslinks and no invented listings',async()=>{
 for(const type of types){
  const html=await read('categories/jewelry/'+type+'/index.html');
  assert.equal((html.match(/<h1\\b/g)||[]).length,1);
  assert.match(html,/Back to Jewelry/);
  assert.match(html,/No verified .* to display/);
  assert.match(html,/noindex,nofollow/);
  assert.doesNotMatch(html,/\\$[0-9]+|Add to cart|Checkout/i);
  for(const peer of types)assert.match(html,new RegExp('href="../'+peer+'/"'));
 }
});
