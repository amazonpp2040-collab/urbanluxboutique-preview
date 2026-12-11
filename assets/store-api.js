(() => {
  'use strict';

  const explicit = document.documentElement.dataset.wcStoreApi || '';
  const discovery = document.querySelector('link[rel="https://api.w.org/"]')?.href || '';
  let root = explicit.trim();
  if (!root && discovery) root = new URL('wc/store/v1/', discovery).href;
  root = root ? root.replace(/\/+$/, '') + '/' : '';

  const endpoint = (resource, params={}) => {
    if (!root) throw new Error('Catalog is not connected');
    const url = new URL(resource.replace(/^\/+/, ''), root);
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
    return { data: await response.json(), total: Number(response.headers.get('X-WP-Total') || 0) };
  };

  window.ULBStoreApi = Object.freeze({ ready: Boolean(root), root, endpoint, get });
})();
