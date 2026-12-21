import { products } from './storefront-data.js';

const page = document.body.dataset.page;
const root = page === 'home' ? './' : '../';
const find = (selector) => document.querySelector(selector);
const art = (image) => new URL(image + '.svg', import.meta.url).href;
const params = new URLSearchParams(location.search);
const filters = { brand: 'Brand', collection: 'Collection', type: 'Product type', sizes: 'Size', color: 'Color', gender: 'Gender' };

function card(product) {
  const [main, alternate] = product.images;
  const href = root + 'product/?item=' + product.id;
  return `<article class="store-card"><a href="${href}" class="store-card-art"><img src="${art(main)}" alt="${product.name} concept illustration" loading="lazy" decoding="async">${alternate ? `<img class="store-card-alt" src="${art(alternate)}" alt="" loading="lazy" decoding="async">` : ''}</a><p>${product.brand} · ${product.sku}</p><h3><a href="${href}">${product.name}</a></h3><small>Price on Request</small></article>`;
}

function renderCards(container, entries) {
  container.innerHTML = entries.map(card).join('');
}

function closedByBackdrop(dialog) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const mega = find('.store-mega');
document.addEventListener('click', (event) => {
  if (mega.open && !mega.contains(event.target)) mega.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mega.open) {
    mega.open = false;
    mega.querySelector('summary').focus();
  }
});

if (page === 'home') {
  renderCards(find('[data-featured]'), products.filter(({ featured }) => featured));
  renderCards(find('[data-latest]'), [...products].reverse().slice(0, 4));
}

if (page === 'shop') {
  const search = find('[data-search]');
  const sort = find('[data-sort]');
  const grid = find('[data-products]');
  const pagination = find('[data-pagination]');
  const drawer = find('[data-filter-dialog]');
  const perPage = 8;
  const filterOptions = Object.entries(filters).map(([key, label]) => {
    const values = [...new Set(products.flatMap((product) => product[key]))].sort();
    return `<label>${label}<select data-filter="${key}"><option value="">All</option>${values.map((value) => `<option>${value}</option>`).join('')}</select></label>`;
  }).join('') + '<button class="store-button store-outline" type="button" data-reset>Clear filters</button>';

  for (const container of document.querySelectorAll('[data-desktop-filters],[data-mobile-filters]')) {
    container.innerHTML = filterOptions;
    container.addEventListener('change', (event) => {
      const key = event.target.dataset.filter;
      if (event.target.value) params.set(key, event.target.value);
      else params.delete(key);
      params.delete('page');
      render();
    });
    container.querySelector('[data-reset]').addEventListener('click', () => {
      for (const key of [...Object.keys(filters), 'q', 'page']) params.delete(key);
      render();
    });
  }

  function render() {
    search.value = params.get('q') || '';
    sort.value = ['newest', 'name', 'featured'].includes(params.get('sort')) ? params.get('sort') : 'newest';
    for (const select of document.querySelectorAll('[data-filter]')) select.value = params.get(select.dataset.filter) || '';
    const query = search.value.trim().toLowerCase();
    const visible = products.filter((product) => {
      const matchesQuery = [product.name, product.brand, product.sku].join(' ').toLowerCase().includes(query);
      return matchesQuery && Object.keys(filters).every((key) => {
        const value = params.get(key);
        return !value || (key === 'sizes' ? product.sizes.includes(Number(value)) : product[key] === value);
      });
    });
    if (sort.value === 'name') visible.sort((a, b) => a.name.localeCompare(b.name));
    if (sort.value === 'newest') visible.reverse();
    const total = Math.ceil(visible.length / perPage);
    const current = Math.min(Math.max(1, Number.parseInt(params.get('page'), 10) || 1), total || 1);
    renderCards(grid, visible.slice((current - 1) * perPage, current * perPage));
    if (!visible.length) grid.innerHTML = '<p>No products match these filters.</p>';
    find('[data-count]').textContent = `${visible.length} demo ${visible.length === 1 ? 'product' : 'products'}`;
    pagination.innerHTML = total < 2 ? '' : Array.from({ length: total }, (_, index) => `<button type="button" data-page-number="${index + 1}" ${index + 1 === current ? 'aria-current="page"' : ''}>${index + 1}</button>`).join('');
    history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
  }

  search.addEventListener('input', () => {
    if (search.value) params.set('q', search.value);
    else params.delete('q');
    params.delete('page');
    render();
  });
  sort.addEventListener('change', () => {
    params.set('sort', sort.value);
    params.delete('page');
    render();
  });
  pagination.addEventListener('click', (event) => {
    if (!event.target.dataset.pageNumber) return;
    params.set('page', event.target.dataset.pageNumber);
    render();
    pagination.querySelector('[aria-current]').focus();
    find('.store-toolbar').scrollIntoView();
  });
  find('[data-filter-open]').addEventListener('click', () => drawer.showModal());
  find('[data-filter-close]').addEventListener('click', () => drawer.close());
  closedByBackdrop(drawer);
  render();
}

if (page === 'product') {
  const product = products.find(({ id }) => id === params.get('item')) || (!params.has('item') ? products[0] : null);
  if (!product) find('[data-detail]').innerHTML = '<h1>Demo product unavailable</h1><a href="../shop/">Back to Shop</a>';
  else renderDetail(product);
}

function renderDetail(product) {
  document.title = product.name + ' — UrbanLuxBoutique';
  const sizeButtons = product.sizes.map((size) => `<button type="button" data-size="${size}" aria-pressed="false">${size}</button>`).join('');
  const thumbnails = product.images.map((image, index) => `<button type="button" data-thumb="${index}" aria-label="View image ${index + 1}" aria-pressed="${index === 0}"><img alt="" src="${art(image)}"></button>`).join('');
  find('[data-detail]').innerHTML = `<nav class="store-breadcrumb" aria-label="Breadcrumb"><a href="../">Home</a> / <a href="../shop/">Shop</a> / ${product.name}</nav>
<article class="store-product"><div class="store-gallery"><button type="button" class="store-main-image" aria-label="Enlarge illustration" data-enlarge><img alt="${product.name} concept illustration" src="${art(product.images[0])}"><span aria-hidden="true">+</span></button><div class="store-thumbs">${thumbnails}</div></div>
<div><p class="store-kicker">${product.brand} / ${product.collection}</p><h1>${product.name}</h1><p class="store-sku">${product.sku} · Demo / Not for sale</p><p class="store-request">Price on Request</p>
<fieldset class="store-sizes"><legend>Select a demo size (EU)</legend><div>${sizeButtons}</div></fieldset>
<div class="store-actions"><button class="store-button" type="button" data-channel="WhatsApp">WhatsApp Inquiry</button><button class="store-button store-outline" type="button" data-channel="Email">Email Inquiry</button></div>
<details open><summary>Description</summary><p>${product.name} is an illustrated ${product.type.toLowerCase()} concept from the ${product.collection}. Product images and sizes are for this preview.</p></details><details><summary>Product details</summary><p>Brand: ${product.brand} · Color: ${product.color} · Fit: ${product.gender}</p></details><details><summary>Shipping and returns</summary><p>Shipping and returns are unavailable for the demo catalog.</p></details></div></article>
<section class="store-section"><h2>You may also like.</h2><div class="store-grid" data-related></div></section>
<div class="store-mobile-inquiry"><button class="store-button" type="button" data-channel="WhatsApp">WhatsApp Inquiry</button><button class="store-button store-outline" type="button" data-channel="Email">Email Inquiry</button></div>`;
  const related = products.filter(({ id }) => id !== product.id);
  related.sort((a, b) => Number(b.type === product.type) - Number(a.type === product.type));
  renderCards(find('[data-related]'), related.slice(0, 4));

  const zoom = find('[data-zoom]');
  const inquiry = find('[data-inquiry]');
  let current = 0;
  let size = '';
  function show(index) {
    current = (index + product.images.length) % product.images.length;
    for (const image of [find('[data-enlarge] img'), zoom.querySelector('img')]) {
      image.src = art(product.images[current]);
      image.alt = `${product.name} concept illustration, view ${current + 1}`;
    }
    for (const thumb of document.querySelectorAll('[data-thumb]')) thumb.setAttribute('aria-pressed', Number(thumb.dataset.thumb) === current);
  }
  for (const button of document.querySelectorAll('[data-thumb]')) button.onclick = () => show(Number(button.dataset.thumb));
  for (const button of document.querySelectorAll('[data-size]')) button.onclick = () => {
    size = button.dataset.size;
    for (const option of document.querySelectorAll('[data-size]')) option.setAttribute('aria-pressed', option === button);
  };
  for (const button of document.querySelectorAll('[data-channel]')) button.onclick = () => {
    find('[data-inquiry-copy]').textContent = `${button.dataset.channel} inquiry preview for ${product.name} (${product.sku})${size ? ', size EU ' + size : ''}. No message was sent.`;
    inquiry.showModal();
  };
  find('[data-enlarge]').onclick = () => { show(current); zoom.showModal(); };
  find('[data-prev]').onclick = () => show(current - 1);
  find('[data-next]').onclick = () => show(current + 1);
  find('[data-prev]').hidden = find('[data-next]').hidden = product.images.length < 2;
  zoom.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  for (const target of [find('[data-enlarge]'), zoom.querySelector('img')]) {
    let start;
    target.addEventListener('touchstart', (event) => { start = event.touches[0].clientX; }, { passive: true });
    target.addEventListener('touchend', (event) => {
      const delta = event.changedTouches[0].clientX - start;
      if (Math.abs(delta) > 48) show(current + (delta < 0 ? 1 : -1));
    }, { passive: true });
  }
  for (const dialog of [zoom, inquiry]) {
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    closedByBackdrop(dialog);
  }
}
