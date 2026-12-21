(() => {
  const grid = document.getElementById('new-arrivals-grid');
  const state = document.getElementById('new-arrivals-state');
  if (!grid || !state) return;

  const showState = (title, message) => {
    state.hidden = false;
    state.querySelector('h3').textContent = title;
    state.querySelector('p').textContent = message;
    grid.setAttribute('aria-busy', 'false');
  };

  const money = (price, currency, minorUnit) => {
    if (price === undefined || price === null || price === '') return '';
    const amount = Number(price) / (10 ** Number(minorUnit || 2));
    if (!Number.isFinite(amount) || !currency) return '';
    try {
      return new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency }).format(amount);
    } catch {
      return '';
    }
  };

  const productCard = (product) => {
    if (!product || !Number.isInteger(Number(product.id)) || !product.name) return null;
    const card = document.createElement('a');
    card.className = 'live-product-card';
    // Keep visitors in this read-only preview. The detail template retrieves
    // the same published product by ID from the Store API; it never links to
    // a potentially purchase-enabled permalink.
    card.href = new URL(`product/index.html?product_id=${encodeURIComponent(product.id)}`, window.location.href).href;
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.alt = product.images && product.images[0] && product.images[0].alt ? product.images[0].alt : '';
    if (product.images && product.images[0] && product.images[0].src) {
      const imageUrl = new URL(product.images[0].src, window.location.href);
      if ([ 'https:', 'http:' ].includes(imageUrl.protocol)) image.src = imageUrl.href;
    }
    const meta = document.createElement('span');
    meta.className = 'live-product-meta';
    const name = document.createElement('strong');
    name.textContent = product.name;
    meta.append(name);
    const priceText = money(product.prices && product.prices.price, product.prices && product.prices.currency_code, product.prices && product.prices.currency_minor_unit);
    if (priceText) {
      const price = document.createElement('span');
      price.className = 'live-product-price';
      price.textContent = priceText;
      meta.append(price);
    }
    card.append(image, meta);
    return card;
  };

  const apiRoot = document.documentElement.dataset.wcStoreApi;
  const wpApiLink = document.querySelector('link[rel="https://api.w.org/"]');
  const root = apiRoot || (wpApiLink ? new URL('wc/store/v1/', wpApiLink.href).href : '');
  if (!root) {
    showState('No published products in this preview.', 'This isolated static preview has no WooCommerce connection. When hosted on the connected WordPress site, the section can read the public Store API.');
    return;
  }

  const endpoint = new URL(root.replace(/\/$/, '') + '/products', window.location.href);
  endpoint.searchParams.set('per_page', '4');
  endpoint.searchParams.set('orderby', 'date');
  endpoint.searchParams.set('order', 'desc');
  fetch(endpoint, { headers: { Accept: 'application/json' }, credentials: 'omit' })
    .then((response) => {
      if (!response.ok) throw new Error('Product feed unavailable');
      return response.json();
    })
    .then((products) => {
      grid.replaceChildren();
      const cards = Array.isArray(products) ? products.map(productCard).filter(Boolean) : [];
      cards.forEach((card) => grid.append(card));
      if (!cards.length) {
        showState('No published products yet.', 'New arrivals will appear here when products are published in WooCommerce.');
      } else {
        state.hidden = true;
        grid.setAttribute('aria-busy', 'false');
      }
    })
    .catch(() => showState('Product catalog is not connected.', 'No products are shown because this preview could not read a WooCommerce product feed.'));
})();

