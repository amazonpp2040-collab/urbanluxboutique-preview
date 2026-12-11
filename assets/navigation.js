(function(){'use strict';var menuButton=document.querySelector('.menu-toggle');var menu=document.querySelector('#primary-navigation');if(menuButton&&menu){menuButton.addEventListener('click',function(){var open=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!open));menu.classList.toggle('is-open',!open)});menu.addEventListener('click',function(e){if(e.target.closest('a')){menuButton.setAttribute('aria-expanded','false');menu.classList.remove('is-open')}});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){menuButton.setAttribute('aria-expanded','false');menu.classList.remove('is-open');menuButton.focus()}})}var mainImage=document.querySelector('#demo-product-image');document.querySelectorAll('[data-gallery-src]').forEach(function(button){button.addEventListener('click',function(){if(!mainImage)return;mainImage.src=button.getAttribute('data-gallery-src');mainImage.alt=button.getAttribute('data-gallery-alt')||'Illustrative demo footwear';document.querySelectorAll('[data-gallery-src]').forEach(function(item){item.setAttribute('aria-pressed',String(item===button))})})});document.querySelectorAll('[data-size-option]').forEach(function(button){button.addEventListener('click',function(){document.querySelectorAll('[data-size-option]').forEach(function(item){item.setAttribute('aria-pressed',String(item===button))});var selected=document.querySelector('#selected-demo-size');if(selected)selected.textContent=button.textContent})})}());

(function(){
 'use strict';
 var grid=document.querySelector('.shoe-brand-products[data-product-grid]');
 if(!grid||grid.children.length)return;
 grid.classList.add('is-waterfall-preview');
 grid.setAttribute('aria-label','Editorial waterfall layout preview — not product listings');
 [252,344,212,292,376,234,314,264].forEach(function(height,index){
  var card=document.createElement('div');card.className='waterfall-slot';
  card.setAttribute('aria-label','Design placeholder '+(index+1));
  var art=document.createElement('div');art.className='waterfall-slot-art';art.style.height=height+'px';
  var label=document.createElement('span');label.textContent='Image placeholder';art.append(label);
  var meta=document.createElement('div');meta.className='waterfall-slot-meta';
  var title=document.createElement('strong');title.textContent='Layout sample '+String(index+1).padStart(2,'0');
  var status=document.createElement('span');status.textContent='Not for sale';
  meta.append(title,status);card.append(art,meta);grid.append(card);
 });
 var state=grid.nextElementSibling;
 if(state&&state.classList.contains('catalog-state')){
  var note=document.createElement('p');
  note.textContent='The waterfall cards above are design placeholders only. They are not verified products and have no prices, stock or purchase links.';
  state.append(note);
 }
})();
