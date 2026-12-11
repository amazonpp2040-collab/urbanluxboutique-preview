(() => {
  'use strict';

  const explicit = document.documentElement.dataset.wcStoreApi || '';
  const discovery = document.querySelector('link[rel="https://api.w.org/"]')?.href || '';
  let root = explicit.trim();
  if (!root && discovery) root = new URL('wc/store/v1/', discovery).href;
  root = root ? root.replace(/\/+$/, '') + '/' : '';

  const endpoint = (resource, params={}) => {
    if (!root) throw new Error('Catalog is not connected');
    if (!/^products(?:\/categories|\/[1-9]\d*)?$/.test(resource)) throw new Error('Unsupported catalog resource');
    const url = new URL(resource, root);
    for (const [key,value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key,String(value));
    }
    return url;
  };

  const get = async (resource, params={}) => {
    const response = await fetch(endpoint(resource,params), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      cache: 'no-store'
    });
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    const pagination = name => {
      const value = response.headers.get(name);
      return value !== null && /^\d+$/.test(value) ? Number(value) : null;
    };
    return { data: await response.json(), total: pagination('X-WP-Total'), totalPages: pagination('X-WP-TotalPages') };
  };

  const string = value => typeof value === 'string' && value.trim() ? value.trim() : null;
  const array = value => Array.isArray(value) ? value.filter(item => item && typeof item === 'object') : [];
  const publicUrl = value => {
    if (!string(value)) return null;
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
    } catch { return null; }
  };
  const normalize = product => {
    if (!Number.isSafeInteger(product?.id) || product.id <= 0 || !string(product.name)) return null;
    const prices = product.prices;
    const digits = prices?.currency_minor_unit;
    const minor = prices?.price;
    const price = typeof minor === 'string' && /^\d+$/.test(minor) && Number.isSafeInteger(Number(minor))
      && Number.isInteger(digits) && digits >= 0 && digits <= 6 ? Number(minor) / 10 ** digits : null;
    return {
      id: product.id, name: string(product.name), slug: string(product.slug), sku: string(product.sku),
      price, currency: string(prices?.currency_code),
      images: array(product.images).map(image => ({ src: publicUrl(image.src), alt: string(image.alt) })).filter(image => image.src),
      categories: array(product.categories).filter(category => string(category.name)),
      attributes: array(product.attributes).filter(attribute => string(attribute.name)),
      permalink: publicUrl(product.permalink),
      availability: typeof product.is_in_stock === 'boolean' ? product.is_in_stock : null,
      brands: array(product.brands).filter(brand => string(brand.name)),
      description: string(product.description) || string(product.short_description),
    };
  };
  const formatPrice = ({price,currency}) => {
    if (price === null || !currency) return '';
    try { return new Intl.NumberFormat('en', {style:'currency',currency}).format(price); }
    catch { return ''; }
  };
  window.ULBStoreApi = Object.freeze({ ready: Boolean(root), root, endpoint, get, normalize, formatPrice });
})();
