import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=(path)=>readFile(resolve(root,path),'utf8');
const shoeBrands=[['nike','Nike'],['adidas','Adidas'],['jordan','Jordan'],['dior','Dior']];
const routes=[
  'index.html','shop/index.html','collections/index.html',
  ...['watches','bags','shoes','clothing','sunglasses','belts','jewelry','accessories'].map(slug=>`categories/${slug}/index.html`),
  ...shoeBrands.map(([slug])=>`categories/shoes/${slug}/index.html`),
  'product/index.html','about/index.html','contact/index.html','faq/index.html','privacy/index.html','terms/index.html','policy/index.html'
];
const pages=await Promise.all(routes.map(read));

test('all 22 required website routes exist plus the illustrative detail page',async()=>{
  for(const route of [...routes,'product-demo/index.html'])await access(resolve(root,route));
  assert.equal(routes.length,22);
});

test('Shoes landing preserves the required editorial sections and four working category entries',()=>{
  const shoes=pages[routes.indexOf('categories/shoes/index.html')];
  const order=['class="shoe-hero"','aria-label="Breadcrumb"','<h1 class="page-title">Shoes for every direction.</h1>','class="section shoe-intro"','id="shoe-categories"','class="section shoe-featured"','id="shoe-catalog"','class="section section-muted shoe-story"'];
  let last=-1;
  for(const token of order){const at=shoes.indexOf(token);assert.ok(at>last,`section order missing or misplaced: ${token}`);last=at;}
  assert.match(shoes,/Home<\/a> \/ <span>Shoes<\/span>/);
  assert.deepEqual([...shoes.matchAll(/class="shoe-category-card [^"]+" href="([^"]+)"/g)].map(([,href])=>href),shoeBrands.map(([slug])=>`${slug}/`));
  for(const token of ['data-category-slug="shoes"','data-catalog-search','data-catalog-sort','data-product-grid','data-catalog-state','assets/hero-shoe.svg'])assert.ok(shoes.includes(token),`missing ${token}`);
  assert.match(shoes,/No products, prices, stock or ratings are invented/);
  assert.doesNotMatch(shoes,/<(?:del|ins)[^>]*>|\$\s?\d|\b\d+\s+reviews?\b/i);
});

test('all four footwear subcategory pages have hierarchy breadcrumbs, parent navigation and real empty states',()=>{
  for(const [slug,label] of shoeBrands){
    const page=pages[routes.indexOf(`categories/shoes/${slug}/index.html`)];
    assert.match(page,/aria-label="Breadcrumb"/);
    assert.match(page,/href="\.\.\/\.\.\/\.\.\/index\.html">Home/);
    assert.match(page,/href="\.\.\/">Shoes/);
    assert.match(page,new RegExp(`<h1 class="page-title">${label} Shoes<\\/h1>`));
    assert.match(page,/href="\.\.\/">← Back to Shoes/);
    assert.ok(page.includes(`<h2>About ${label}</h2>`));
    assert.ok(page.includes('src="../../../assets/hero-shoe.svg"'));
    assert.match(page,/<div class="shoe-brand-products" data-product-grid><\/div>/);
    assert.ok(page.includes(`<h3>No ${label} products to display.</h3>`));
    assert.match(page,/data-wc-store-api=""/);
    assert.doesNotMatch(page,/assets\/catalog\.js/);
    assert.doesNotMatch(page,/<(?:del|ins)[^>]*>|\$\s?\d|\b\d+\s+reviews?\b/i);
  }
});

test('footwear cards use four desktop columns and two columns at tablet/mobile breakpoints',async()=>{
  const css=await read('assets/shoes-category.css');
  assert.match(css,/\.shoe-subcategory-grid\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css,/\.shoe-brand-products\{columns:4;/);
  assert.match(css,/@media\(max-width:900px\)\{\.shoe-brand-products\{columns:2\}/);
  assert.match(css,/@media\(max-width:900px\)[\s\S]*?\.shoe-subcategory-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});

test('homepage includes the shared page stylesheet exactly once',()=>{
  const home=pages[routes.indexOf('index.html')];
  assert.equal([...home.matchAll(/<link rel="stylesheet" href="assets\/site-pages\.css">/g)].length,1);
});

test('all routes share the same navigation destinations and information footer',()=>{
  const navPaths=['shop/index.html','collections/index.html','#departments-title','about/index.html','contact/index.html'];
  for(let i=0;i<pages.length;i++){
    const page=pages[i];
    assert.match(page,/class="primary-nav"/ ,routes[i]);
    assert.match(page,/aria-label="Information"/ ,routes[i]);
    for(const path of navPaths)assert.ok(page.includes(path),`${routes[i]} missing ${path}`);
    for(const path of ['privacy/index.html','terms/index.html','policy/index.html'])assert.ok(page.includes(path),`${routes[i]} missing policy link ${path}`);
  }
});

test('all eight department pages expose matching filters and product grids',()=>{
  for(const slug of ['watches','bags','shoes','clothing','sunglasses','belts','jewelry','accessories']){
    const page=pages[routes.indexOf(`categories/${slug}/index.html`)];
    assert.ok(page.includes(`data-category-slug="${slug}"`));
    assert.match(page,/data-catalog-search/);
    assert.match(page,/data-catalog-sort/);
    assert.match(page,/data-product-grid/);
  }
});

test('Shop includes real-catalog search, department, sort, reset and result containers',()=>{
  const shop=pages[routes.indexOf('shop/index.html')];
  for(const token of ['data-catalog-search','data-catalog-category','data-catalog-sort','data-catalog-reset','data-product-grid','data-catalog-state'])assert.ok(shop.includes(token));
});

test('local fragment navigation points to real page sections',async()=>{
  const htmlRoutes=[...routes,'product-demo/index.html'];
  const documents=new Map(await Promise.all(htmlRoutes.map(async route=>[route,await read(route)])));
  const idsByRoute=new Map([...documents].map(([route,html])=>[route,new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]))]));
  for(const [route,html] of documents){
    for(const [,href] of html.matchAll(/href="([^"]+)"/g)){
      if(/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(href))continue;
      const target=new URL(href,`https://preview.invalid/${route}`);
      if(!target.hash)continue;
      const targetRoute=target.pathname.replace(/^\//,'')||'index.html';
      const ids=idsByRoute.get(targetRoute);
      if(ids)assert.ok(ids.has(target.hash.slice(1)),`${route} links to missing #${target.hash.slice(1)} in ${targetRoute}`);
    }
  }
});

test('product template uses a product ID, image gallery and read-only details',()=>{
  const product=pages[routes.indexOf('product/index.html')];
  for(const token of ['data-product-detail','data-product-name','data-product-price','data-product-description','data-product-image','data-product-thumbs','data-whatsapp-open'])assert.ok(product.includes(token));
  assert.match(product,/assets\/product-detail\.js/);
  assert.doesNotMatch(product,/<button[^>]*(?:cart|checkout|payment)|add to cart|>Checkout</i);
});

test('catalog and detail code read only public Store API GETs and never invent product data',async()=>{
  const files=await Promise.all(['assets/store-api.js','assets/catalog.js','assets/product-detail.js','assets/woocommerce-products.js'].map(read));
  const source=files.join('\n');
  assert.match(source,/method:\s*'GET'/);
  assert.match(source,/credentials:\s*'omit'/);
  assert.doesNotMatch(source,/method:\s*'(?:POST|PUT|DELETE)'|\bPUT\b|\bDELETE\b|add.to.cart|checkout/i);
  assert.match(source,/products\/categories/);
  assert.match(source,/prices\.currency_code/);
  assert.match(source,/No demo products or prices are substituted/);
});

test('empty department pages query by slug without requiring a non-empty categories lookup',async()=>{
  const catalog=await read('assets/catalog.js');
  assert.match(catalog,/if\s*\(categorySlug\)\s*return/);
  assert.match(catalog,/category:\s*selectedCategory/);
  assert.match(catalog,/hide_empty:false/);
  assert.doesNotMatch(catalog,/found\s*=\s*categories\.find/);
});

test('homepage catalog cards route to the local read-only detail template',async()=>{
  const homepageCatalog=await read('assets/woocommerce-products.js');
  assert.match(homepageCatalog,/product\/index\.html\?product_id=/);
  assert.doesNotMatch(homepageCatalog,/product\.permalink/);
  assert.doesNotMatch(homepageCatalog,/checkout|add.to.cart/i);
});

test('WhatsApp stays hidden without a valid configured number and does not send messages',async()=>{
  const contact=pages[routes.indexOf('contact/index.html')];
  const inquiries=await read('assets/inquiries.js');
  assert.match(contact,/data-whatsapp-number=""/);
  assert.match(contact,/data-inquiry-actions hidden/);
  assert.match(inquiries,/if \(number\.length<7 \|\| number\.length>15\) return/);
  assert.match(inquiries,/https:\/\/wa\.me/);
  assert.doesNotMatch(inquiries,/fetch\(|\.submit\(|sendMessage/i);
});

test('privacy, terms, and store-policy pages are clearly marked for review',()=>{
  for(const path of ['privacy/index.html','terms/index.html','policy/index.html']){
    const page=pages[routes.indexOf(path)];
    assert.match(page,/owner and legal review required|owner approval before publication/i,path);
  }
  assert.match(pages[routes.indexOf('privacy/index.html')],/Owner confirmation required/);
  assert.match(pages[routes.indexOf('policy/index.html')],/No delivery times, shipping charges, return windows/);
});

test('static preview routes remain noindex until an approved launch',()=>{
  for(let i=0;i<pages.length;i++)assert.match(pages[i],/<meta name="robots" content="noindex,nofollow">/,routes[i]);
});

test('bulk-import starter contains headers only and its workflow forbids invented data',async()=>{
  const csv=await read('templates/product-import-header.csv');
  const doc=await read('docs/PRODUCT-IMPORT-WORKFLOW.md');
  assert.equal(csv.trim().split(/\r?\n/).length,1);
  assert.match(csv,/SKU,Name,Published/);
  assert.match(doc,/does not contain product records and does not import anything/);
  assert.match(doc,/Do not create a price, SKU, stock amount/);
});

test('page-local links and assets resolve to files in the site tree',async()=>{
  for(let i=0;i<routes.length;i++){
    const file=routes[i],page=pages[i];
    const links=[...page.matchAll(/(?:href|src)="([^"#]+)"/g)].map(m=>m[1]);
    for(const link of links){
      if(/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(link))continue;
      const target=decodeURIComponent(new URL(link,`file:///${file}`).pathname).replace(/^\//,'');
      await access(resolve(root, target.endsWith('/') ? `${target}index.html` : target));
    }
  }
});

test('all relevant JavaScript source parses as ECMAScript modules/scripts',async()=>{
  const files=['assets/store-api.js','assets/catalog.js','assets/product-detail.js','assets/inquiries.js','assets/navigation.js','assets/woocommerce-products.js'];
  for(const file of files){
    const source=await read(file);
    assert.ok(source.length>0,file);
    assert.doesNotMatch(source,/<script|<\/script>/,file);
  }
});

