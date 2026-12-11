(function(){'use strict';var menuButton=document.querySelector('.menu-toggle');var menu=document.querySelector('#primary-navigation');if(menuButton&&menu){menuButton.addEventListener('click',function(){var open=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!open));menu.classList.toggle('is-open',!open)});menu.addEventListener('click',function(e){if(e.target.closest('a')){menuButton.setAttribute('aria-expanded','false');menu.classList.remove('is-open')}});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){menuButton.setAttribute('aria-expanded','false');menu.classList.remove('is-open');menuButton.focus()}})}var mainImage=document.querySelector('#demo-product-image');document.querySelectorAll('[data-gallery-src]').forEach(function(button){button.addEventListener('click',function(){if(!mainImage)return;mainImage.src=button.getAttribute('data-gallery-src');mainImage.alt=button.getAttribute('data-gallery-alt')||'Illustrative demo footwear';document.querySelectorAll('[data-gallery-src]').forEach(function(item){item.setAttribute('aria-pressed',String(item===button))})})});document.querySelectorAll('[data-size-option]').forEach(function(button){button.addEventListener('click',function(){document.querySelectorAll('[data-size-option]').forEach(function(item){item.setAttribute('aria-pressed',String(item===button))});var selected=document.querySelector('#selected-demo-size');if(selected)selected.textContent=button.textContent})})}());

(function(){
 'use strict';
 var grid=document.querySelector('.shoe-brand-products[data-product-grid]');
 if(!grid||grid.children.length)return;
 grid.classList.add('is-waterfall-preview');
 grid.setAttribute('aria-label','Editorial waterfall layout preview — not product listings');
 [252,344,212,292,376,234,314,264].forEach(function(height,index){
  var card=document.createElement('a');card.className='waterfall-slot waterfall-demo-link';
  var params=new URLSearchParams({source:location.pathname,sample:String(index+1)});
  card.href=new URL('../../../product-demo/index.html?'+params.toString(),location.href).href;
  card.addEventListener('click',function(){
   try{sessionStorage.setItem('demo-scroll:'+location.pathname,String(window.scrollY));}catch{}
  });
  card.title='View layout-only detail preview '+(index+1);
  card.setAttribute('aria-label','Design placeholder '+(index+1));
  var art=document.createElement('div');art.className='waterfall-slot-art';art.style.height=height+'px';
  var label=document.createElement('span');label.textContent='Image placeholder';art.append(label);
  var meta=document.createElement('div');meta.className='waterfall-slot-meta';
  var title=document.createElement('strong');title.textContent='Layout sample '+String(index+1).padStart(2,'0');
  var status=document.createElement('span');status.textContent='Not for sale';
  meta.append(title,status);card.append(art,meta);grid.append(card);
 });
 var state=grid.nextElementSibling;
 var pageUrl=new URL(location.href);
 var restore=Number(pageUrl.searchParams.get('restore-demo'));
 var returnCard=grid.children[restore-1];
 if(returnCard){
  pageUrl.searchParams.delete('restore-demo');
  history.replaceState(history.state,'',pageUrl);
  window.addEventListener('load',function(){
   var saved=null;
   try{saved=sessionStorage.getItem('demo-scroll:'+location.pathname);}catch{}
   if(saved!==null&&Number.isFinite(Number(saved))){
    window.scrollTo({top:Number(saved),behavior:'instant'});
   }else{
    returnCard.scrollIntoView({block:'center',behavior:'instant'});
   }
  },{once:true});
 }
 if(state&&state.classList.contains('catalog-state')){
  var note=document.createElement('p');
  note.textContent='These clickable waterfall cards open layout-only detail previews. They are not verified products and have no prices, stock or purchase options.';
  state.append(note);
 }
})();


/* Approved read-only product feed for secondary waterfall pages.
   Requires explicit Store API root AND explicit approved subtype taxonomy slug. */
(function(){
 'use strict';
 var grid=document.querySelector('.shoe-brand-products[data-product-grid]');
 if(!grid)return;
 var root=document.documentElement.dataset.wcStoreApi||'';
 var slug=grid.dataset.approvedCategorySlug||'';
 if(!root||!slug)return;
 var api=window.ULBStoreApi;
 if(!api||!api.ready)return;
 var token=slug.trim();
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(token))return;
 var state=grid.nextElementSibling;
 var clearPreview=function(){grid.replaceChildren();grid.classList.remove('is-waterfall-preview');grid.removeAttribute('aria-label');};
 var showError=function(message){if(state&&state.classList.contains('catalog-state')){state.style.display='block';var p=state.querySelector('p');if(p)p.textContent=message;}};
 var validImage=function(value){try{var u=new URL(value,location.href);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
 var fallback=function(){var box=document.createElement('div');box.className='waterfall-image-fallback';box.textContent='Image unavailable';return box;};
 api.get('products',{category:token,per_page:24,page:1}).then(function(result){
  var products=Array.isArray(result.data)?result.data:[];
  if(!products.length)return;
  clearPreview();
  var count=0;
  products.forEach(function(product){
   if(!product||!Number.isInteger(Number(product.id))||!product.name)return;
   var card=document.createElement('a');card.className='waterfall-live-product';
   card.href=new URL('../../../product/index.html?product_id='+encodeURIComponent(product.id),location.href).href;
   var imageWrap=document.createElement('div');imageWrap.className='waterfall-live-media';
   var first=Array.isArray(product.images)?product.images[0]:null;
   var url=first&&first.src?validImage(first.src):'';
   if(url){
    var img=document.createElement('img');img.src=url;img.alt=first.alt||product.name;
    img.loading='lazy';img.decoding='async';img.addEventListener('error',function(){imageWrap.replaceChildren(fallback());},{once:true});
    imageWrap.append(img);
   }else imageWrap.append(fallback());
   var info=document.createElement('div');info.className='waterfall-live-info';
   var name=document.createElement('strong');name.textContent=product.name;info.append(name);
   var prices=product.prices;
   if(prices&&prices.price!=null&&prices.currency_code){
    var digits=Number(prices.currency_minor_unit);
    var amount=Number(prices.price)/Math.pow(10,digits);
    if(Number.isInteger(digits)&&digits>=0&&digits<=6&&Number.isFinite(amount)){
     try{var price=document.createElement('span');price.textContent=new Intl.NumberFormat('en',{style:'currency',currency:prices.currency_code}).format(amount);info.append(price);}catch{}
    }
   }
   card.append(imageWrap,info);grid.append(card);count++;
  });
  if(!count){showError('No verified products are available for this category.');return;}
  if(state&&state.classList.contains('catalog-state'))state.style.display='none';
 }).catch(function(){showError('The approved catalog could not be loaded. No unverified products have been substituted.');});
})();
