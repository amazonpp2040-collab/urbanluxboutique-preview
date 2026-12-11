import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

test('Urban Step publishes a complete and noncommercial demo template', async () => {
  const html = await readFile(new URL('../product-demo/index.html', import.meta.url), 'utf8');
  const images = [...html.matchAll(/data-gallery-src="([^"]+)" data-gallery-alt="([^"]+)"/g)];
  assert.equal(images.length, 3);
  assert.equal(new Set(images.map(([, src]) => src)).size, 3);
  await Promise.all(images.map(([, src]) => access(new URL(src, new URL('../product-demo/', import.meta.url)))));
  assert.match(html, /<h1>Urban Step<\/h1>/);
  assert.match(html, /UrbanLuxBoutique · preview concept/);
  assert.match(html, /Demo sample · not for sale/);
  assert.doesNotMatch(html, /class="product-price"/);
  for (const heading of ['Product Description', 'Product Details', 'Specifications', 'Shipping Information', 'Returns Information']) {
    assert.ok(html.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.deepEqual([...html.matchAll(/data-size-option aria-pressed="(true|false)">(\d+)</g)]
    .map(([, selected, size]) => [size, selected]), [['36', 'true'], ['37', 'false'], ['38', 'false'], ['39', 'false']]);
});
