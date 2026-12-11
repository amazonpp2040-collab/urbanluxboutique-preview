(() => {
  'use strict';
  const scriptUrl = document.currentScript.src;
  const brand = location.pathname.match(/\/categories\/shoes\/(nike|adidas|jordan|dior)\/(?:index\.html)?$/)?.[1];
  const brandGrid = brand && document.querySelector('.shoe-brand-products[data-product-grid]');
  const page = document.querySelector('[data-catalog-page]') || brandGrid?.parentElement;
  if (!page) return;
  const api = window.ULBStoreApi;
  const grid = page.querySelector('[data-product-grid]');
  const state = page.querySelector('[data-catalog-state], .catalog-state');
  const count = page.querySelector('[data-catalog-count]');
  const search = page.querySelector('[data-catalog-search]');
  const categorySelect = page.querySelector('[data-catalog-category]');
  const sort = page.querySelector('[data-catalog-sort]');
  const reset = page.querySelector('[data-catalog-reset]');
  if (!grid || !state) return;

  const showState = (title,message) => {
    state.hidden = false;
    const heading = state.querySelector('h2, h3, strong');
    if (heading) heading.textContent = title;
    state.querySelector('p').textContent = message;
    grid.setAttribute('aria-busy','false');
  };
  if (!api?.ready) {
    if (brand) return;
    showState('Product catalog is not connected.','Published listings will appear after an approved WooCommerce Store API connection is configured.');
    return;
  }

  const categorySlug = brand || page.dataset.categorySlug || '';
  let categoryId = null;
  grid.classList.add('catalog-waterfall');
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

  const cardFor = (raw) => {
    const product = api.normalize(raw);
    if (!product) return null;
    const card = document.createElement('a');
    card.className = 'waterfall-live-product live-product-card';
    const detail = new URL('../product/index.html',scriptUrl);
    detail.searchParams.set('product_id',String(product.id));
    card.href = detail.href;
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    const firstImage = product.images?.[0];
    image.alt = firstImage?.alt || product.name;
    const fallback = document.createElement('div');
    fallback.className = 'waterfall-image-fallback';
    fallback.textContent = 'Image unavailable';
    image.addEventListener('error', () => image.replaceWith(fallback), {once:true});
    if (firstImage) image.src = firstImage.src;
    card.append(firstImage ? image : fallback);
    const meta = document.createElement('span');
    meta.className = 'live-product-meta';
    const name = document.createElement('strong');
    name.textContent = product.name;
    meta.append(name);
    const priceText = api.formatPrice(product);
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
    const categories = [];
    for (let page = 1; ; page++) {
      const {data,totalPages} = await api.get('products/categories',{per_page:100,hide_empty:false,page});
      if (!Array.isArray(data)) throw new Error('Invalid category response');
      categories.push(...data);
      if (page >= (totalPages ?? 1)) break;
    }
    if (categorySlug) {
      const parent = brand ? categories.find(item => item.slug === 'shoes' && item.parent === 0)?.id : 0;
      categoryId = categories.find(item => item.slug === categorySlug && Number.isSafeInteger(item.id) && item.id > 0 && item.parent === parent)?.id ?? null;
      return;
    }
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
    if (categorySlug && categoryId === null) {
      showState('No published products found.','This section has no matching WooCommerce category.');
      return;
    }
    const current = ++requestNumber;
    if (!append) {
      pageNumber = 1;
      grid.replaceChildren();
      state.hidden = true;
      grid.setAttribute('aria-busy','true');
    }
    state.hidden = true;
    const orderValue = sort?.value || 'date_desc';
    const [orderby,order] = orderValue === 'price_asc' ? ['price','asc'] : orderValue === 'price_desc' ? ['price','desc'] : ['date','desc'];
    const selectedCategory = categoryId ?? (categorySelect?.value || '');
    moreButton.disabled = true;
    const params = {per_page:12,page:pageNumber,orderby,order,search:search?.value?.trim() || '',category:selectedCategory};
    try {
      const {data,total,totalPages} = await api.get('products',params);
      if (current !== requestNumber) return;
      if (!Array.isArray(data)) throw new Error('Invalid products response');
      const products = data;
      const cards = products.map(cardFor).filter(Boolean);
      cards.forEach(card=>grid.append(card));
      canLoadMore = totalPages !== null ? pageNumber < totalPages : total !== null && pageNumber * 12 < total;
      moreButton.disabled = false;
      moreButton.hidden = !canLoadMore;
      if (count) count.textContent = total ? `${Math.min(pageNumber*12,total)} of ${total} published products` : '';
      grid.setAttribute('aria-busy','false');
      if (!grid.children.length) showState('No published products found.','Try another search or department, or check back when approved catalog items are published.');
    } catch {
      if (current !== requestNumber) return;
      if (append) pageNumber--;
      moreButton.disabled = false;
      moreButton.hidden = !append;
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
