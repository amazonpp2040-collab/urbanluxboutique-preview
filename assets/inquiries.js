(() => {
  'use strict';
  const number=(document.documentElement.dataset.whatsappNumber || '').replace(/\D/g,'');
  if (number.length<7 || number.length>15) return;
  document.querySelectorAll('[data-inquiry-actions]').forEach(actions=>{
    const open=actions.querySelector('[data-whatsapp-open]');
    const copy=actions.querySelector('[data-whatsapp-copy]');
    const feedback=document.querySelector('[data-contact-feedback]');
    if(open){
      const message=`Hello, I have a question about UrbanLuxBoutique. ${location.href}`;
      open.href=`https://wa.me/${number}?${new URLSearchParams({text:message})}`;
    }
    if(copy)copy.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(`+${number}`); if(feedback)feedback.textContent='Phone number copied.';}
      catch{if(feedback)feedback.textContent='Copy is unavailable in this browser.';}
    });
    actions.hidden=false;
  });
})();
