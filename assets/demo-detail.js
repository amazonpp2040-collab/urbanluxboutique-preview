(function(){
 'use strict';
 var title=document.querySelector('[data-demo-title]');
 var back=document.querySelector('[data-demo-back]');
 if(!back)return;
 var params=new URLSearchParams(location.search);
 var sample=Number(params.get('sample'));
 var source=params.get('source')||'';
 var parts=source.split('/').filter(Boolean);
 var allowed=parts.length===4&&parts[0]==='urbanluxboutique-preview'&&parts[1]==='categories'&&parts.slice(2).every(function(p){return /^[a-z0-9-]+$/.test(p);})&&source.endsWith('/');
 if(Number.isInteger(sample)&&sample>=1&&sample<=8&&allowed){
  if(title)title.textContent='Layout sample '+String(sample).padStart(2,'0');
  back.href=source;
  back.textContent='← Back to category';
 }
})();
