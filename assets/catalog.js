(() => {
  'use strict';
  const page = document.querySelector('[data-catalog-page]');
  if (!page) return;
  const api = window.ULBStoreApi;
  const grid = page.querySelector('[data-product-grid]');
  const state = page.querySelector('[data-catalog-state]');
  const count = page.querySelector('[data-catalog-count]');
  const search = page.querySelector('[data-catalog-search]');
  const categorySelect = page.querySelector('[data-catalog-category]');
  const sort = page.querySelector('[data-catalog-sort]');
  const reset = page.querySelector('[data-catalog-reset]');
  if (!grid || !state) return;

  const showState = (title,message) => {
    state.hidden = false;
    state.querySelector('h2').textContent = title;
    state.querySelector('p').textContent = message;
    grid.setAttribute('aria-busy','false');
  };
  if (!api?.ready) {
    showState('Product catalog is not connected.','Published listings will appear after an approved WooCommerce Store API connection is configured.');
    return;
  }

  const categorySlug = page.dataset.categorySlug || '';
  let requestNumber = 0;
  let pageNumber = 1;
  let canLoadMore = false;
  let moreButton = page.querySelector('[data-catalog-more]');
  if (!moreButton) {
    moreButton = document.createElement('button');
    moreButton.type = 'button';
    moreButton.className = 'button button-outline catalog-more';
    moreButton.dataset.catalogMore = '';
    moreButton.textContent = 'Load more';
    moreButton.hidden = true;
    grid.after(moreButton);
  }

  const formatPrice = (prices) => {
    if (!prices || prices.price == null || !prices.currency_code) return '';
    const digits = Number(prices.currency_minor_unit);
    if (!Number.isInteger(digits) || digits < 0 || digits > 6) return '';
    const amount = Number(prices.price) / (10 ** digits);
    if (!Number.isFinite(amount)) return '';
    try { return new Intl.NumberFormat('en',{style:'currency',currency:prices.currency_code}).format(amount); }
    catch { return ''; }
  };

  const cardFor = (product) => {
    if (!product || !Number.isInteger(Number(product.id)) || !product.name) return null;
    const card = document.createElement('a');
    card.className = 'live-product-card';
    const productPath = categorySlug ? '../../product/index.html' : '../product/index.html';
    card.href = new URL(`${productPath}?product_id=${encodeURIComponent(product.id)}`,location.href).href;
    const image = document.createElement('img');
    image.loading = 'lazy';
    const firstImage = product.images?.[0];
    image.alt = firstImage?.alt || product.name;
    if (firstImage?.src) {
      const imageUrl = new URL(firstImage.src,location.href);
      if (['https:','http:'].includes(imageUrl.protocol)) image.src = imageUrl.href;
    }
    card.append(image);
    const meta = document.createElement('span');
    meta.className = 'live-product-meta';
    const name = document.createElement('strong');
    name.textContent = product.name;
    meta.append(name);
    const priceText = formatPrice(product.prices);
    if (priceText) {
      const price = document.createElement('span');
      price.className = 'live-product-price';
      price.textContent = priceText;
      meta.append(price);
    }
    card.append(meta);
    return card;
  };

  const resolveCategories = async () => {
    // The Store API products endpoint accepts a category slug directly. Avoid
    // resolving it through a hide_empty categories list, which omits empty
    // departments and can make a valid empty category look like an error.
    if (categorySlug) return;
    const {data} = await api.get('products/categories',{per_page:100,hide_empty:false});
    const categories = Array.isArray(data) ? data : [];
    if (categorySelect) {
      for (const item of categories) {
        const option = document.createElement('option');
        option.value = String(item.id);
        option.textContent = item.name;
        categorySelect.append(option);
      }
    }
  };

  const load = async (append=false) => {
    const current = ++requestNumber;
    if (!append) {
      pageNumber = 1;
      grid.replaceChildren();
      state.hidden = true;
      grid.setAttribute('aria-busy','true');
    }
    const orderValue = sort?.value || 'date_desc';
    const [orderby,order] = orderValue === 'price_asc' ? ['price','asc'] : orderValue === 'price_desc' ? ['price','desc'] : ['date','desc'];
    const selectedCategory = categorySlug || (categorySelect?.value || '');
    const params = {per_page:12,page:pageNumber,orderby,order,search:search?.value?.trim() || '',category:selectedCategory};
    try {
      const {data,total} = await api.get('products',params);
      if (current !== requestNumber) return;
      const products = Array.isArray(data) ? data : [];
      const cards = products.map(cardFor).filter(Boolean);
      cards.forEach(card=>grid.append(card));
      canLoadMore = Boolean(total && pageNumber * 12 < total);
      moreButton.hidden = !canLoadMore;
      if (count) count.textContent = total ? `${Math.min(pageNumber*12,total)} of ${total} published products` : '';
      grid.setAttribute('aria-busy','false');
      if (!grid.children.length) showState('No published products found.','Try another search or department, or check back when approved catalog items are published.');
    } catch {
      if (current !== requestNumber) return;
      moreButton.hidden = true;
      showState('Catalog temporarily unavailable.','The read-only product feed could not be reached. No demo products or prices are substituted.');
    }
  };

  let searchTimer;
  search?.addEventListener('input',()=>{ clearTimeout(searchTimer); searchTimer=setTimeout(()=>load(false),250); });
  categorySelect?.addEventListener('change',()=>load(false));
  sort?.addEventListener('change',()=>load(false));
  reset?.addEventListener('click',()=>{ if(search) search.value=''; if(categorySelect) categorySelect.value=''; if(sort) sort.value='date_desc'; load(false); });
  moreButton.addEventListener('click',()=>{ if(!canLoadMore)return; pageNumber++; load(true); });

  resolveCategories().then(()=>load(false)).catch(()=>showState('Department catalog unavailable.','This department could not be matched to a published WooCommerce category. No catalog data is shown.'));
})();
