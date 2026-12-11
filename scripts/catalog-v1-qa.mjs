import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.env.PREVIEW_URL ?? 'http://127.0.0.1:8080/');
const api = new URL('_catalog-fixture/', base);
const categories = [
  {id: 21, name: 'Shoes', slug: 'shoes', parent: 0},
  {id: 101, name: 'Nike', slug: 'nike', parent: 21},
  {id: 19, name: 'Watches', slug: 'watches', parent: 0},
];
const fixture = {
  id: 501, name: 'Fixture shoe', sku: 'TEST-501',
  prices: {price: '1299', currency_code: 'USD', currency_minor_unit: 2},
  images: [{src: new URL('assets/demo-shoe.svg', base).href}],
  categories: [categories[0]],
  attributes: [{name: 'Size', terms: [{name:'39'}]}],
  is_in_stock: false,
};
const browser = await chromium.launch();
try {
  for (const width of [1440,1280,768,390,375,320]) {
    const page = await browser.newPage({viewport:{width,height:900}});
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.href.startsWith(api.href)) {
        const path = url.pathname.slice(api.pathname.length);
        if (path === 'products/categories') return route.fulfill({json:categories});
        if (path === 'products/501') return route.fulfill({json:fixture});
        if (url.searchParams.get('search') === 'error') return route.fulfill({status:503,json:{}});
        const empty = url.searchParams.get('category') === '19';
        const second = url.searchParams.get('page') === '2';
        return route.fulfill({
          json: empty ? [] : second ? [{...fixture,id:502,name:'Fixture next page',images:[]}] : [fixture],
          headers: {'X-WP-Total':empty ? '0' : '2','X-WP-TotalPages':empty ? '0' : '2'},
        });
      }
      if (route.request().resourceType() === 'document') {
        const response = await route.fetch();
        const body = (await response.text()).replace('data-wc-store-api=""', `data-wc-store-api="${api.href}"`);
        return route.fulfill({response,body});
      }
      return route.continue();
    });
    await page.goto(new URL('shop/index.html',base).href);
    const cards = page.locator('.waterfall-live-product');
    await cards.first().waitFor();
    await page.waitForFunction(() => document.querySelector('.waterfall-live-product img')?.naturalWidth > 0);
    assert.equal(await cards.first().locator('img').getAttribute('loading'),'lazy');
    await page.getByRole('button',{name:'Load more'}).click();
    await page.getByText('Fixture next page').waitFor();
    assert.equal(await cards.count(),2);
    await page.getByText('Image unavailable').waitFor();
    const select = page.locator('[data-catalog-category]');
    await select.selectOption('19');
    await page.getByText('No published products found.').waitFor();
    assert.equal(await cards.count(),0);
    await select.selectOption('21');
    await cards.first().click();
    await page.waitForURL('**/product/index.html?product_id=501');
    await page.getByRole('heading',{name:'Fixture shoe'}).waitFor();
    await page.getByText('Out of stock',{exact:true}).waitFor();
    await page.getByText('39',{exact:true}).waitFor();
    await page.waitForFunction(() => document.querySelector('[data-product-image] img')?.naturalWidth > 0);
    await page.getByRole('button',{name:'Enlarge product image'}).click();
    await page.locator('.gallery-dialog').waitFor({state:'visible'});
    await page.keyboard.press('Escape');
    await page.locator('.gallery-dialog').waitFor({state:'hidden'});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    await page.goBack();
    await page.waitForURL('**/shop/index.html');
    await page.locator('[data-catalog-search]').fill('error');
    await page.getByText('Catalog temporarily unavailable.').waitFor();
    await page.goto(new URL('categories/shoes/nike/index.html',base).href);
    await cards.first().waitFor();
    assert.equal(await page.locator('.waterfall-demo-link').count(),0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    await page.goto(new URL('categories/shoes/adidas/index.html',base).href);
    await page.getByText('This section has no matching WooCommerce category.').waitFor();
    assert.equal(await cards.count(),0);
    console.log(`${width}px catalog fixture passed`);
    await page.close();
  }
} finally {
  await browser.close();
}
