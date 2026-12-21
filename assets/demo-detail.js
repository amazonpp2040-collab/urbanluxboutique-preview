(function(){
 'use strict';
 var back=document.querySelector('[data-demo-back]');
 if(!back)return;
 var params=new URLSearchParams(location.search);
 var sample=Number(params.get('sample'));
 var source=params.get('source')||'';
 var base=new URL('../',location.href);
 var relative=source.startsWith(base.pathname)?source.slice(base.pathname.length):'';
 var allowed=/^categories\/[a-z0-9-]+\/[a-z0-9-]+\/(?:index\.html)?$/.test(relative);
 if(Number.isInteger(sample)&&sample>=1&&sample<=8&&allowed){
  var category=new URL(relative,base);
  category.searchParams.set('restore-demo',String(sample));
  back.href=category.href;
  back.textContent='← Back to category';
 }

 const open = document.querySelector('[data-gallery-open]');
 const main = open.querySelector('img');
 const dialog = document.querySelector('.gallery-dialog');
 const enlarged = dialog.querySelector('img');

 function showImageState(img, failed) {
  img.hidden = failed;
  img.nextElementSibling.hidden = !failed;
  if (img === main) open.setAttribute('aria-disabled', String(failed));
 }

 document.querySelectorAll('.gallery img, .gallery-dialog img').forEach(img => {
  img.addEventListener('error', () => showImageState(img, true));
  img.addEventListener('load', () => showImageState(img, false));
  if (img.hasAttribute('src') && img.complete && !img.naturalWidth) showImageState(img, true);
 });

 open.addEventListener('click', () => {
  if (!main.complete || !main.naturalWidth) return;
  showImageState(enlarged, false);
  enlarged.alt = main.alt;
  enlarged.src = main.currentSrc;
  dialog.showModal();
 });
 dialog.querySelector('[data-gallery-close]').addEventListener('click', () => dialog.close());
 dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
 });
})();
