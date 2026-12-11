(function(){
 'use strict';
 var title=document.querySelector('[data-demo-title]');
 var back=document.querySelector('[data-demo-back]');
 if(!title||!back)return;
 var params=new URLSearchParams(location.search);
 var sample=Number(params.get('sample'));
 var source=params.get('source')||'';
 var allowed=/^\\/urbanluxboutique-preview\\/categories\\/[a-z0-9-]+\\/[a-z0-9-]+\\/$/.test(source);
 if(Number.isInteger(sample)&&sample>=1&&sample<=8&&allowed){
  title.textContent='Layout sample '+String(sample).padStart(2,'0');
  back.href=source;
  back.textContent='← Back to category';
 }
})();
