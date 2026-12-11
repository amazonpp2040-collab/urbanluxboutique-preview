import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const script = await readFile(new URL('../assets/store-api.js',import.meta.url),'utf8');
function adapter(fetch) {
  const window = {};
  const document = {
    documentElement:{dataset:{wcStoreApi:'https://example.test/wc/store/v1/'}},
    querySelector:()=>null,
  };
  runInNewContext(script,{window,document,URL,fetch});
  return window.ULBStoreApi;
}

test('Store API reads anonymously and preserves pagination metadata', async () => {
  const api = adapter(async (url, options) => {
    assert.equal(url.href,'https://example.test/wc/store/v1/products?category=21&page=2');
    assert.equal(options.method,'GET');
    assert.equal(options.credentials,'omit');
    assert.equal(options.headers.Authorization,undefined);
    return new Response('[]',{headers:{'X-WP-Total':'15','X-WP-TotalPages':'2'}});
  });
  const result = await api.get('products',{category:21,page:2});
  assert.equal(result.total,15);
  assert.equal(result.totalPages,2);
  assert.deepEqual(result.data,[]);
});

test('adapter preserves identity, zero price and false stock, leaves missing fields empty', () => {
  const api = adapter();
  const item = api.normalize({
    id:42, name:'Fixture', is_in_stock:false,
    prices:{price:'0',currency_minor_unit:2,currency_code:'USD'},
    images:[null,{src:'javascript:alert(1)'},{src:'https://example.test/photo.jpg'}],
  });
  assert.equal(item.id,42);
  assert.equal(item.sku,null);
  assert.equal(item.slug,null);
  assert.equal(item.price,0);
  assert.equal(item.availability,false);
  assert.equal(item.permalink,null);
  assert.equal(item.images.length,1);
  assert.equal(api.formatPrice(item),'$0.00');
  assert.equal(api.normalize({id:7,name:'Fixture',prices:{price:'',currency_minor_unit:2}}).price,null);
  assert.equal(api.normalize({id:7,name:'Fixture'}).availability,null);
  assert.equal(api.normalize({id:0,name:'Fixture'}),null);
});
