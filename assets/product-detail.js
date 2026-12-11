(() => {
  'use strict';
  const page = document.querySelector('[data-product-detail]');
  if (!page) return;
  const api = window.ULBStoreApi;
  const state = page.querySelector('[data-product-state]');
  const id = new URLSearchParams(location.search).get('product_id');
  const showError = (message) => { state.hidden=false; state.textContent=message; };
  if (!/^[1-9]\d*$/.test(id || '') || !Number.isSafeInteger(Number(id))) { showError('Choose a published catalog item from Shop to view its details.'); return; }
  if (!api?.ready) { showError('Product details are unavailable because the approved catalog connection is not configured.'); return; }

  const name=page.querySelector('[data-product-name]');
  const breadcrumb=document.querySelector('[data-product-breadcrumb]');
  const sku=page.querySelector('[data-product-sku]');
  const price=page.querySelector('[data-product-price]');
  const description=page.querySelector('[data-product-description]');
  const imageBox=page.querySelector('[data-product-image]');
  const thumbs=page.querySelector('[data-product-thumbs]');
  const number=(document.documentElement.dataset.whatsappNumber || '').replace(/\D/g,'');
  const actions=page.querySelector('[data-inquiry-actions]');

  const dialog = document.querySelector('.gallery-dialog');
  const zoomImage = dialog.querySelector('img');
  const fallback = () => {
    const label = document.createElement('span');
    label.className = 'image-fallback';
    label.textContent = 'Image unavailable';
    return label;
  };
  const watchImage = img => img.addEventListener('error', () => img.replaceWith(fallback()), {once:true});
  zoomImage.addEventListener('error', () => {
    zoomImage.hidden = true;
    zoomImage.nextElementSibling.hidden = false;
  });
  imageBox.addEventListener('click', () => {
    const image = imageBox.querySelector('img');
    if (!image?.naturalWidth) return;
    zoomImage.hidden = false;
    zoomImage.nextElementSibling.hidden = true;
    zoomImage.alt = image.alt;
    zoomImage.src = image.currentSrc;
    dialog.showModal();
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  const setImage=(image,button=null)=>{
    imageBox.replaceChildren();
    const img=document.createElement('img');
    watchImage(img);
    if (button && button !== thumbs.firstElementChild) img.decoding = 'async';
    img.src=image.src;
    img.alt=image.alt || name.textContent;
    img.loading='eager';
    imageBox.append(img);
    thumbs.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  };
  api.get(`products/${id}`).then(({data})=>{
    const product = api.normalize(data);
    if (!product || product.id!==Number(id)) throw new Error('Product identity mismatch');
    name.textContent=product.name || 'Product';
    breadcrumb.textContent=product.name || 'Product';
    sku.textContent=product.sku ? `SKU: ${product.sku}` : '';
    price.textContent=api.formatPrice(product);
    const raw=product.description || '';
    const parsed=new DOMParser().parseFromString(raw,'text/html');
    description.textContent=parsed.body.textContent.trim();
    const images=product.images;
    const facts = page.querySelector('[data-product-facts]');
    const appendFact = (label, value) => {
      if (!value) return;
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      facts.append(term, detail);
      facts.hidden = false;
    };
    appendFact('Brand', product.brands.map(item => item.name).join(', '));
    appendFact('Categories', product.categories.map(item => item.name).join(', '));
    for (const attribute of product.attributes) {
      const terms = Array.isArray(attribute.terms) ? attribute.terms.map(term => term?.name).filter(Boolean) : [];
      appendFact(attribute.name, terms.join(', '));
    }
    if (product.availability !== null) appendFact('Availability', product.availability ? 'In stock' : 'Out of stock');
    if (images.length) {
      setImage(images[0]);
      images.forEach((image,index)=>{
        const button=document.createElement('button');
        button.className='gallery-thumb';
        button.type='button';
        button.setAttribute('aria-label',`Show product image ${index+1}`);
        button.setAttribute('aria-pressed',String(index===0));
        const thumb=document.createElement('img');
        watchImage(thumb);
        thumb.src=image.src;
        thumb.alt='';
        thumb.loading='lazy';
        thumb.decoding='async';
        button.append(thumb);
        button.addEventListener('click',()=>setImage(image,button));
        thumbs.append(button);
      });
    } else {
      imageBox.append(fallback());
      imageBox.disabled = true;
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
