import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { importFile } from '../product-system/importers.mjs';
import { archiveProductImages, isImageBuffer } from '../product-system/images.mjs';
import { findDuplicates, normalizeProduct } from '../product-system/normalize.mjs';
import { preflight, toWooCommerceCsv } from '../product-system/exporters.mjs';
import { PublicYupooAdapter } from '../product-system/yupoo-public.mjs';

const fixture=JSON.parse(await readFile(new URL('../product-system/fixtures/test-products.json',import.meta.url),'utf8'));
test('five TEST records cover multi-image, size, color, incomplete and duplicate cases',()=>{
  assert.equal(fixture.products.length,5);assert.ok(fixture.products.some(p=>p.images.length>1));assert.ok(fixture.products.some(p=>p.sizes.length>1));assert.ok(fixture.products.some(p=>p.colors.length>1));assert.ok(fixture.products.some(p=>!p.brand&&!p.description));assert.ok(findDuplicates(fixture.products).some(d=>d.reason==='url'));assert.ok(fixture.products.every(p=>p.is_test&&p.sku.startsWith('TEST-')));
});
test('CSV and JSON imports preserve missing values and allocate unique SKUs',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'urbanlux-import-'));const csv=join(dir,'products.csv'),json=join(dir,'products.json');
  await writeFile(csv,'product_name,sku,image_rights_status\nOne,SAME,Public Source\nTwo,SAME,Pending Review\n');await writeFile(json,JSON.stringify([{product_name:'Three',sizes:['S','M']}]))
  const fromCsv=await importFile(csv),fromJson=await importFile(json);assert.deepEqual(fromCsv.map(p=>p.sku),['SAME','SAME-2']);assert.equal(fromCsv[0].regular_price,'');assert.deepEqual(fromJson[0].sizes,['S','M']);
});
test('public Yupoo adapter handles categories, pagination, ordered images and access denial',async()=>{
  const pages=new Map([['https://demo.test/categories/1','<a href="/albums/1">Brand: TEST Shoe</a><a rel="next" href="?page=2">Next</a>'],['https://demo.test/categories/1?page=2','<a href="/albums/2">Second</a>']]);
  const adapter=new PublicYupooAdapter({fetchImpl:async url=>({ok:true,status:200,text:async()=>pages.get(url)})});const links=await adapter.collectCategory('https://demo.test/categories/1');assert.equal(links.length,2);
  const product=adapter.parseProduct('<h1>TEST Shoe</h1><div class="description">Brand: TEST | Size: 38 39 | Color: Red, Blue</div><img src="https://img.test/a.jpg"><img data-src="https://img.test/b.jpg">','https://demo.test/albums/1','2026-12-11T00:00:00.000Z');assert.equal(product.image_rights_status,'Public Source');assert.deepEqual(product.images.map(i=>i.sort_order),[1,2]);assert.deepEqual(product.colors,['Red','Blue']);
  await assert.rejects(()=>new PublicYupooAdapter({fetchImpl:async()=>({ok:false,status:403})}).get('https://demo.test/private'),/not bypassed/);
});
test('image archive detects corruption and duplicate bytes while retaining original URLs',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'urbanlux-images-'));const png=Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47]),Buffer.alloc(20)]);assert.ok(isImageBuffer(png));
  const responses={'https://img.test/a.png':png,'https://img.test/b.png':png,'https://img.test/bad.png':Buffer.from('not image')};
  const product=normalizeProduct({product_name:'Image test',source_url:'https://demo.test/albums/image',images:Object.keys(responses)});const result=await archiveProductImages(product,dir,{fetchImpl:async url=>({ok:true,status:200,url,arrayBuffer:async()=>responses[url]})});assert.deepEqual(result.images.map(i=>i.status),['ok','duplicate','damaged']);assert.equal(result.images[1].original_url,'https://img.test/b.png');
});
test('review and authorization gates block TEST/public/unreviewed products',()=>{
  const check=preflight(fixture.products);assert.equal(check.ok,false);assert.ok(check.errors.some(e=>e.includes('TEST products')));assert.throws(()=>toWooCommerceCsv(fixture.products),/review_status must be Approved/);
});
test('approved non-test products export as unpublished WooCommerce drafts with attributes',()=>{
  const p=normalizeProduct({product_name:'Authorized item',sku:'LIVE-001',category:'Shoes',brand:'Authorized Brand',sizes:['38','39'],colors:['Black'],image_rights_status:'Commercial Use Confirmed',authenticity_status:'Confirmed',review_status:'Approved'});const output=toWooCommerceCsv([p]);assert.match(output,/"Published"/);assert.match(output,/"0"/);assert.match(output,/"Size","38, 39"/);assert.doesNotMatch(output,/Urban Step/);
});
test('review workbench exposes filters, edit controls, rights warning and local download',async()=>{const html=await readFile(new URL('../product-review/index.html',import.meta.url),'utf8'),js=await readFile(new URL('../assets/product-review.js',import.meta.url),'utf8');for(const token of ['data-search','data-brand','data-category','data-select-all','data-editor'])assert.ok(html.includes(token));assert.match(html,/does not confirm commercial-use rights/);assert.match(js,/Download reviewed JSON|urbanlux-reviewed-products\.json/);assert.doesNotMatch(js,/POST|WordPress|woocommerce/i);});
