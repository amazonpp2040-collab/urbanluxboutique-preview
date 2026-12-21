let products=[],catalog=[],copy={},edits=[],privateView=Array.isArray(window.ULB_WOO)
const safe=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const plain=v=>{let t=document.createElement('textarea');t.innerHTML=v;return t.value}
const urls={Brand:'brand',Type:'category',Collection:'collection',Gender:'gender'}
const facets=(x,k)=>k==='Type'&&x.categories?.length?x.categories:k==='Color'&&x.colors?.length?x.colors:[x[k]].flat().filter(Boolean)
function link(k,v){return '<a href="#'+urls[k]+'/'+encodeURIComponent(plain(v))+'">'+v+'</a>'}
function frames(x){return x.images?Math.max(1,x.images.length):3}
function directory(k){return '<section class="container block catalog"><div class=breadcrumb><a href="#">Home</a>　/　<a href="#shop">Shop</a>　/　Directory</div><h2>'+({Brand:'Brands',Collection:'Collections',Type:'Categories'})[k]+'</h2><div class=directory>'+join(values(k).map(v=>'<div>'+link(k,v)+'<small>'+products.filter(x=>facets(x,k).includes(v)).length+' pieces　↗</small></div>'))+'</div></section>'}
async function boot(){
 const data=privateView?{items:window.ULB_WOO}:await fetch('catalog.json').then(r=>{if(!r.ok)throw Error();return r.json()})
 products=data.items.map(x=>{
  const item={...x}
  for(let k of ['name','Brand','Type','Collection','Color','Gender','sku','desc','review'])item[k]=safe(x[k])
  for(let k of ['Size','colors','categories'])item[k]=(x[k]||[]).map(safe)
  if(privateView)item.images=(x.images||[]).filter(v=>{try{return new URL(v,location.href).origin===location.origin}catch{return false}}).map(safe)
  return item
 })
 if(!products.length){app.textContent='No catalog entries available.';return}
 copy=data.copy||{}
 catalog=data.order?data.order.map(id=>products.find(x=>x.i===id)).filter(Boolean):products
 edits=privateView?values('Collection').slice(0,3):['Motion','Terrain','Court']
 document.body.classList.toggle('private',privateView)
 onhashchange=render;render()
 document.addEventListener('keydown',e=>{if(!document.querySelector('#big')||box.open)return;if(e.key==='ArrowRight')show(angle+1);if(e.key==='ArrowLeft')show(angle-1)})
}


let saved=JSON.parse(localStorage[privateView?'ulb26private':'ulb25']||'[]'),q,size,angle,p
const fields=['Brand','Collection','Type','Gender','Color','Size'],values=k=>[...new Set(products.flatMap(x=>facets(x,k)))].sort((a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})),join=a=>a.join('')
function modal(html,cls=''){box.className=cls;box.innerHTML='<button class=close aria-label=Close onclick="box.close()">×</button>'+html;box.showModal()}
box.onclick=e=>{if(e.target===box&&e.clientX<box.getBoundingClientRect().left)box.close()}
document.onclick=e=>{if(e.target.closest('a'))box.close()}
function searchBox(){modal('<h2>Search footwear</h2><form><input required placeholder="Name, brand, color or SKU"><button class=dark>Search →</button></form>');box.querySelector('form').onsubmit=e=>{e.preventDefault();box.close();location.hash='shop?q='+encodeURIComponent(box.querySelector('input').value.trim())}}
function heart(i){return saved.includes(i)?'♥':'♡'}
function save(i,b){saved=saved.includes(i)?saved.filter(v=>v!==i):[...saved,i];localStorage[privateView?'ulb26private':'ulb25']=JSON.stringify(saved);count.textContent=saved.length||'';b.textContent=heart(i);if(location.hash=='#saved')render()}
function row(title,list,url='#shop'){return '<section class="container block"><div class=line><h2>'+title+'</h2><a href="'+url+'">View all ↗</a></div>'+grid(list)+'</section>'}
function change(k,v){q.delete('page');if(v)q.set(k,v);else q.delete(k);location.hash='shop?'+q}
function show(a){angle=(a+frames(p))%frames(p);document.getElementById("position").textContent=(angle+1)+" / "+frames(p);document.querySelector('#big').innerHTML=photo(p,angle)+'<em>＋</em>';document.querySelectorAll('.gallery-thumb').forEach((b,i)=>{b.setAttribute('aria-pressed',angle==i);if(i===angle){let t=b.parentElement;t.scrollTop=b.offsetTop-t.offsetTop;t.scrollLeft=b.offsetLeft-t.offsetLeft}})}
function ask(channel){modal('<h2>'+channel+' Inquiry</h2><b>DEMO · NOT SENT</b><p>Please share pricing for '+(p.name.startsWith(p.Brand)?p.name:p.Brand+' '+p.name)+(p.Color?' in '+p.Color:'')+' ('+p.sku+'), '+(size?'EU '+size:'size undecided')+'.</p><button class=dark onclick="box.close()">Close preview</button>')}
function choose(b){size=b.textContent;document.querySelectorAll('.size-option').forEach(t=>t.setAttribute('aria-pressed',t===b))}
function render(){box.close();count.textContent=saved.length||'';let [route,params]=location.hash.slice(1).split('?');q=new URLSearchParams(params);let [kind,slug]=route.split('/'),key=Object.keys(urls).find(k=>urls[k]===kind);if(key&&slug){try{q.set(key,decodeURIComponent(slug))}catch{}route='shop'}p=/^item[0-9]+$/.test(route)?products.find(x=>x.i===Number(route.slice(4))):null;const dir=({brands:'Brand',collections:'Collection',categories:'Type',__proto__:null})[route];document.title=(dir||p?.name||q.get('q')||route||'Footwear')+' · UrbanLuxBoutique';app.innerHTML=dir?directory(dir):route.startsWith('item')&&p?detail():route=='shop'||route=='saved'?shop(route=='saved'):home();if(document.querySelector('.campaign'))slide(0);if(document.querySelector('#big')){show(0);let x;big.ontouchstart=e=>x=e.touches[0].clientX;big.ontouchend=e=>{let d=x-e.changedTouches[0].clientX;if(Math.abs(d)>35){if(e.cancelable)e.preventDefault();show(angle+Math.sign(d))}}}if(document.querySelector('#tags'))for(let [k,v] of q)if([...fields,'q'].includes(k)){let b=document.createElement('button');b.className='chip';b.textContent=v+' ×';b.onclick=()=>{q.delete(k,v);change('page','')};tags.append(b)}document.querySelectorAll('.catalog .styles a').forEach(a=>{const type=a.hash.startsWith('#category/')?decodeURIComponent(a.hash.slice(10)):null;a.classList.toggle('active',type?q.getAll('Type').includes(type):!q.has('Type'))})
;scrollTo({top:0,behavior:'instant'})}
function photo(x,a=0){
 if(x.images){let src=x.images[a]||x.images[0];return src?'<img class="photo actual" loading="lazy" alt="'+x.name+' · '+(a+1)+'" src="'+src+'">':'<span class="photo missing">Image pending</span>'}
 const old=!x.group, col=old?a:x.j%3, row=old?x.j%3:Math.floor(x.j/3)*2+Math.min(a,1)
 const src=old?(x.i<3?'a':'b'):'look'+x.group
 return `<span role="img" aria-label="${x.name} · ${x.Color} · view ${a+1}" class="photo" style="background-image:url(${src}.webp);background-size:300% ${old?300:400}%;background-position:${col*50}% ${row*100/(old?2:3)}%;${!old&&a===2?'transform:scale(1.65)':''}"></span>`
}
function menu(brands=false){
 const list=brands?['Brand','Collection','Type','Gender']:['Collection','Type','Brand','Gender']
 modal(`<div class="container mega"><div><b>Discover</b><a href="#shop">Shop all (${products.length})</a><a href="#shop?sort=Latest">New arrivals</a><a href="#saved">Saved pieces</a><a href="#brands">All brands ↗</a><a href="#collections">All collections ↗</a><a href="#categories">Categories ↗</a></div>${join(list.filter(k=>values(k).length).map(k=>`<div><b>${k}</b>${join(values(k).map(v=>link(k,v)))}</div>`))}<a class=promo href="#item${catalog[0].i}">${photo(catalog[0])}${catalog[0].name}　↗</a></div>`,'wide')
}
function quick(id){
 const x=products.find(v=>v.i===id)
 modal('<div class="quickrow"><div>'+photo(x)+'</div><div><b>'+link('Brand',x.Brand)+'</b><h2>'+x.name+'</h2><small>'+[x.Color,x.sku].filter(Boolean).join(' · ')+'</small><h3>Price on Request</h3><p>EU '+(x.Size.join('　')||'—')+'</p><a class="button dark" href="#item'+x.i+'">View details　↗</a></div></div>','quickbox')
}
function grid(items){return '<div class=product-grid>'+join(items.map(x=>`<article><a href="#item${x.i}"><div class=pic>${photo(x)}${photo(x,1)}${privateView?'<span class=badge>'+x.review+'</span>':x.i>=54?'<span class=badge>NEW</span>':''}</div><b>${x.Brand}</b><div class=name>${x.name}</div><small>${[x.Color,x.sku].filter(Boolean).join('　·　')}</small><div class=price>Price on Request</div></a><button class=quick onclick="quick(${x.i})">Quick view　＋</button><button aria-label="Save ${x.name}" onclick="save(${x.i},this)">${heart(x.i)}</button></article>`))+'</div>'}
function home(){return `<section class="campaign s0"><div class=container><b></b><h1></h1><a class=button>Shop collection　 ↗</a><div class=slides>${join(edits.map((v,i)=>'<button aria-label="'+v+'" onclick="slide('+i+')"></button>'))}</div></div></section>
<section class="container brands">${join(values('Brand').map(v=>link('Brand',v)))}</section>
${row('The shortlist',catalog.slice(0,4))}
<section class="container block"><div class=line><h2>Popular collections</h2><button onclick="location.hash='collections'">All collections ↗</button></div><div class=edits>${join(edits.map((v,i)=>`<a href="#collection/${encodeURIComponent(plain(v))}"><span>0${i+1} / 03</span><strong>${v} ↗</strong></a>`))}</div></section>
${row('New arrivals',products.slice(-4).reverse(),'#shop?sort=Latest')}
<section class="container block"><h2><a href="#categories">Browse by style ↗</a></h2><div class=styles>${join(values('Type').map(v=>link('Type',v)))}</div></section>`}
function slide(i){let c=document.querySelector('.campaign'),v=edits[i];c.className='campaign s'+i;c.querySelector('b').textContent='THE '+plain(v).toUpperCase()+' EDIT     /     0'+(i+1);c.querySelector('h1').innerHTML=['In Full<br>Stride','Higher<br>Ground','Court<br>Classics'][i];c.querySelector('a').href='#collection/'+encodeURIComponent(plain(v))}
function matches(params){return catalog.filter(x=>fields.every(k=>!params.has(k)||params.getAll(k).some(v=>facets(x,k).map(plain).includes(v)))&&[x.name,x.Color,x.Brand,x.sku,x.Type,x.Collection,x.desc].map(plain).join(' ').toLowerCase().includes((params.get('q')||'').toLowerCase()))}
function filters(){
 const draft=new URLSearchParams(q);draft.delete('page')
 modal('<h2>Filters</h2>'+join(['Type','Size','Brand','Collection','Color','Gender'].filter(k=>values(k).length).map(k=>`<details open><summary>${k}</summary>${join(values(k).map(v=>`<button class="chip ${q.getAll(k).includes(plain(v))?'on':''}" data-k="${k}">${v}</button>`))}</details>`))+'<div class=apply><button id=reset>Clear all</button><button class=dark id=apply></button></div>','drawer')
 const update=()=>{apply.textContent='Show '+matches(draft).length+' results'}
 box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{let k=b.dataset.k,v=b.textContent;if(b.classList.toggle('on'))draft.append(k,v);else draft.delete(k,v);update()})
 reset.onclick=()=>{fields.forEach(k=>draft.delete(k));draft.delete('q');box.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));update()}
 apply.onclick=()=>{box.close();location.hash='shop?'+draft};update()
}
function shop(fav){
 let items=fav?products.filter(x=>saved.includes(x.i)):matches(q),sort=q.get('sort'),page=Math.max(1,Math.min(Math.ceil(items.length/12),Math.floor(Number(q.get('page')))||1))
 if(sort==='Latest')items.sort((a,b)=>(b.created||b.i)-(a.created||a.i))
 if(sort==='Name')items.sort((a,b)=>a.name.localeCompare(b.name))
 let pages=Math.ceil(items.length/12),title=fav?'Saved pieces':sort==='Latest'?'New arrivals':q.has('q')?'Results for “'+safe(q.get('q'))+'”':safe(['Brand','Collection','Type','Gender'].map(k=>q.getAll(k)).find(a=>a.length===1)?.[0]||'All footwear')
 return `<section class="container block catalog"><div class=breadcrumb><a href="#">Home</a>　/　<a href="#shop">Shop</a>　/　<a href="#brands">Brands</a>　/　<a href="#collections">Collections</a></div><h2>${title} <small>(${items.length})</small></h2>${fav?'':`<div class=styles><a href="#shop">All</a>${join(values('Type').map(v=>link('Type',v)))}</div><div class="line bar"><button onclick="filters()">☷　Filters ${fields.reduce((n,k)=>n+q.getAll(k).length,0)||""}</button><a href="#shop">Clear all</a><span class=resultCount>${items.length} pieces</span><select aria-label=Sort onchange="change('sort',this.value)">${join(['Featured','Latest','Name'].map(v=>'<option '+(sort==v?'selected':'')+'>'+v+'</option>'))}</select></div><div id=tags></div>`}${items.length?grid(fav?items:items.slice((page-1)*12,page*12)):'<p>No matching pieces. <a href="#shop">Browse all footwear →</a></p>'}${!fav&&pages>1?'<center>'+join(Array.from({length:pages},(_,j)=>`<button class="chip ${page==j+1?'on':''}" onclick="change('page',${j+1})">${j+1}</button>`))+'</center>':''}</section>`
}
function detail(){
 size=null
 const related=catalog.filter(x=>x.i!==p.i).sort((a,b)=>score(b)-score(a)).slice(0,4)
 function score(x){return 4*(x.Type===p.Type)+2*(x.Collection===p.Collection)+(x.Brand===p.Brand)}
 return `<div class=container><div class=breadcrumb><a href="#">Home</a>　/　<a href="#shop">Shop</a>　/　${link('Type',p.Type)}　/　${p.name}</div><div class=product-layout>
 <div class=gallery><div class=gallery-thumbs>${join(Array.from({length:frames(p)},(_,a)=>`<button class=gallery-thumb aria-label="View ${a+1}" onclick="show(${a})">${photo(p,a)}</button>`))}</div><div class=stage><button id=big onclick="modal(photo(p,angle),'zoom')"></button><div class=arrows><button aria-label=Previous onclick="show(angle-1)">←</button><span id=position></span><button aria-label=Next onclick="show(angle+1)">→</button></div></div></div>
 <div class=product-info><div class=line><b>${link('Brand',p.Brand)}</b><button class=save aria-label=Save onclick="save(${p.i},this)">${heart(p.i)}</button></div><h1>${p.name}</h1><small>${[p.Color,p.Gender,p.sku].filter(Boolean).join('　 /　')}</small><h3>Price on Request</h3>
 <div class=line><b>Select size · EU</b><button onclick="info()">Size guide ↗</button></div><div class=size-options>${join(p.Size.map(s=>`<button class=size-option onclick="choose(this)">${s}</button>`))}</div>
 <div class=actions><button class=dark onclick="ask('WhatsApp')">WhatsApp Inquiry　↗</button><button class=dark onclick="ask('Email')">Email Inquiry　↗</button></div><small>Demo only · No message will be sent</small>
 <details open><summary>Description</summary><p>${privateView?p.desc:p.desc[0].toUpperCase()+p.desc.slice(1)+" from the "+p.Collection+" collection. "+copy[p.Type]}</p></details>
 <details><summary>Fit & care</summary>EU sizing. Use a soft, dry brush and store away from direct heat.</details><details><summary>Collection</summary>Explore ${link('Collection',p.Collection)} ↗</details></div></div></div>${row('You may also like',related,'#shop?Type='+encodeURIComponent(p.Type))}`
}


function info(){modal('<h2>EU size guide</h2><p>Measure from heel to longest toe. Approximate foot lengths for this demo collection.</p><p>EU 36 · 23 cm<br>EU 38 · 24 cm<br>EU 40 · 25.5 cm<br>EU 42 · 27 cm<br>EU 44 · 28 cm</p>')}
boot().catch(e=>{console.error(e);app.textContent='Catalog unavailable. Please reload.'})
