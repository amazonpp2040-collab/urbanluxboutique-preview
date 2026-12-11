(() => {
  'use strict';
  const page = document.querySelector('[data-product-detail]');
  if (!page) return;
  const api = window.ULBStoreApi;
  const state = page.querySelector('[data-product-state]');
  const id = new URLSearchParams(location.search).get('product_id');
  const showError = (message) => { state.hidden=false; state.textContent=message; };
  if (!id || !/^\d+$/.test(id)) { showError('Choose a published catalog item from Shop to view its details.'); return; }
  if (!api?.ready) { showError('Product details are unavailable because the approved catalog connection is not configured.'); return; }

  const name=page.querySelector('[data-product-name]');
  const breadcrumb=page.querySelector('[data-product-breadcrumb]');
  const sku=page.querySelector('[data-product-sku]');
  const price=page.querySelector('[data-product-price]');
  const description=page.querySelector('[data-product-description]');
  const imageBox=page.querySelector('[data-product-image]');
  const thumbs=page.querySelector('[data-product-thumbs]');
  const number=(document.documentElement.dataset.whatsappNumber || '').replace(/\D/g,'');
  const actions=page.querySelector('[data-inquiry-actions]');

  const money = (prices) => {
    if (!prices || prices.price == null || !prices.currency_code) return '';
    const digits=Number(prices.currency_minor_unit);
    const amount=Number(prices.price)/(10**digits);
    if (!Number.isFinite(amount) || !Number.isInteger(digits) || digits<0 || digits>6) return '';
    try{return new Intl.NumberFormat('en',{style:'currency',currency:prices.currency_code}).format(amount)}catch{return '';}
  };
  const setImage=(image,button=null)=>{
    imageBox.replaceChildren();
    const img=document.createElement('img');
    const safeImageUrl=new URL(image.src,location.href);
    if(!['https:','http:'].includes(safeImageUrl.protocol))return;
    img.src=safeImageUrl.href;
    img.alt=image.alt || name.textContent;
    img.loading='eager';
    imageBox.append(img);
    thumbs.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  };
  api.get(`products/${id}`).then(({data:product})=>{
    if (!product || Number(product.id)!==Number(id)) throw new Error('Product identity mismatch');
    name.textContent=product.name || 'Product';
    breadcrumb.textContent=product.name || 'Product';
    sku.textContent=product.sku ? `SKU: ${product.sku}` : '';
    price.textContent=money(product.prices) || 'Price information unavailable';
    const raw=product.short_description || product.description || '';
    const parsed=new DOMParser().parseFromString(raw,'text/html');
    description.textContent=parsed.body.textContent.trim();
    const images=Array.isArray(product.images)?product.images.filter(image=>{
      if(!image?.src)return false;
      try{return ['https:','http:'].includes(new URL(image.src,location.href).protocol)}catch{return false;}
    }):[];
    if (images.length) {
      setImage(images[0]);
      images.forEach((image,index)=>{
        const button=document.createElement('button');
        button.type='button';
        button.setAttribute('aria-label',`Show product image ${index+1}`);
        button.setAttribute('aria-pressed',String(index===0));
        const thumb=document.createElement('img'); thumb.src=new URL(image.src,location.href).href; thumb.alt=''; thumb.loading='lazy'; button.append(thumb);
        button.addEventListener('click',()=>setImage(image,button));
        thumbs.append(button);
      });
    }
    if (number.length>=7 && number.length<=15 && actions) {
      actions.hidden=false;
      const message=`Hello, I have a question about ${product.name}. ${location.href}`;
      page.querySelector('[data-whatsapp-open]').href=`https://wa.me/${number}?${new URLSearchParams({text:message})}`;
      page.querySelector('[data-whatsapp-copy]').addEventListener('click',async()=>{
        try { await navigator.clipboard.writeText(`+${number}`); page.querySelector('.inquiry-note').textContent='Phone number copied.'; }
        catch { page.querySelector('.inquiry-note').textContent='Copy is unavailable in this browser.'; }
      });
    }
    state.hidden=true;
  }).catch(()=>showError('This published product could not be loaded. No placeholder item is shown.'));
})();
