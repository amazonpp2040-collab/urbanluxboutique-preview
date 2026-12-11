import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.env.PREVIEW_URL ?? 'http://localhost:8080/');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const category = new URL('categories/shoes/nike/index.html', base);
try {
  for (const width of [1440, 1280, 768, 390, 375, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const diagnostics = [];
    page.on('pageerror', error => diagnostics.push(error.message));
    page.on('console', message => {
      if (['error', 'warning'].includes(message.type())) diagnostics.push(message.text());
    });
    await page.goto(category.href);
    const card = page.locator('.waterfall-demo-link').nth(3);
    await card.click();
    await page.waitForURL('**/product-demo/index.html?*');
    const detail = page.url();
    const main = page.locator('#demo-product-image');
    const open = page.locator('[data-gallery-open]');
    const dialog = page.locator('.gallery-dialog');
    const thumbs = page.locator('.gallery-thumb');
    assert.equal(await thumbs.count(), 3);
    await page.waitForFunction(() => [...document.querySelectorAll('.gallery img')].every(img => img.naturalWidth > 0));
    for (const thumb of await thumbs.all()) {
      const src = await thumb.getAttribute('data-gallery-src');
      await thumb.click();
      assert.equal(await main.getAttribute('src'), src);
      assert.equal(await thumb.getAttribute('aria-pressed'), 'true');
      await page.waitForFunction(() => document.querySelector('#demo-product-image').naturalWidth > 0);
    }
    await open.click();
    await dialog.waitFor({ state: 'visible' });
    await dialog.locator('button').click();
    await dialog.waitFor({ state: 'hidden' });
    await open.click();
    await page.mouse.click(1, 1);
    await dialog.waitFor({ state: 'hidden' });
    await open.click();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    const size = page.getByRole('button', { name: '39', exact: true });
    await size.focus();
    await page.keyboard.press('Space');
    assert.equal(await size.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[data-size-option][aria-pressed="true"]').count(), 1);
    assert.ok((await size.boundingBox()).height >= 44);
    const gallery = await page.locator('.gallery').boundingBox();
    const info = await page.locator('.product-info').boundingBox();
    assert.ok(width <= 700 ? info.y >= gallery.y + gallery.height : info.x >= gallery.x + gallery.width);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    await page.reload();
    assert.equal(await page.locator('h1').textContent(), 'Urban Step');
    await page.locator('[data-demo-back]').click();
    await page.waitForURL(category.href);
    assert.ok(await card.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < innerHeight;
    }));
    await card.click();
    await page.waitForURL(detail);
    await page.goBack();
    assert.equal(page.url(), category.href);
    assert.deepEqual(diagnostics, []);
    console.log(`${width}px passed`);
    await page.route('**/demo-shoe.svg', route => route.abort());
    await page.goto(detail);
    await open.locator('.image-fallback').waitFor({ state: 'visible' });
    await open.click({ force: true });
    assert.equal(await dialog.isVisible(), false);
    await thumbs.nth(1).click();
    await main.waitFor({ state: 'visible' });
    assert.equal(await open.getAttribute('aria-disabled'), 'false');
    await page.close();
  }
} finally {
  await browser.close();
}
