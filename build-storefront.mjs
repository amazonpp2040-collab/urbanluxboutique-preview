import { writeFile } from 'node:fs/promises';

const links = [
  ['Brands', [['UrbanLux Studio', 'brand=UrbanLux+Studio'], ['Northline', 'brand=Northline'], ['District Lab', 'brand=District+Lab']]],
  ['Collections', [['City Series', 'collection=City+Series'], ['After Hours', 'collection=After+Hours'], ['Weekend Edit', 'collection=Weekend+Edit']]],
  ['Footwear', [['Sneakers', 'type=Sneakers'], ['Boots', 'type=Boots'], ['Casual', 'type=Casual']]],
];

const home = `<section class="store-hero"><div class="store-width"><p class="store-kicker">The footwear edit</p><h1>THE CITY<br>IS YOURS.</h1><p>Street-ready silhouettes. A different way to move.</p><a class="store-button store-accent" href="shop/">Explore the collection <span aria-hidden="true">↗</span></a></div></section>
<section class="store-width store-section" id="collections"><p class="store-kicker">Shop by collection</p><h2>Find your lane.</h2><div class="store-edits">${links[1][1].map(([name, query], index) => `<a href="shop/?${query}"><img src="../assets/${['category-sneakers', 'category-boots', 'category-casual'][index]}.svg" alt="" loading="lazy"><strong>${name} <span aria-hidden="true">↗</span></strong></a>`).join('')}</div></section>
<section class="store-width store-section" id="brands"><p class="store-kicker">Shop by brand</p><h2>Three points of view.</h2><div class="store-brands">${links[0][1].map(([name, query]) => `<a href="shop/?${query}">${name} <span aria-hidden="true">↗</span></a>`).join('')}</div></section>
<section class="store-width store-section"><div class="store-heading"><h2>Featured footwear.</h2><a href="shop/">Shop all ↗</a></div><div class="store-grid" data-featured></div></section>
<section class="store-width store-section" id="latest"><div class="store-heading"><h2>Latest arrivals.</h2><a href="shop/?sort=newest">View all ↗</a></div><div class="store-grid" data-latest></div></section>`;

const shop = `<section class="store-shop-hero"><div class="store-width"><p class="store-kicker">UrbanLuxBoutique / Shop</p><h1>THE FOOTWEAR EDIT.</h1></div></section>
<section class="store-width store-section"><div class="store-toolbar"><label>Search products<input type="search" data-search placeholder="Name, brand or SKU"></label><label>Sort by<select data-sort><option value="newest">Newest</option><option value="name">Name A–Z</option><option value="featured">Featured</option></select></label><button class="store-button store-filter-trigger" data-filter-open type="button">Filters</button></div>
<div class="store-catalog"><aside data-desktop-filters></aside><div><p class="store-count" role="status" data-count></p><div class="store-grid" data-products></div><nav class="store-pagination" aria-label="Product pages" data-pagination></nav></div></div></section>
<dialog class="store-drawer" data-filter-dialog aria-labelledby="filter-title"><button class="store-button" data-filter-close type="button">Done</button><h2 id="filter-title">Filters</h2><div data-mobile-filters></div></dialog>`;

const product = `<section class="store-width store-section" data-detail></section><dialog class="store-zoom" data-zoom aria-label="Enlarged product image"><button type="button" class="store-button" data-close>Close</button><button type="button" class="store-button" data-prev aria-label="Previous image">‹</button><img alt=""><button type="button" class="store-button" data-next aria-label="Next image">›</button></dialog><dialog class="store-inquiry" data-inquiry aria-labelledby="inquiry-title"><h2 id="inquiry-title">Demo inquiry</h2><p data-inquiry-copy></p><button type="button" class="store-button" data-close>Close</button></dialog>`;

function page(title, section, body) {
  const prefix = section === 'home' ? './' : '../';
  const asset = prefix + '../assets/';
  const mega = links.map(([label, items]) => `<section><h2>${label}</h2>${items.map(([name, query]) => `<a href="${prefix}shop/?${query}">${name}</a>`).join('')}</section>`).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} — UrbanLuxBoutique</title><link rel="icon" href="${asset}favicon.svg"><link rel="stylesheet" href="${asset}urbanlux.css"><link rel="stylesheet" href="${asset}storefront.css"><script type="module" src="${asset}storefront.js"></script></head>
<body class="storefront" data-page="${section}"><a class="skip-link" href="#main-content">Skip to content</a><div class="store-announcement">Catalog Preview <span>·</span> Demo products only</div>
<header class="store-header"><div class="store-width store-header-inner"><a class="brand" href="${prefix}" aria-label="UrbanLuxBoutique home"><span class="brand-mark" aria-hidden="true">U</span><span class="brand-name">URBANLUXBOUTIQUE</span></a><nav aria-label="Primary navigation"><a href="${prefix}shop/">Shop</a><details class="store-mega"><summary>Explore</summary><div class="store-mega-panel">${mega}</div></details><a class="store-nav-latest" href="${prefix}#latest">New arrivals</a></nav></div></header>
<main id="main-content">${body}</main>
<footer class="store-footer"><div class="store-width"><div><strong>URBANLUXBOUTIQUE</strong><p>Independent footwear and street style concept.</p></div><nav aria-label="Footer"><a href="${prefix}shop/">Shop all</a><a href="${prefix}#collections">Collections</a><a href="${prefix}#brands">Brands</a></nav><small>Demo catalog · No orders or messages are sent.</small></div></footer></body></html>\n`;
}

await Promise.all([
  writeFile('storefront/index.html', page('The footwear edit', 'home', home)),
  writeFile('storefront/shop/index.html', page('Shop', 'shop', shop)),
  writeFile('storefront/product/index.html', page('Product', 'product', product)),
]);
