import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const pageNames = ['Home','Shop','Collections','Watches','Bags','Shoes','Nike','Adidas','Jordan','Dior','Clothing','Sunglasses','Belts','Jewelry','Accessories','Product detail','About','Contact','FAQ','Privacy Policy','Terms','Store policies'];
const categories = [
  ['watches','Watches'],['bags','Bags'],['shoes','Shoes'],['clothing','Clothing'],
  ['sunglasses','Sunglasses'],['belts','Belts'],['jewelry','Jewelry'],['accessories','Accessories']
];

function shell(prefix, active='') {
  const links = [
    ['Shop',`${prefix}shop/index.html`,'shop'],['New arrivals',`${prefix}shop/index.html#new-arrivals`,'arrivals'],
    ['Categories',`${prefix}index.html#departments-title`,'categories'],['Collections',`${prefix}collections/index.html`,'collections'],
    ['About',`${prefix}about/index.html`,'about'],['Contact',`${prefix}contact/index.html`,'contact']
  ];
  const nav = links.map(([label,href,key])=>`<li><a href="${href}"${active===key?' aria-current="page"':''}>${label}</a></li>`).join('');
  const footerExplore = [
    ['Home',`${prefix}index.html`],['Shop',`${prefix}shop/index.html`],['Collections',`${prefix}collections/index.html`],
    ['Categories',`${prefix}index.html#departments-title`],['About',`${prefix}about/index.html`],['Contact',`${prefix}contact/index.html`]
  ].map(([label,href])=>`<li><a href="${href}">${label}</a></li>`).join('');
  const footerInfo = [
    ['FAQ',`${prefix}faq/index.html`],['Privacy Policy',`${prefix}privacy/index.html`],
    ['Terms',`${prefix}terms/index.html`],['Shipping & Returns',`${prefix}policy/index.html`]
  ].map(([label,href])=>`<li><a href="${href}">${label}</a></li>`).join('');
  return {
    header:`<a class="skip-link" href="#main-content">Skip to content</a><header class="site-header"><div class="container header-inner"><a class="brand" href="${prefix}index.html" aria-label="UrbanLuxBoutique home"><span class="brand-mark" aria-hidden="true">U</span><span class="brand-name">URBANLUXBOUTIQUE</span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation"><span>Menu</span><span aria-hidden="true">☰</span></button><div class="nav-wrap" id="primary-navigation"><nav class="primary-nav" aria-label="Primary"><ul>${nav}</ul></nav></div></div></header>`,
    footer:`<footer class="footer"><div class="container"><div class="footer-grid"><section><p class="footer-title">URBANLUXBOUTIQUE</p><p>Fashion, footwear and lifestyle—brought together for personal style.</p><p class="preview-note">Preview pages do not represent live products, prices or inventory.</p></section><section><p class="footer-title">Explore</p><nav class="footer-nav" aria-label="Footer"><ul>${footerExplore}</ul></nav></section><section><p class="footer-title">Information</p><nav class="footer-nav" aria-label="Information"><ul>${footerInfo}</ul></nav></section></div><div class="footer-bottom"><span>© 2026 UrbanLuxBoutique</span><span>Product availability is shown only from the connected catalog.</span></div></div></footer>`
  };
}

function doc({title,description,body,prefix='../',active='',scripts=[],extraHead='',robots='noindex,nofollow'}) {
  const {header,footer}=shell(prefix,active);
  const scriptTags=['assets/navigation.js','assets/store-api.js',...scripts].map(src=>`<script src="${prefix}${src}" defer></script>`).join('');
  return `<!doctype html>
<html lang="en" data-wc-store-api="" data-catalog-base="" data-whatsapp-number="">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="${robots}"><meta name="description" content="${description}"><title>${title} — UrbanLuxBoutique</title><link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${prefix}assets/urbanlux.css"><link rel="stylesheet" href="${prefix}assets/department-grid-20261210.css"><link rel="stylesheet" href="${prefix}assets/site-pages.css">${extraHead}</head>
<body>${header}<main id="main-content">${body}</main>${footer}${scriptTags}</body></html>`;
}

function categoryBody(slug,name,index) {
  return `<section class="page-hero"><div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <a href="../../index.html#departments-title">Categories</a> / <span>${name}</span></nav><p class="eyebrow">Department ${String(index).padStart(2,'0')} / 08</p><h1 class="page-title">${name}</h1><p>Browse ${name.toLowerCase()} from the published catalog. Product information appears only when connected to the approved WooCommerce feed.</p></div></section><section class="section"><div class="container" data-catalog-page="category" data-category-slug="${slug}"><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search ${name.toLowerCase()}"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published ${name.toLowerCase()} listings will appear here after an approved WooCommerce catalog connection is configured.</p></div></div></section><section class="section section-muted"><div class="container"><h2>Explore all departments</h2><div class="department-grid">${categories.map(([s,n],i)=>`<a class="department-card" href="../${s}/index.html"${s===slug?' aria-current="page"':''}><span class="department-number">${String(i+1).padStart(2,'0')}</span><strong>${n}</strong><span class="department-link">Explore category ↗</span></a>`).join('')}</div></div></section>`;
}




const clothingTypes=[
 {slug:'tops',name:'Tops',copy:'Explore versatile tops and easy layering silhouettes.'},
 {slug:'outerwear',name:'Outerwear',copy:'Explore jackets and outer layers for everyday styling.'},
 {slug:'bottoms',name:'Bottoms',copy:'Explore trousers, skirts and relaxed everyday fits.'},
 {slug:'sets',name:'Sets',copy:'Explore coordinated outfits and matching separates.'}
];
function clothingLinks(prefix='',current=''){
 return `<div class="shoe-subcategory-grid">${clothingTypes.map(({slug,name},i)=>`<a class="shoe-category-card" href="${prefix}${slug}/"${slug===current?' aria-current="page"':''}><span class="department-number">0${i+1}</span><span class="shoe-category-mark" aria-hidden="true">${name[0]}</span><strong>${name}</strong><span class="department-link">Explore ${name} ↗</span></a>`).join('')}</div>`;
}
function clothingGraphic(name){return `<div class="clothing-hero-graphic" aria-hidden="true"><div class="clothing-frame"><span>${name.toUpperCase()}</span></div><small>URBANLUXBOUTIQUE / CLOTHING</small></div>`;}
function clothingLandingBody(){
 return `<section class="shoe-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <span>Clothing</span></nav><p class="eyebrow">Department 04 / 08</p><h1 class="page-title">Wear your point of view.</h1><p>Discover the Clothing edit by fit, layer and everyday purpose.</p><a class="button button-red" href="#clothing-types">Explore clothing</a></div><div class="shoe-hero-art">${clothingGraphic('Clothing')}</div></div></section><section class="section shoe-intro"><div class="container shoe-intro-inner"><p class="eyebrow">The clothing edit</p><h2>Style starts with you.</h2><p>Explore four editorial clothing groups. These are layout previews, not verified product listings.</p></div></section><section class="section section-muted" id="clothing-types"><div class="container"><h2>Explore clothing by type.</h2>${clothingLinks()}</div></section><section class="section" id="clothing-catalog"><div class="container" data-catalog-page="category" data-category-slug="clothing"><div class="section-heading"><div><p class="eyebrow">Published catalog</p><h2>Clothing available to explore.</h2></div></div><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search clothing"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published clothing listings will appear only after an approved read-only catalog connection. No products, prices, stock or ratings are invented.</p></div></div></section>`;
}
function clothingTypeBody({slug,name,copy}){
 return `<section class="shoe-hero shoe-brand-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../../index.html">Home</a> / <a href="../">Clothing</a> / <span aria-current="page">${name}</span></nav><h1 class="page-title">${name}</h1><p>${copy}</p><a class="button button-red" href="../">← Back to Clothing</a></div><div class="shoe-hero-art">${clothingGraphic(name)}</div></div></section><section class="section"><div class="container"><p class="eyebrow">Clothing styles</p><h2>${name} edit</h2><p>${copy} Availability has not been established for this preview.</p></div></section><section class="section section-muted"><div class="container"><h2>${name} catalog</h2><div class="shoe-brand-products" data-product-grid></div><div class="catalog-state" role="status"><h3>No verified ${name.toLowerCase()} products to display.</h3><p>Products will appear only after approved catalog taxonomy and listings are connected.</p></div></div></section><section class="section"><div class="container"><h2>Explore other clothing types</h2>${clothingLinks('../',slug)}</div></section>`;
}
function clothingHead(prefix){return `<link rel="stylesheet" href="${prefix}assets/shoes-category.css?v=brands-v2"><link rel="stylesheet" href="${prefix}assets/clothing-category.css?v=clothing-v1">`;}

const sunglassesTypes=[
 {slug:'aviator',name:'Aviator',copy:'Explore classic teardrop-shaped sunglass silhouettes.'},
 {slug:'square',name:'Square',copy:'Explore angular frames and clean geometric lines.'},
 {slug:'round',name:'Round',copy:'Explore circular frames and soft vintage-inspired shapes.'},
 {slug:'cat-eye',name:'Cat-eye',copy:'Explore lifted corners and expressive frame shapes.'}
];
function sunglassesLinks(prefix='',current=''){
 return `<div class="shoe-subcategory-grid">${sunglassesTypes.map(({slug,name},i)=>`<a class="shoe-category-card" href="${prefix}${slug}/"${slug===current?' aria-current="page"':''}><span class="department-number">0${i+1}</span><span class="shoe-category-mark" aria-hidden="true">${name[0]}</span><strong>${name}</strong><span class="department-link">Explore ${name} ↗</span></a>`).join('')}</div>`;
}
function sunglassesGraphic(name){return `<div class="sunglasses-hero-graphic" aria-hidden="true"><div class="sunglasses-frame"><span>${name.toUpperCase()}</span></div><small>URBANLUXBOUTIQUE / SUNGLASSES</small></div>`;}
function sunglassesLandingBody(){
 return `<section class="shoe-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <span>Sunglasses</span></nav><p class="eyebrow">Department 05 / 08</p><h1 class="page-title">See style differently.</h1><p>Discover the Sunglasses edit through iconic frame shapes and personal style.</p><a class="button button-red" href="#sunglasses-types">Explore sunglasses</a></div><div class="shoe-hero-art">${sunglassesGraphic('Sunglasses')}</div></div></section><section class="section shoe-intro"><div class="container shoe-intro-inner"><p class="eyebrow">The eyewear edit</p><h2>Find your frame of mind.</h2><p>Explore four editorial sunglass shapes. These are layout previews, not verified product listings.</p></div></section><section class="section section-muted" id="sunglasses-types"><div class="container"><h2>Explore sunglasses by frame.</h2>${sunglassesLinks()}</div></section><section class="section" id="sunglasses-catalog"><div class="container" data-catalog-page="category" data-category-slug="sunglasses"><div class="section-heading"><div><p class="eyebrow">Published catalog</p><h2>Sunglasses catalog preview.</h2></div></div><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search sunglasses"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published sunglasses listings will appear only after an approved read-only catalog connection. No products, prices, stock or ratings are invented.</p></div></div></section>`;
}
function sunglassesTypeBody({slug,name,copy}){
 return `<section class="shoe-hero shoe-brand-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../../index.html">Home</a> / <a href="../">Sunglasses</a> / <span aria-current="page">${name}</span></nav><h1 class="page-title">${name}</h1><p>${copy}</p><a class="button button-red" href="../">← Back to Sunglasses</a></div><div class="shoe-hero-art">${sunglassesGraphic(name)}</div></div></section><section class="section"><div class="container"><p class="eyebrow">Frame styles</p><h2>${name} edit</h2><p>${copy} Availability has not been established for this preview.</p></div></section><section class="section section-muted"><div class="container"><h2>${name} catalog</h2><div class="shoe-brand-products" data-product-grid></div><div class="catalog-state" role="status"><h3>No verified ${name.toLowerCase()} sunglasses to display.</h3><p>Products will appear only after approved catalog taxonomy and listings are connected.</p></div></div></section><section class="section"><div class="container"><h2>Explore other frame shapes</h2>${sunglassesLinks('../',slug)}</div></section>`;
}
function sunglassesHead(prefix){return `<link rel="stylesheet" href="${prefix}assets/shoes-category.css?v=brands-v2"><link rel="stylesheet" href="${prefix}assets/sunglasses-category.css?v=sunglasses-v1">`;}

const beltsTypes=[
 {slug:'leather',name:'Leather',copy:'Explore classic leather belt silhouettes and everyday styling.'},
 {slug:'woven',name:'Woven',copy:'Explore textured woven belts and relaxed accessories.'},
 {slug:'statement',name:'Statement',copy:'Explore bold buckles and expressive belt designs.'},
 {slug:'minimal',name:'Minimal',copy:'Explore understated belts with clean lines.'}
];
function beltsLinks(prefix='',current=''){
 return `<div class="shoe-subcategory-grid">${beltsTypes.map(({slug,name},i)=>`<a class="shoe-category-card" href="${prefix}${slug}/"${slug===current?' aria-current="page"':''}><span class="department-number">0${i+1}</span><span class="shoe-category-mark" aria-hidden="true">${name[0]}</span><strong>${name}</strong><span class="department-link">Explore ${name} ↗</span></a>`).join('')}</div>`;
}
function beltsGraphic(name){return `<div class="belts-hero-graphic" aria-hidden="true"><div class="belts-frame"><span>${name.toUpperCase()}</span></div><small>URBANLUXBOUTIQUE / BELTS</small></div>`;}
function beltsLandingBody(){
 return `<section class="shoe-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <span>Belts</span></nav><p class="eyebrow">Department 06 / 08</p><h1 class="page-title">Define the details.</h1><p>Discover the Belts edit through materials, buckles and personal style.</p><a class="button button-red" href="#belts-types">Explore belts</a></div><div class="shoe-hero-art">${beltsGraphic('Belts')}</div></div></section><section class="section shoe-intro"><div class="container shoe-intro-inner"><p class="eyebrow">The belt edit</p><h2>A finishing touch, your way.</h2><p>Explore four editorial belt styles. These are layout previews, not verified product listings.</p></div></section><section class="section section-muted" id="belts-types"><div class="container"><h2>Explore belts by style.</h2>${beltsLinks()}</div></section><section class="section" id="belts-catalog"><div class="container" data-catalog-page="category" data-category-slug="belts"><div class="section-heading"><div><p class="eyebrow">Published catalog</p><h2>Belts catalog preview.</h2></div></div><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search belts"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published belts listings will appear only after an approved read-only catalog connection. No products, prices, stock or ratings are invented.</p></div></div></section>`;
}
function beltsTypeBody({slug,name,copy}){
 return `<section class="shoe-hero shoe-brand-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../../index.html">Home</a> / <a href="../">Belts</a> / <span aria-current="page">${name}</span></nav><h1 class="page-title">${name}</h1><p>${copy}</p><a class="button button-red" href="../">← Back to Belts</a></div><div class="shoe-hero-art">${beltsGraphic(name)}</div></div></section><section class="section"><div class="container"><p class="eyebrow">Belt styles</p><h2>${name} edit</h2><p>${copy} Availability has not been established for this preview.</p></div></section><section class="section section-muted"><div class="container"><h2>${name} catalog</h2><div class="shoe-brand-products" data-product-grid></div><div class="catalog-state" role="status"><h3>No verified ${name.toLowerCase()} belts to display.</h3><p>Products will appear only after approved catalog taxonomy and listings are connected.</p></div></div></section><section class="section"><div class="container"><h2>Explore other belt styles</h2>${beltsLinks('../',slug)}</div></section>`;
}
function beltsHead(prefix){return `<link rel="stylesheet" href="${prefix}assets/shoes-category.css?v=brands-v2"><link rel="stylesheet" href="${prefix}assets/belts-category.css?v=belts-v1">`;}


const jewelryTypes=[
 {slug:'necklaces',name:'Necklaces',copy:'Explore chain and pendant necklace silhouettes.'},
 {slug:'bracelets',name:'Bracelets',copy:'Explore bracelets and wristwear styling ideas.'},
 {slug:'rings',name:'Rings',copy:'Explore contemporary ring shapes and designs.'},
 {slug:'earrings',name:'Earrings',copy:'Explore earring shapes from subtle to statement.'}
];
function jewelryLinks(prefix='',current=''){
 return `<div class="shoe-subcategory-grid">${jewelryTypes.map(({slug,name},i)=>`<a class="shoe-category-card" href="${prefix}${slug}/"${slug===current?' aria-current="page"':''}><span class="department-number">0${i+1}</span><span class="shoe-category-mark" aria-hidden="true">${name[0]}</span><strong>${name}</strong><span class="department-link">Explore ${name} ↗</span></a>`).join('')}</div>`;
}
function jewelryGraphic(name){return `<div class="jewelry-hero-graphic" aria-hidden="true"><div class="jewelry-frame"><span>${name.toUpperCase()}</span></div><small>URBANLUXBOUTIQUE / JEWELRY</small></div>`;}
function jewelryLandingBody(){
 return `<section class="shoe-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <span>Jewelry</span></nav><p class="eyebrow">Department 07 / 08</p><h1 class="page-title">Make it personal.</h1><p>Discover the Jewelry edit through shapes, layers and finishing touches.</p><a class="button button-red" href="#jewelry-types">Explore jewelry</a></div><div class="shoe-hero-art">${jewelryGraphic('Jewelry')}</div></div></section><section class="section shoe-intro"><div class="container shoe-intro-inner"><p class="eyebrow">The jewelry edit</p><h2>Details worth noticing.</h2><p>Explore four editorial jewelry groups. These are layout previews, not verified product listings.</p></div></section><section class="section section-muted" id="jewelry-types"><div class="container"><h2>Explore jewelry by type.</h2>${jewelryLinks()}</div></section><section class="section" id="jewelry-catalog"><div class="container" data-catalog-page="category" data-category-slug="jewelry"><div class="section-heading"><div><p class="eyebrow">Published catalog</p><h2>Jewelry catalog preview.</h2></div></div><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search jewelry"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published jewelry listings will appear only after an approved read-only catalog connection. No products, prices, stock or ratings are invented.</p></div></div></section>`;
}
function jewelryTypeBody({slug,name,copy}){
 return `<section class="shoe-hero shoe-brand-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../../index.html">Home</a> / <a href="../">Jewelry</a> / <span aria-current="page">${name}</span></nav><h1 class="page-title">${name}</h1><p>${copy}</p><a class="button button-red" href="../">← Back to Jewelry</a></div><div class="shoe-hero-art">${jewelryGraphic(name)}</div></div></section><section class="section"><div class="container"><p class="eyebrow">Jewelry styles</p><h2>${name} edit</h2><p>${copy} Availability has not been established for this preview.</p></div></section><section class="section section-muted"><div class="container"><h2>${name} catalog</h2><div class="shoe-brand-products" data-product-grid></div><div class="catalog-state" role="status"><h3>No verified ${name.toLowerCase()} jewelry pieces to display.</h3><p>Products will appear only after approved catalog taxonomy and listings are connected.</p></div></div></section><section class="section"><div class="container"><h2>Explore other jewelry types</h2>${jewelryLinks('../',slug)}</div></section>`;
}
function jewelryHead(prefix){return `<link rel="stylesheet" href="${prefix}assets/shoes-category.css?v=brands-v2"><link rel="stylesheet" href="${prefix}assets/jewelry-category.css?v=jewelry-v1">`;}


const accessoriesTypes=[
 {slug:'hats',name:'Hats',copy:'Explore caps, hats and everyday headwear silhouettes.'},
 {slug:'scarves',name:'Scarves',copy:'Explore scarves and layering accessories.'},
 {slug:'wallets',name:'Wallets',copy:'Explore compact wallets and everyday carry shapes.'},
 {slug:'small-goods',name:'Small Goods',copy:'Explore small accessories and finishing details.'}
];
function accessoriesLinks(prefix='',current=''){
 return `<div class="shoe-subcategory-grid">${accessoriesTypes.map(({slug,name},i)=>`<a class="shoe-category-card" href="${prefix}${slug}/"${slug===current?' aria-current="page"':''}><span class="department-number">0${i+1}</span><span class="shoe-category-mark" aria-hidden="true">${name[0]}</span><strong>${name}</strong><span class="department-link">Explore ${name} ↗</span></a>`).join('')}</div>`;
}
function accessoriesGraphic(name){return `<div class="accessories-hero-graphic" aria-hidden="true"><div class="accessories-frame"><span>${name.toUpperCase()}</span></div><small>URBANLUXBOUTIQUE / ACCESSORIES</small></div>`;}
function accessoriesLandingBody(){
 return `<section class="shoe-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <span>Accessories</span></nav><p class="eyebrow">Department 08 / 08</p><h1 class="page-title">Finish your look.</h1><p>Discover the Accessories edit through practical details and expressive styling.</p><a class="button button-red" href="#accessories-types">Explore accessories</a></div><div class="shoe-hero-art">${accessoriesGraphic('Accessories')}</div></div></section><section class="section shoe-intro"><div class="container shoe-intro-inner"><p class="eyebrow">The accessories edit</p><h2>The little things matter.</h2><p>Explore four editorial accessory groups. These are layout previews, not verified product listings.</p></div></section><section class="section section-muted" id="accessories-types"><div class="container"><h2>Explore accessories by type.</h2>${accessoriesLinks()}</div></section><section class="section" id="accessories-catalog"><div class="container" data-catalog-page="category" data-category-slug="accessories"><div class="section-heading"><div><p class="eyebrow">Published catalog</p><h2>Accessories catalog preview.</h2></div></div><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search accessories"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published accessories listings will appear only after an approved read-only catalog connection. No products, prices, stock or ratings are invented.</p></div></div></section>`;
}
function accessoriesTypeBody({slug,name,copy}){
 return `<section class="shoe-hero shoe-brand-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../../index.html">Home</a> / <a href="../">Accessories</a> / <span aria-current="page">${name}</span></nav><h1 class="page-title">${name}</h1><p>${copy}</p><a class="button button-red" href="../">← Back to Accessories</a></div><div class="shoe-hero-art">${accessoriesGraphic(name)}</div></div></section><section class="section"><div class="container"><p class="eyebrow">Accessory styles</p><h2>${name} edit</h2><p>${copy} Availability has not been established for this preview.</p></div></section><section class="section section-muted"><div class="container"><h2>${name} catalog</h2><div class="shoe-brand-products" data-product-grid></div><div class="catalog-state" role="status"><h3>No verified ${name.toLowerCase()} accessories to display.</h3><p>Products will appear only after approved catalog taxonomy and listings are connected.</p></div></div></section><section class="section"><div class="container"><h2>Explore other accessory types</h2>${accessoriesLinks('../',slug)}</div></section>`;
}
function accessoriesHead(prefix){return `<link rel="stylesheet" href="${prefix}assets/shoes-category.css?v=brands-v2"><link rel="stylesheet" href="${prefix}assets/accessories-category.css?v=accessories-v1">`;}

const watchTypes=[
 {slug:'classic',name:'Classic',copy:'Explore timeless watch silhouettes and traditional dial styles.'},
 {slug:'sport',name:'Sport',copy:'Explore sport-oriented watch designs and practical everyday styling.'},
 {slug:'dress',name:'Dress',copy:'Explore refined watch silhouettes for polished occasions.'},
 {slug:'digital',name:'Digital',copy:'Explore digital-display watch styles and contemporary forms.'}
];
function watchLinks(prefix='',current=''){
 return `<div class="shoe-subcategory-grid">${watchTypes.map(({slug,name},i)=>`<a class="shoe-category-card" href="${prefix}${slug}/"${slug===current?' aria-current="page"':''}><span class="department-number">0${i+1}</span><span class="shoe-category-mark" aria-hidden="true">${name[0]}</span><strong>${name}</strong><span class="department-link">Explore ${name} ↗</span></a>`).join('')}</div>`;
}
function watchGraphic(name){return `<div class="watch-hero-graphic"><div class="watch-dial"><span>${name.toUpperCase()}</span></div><small>URBANLUXBOUTIQUE / WATCHES</small></div>`;}
function watchesLandingBody(){
 return `<section class="shoe-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <span>Watches</span></nav><p class="eyebrow">Department 01 / 08</p><h1 class="page-title">Time, your way.</h1><p>Explore the Watches edit by design and silhouette.</p><a class="button button-red" href="#watch-types">Explore watches</a></div><div class="shoe-hero-art">${watchGraphic('Watches')}</div></div></section><section class="section shoe-intro"><div class="container shoe-intro-inner"><p class="eyebrow">The timepiece edit</p><h2>Make every moment yours.</h2><p>Four editorial watch styles. These categories are design concepts, not verified product inventory.</p></div></section><section class="section section-muted" id="watch-types"><div class="container"><h2>Explore watches by style.</h2>${watchLinks()}</div></section><section class="section" id="watch-catalog"><div class="container" data-catalog-page="category" data-category-slug="watches"><div class="section-heading"><div><p class="eyebrow">Published catalog</p><h2>Watches available to explore.</h2></div></div><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search watches"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published watch listings will appear only after an approved read-only catalog connection. No prices, stock, ratings or products are invented.</p></div></div></section>`;
}
function watchTypeBody({slug,name,copy}){
 return `<section class="shoe-hero shoe-brand-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../../index.html">Home</a> / <a href="../">Watches</a> / <span aria-current="page">${name}</span></nav><h1 class="page-title">${name} Watches</h1><p>${copy}</p><a class="button button-red" href="../">← Back to Watches</a></div><div class="shoe-hero-art">${watchGraphic(name)}</div></div></section><section class="section"><div class="container"><p class="eyebrow">Timepiece styles</p><h2>${name} edit</h2><p>${copy} Availability has not been established for this preview.</p></div></section><section class="section section-muted"><div class="container"><h2>${name} catalog</h2><div class="shoe-brand-products" data-product-grid></div><div class="catalog-state" role="status"><h3>No verified ${name.toLowerCase()} watches to display.</h3><p>Products will appear only after approved catalog taxonomy and listings are connected.</p></div></div></section><section class="section"><div class="container"><h2>Explore other watch styles</h2>${watchLinks('../',slug)}</div></section>`;
}
function watchHead(prefix){return `<link rel="stylesheet" href="${prefix}assets/shoes-category.css?v=brands-v2"><link rel="stylesheet" href="${prefix}assets/watches-category.css?v=watches-v1">`;}

const bagTypes = [
  {slug:'handbags',name:'Handbags',copy:'Explore structured and everyday handbag silhouettes.'},
  {slug:'crossbody',name:'Crossbody',copy:'Explore hands-free crossbody bag silhouettes.'},
  {slug:'backpacks',name:'Backpacks',copy:'Explore backpacks designed around practical everyday carrying.'},
  {slug:'travel',name:'Travel',copy:'Explore bags for travel and short trips.'}
];
function bagLinks(prefix='',current='') {
  return `<div class="shoe-subcategory-grid">${bagTypes.map(({slug,name},i)=>`<a class="shoe-category-card" href="${prefix}${slug}/"${slug===current?' aria-current="page"':''}><span class="department-number">0${i+1}</span><span class="shoe-category-mark" aria-hidden="true">${name[0]}</span><strong>${name}</strong><span class="department-link">Explore ${name} ↗</span></a>`).join('')}</div>`;
}
function bagLandingBody(){
  return `<section class="shoe-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <span>Bags</span></nav><p class="eyebrow">Department 02 / 08</p><h1 class="page-title">Carry your style.</h1><p>Discover the Bags edit by silhouette and everyday purpose.</p><a class="button button-red" href="#bag-types">Explore bags</a></div><div class="shoe-hero-art" aria-hidden="true"><div class="bag-hero-graphic"><span>BAGS</span><small>THE CARRY EDIT</small></div></div></div></section><section class="section shoe-intro"><div class="container shoe-intro-inner"><p class="eyebrow">The bag edit</p><h2>Find your next carry.</h2><p>Explore four bag types. This is an editorial preview, not an inventory or product availability claim.</p></div></section><section class="section section-muted" id="bag-types"><div class="container"><div class="section-heading"><div><h2>Explore bags by type.</h2></div></div>${bagLinks()}</div></section><section class="section" id="bag-catalog"><div class="container" data-catalog-page="category" data-category-slug="bags"><div class="section-heading"><div><p class="eyebrow">Published catalog</p><h2>Explore available bags.</h2></div></div><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search bags"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published bag listings will appear only after an approved read-only catalog connection. No products, prices, stock or ratings are invented.</p></div></div></section>`;
}
function bagTypeBody({slug,name,copy}){
 return `<section class="shoe-hero shoe-brand-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../../index.html">Home</a> / <a href="../">Bags</a> / <span aria-current="page">${name}</span></nav><h1 class="page-title">${name==='Handbags'||name==='Backpacks'?name:`${name} Bags`}</h1><p>${copy}</p><a class="button button-red" href="../">← Back to Bags</a></div><div class="shoe-hero-art" aria-hidden="true"><div class="bag-hero-graphic"><span>${name.toUpperCase()}</span><small>URBANLUXBOUTIQUE / BAGS</small></div></div></div></section><section class="section"><div class="container"><p class="eyebrow">Browse by silhouette</p><h2>${name} edit</h2><p>${copy} Product availability has not been established for this preview.</p></div></section><section class="section section-muted"><div class="container"><h2>${name} catalog</h2><div class="shoe-brand-products" data-product-grid></div><div class="catalog-state" role="status"><h3>No verified ${name.toLowerCase()} products to display.</h3><p>This page is a category layout preview. Products will be shown only after approved catalog taxonomy and listings are connected.</p></div></div></section><section class="section"><div class="container"><h2>Explore other bag types</h2>${bagLinks('../',slug)}</div></section>`;
}
const bagHead=(prefix)=>`<link rel="stylesheet" href="${prefix}assets/shoes-category.css?v=brands-v2"><link rel="stylesheet" href="${prefix}assets/bags-category.css?v=bags-v1">`;

const shoeBrands = [
  {slug:'nike', name:'Nike', copy:'Nike footwear spans sporting disciplines and everyday wear, with roots in performance running.'},
  {slug:'adidas', name:'Adidas', copy:'Adidas draws on its heritage in track and football for footwear that spans performance and streetwear.'},
  {slug:'jordan', name:'Jordan', copy:'Jordan grew from Michael Jordan’s signature basketball footwear and continues to draw on court culture and sneaker design.'},
  {slug:'dior', name:'Dior', copy:'Dior brings its Paris fashion-house heritage to footwear, from formal silhouettes to fashion sneakers.'}
];

function shoeBrandLinks(prefix='', current='') {
  return `<div class="shoe-subcategory-grid">${shoeBrands.map(({slug,name},index)=>`<a class="shoe-category-card shoe-category-card-${slug}" href="${prefix}${slug}/"${slug===current?' aria-current="page"':''}><span class="department-number">0${index+1}</span><span class="shoe-category-mark" aria-hidden="true">${name[0]}</span><strong>${name}</strong><span class="department-link">Explore ${name} ↗</span></a>`).join('')}</div>`;
}

function shoesLandingBody() {
  return `<section class="shoe-hero"><div class="container shoe-hero-grid"><div class="shoe-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../index.html">Home</a> / <span>Shoes</span></nav><p class="eyebrow">Department 03 / 08</p><h1 class="page-title">Shoes for every direction.</h1><p>Explore footwear by brand across sport, streetwear and fashion.</p><a class="button button-red" href="#shoe-categories">Explore footwear</a></div><div class="shoe-hero-art"><img src="../../assets/hero-shoe.svg" alt="Original UrbanLuxBoutique footwear illustration"></div></div></section>
<section class="section shoe-intro"><div class="container shoe-intro-inner"><p class="eyebrow">The footwear edit</p><h2>Find your next point of view.</h2><p>Browse Nike, Adidas, Jordan and Dior in the Shoes department. Product details appear only when approved catalog information is available.</p></div></section>
<section class="section section-muted" id="shoe-categories"><div class="container"><div class="section-heading"><div><h2>Shop shoes by brand.</h2></div></div>${shoeBrandLinks()}</div></section>
<section class="section shoe-featured"><div class="container shoe-featured-panel"><div><p class="eyebrow">Featured footwear</p><h2>Made to move with you.</h2><p>Discover the character of the Shoes collection through four focused edits. This feature introduces the department; it does not represent a product or a sale listing.</p><a class="text-link" href="#shoe-catalog">Browse the catalog ↓</a></div><div class="shoe-featured-art" aria-hidden="true"><span>STEP<br>INTO<br>STYLE</span><i></i></div></div></section>
<section class="section" id="shoe-catalog"><div class="container" data-catalog-page="category" data-category-slug="shoes"><div class="section-heading"><div><p class="eyebrow">Published catalog</p><h2>Footwear available to explore.</h2></div></div><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search shoes"></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Approved published footwear will appear here when a read-only catalog connection is configured. No products, prices, stock or ratings are invented for this preview.</p></div></div></section>
<section class="section section-muted shoe-story"><div class="container shoe-story-inner"><p class="eyebrow">UrbanLuxBoutique / Shoes</p><h2>Four edits. Your own way forward.</h2><p>Explore the footwear department through Nike, Adidas, Jordan and Dior. Product details and availability will be shown only when verified catalog records are connected.</p><a class="button button-blue" href="../../about/index.html">Discover our point of view</a></div></section>`;
}

function shoeBrandBody({slug,name,copy}) {
  return `<section class="shoe-hero shoe-brand-hero">
  <div class="container shoe-hero-grid">
    <div class="shoe-hero-copy">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../../../index.html">Home</a> / <a href="../">Shoes</a> / <span aria-current="page">${name}</span></nav>
      <h1 class="page-title">${name} Shoes</h1>
      <a class="button button-red" href="../">← Back to Shoes</a>
    </div>
    <div class="shoe-hero-art"><img src="../../../assets/hero-shoe.svg" alt="UrbanLuxBoutique editorial footwear illustration"></div>
  </div>
</section>
<section class="section shoe-intro">
  <div class="container shoe-intro-inner">
    <h2>About ${name}</h2>
    <p>${copy}</p>
  </div>
</section>
<section class="section section-muted" aria-labelledby="shoe-brand-catalog-title">
  <div class="container">
    <h2 id="shoe-brand-catalog-title">${name} footwear catalog</h2>
    <div class="shoe-brand-products" data-product-grid></div>
    <div class="catalog-state" data-catalog-state role="status">
      <h3>No ${name} products to display.</h3>
      <p>Published ${name} footwear will appear here when catalog listings are available.</p>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <h2>Explore Shoes by brand</h2>
    ${shoeBrandLinks('../',slug)}
  </div>
</section>`;
}

function write(path,content) { return mkdir(dirname(path),{recursive:true}).then(()=>writeFile(path,content)); }

const promises=[];
// Keep the approved V2 homepage and apply the same global navigation/footer as the other pages.
let home=await readFile('index.html','utf8');
const homeShell=shell('', '');
home=home.replace(/<a class="skip-link"[\s\S]*?<\/header>/,homeShell.header);
home=home.replace(/<footer class="footer">[\s\S]*?<\/footer>/,homeShell.footer);
home=home.replace(/<html lang="en">/,'<html lang="en" data-wc-store-api="" data-catalog-base="" data-whatsapp-number="">');
home=home.replace(/^[ \t]*<link rel="stylesheet" href="assets\/site-pages\.css">[ \t]*\r?\n/gm,'');
if (!home.includes('href="assets/favicon.svg"')) {
  home=home.replace(/<\/head>/,'  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">\n</head>');
}
home=home.replace(/<\/head>/,'  <link rel="stylesheet" href="assets/site-pages.css">\n</head>');
home=home.replace(/<p class="preview-footnote">[\s\S]*?<\/p>/,'<p class="preview-footnote">Only data returned by the approved public WooCommerce product feed is displayed. Empty and unavailable states never use substitute products.</p>');
promises.push(write('index.html',home));

// Shared editorial Collections landing page.
const collectionTiles=[
  ['Urban Streetwear','A street-led direction built around footwear and expressive layers.','shoes'],
  ['Everyday Edit','A practical browsing route through bags and daily accessories.','bags'],
  ['Modern Essentials','A focused route through watches and versatile details.','watches'],
  ['Statement Pieces','Explore sunglasses and accessories that add a visual accent.','sunglasses']
];
const collectionBody=`<section class="page-hero"><div class="container"><p class="eyebrow">Explore by direction</p><h1 class="page-title">Collections for your point of view.</h1><p>Editorial browsing themes help you explore related departments. They are navigation concepts, not stocked product collections.</p></div></section><section class="section"><div class="container"><div class="collection-grid">${collectionTiles.map(([name,copy,slug],i)=>`<a class="collection-card ${i===3?'collection-card-light':''}" href="../categories/${slug}/index.html"><span class="collection-kicker">0${i+1} / Style direction</span><strong>${name}</strong><span>${copy}</span></a>`).join('')}</div></div></section><section class="section section-muted"><div class="container"><h2>Shop by department</h2><p>Choose a category to browse its approved catalog when connected.</p><div class="department-grid">${categories.map(([slug,name],i)=>`<a class="department-card" href="../categories/${slug}/index.html"><span class="department-number">${String(i+1).padStart(2,'0')}</span><strong>${name}</strong><span class="department-link">Explore category ↗</span></a>`).join('')}</div></div></section>`;
promises.push(write('collections/index.html',doc({title:'Collections',description:'Explore UrbanLuxBoutique editorial style directions and eight fashion and lifestyle departments.',body:collectionBody,prefix:'../',active:'collections'})));

// Rewrite shop as a read-only catalog with real category/product data when a Store API is configured.
const shopBody=`<section class="page-hero"><div class="container"><p class="eyebrow">UrbanLuxBoutique catalog</p><h1 class="page-title">Shop the collection.</h1><p>Browse published products from the connected WooCommerce catalog. No purchase or payment flow is enabled.</p></div></section><section class="section" id="new-arrivals"><div class="container" data-catalog-page="shop"><div class="catalog-toolbar"><label>Search products <input type="search" data-catalog-search placeholder="Search the catalog"></label><label>Department <select data-catalog-category><option value="">All departments</option></select></label><label>Sort by <select data-catalog-sort><option value="date_desc">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label><button class="button button-outline" type="button" data-catalog-reset>Reset</button></div><p class="catalog-count" data-catalog-count aria-live="polite"></p><div class="product-grid live-product-grid" data-product-grid aria-live="polite" aria-busy="true"></div><div class="catalog-state" data-catalog-state role="status"><h2>Product catalog is not connected.</h2><p>Published products will appear here when this preview is connected to the approved WooCommerce Store API.</p></div></div></section><section class="section section-muted"><div class="container"><h2>Browse all eight departments</h2><div class="department-grid">${categories.map(([slug,name],i)=>`<a class="department-card" href="../categories/${slug}/index.html"><span class="department-number">${String(i+1).padStart(2,'0')}</span><strong>${name}</strong><span class="department-link">Explore category ↗</span></a>`).join('')}</div></div></section>`;
promises.push(write('shop/index.html',doc({title:'Shop',description:'Browse published UrbanLuxBoutique catalog products by department.',body:shopBody,prefix:'../',active:'shop',scripts:['assets/catalog.js']})));

// Product detail template uses a genuine Store API product ID supplied from a catalog card.
const productBody=`<section class="section"><div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="../shop/index.html">Shop</a> / <span data-product-breadcrumb>Product</span></nav><div class="product-layout" data-product-detail><section class="gallery" aria-label="Product gallery"><div class="gallery-thumbs" data-product-thumbs></div><button type="button" class="gallery-main" data-product-image aria-label="Enlarge product image"></button></section><div class="product-info"><p class="eyebrow">Published catalog item</p><h1 class="page-title" data-product-name>Product details</h1><p class="product-sku" data-product-sku></p><p class="product-price" data-product-price></p><div class="product-description" data-product-description></div><dl class="notice-card" data-product-facts hidden></dl><p class="inquiry-note">Questions about this item? Use the configured inquiry option. No purchase or payment is available here.</p><div class="inquiry-actions" data-inquiry-actions hidden><a class="button button-blue" data-whatsapp-open target="_blank" rel="noopener noreferrer">Open WhatsApp</a><button class="button button-outline" data-whatsapp-copy type="button">Copy phone number</button></div><p class="catalog-state" data-product-state role="status">Loading published product information…</p></div></div><dialog class="gallery-dialog" aria-label="Enlarged product image"><div class="gallery-dialog-panel"><button type="button" data-product-close>Close</button><img alt="" loading="lazy" decoding="async"><p class="image-fallback" hidden>Image unavailable.</p></div></dialog></div></section>`;
promises.push(write('product/index.html',doc({title:'Product details',description:'Product detail template for published UrbanLuxBoutique catalog products.',body:productBody,prefix:'../',active:'shop',scripts:['assets/product-detail.js'],extraHead:'<link rel="stylesheet" href="../assets/demo-detail.css">'})));

// Fact-based, owner-safe informational pages.
const aboutBody=`<section class="page-hero"><div class="container"><p class="eyebrow">Our point of view</p><h1 class="page-title">Personal style starts with the details.</h1><p>UrbanLuxBoutique brings fashion, footwear and lifestyle departments together in one place to make discovery feel clear and expressive.</p></div></section><section class="section"><div class="container story-layout"><div class="story-art" role="img" aria-label="UrbanLuxBoutique original graphic artwork"><span aria-hidden="true">U</span><span>STYLE / IN MOTION</span></div><div><p class="eyebrow">A multi-category edit</p><h2>Find a direction. Make it yours.</h2><p>Explore watches, bags, shoes, clothing, sunglasses, belts, jewelry and accessories. The site is designed to help visitors move between departments and discover combinations that reflect their own preferences.</p><p>Product details and availability are shown only when supported by the published catalog. This page does not claim a founding story, sourcing history or service promise.</p><a class="button button-blue" href="../collections/index.html">Explore collections</a></div></div></section><section class="section section-muted"><div class="container"><h2>Eight departments. One place to explore.</h2><div class="department-grid">${categories.map(([slug,name],i)=>`<a class="department-card" href="../categories/${slug}/index.html"><span class="department-number">${String(i+1).padStart(2,'0')}</span><strong>${name}</strong><span class="department-link">Explore category ↗</span></a>`).join('')}</div></div></section>`;
promises.push(write('about/index.html',doc({title:'About',description:'Learn about the UrbanLuxBoutique multi-category fashion and lifestyle edit.',body:aboutBody,prefix:'../',active:'about'})));

const contactBody=`<section class="page-hero"><div class="container"><p class="eyebrow">Contact UrbanLuxBoutique</p><h1 class="page-title">Questions about a style or item?</h1><p>Send a note using the preview form below. The form demonstrates the experience only and does not transmit or store your information.</p></div></section><section class="section"><div class="container contact-layout"><div class="contact-panel"><p class="eyebrow">Get in touch</p><h2>Tell us what you’re looking for.</h2><p>Share a question about a department or an item. No message service is connected in this preview.</p><form id="contact-preview-form" class="contact-form" action="#contact-preview-form" method="get" data-contact-form><div class="form-field"><label for="contact-name">Name</label><input id="contact-name" autocomplete="name" required maxlength="100"></div><div class="form-field"><label for="contact-email">Email</label><input id="contact-email" type="email" autocomplete="email" required maxlength="254"></div><div class="form-field"><label for="contact-topic">Topic</label><select id="contact-topic" required><option value="" selected disabled>Select a topic</option><option>General question</option><option>Department question</option><option>Product question</option><option>Website feedback</option></select></div><div class="form-field"><label for="contact-message">Message</label><textarea id="contact-message" rows="6" required maxlength="2000"></textarea><span class="field-hint">Please don’t enter payment details or other sensitive information.</span></div><button class="button button-blue" type="submit">Preview form</button><p class="contact-feedback" data-contact-feedback role="status" aria-live="polite"></p></form></div><aside class="contact-aside"><h2>Product and department inquiries</h2><p>WhatsApp is available only after the site owner configures a verified contact number. No number is configured in this preview, so chat and copy-number controls remain hidden.</p><div class="inquiry-actions" data-inquiry-actions hidden><a class="button button-blue" data-whatsapp-open target="_blank" rel="noopener noreferrer">Open WhatsApp</a><button class="button button-outline" data-whatsapp-copy type="button">Copy phone number</button></div><a class="text-link" href="../shop/index.html">Browse the catalog →</a></aside></div></section>`;
promises.push(write('contact/index.html',doc({title:'Contact',description:'Contact UrbanLuxBoutique with a question about a department or item. Preview form only; no message is sent or stored.',body:contactBody,prefix:'../',active:'contact',scripts:['assets/contact-form.js','assets/inquiries.js']})));

const faqItems=[
  ['Can I purchase products on this site?','No. Cart, checkout, add-to-cart and payment flows are disabled. The site preserves an inquiry-based shopping model.'],
  ['Are the products and prices real?','The preview does not invent catalog information. When connected, product details and prices come from published WooCommerce records only.'],
  ['How do I ask about a product?','Use the inquiry option shown on a page if the site owner has configured a contact number. Otherwise, contact details are not yet available.'],
  ['Are shipping, return or delivery terms available?','Store policies require owner-approved details. Please review the current policy pages for their approval status.'],
  ['Can I create an account or pay online?','No account, cart, checkout or online payment workflow is provided by this preview.']
];
const faqBody=`<section class="page-hero"><div class="container"><p class="eyebrow">Helpful details</p><h1 class="page-title">Frequently asked questions.</h1><p>Answers about browsing the UrbanLuxBoutique catalog and inquiry model.</p></div></section><section class="section"><div class="container content-narrow">${faqItems.map(([q,a])=>`<details class="faq-item"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
promises.push(write('faq/index.html',doc({title:'FAQ',description:'Answers about UrbanLuxBoutique catalog browsing, inquiries and store policies.',body:faqBody,prefix:'../'})));

const privacyBody=`<section class="page-hero"><div class="container"><p class="eyebrow">Privacy</p><h1 class="page-title">Privacy Policy</h1><p class="draft-banner" role="status">Draft structure — owner and legal review required before publication.</p></div></section><section class="section"><div class="container content-narrow legal-copy"><p>This page is a policy framework for review. It is not an approved privacy notice. The store owner must verify each item against the actual website, hosting, analytics, inquiry, and payment setup before publishing.</p><h2>Who operates this store</h2><p><strong>Owner confirmation required:</strong> legal entity or operator name, business address, and privacy contact method.</p><h2>Information collected</h2><p><strong>Owner confirmation required:</strong> identify data collected through orders, account registration, inquiries, cookies, logs, analytics, and any connected services. Do not collect or claim data categories that are not used.</p><h2>Purpose and legal basis</h2><p><strong>Owner/legal review required:</strong> explain the actual purposes and applicable legal bases for each data use.</p><h2>Service providers and international transfers</h2><p><strong>Owner confirmation required:</strong> list actual hosting, messaging, analytics, payment, and other providers, and describe any cross-border processing.</p><h2>Retention and security</h2><p><strong>Owner confirmation required:</strong> specify real retention periods and security practices without overstating guarantees.</p><h2>Your choices and rights</h2><p><strong>Legal review required:</strong> add the rights and contact process applicable to the jurisdictions served.</p><h2>Cookies and tracking</h2><p><strong>Owner confirmation required:</strong> describe only cookies or tracking actually enabled on the production site.</p><h2>Updates and contact</h2><p>Insert an effective date and verified privacy contact only after owner approval.</p></div></section>`;
promises.push(write('privacy/index.html',doc({title:'Privacy Policy',description:'Draft privacy policy framework requiring owner and legal review before publication.',body:privacyBody,prefix:'../'})));

const termsBody=`<section class="page-hero"><div class="container"><p class="eyebrow">Terms</p><h1 class="page-title">Terms of Use</h1><p class="draft-banner" role="status">Draft structure — owner and legal review required before publication.</p></div></section><section class="section"><div class="container content-narrow legal-copy"><p>This page is a framework for review, not approved store terms. The preview has no checkout, payment, order placement or purchase contract. Do not publish transaction terms until the business model and applicable law are confirmed.</p><h2>Operator and scope</h2><p><strong>Owner confirmation required:</strong> identify the contracting entity, contact details and the services these terms cover.</p><h2>Catalog information</h2><p>When the catalog is connected, product descriptions, images and prices should match approved published records. Confirm how errors and changes are handled.</p><h2>Inquiries and communications</h2><p>Confirm which inquiry channels are available, how inquiries are handled, and whether an inquiry creates any commitment. This preview does not automatically send messages.</p><h2>Intellectual property and acceptable use</h2><p><strong>Legal review required:</strong> define permitted use of site content and user conduct based on the actual service.</p><h2>Liability, governing law and disputes</h2><p><strong>Legal review required:</strong> add jurisdiction-specific provisions only after qualified review.</p><h2>Effective date and revisions</h2><p>Add an approved effective date and revision process before publication.</p></div></section>`;
promises.push(write('terms/index.html',doc({title:'Terms of Use',description:'Draft terms of use framework requiring owner and legal review before publication.',body:termsBody,prefix:'../'})));

const policyBody=`<section class="page-hero"><div class="container"><p class="eyebrow">Store information</p><h1 class="page-title">Shipping, returns and store policies.</h1><p class="draft-banner" role="status">Policy details require owner approval before publication.</p></div></section><section class="section"><div class="container content-narrow legal-copy"><p>No delivery times, shipping charges, return windows, refund guarantees or payment terms are published here because the store has not supplied approved operating details.</p><h2>Shipping and delivery</h2><p><strong>Owner confirmation required:</strong> destinations served, carriers, processing times, delivery estimates, charges, customs and tracking process.</p><h2>Returns and refunds</h2><p><strong>Owner/legal review required:</strong> eligible items, time limits, condition requirements, return method, costs, exceptions and refund timing.</p><h2>Payments</h2><p>Online checkout and payment are disabled in this preview. Do not present payment methods or transaction terms until enabled and approved.</p><p>See the <a href="../privacy/index.html">Privacy Policy draft</a> and <a href="../terms/index.html">Terms of Use draft</a>. Both require owner/legal review.</p></div></section>`;
promises.push(write('policy/index.html',doc({title:'Shipping and Returns',description:'UrbanLuxBoutique shipping, returns and payment policy status. Owner approval is required before publication.',body:policyBody,prefix:'../'})));

// Normalize all eight department pages into the same shell and connect them to the read-only catalog adapter.
for(const [slug,name] of categories){
  const index=categories.findIndex(x=>x[0]===slug)+1;
  const isShoes=slug==='shoes', isBags=slug==='bags', isWatches=slug==='watches', isClothing=slug==='clothing', isSunglasses=slug==='sunglasses', isBelts=slug==='belts', isJewelry=slug==='jewelry', isAccessories=slug==='accessories';
  promises.push(write(`categories/${slug}/index.html`,doc({title:name,description:isShoes?'Explore Nike, Adidas, Jordan and Dior footwear from UrbanLuxBoutique.':isBags?'Explore handbags, crossbody bags, backpacks and travel bags.':isWatches?'Explore classic, sport, dress and digital watch styles.':isClothing?'Explore tops, outerwear, bottoms and coordinated sets.':isSunglasses?'Explore aviator, square, round and cat-eye sunglasses styles.':isBelts?'Explore leather, woven, statement and minimal belt styles.':isJewelry?'Explore necklaces, bracelets, rings and earrings styles.':isAccessories?'Explore hats, scarves, wallets and small goods.':'Browse published '+name.toLowerCase()+' products from the UrbanLuxBoutique catalog.',body:isShoes?shoesLandingBody():isBags?bagLandingBody():isWatches?watchesLandingBody():isClothing?clothingLandingBody():isSunglasses?sunglassesLandingBody():isBelts?beltsLandingBody():isJewelry?jewelryLandingBody():isAccessories?accessoriesLandingBody():categoryBody(slug,name,index),prefix:'../../',active:'categories',scripts:['assets/catalog.js'],extraHead:isShoes?'<link rel="stylesheet" href="../../assets/shoes-category.css?v=brands-v2">':isBags?bagHead('../../'):isWatches?watchHead('../../'):isClothing?clothingHead('../../'):isSunglasses?sunglassesHead('../../'):isBelts?beltsHead('../../'):isJewelry?jewelryHead('../../'):isAccessories?accessoriesHead('../../'):''})));
}

for(const type of beltsTypes){
 promises.push(write(`categories/belts/${type.slug}/index.html`,doc({title:`${type.name} Belts`,description:type.copy,body:beltsTypeBody(type),prefix:'../../../',active:'categories',extraHead:beltsHead('../../../')})));
}

for(const type of jewelryTypes){
 promises.push(write(`categories/jewelry/${type.slug}/index.html`,doc({title:`${type.name} Jewelry`,description:type.copy,body:jewelryTypeBody(type),prefix:'../../../',active:'categories',extraHead:jewelryHead('../../../')})));
}

for(const type of accessoriesTypes){
 promises.push(write(`categories/accessories/${type.slug}/index.html`,doc({title:`${type.name} Accessories`,description:type.copy,body:accessoriesTypeBody(type),prefix:'../../../',active:'categories',extraHead:accessoriesHead('../../../')})));
}

for(const type of sunglassesTypes){
 promises.push(write(`categories/sunglasses/${type.slug}/index.html`,doc({title:`${type.name} Sunglasses`,description:type.copy,body:sunglassesTypeBody(type),prefix:'../../../',active:'categories',extraHead:sunglassesHead('../../../')})));
}

for(const type of clothingTypes){
 promises.push(write(`categories/clothing/${type.slug}/index.html`,doc({title:`${type.name} Clothing`,description:type.copy,body:clothingTypeBody(type),prefix:'../../../',active:'categories',extraHead:clothingHead('../../../')})));
}

for(const type of watchTypes){
 promises.push(write(`categories/watches/${type.slug}/index.html`,doc({title:`${type.name} Watches`,description:type.copy,body:watchTypeBody(type),prefix:'../../../',active:'categories',extraHead:watchHead('../../../')})));
}

for(const type of bagTypes){
 promises.push(write(`categories/bags/${type.slug}/index.html`,doc({title:type.name==='Handbags'||type.name==='Backpacks'?type.name:`${type.name} Bags`,description:type.copy,body:bagTypeBody(type),prefix:'../../../',active:'categories',extraHead:bagHead('../../../')})));
}

for(const brand of shoeBrands){
  promises.push(write(`categories/shoes/${brand.slug}/index.html`,doc({title:`${brand.name} Shoes`,description:brand.copy,body:shoeBrandBody(brand),prefix:'../../../',active:'categories',scripts:['assets/catalog.js'],extraHead:'<link rel="stylesheet" href="../../../assets/shoes-category.css?v=brands-v2">'})));
}

// A small, clearly illustrative product-layout page remains available for design review only.
function renderDemoProduct(product) {
  const { name, brand, concept, description, images, sizes, modules, price } = product;
  const main = images[0];
  const thumbs = images.map(({src, view, alt}, i) => `<button class="gallery-thumb" type="button" data-gallery-src="${src}" data-gallery-alt="${alt}" aria-label="Show ${view} demo illustration" aria-pressed="${i === 0}"><img src="${src}" alt="" loading="lazy" decoding="async"><span class="image-fallback" hidden>Unavailable</span></button>`).join('');
  const sizeButtons = sizes.map((size, i) => `<button class="size-option" type="button" data-size-option aria-pressed="${i === 0}">${size}</button>`).join('');
  const cards = modules.map(([heading, copy]) => `<section class="notice-card"><h2>${heading}</h2><p>${copy}</p></section>`).join('');
  return `<div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Home</a> / <a href="../shop/index.html">Shop</a> / <span>${name} · Demo</span></nav><article class="product-layout"><section class="gallery" aria-label="Demo illustration gallery"><div class="gallery-thumbs">${thumbs}</div><button class="gallery-main" type="button" aria-label="Enlarge product image" data-gallery-open><img id="demo-product-image" src="${main.src}" alt="${main.alt}" fetchpriority="high"><span class="image-fallback" role="status" hidden>Image unavailable. Try another view.</span></button></section><section class="product-info"><span class="demo-tag">Demo sample · not for sale</span><h1>${name}</h1><p class="eyebrow">${concept}</p><p>${brand}</p><p>${description}</p>${price ? `<p class="product-price">${price}</p>` : ''}<div class="demo-status" id="demo-status"><strong>Preview only.</strong> No real product, price, stock, sizes, availability, shipping or purchase is represented.</div>${sizes.length ? `<span class="size-label">Size selector · visual demo only</span><div class="size-options" role="group" aria-label="Illustrative size selection">${sizeButtons}</div><p class="size-help">This selector only demonstrates the blue active state. It does not indicate available sizes or inventory.</p>` : ''}<button class="button shopping-disabled" type="button" disabled>Shopping coming soon</button><p class="subtle-note">No cart, checkout, payment or message submission is connected.</p></section></article><div class="detail-modules">${cards}</div><dialog class="gallery-dialog" aria-label="Enlarged product image"><div class="gallery-dialog-panel"><button type="button" data-gallery-close>Close</button><img alt="" loading="lazy" decoding="async"><p class="image-fallback" role="status" hidden>Image unavailable.</p></div></dialog><div class="demo-return"><a class="button button-outline" data-demo-back href="../shop/index.html">← Back to catalog</a></div></div>`;
}

const urbanStep = {
  name: 'Urban Step',
  brand: 'UrbanLuxBoutique · preview concept',
  concept: 'Illustrative footwear concept',
  description: 'A visual product-page mockup for the UrbanLuxBoutique preview. This artwork is an original illustration, not a real branded shoe or offer.',
  images: [['demo-shoe', 'front'], ['demo-shoe-side', 'alternate'], ['demo-shoe-detail', 'detail']].map(([file, view]) => ({
    src: `../assets/${file}.svg`,
    view,
    alt: `Urban Step original demo illustration, ${view} view`,
  })),
  sizes: ['36', '37', '38', '39'],
  price: null,
  modules: [
    ['Product Description', 'Urban Step is an illustrated footwear concept for reviewing the product detail layout.'],
    ['Product Details', 'The gallery shows three original illustrations. Material information is unavailable for this concept.'],
    ['Specifications', 'Footwear layout preview. The selector shows sample sizes 36–39 for visual demonstration only.'],
    ['Shipping Information', 'Shipping is unavailable for this demonstration.'],
    ['Returns Information', 'Returns do not apply to this demonstration.'],
  ],
};
const demoBody = renderDemoProduct(urbanStep);

promises.push(write('product-demo/index.html',doc({title:'Product Detail Layout Preview',description:'Illustrative product detail layout. Not a product for sale.',body:demoBody,prefix:'../',active:'shop',scripts:['assets/demo-detail.js'],extraHead:'<link rel="stylesheet" href="../assets/demo-detail.css">'})));

await Promise.all(promises);
await write('assets/belts-category.css',`.belts-hero-graphic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;min-height:320px}.belts-frame{display:grid;place-items:center;width:min(70vw,320px);min-height:220px;padding:2rem;background:#fff;color:#1457ff;border:12px solid #101820;border-radius:45% 45% 35% 35%;box-shadow:14px 14px 0 #ff3038;transform:rotate(-4deg)}.belts-frame span{font-size:clamp(1.3rem,4vw,2.4rem);font-weight:900;letter-spacing:-.04em;overflow-wrap:anywhere}.belts-hero-graphic small{color:#fff;letter-spacing:.1em;text-align:center}@media(max-width:700px){.belts-hero-graphic{min-height:220px}.belts-frame{width:190px;min-height:150px;border-width:8px}}`);
await write('assets/jewelry-category.css',`.jewelry-hero-graphic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;min-height:320px}.jewelry-frame{display:grid;place-items:center;width:min(70vw,320px);min-height:220px;padding:2rem;background:#fff;color:#1457ff;border:12px solid #101820;border-radius:45% 45% 35% 35%;box-shadow:14px 14px 0 #ff3038;transform:rotate(-4deg)}.jewelry-frame span{font-size:clamp(1.3rem,4vw,2.4rem);font-weight:900;letter-spacing:-.04em;overflow-wrap:anywhere}.jewelry-hero-graphic small{color:#fff;letter-spacing:.1em;text-align:center}@media(max-width:700px){.jewelry-hero-graphic{min-height:220px}.jewelry-frame{width:190px;min-height:150px;border-width:8px}}`);
await write('assets/accessories-category.css',`.accessories-hero-graphic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;min-height:320px}.accessories-frame{display:grid;place-items:center;width:min(70vw,320px);min-height:220px;padding:2rem;background:#fff;color:#1457ff;border:12px solid #101820;border-radius:45% 45% 35% 35%;box-shadow:14px 14px 0 #ff3038;transform:rotate(-4deg)}.accessories-frame span{font-size:clamp(1.3rem,4vw,2.4rem);font-weight:900;letter-spacing:-.04em;overflow-wrap:anywhere}.accessories-hero-graphic small{color:#fff;letter-spacing:.1em;text-align:center}@media(max-width:700px){.accessories-hero-graphic{min-height:220px}.accessories-frame{width:190px;min-height:150px;border-width:8px}}`);
await write('assets/sunglasses-category.css',`.sunglasses-hero-graphic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;min-height:320px}.sunglasses-frame{display:grid;place-items:center;width:min(70vw,320px);min-height:220px;padding:2rem;background:#fff;color:#1457ff;border:12px solid #101820;border-radius:45% 45% 35% 35%;box-shadow:14px 14px 0 #ff3038;transform:rotate(-4deg)}.sunglasses-frame span{font-size:clamp(1.3rem,4vw,2.4rem);font-weight:900;letter-spacing:-.04em;overflow-wrap:anywhere}.sunglasses-hero-graphic small{color:#fff;letter-spacing:.1em;text-align:center}@media(max-width:700px){.sunglasses-hero-graphic{min-height:220px}.sunglasses-frame{width:190px;min-height:150px;border-width:8px}}`);
await write('assets/clothing-category.css',`.clothing-hero-graphic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;min-height:320px}.clothing-frame{display:grid;place-items:center;width:min(70vw,300px);min-height:260px;padding:2rem;background:#fff;color:#1457ff;border:12px solid #101820;box-shadow:14px 14px 0 #ff3038;transform:rotate(-4deg)}.clothing-frame span{font-size:clamp(1.3rem,4vw,2.4rem);font-weight:900;letter-spacing:-.04em;overflow-wrap:anywhere}.clothing-hero-graphic small{color:#fff;letter-spacing:.1em;text-align:center}@media(max-width:700px){.clothing-hero-graphic{min-height:220px}.clothing-frame{width:190px;min-height:170px;border-width:8px}}`);
await write('assets/watches-category.css',`.watch-hero-graphic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;width:100%;min-height:320px}.watch-dial{display:grid;place-items:center;width:min(75vw,300px);height:min(75vw,300px);border:18px solid #101820;border-radius:50%;background:#fff;color:#1457ff;box-shadow:0 0 0 7px #ff3038,inset 0 0 0 2px #101820;text-align:center;padding:2rem}.watch-dial span{font-size:clamp(1.4rem,4vw,2.5rem);font-weight:900;overflow-wrap:anywhere;letter-spacing:-.05em}.watch-hero-graphic small{color:#fff;letter-spacing:.12em;text-align:center}@media(max-width:700px){.watch-hero-graphic{min-height:220px}.watch-dial{width:200px;height:200px;border-width:12px}}`);
await write('assets/bags-category.css',`.bag-hero-graphic{display:flex;min-height:300px;width:min(100%,480px);flex-direction:column;align-items:center;justify-content:center;border:8px solid #fff;background:#101820;color:#fff;transform:rotate(-3deg);box-shadow:18px 18px 0 #ff3038;padding:1.5rem;text-align:center}.bag-hero-graphic span{font-size:clamp(2.4rem,7vw,5rem);font-weight:900;letter-spacing:-.06em;overflow-wrap:anywhere;line-height:1}.bag-hero-graphic small{margin-top:1rem;letter-spacing:.16em}.shoe-category-card:focus-visible{outline:3px solid #ff3038;outline-offset:3px}@media(max-width:700px){.bag-hero-graphic{min-height:190px;box-shadow:9px 9px 0 #ff3038}}`);
await write('assets/shoes-category.css',`.shoe-hero{overflow:hidden;background:var(--blue);color:var(--white)}.shoe-hero-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(18rem,.95fr);gap:clamp(2rem,6vw,6rem);align-items:center;min-height:510px;padding-block:2rem}.shoe-hero-copy .breadcrumb{color:#fff}.shoe-hero-copy .breadcrumb a{color:#fff}.shoe-hero-copy .eyebrow{color:#fff}.shoe-hero-copy .page-title{max-width:740px;margin:.75rem 0;font-size:clamp(3rem,6.5vw,6rem);line-height:.92;letter-spacing:-.055em;text-transform:uppercase}.shoe-hero-copy>p:not(.eyebrow){max-width:560px;color:#eef2ff;font-size:1.1rem;line-height:1.6}.shoe-hero-art{display:grid;place-items:center;min-width:0}.shoe-hero-art img{display:block;width:min(100%,520px);max-height:430px;object-fit:contain}.shoe-intro-inner{max-width:780px}.shoe-intro-inner h2,.shoe-featured h2,.shoe-story h2{max-width:780px;margin:.4rem 0 1rem;font-size:clamp(2.2rem,5vw,4.5rem);line-height:.98;letter-spacing:-.045em;text-transform:uppercase}.shoe-intro-inner>p:last-child,.shoe-story-inner>p:not(.eyebrow){max-width:670px;color:#4f5c66;line-height:1.7}.shoe-subcategory-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}.shoe-category-card{position:relative;display:flex;min-height:235px;flex-direction:column;overflow:hidden;padding:1.25rem;border:1px solid #d7dce1;background:#fff;color:var(--ink);text-decoration:none;transition:transform .18s ease,background .18s ease}.shoe-category-card:hover{transform:translateY(-3px);background:#f1f4ff}.shoe-category-mark{position:absolute;right:1rem;top:.4rem;color:var(--blue);font-size:clamp(5rem,9vw,8rem);font-weight:900;line-height:1;letter-spacing:-.09em;opacity:.13}.shoe-category-card-adidas .shoe-category-mark,.shoe-category-card-dior .shoe-category-mark{color:var(--red)}.shoe-category-card strong{position:relative;margin-top:auto;font-size:clamp(1.5rem,2.7vw,2.4rem);line-height:1;letter-spacing:-.04em;text-transform:uppercase}.shoe-category-card .department-link{position:relative}.shoe-featured-panel{display:grid;grid-template-columns:1fr minmax(18rem,.8fr);gap:2rem;align-items:center;padding:clamp(1.5rem,5vw,4rem);background:var(--ink);color:var(--white)}.shoe-featured-panel p:not(.eyebrow){max-width:560px;color:#d8dee4;line-height:1.7}.shoe-featured-panel .text-link{color:#fff}.shoe-featured-art{position:relative;display:grid;place-items:center;min-height:300px;overflow:hidden;background:var(--red);color:var(--ink)}.shoe-featured-art span{position:relative;z-index:1;font-size:clamp(3rem,7vw,6rem);font-weight:900;line-height:.78;letter-spacing:-.06em;text-align:center}.shoe-featured-art i{position:absolute;right:-4rem;bottom:-6rem;width:18rem;height:18rem;border:2rem solid var(--blue);border-radius:50%}.shoe-story-inner{max-width:820px}
.shoe-brand-hero .button{margin-top:1rem}
.shoe-brand-products{columns:4;column-gap:1rem}
.shoe-brand-products > *{break-inside:avoid;margin-bottom:1rem}
.shoe-brand-products:empty{display:none}
.shoe-brand-products:not(:empty) + .catalog-state{display:none}
.catalog-state h3{margin:0 0 .4rem;font-size:1.2rem}
@media(max-width:900px){.shoe-brand-products{columns:2}.shoe-hero-grid{min-height:420px;grid-template-columns:minmax(0,1fr) minmax(15rem,.8fr);gap:1.5rem}.shoe-subcategory-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.shoe-category-card{min-height:205px}.shoe-featured-panel{grid-template-columns:1fr minmax(15rem,.8fr)}}@media(max-width:700px){.shoe-hero-grid{grid-template-columns:1fr;gap:.5rem;padding-block:1rem 2.5rem}.shoe-hero-copy .page-title{font-size:clamp(2.8rem,13vw,4.8rem)}.shoe-hero-art img{max-height:270px}.shoe-category-card{min-height:180px;padding:1rem}.shoe-featured-panel{grid-template-columns:1fr;padding:1.25rem}.shoe-featured-art{min-height:220px}.shoe-brand-hero .button{width:100%;text-align:center}}@media(max-width:390px){.shoe-subcategory-grid{gap:.65rem}.shoe-category-card{min-height:160px;padding:.8rem}.shoe-category-card strong{font-size:1.25rem}.shoe-category-card .department-link{font-size:.55rem}.shoe-category-mark{font-size:5rem}}@media(prefers-reduced-motion:reduce){.shoe-category-card{transition:none}}
/* Editorial waterfall slots on secondary category pages; never real listings. */
.shoe-brand-products{display:block;columns:4;column-gap:1rem;margin-top:1.5rem}
.shoe-brand-products>.waterfall-slot{display:block;break-inside:avoid;overflow:hidden;margin:0 0 1rem;border:1px solid #dbe1e8;background:#fff}
.waterfall-slot-art{position:relative;display:flex;align-items:flex-end;min-height:170px;padding:1rem;background:linear-gradient(145deg,#e9eef9,#dce4f2);color:#1a376b}
.waterfall-slot:nth-child(5n+2) .waterfall-slot-art{background:linear-gradient(145deg,#ffe8e9,#f4d6d8);color:#7d2530}
.waterfall-slot:nth-child(5n+3) .waterfall-slot-art{background:linear-gradient(145deg,#e7e8e9,#cbd2d9);color:#303d48}
.waterfall-slot:nth-child(5n+4) .waterfall-slot-art{background:linear-gradient(145deg,#f7f0e4,#e8dfd0);color:#665038}
.waterfall-slot-art::before{content:"";position:absolute;inset:14% 23%;border:2px solid currentColor;opacity:.18;border-radius:48% 48% 15% 15%;transform:rotate(-8deg)}
.waterfall-slot-art span{position:relative;z-index:1;font-size:.66rem;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
.waterfall-slot-meta{display:flex;justify-content:space-between;gap:.6rem;padding:.8rem .9rem;font-size:.7rem;color:#475569}
.waterfall-slot-meta strong{color:#101820;font-size:.7rem}
.shoe-brand-products.is-waterfall-preview+.catalog-state{display:block;margin-top:1rem;padding:1.1rem;border-left:3px solid #1457ff;background:#fff}
@media(max-width:900px){.shoe-brand-products{columns:3}}
@media(max-width:700px){.shoe-brand-products{columns:2;column-gap:.7rem}.shoe-brand-products>.waterfall-slot{margin-bottom:.7rem}.waterfall-slot-meta{padding:.6rem;flex-direction:column;gap:.2rem}.waterfall-slot-art{min-height:130px;padding:.65rem}}
@media(max-width:390px){.waterfall-slot-art span{font-size:.56rem;letter-spacing:.08em}}

/* Mobile waterfall refinement: preserve variable heights without clipping labels. */
.shoe-brand-products{column-fill:balance;max-width:100%}
.shoe-brand-products>.waterfall-slot{box-sizing:border-box;width:100%;max-width:100%;break-inside:avoid;page-break-inside:avoid;box-shadow:0 1px 2px #1018200a}
.waterfall-slot-art{box-sizing:border-box;overflow:hidden}
.waterfall-slot-meta{box-sizing:border-box;min-width:0;align-items:flex-start;flex-wrap:wrap;line-height:1.4}
.waterfall-slot-meta strong,.waterfall-slot-meta span{overflow-wrap:anywhere}
@media(max-width:700px){
 .shoe-brand-products{column-gap:12px;margin-top:1.2rem}
 .shoe-brand-products>.waterfall-slot{margin-bottom:12px}
 .waterfall-slot-art{padding:12px}
 .waterfall-slot-meta{padding:10px 11px;min-height:67px;justify-content:flex-start}
 .waterfall-slot-meta strong{font-size:clamp(.68rem,2.9vw,.78rem)}
 .waterfall-slot-meta span{font-size:clamp(.63rem,2.6vw,.72rem)}
 .shoe-brand-products.is-waterfall-preview+.catalog-state{margin-top:16px}
}
@media(max-width:390px){
 .shoe-brand-products{column-gap:10px}
 .shoe-brand-products>.waterfall-slot{margin-bottom:10px}
 .waterfall-slot-art{padding:10px}
 .waterfall-slot-meta{padding:9px;min-height:64px}
}

/* Approved live waterfall cards: natural image proportions, safe loading states. */
.shoe-brand-products>.waterfall-live-product{display:block;width:100%;max-width:100%;break-inside:avoid;page-break-inside:avoid;margin:0 0 1rem;overflow:hidden;border:1px solid #dbe1e8;background:#fff;color:#101820;text-decoration:none}
.waterfall-live-media{display:block;width:100%;min-height:130px;background:#edf0f4;overflow:hidden}
.waterfall-live-media img{display:block;width:100%;height:auto;max-width:100%;object-fit:contain}
.waterfall-image-fallback{display:grid;place-items:center;min-height:180px;padding:1rem;text-align:center;color:#526170;font-size:.8rem}
.waterfall-live-info{display:flex;flex-direction:column;gap:.35rem;padding:.8rem .9rem;overflow-wrap:anywhere;line-height:1.4}
.waterfall-live-info strong{font-size:.85rem}
.waterfall-live-info span{font-size:.78rem}
.waterfall-live-product:focus-visible{outline:3px solid #1457ff;outline-offset:3px}
@media(max-width:700px){.shoe-brand-products>.waterfall-live-product{margin-bottom:12px}.waterfall-live-info{padding:10px 11px}.waterfall-live-info strong{font-size:.75rem}.waterfall-image-fallback{min-height:130px}}
@media(max-width:390px){.shoe-brand-products>.waterfall-live-product{margin-bottom:10px}.waterfall-live-info{padding:9px}}

/* Clickable layout samples and responsive noncommercial detail preview. */
.shoe-brand-products>.waterfall-demo-link{color:inherit;text-decoration:none;cursor:pointer}
.waterfall-demo-link:focus-visible{outline:3px solid #1457ff;outline-offset:3px}
.waterfall-demo-link:hover .waterfall-slot-art{filter:brightness(.97)}
.demo-detail-layout{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(1.5rem,4vw,4rem);align-items:center;margin:2rem 0}
.demo-detail-art{display:grid;place-items:center;min-height:clamp(300px,45vw,520px);padding:2rem;background:linear-gradient(145deg,#e9eef9,#dce4f2);color:#1a376b;text-align:center}
.demo-detail-art span{font-weight:800;letter-spacing:.12em;font-size:clamp(.7rem,1.4vw,1rem)}
.demo-detail-copy{min-width:0;overflow-wrap:anywhere}
.demo-detail-copy h2{font-size:clamp(1.6rem,3vw,2.7rem)}
@media(max-width:700px){.demo-detail-layout{grid-template-columns:1fr}.demo-detail-art{min-height:320px}}
`);
await write('assets/site-pages.css',`/* Shared page layouts; retain the approved blue/red/charcoal/white identity. */
.content-narrow{max-width:54rem;margin-inline:auto}.legal-copy{line-height:1.75}.legal-copy h2{margin:2.5rem 0 .65rem;font-size:1.3rem}.draft-banner{padding:1rem;border-left:4px solid var(--red);background:#fff;color:var(--ink);font-weight:700}.catalog-toolbar{display:grid;grid-template-columns:minmax(14rem,2fr) repeat(2,minmax(10rem,1fr)) auto;gap:1rem;align-items:end;margin-bottom:1rem}.catalog-toolbar label{display:grid;gap:.4rem;font-size:.8rem;font-weight:800}.catalog-toolbar input,.catalog-toolbar select{min-height:2.8rem;width:100%;padding:.65rem .75rem;border:1px solid #9aa3ad;border-radius:0;background:#fff;color:var(--ink);font:inherit}.catalog-count{min-height:1.4rem;color:#4f5c66}.catalog-state{padding:1.3rem;border:1px solid #d7dce1;background:#fff}.catalog-state h2{margin:0 0 .4rem;font-size:1.2rem}.catalog-state p{margin:0;color:#4f5c66;line-height:1.6}.live-product-grid{margin-top:1rem}.live-product-card{display:block;border:1px solid #d7dce1;background:#fff;color:var(--ink);text-decoration:none}.live-product-card img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#f1f3f6}.live-product-meta{display:grid;gap:.4rem;padding:1rem}.live-product-price{font-weight:800;color:var(--blue)}.product-template{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(18rem,.9fr);gap:clamp(2rem,5vw,5rem);padding-block:2rem 5rem}.product-gallery-main img{display:block;width:100%;max-height:42rem;object-fit:contain;background:#f5f6f8}.product-gallery-thumbs{display:flex;gap:.65rem;margin-top:.75rem}.product-gallery-thumbs button{width:4.5rem;height:4.5rem;padding:.15rem;border:1px solid #9aa3ad;background:#fff}.product-gallery-thumbs img{width:100%;height:100%;object-fit:cover}.product-information .page-title{margin:.5rem 0}.product-price{font-size:1.4rem;font-weight:800}.product-description{line-height:1.7}.inquiry-note,.preview-note{color:#69747d;font-size:.9rem}.inquiry-actions{display:flex;flex-wrap:wrap;gap:.75rem;margin-block:1rem}.inquiry-actions[hidden]{display:none}.contact-feedback{min-height:1.5rem;color:var(--blue)}.contact-layout{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(16rem,.65fr);gap:clamp(1.5rem,4vw,4rem);align-items:start}.contact-panel,.contact-aside{padding:clamp(1.25rem,3vw,2rem);border:1px solid #d7dce1;background:#fff}.contact-panel h2,.contact-aside h2{margin:.35rem 0 .75rem}.contact-form{display:grid;gap:1rem;margin-top:1.5rem}.form-field{display:grid;gap:.45rem}.form-field label{font-weight:800}.form-field input,.form-field select,.form-field textarea{width:100%;min-height:2.9rem;padding:.7rem .8rem;border:1px solid #8e99a3;border-radius:0;background:#fff;color:var(--ink);font:inherit}.form-field textarea{min-height:10rem;resize:vertical}.form-field input:focus-visible,.form-field select:focus-visible,.form-field textarea:focus-visible{outline:3px solid var(--blue);outline-offset:2px}.field-hint{color:#59656f;font-size:.85rem;line-height:1.5}.contact-form .button{justify-self:start}.contact-form .contact-feedback{margin:0;line-height:1.5}
@media(max-width:900px) and (min-width:701px){.header-inner{gap:1rem}.menu-toggle{display:inline-flex;align-items:center;gap:.45rem}.nav-wrap{position:absolute;top:100%;left:0;right:0;display:none;padding:1rem 24px 1.25rem;background:var(--ink);border-top:1px solid #39434c;box-shadow:0 14px 24px #0003}.nav-wrap.is-open{display:block}.primary-nav ul{display:grid;gap:0}.primary-nav li{padding:.8rem 0;border-bottom:1px solid #39434c}.primary-nav a{display:block}}
@media(max-width:900px){.catalog-toolbar{grid-template-columns:repeat(2,minmax(0,1fr))}.product-template{grid-template-columns:1fr;gap:1.5rem}}
@media(max-width:600px){.catalog-toolbar{grid-template-columns:1fr}.catalog-toolbar .button{width:100%}.product-template{padding-top:.5rem}.product-gallery-main img{max-height:28rem}.inquiry-actions>*{flex:1 1 100%;text-align:center}}
@media(max-width:700px){.contact-layout{grid-template-columns:1fr}.contact-form .button{width:100%}}
.catalog-waterfall{display:block;columns:4;column-gap:1rem}
.catalog-waterfall .waterfall-live-product{display:block;break-inside:avoid;margin-bottom:1rem;overflow-wrap:anywhere}
.catalog-waterfall .waterfall-live-product img{width:100%;height:auto;aspect-ratio:auto;object-fit:contain;background:var(--paper)}
.catalog-waterfall .waterfall-image-fallback{display:grid;place-items:center;min-height:130px;padding:.75rem;text-align:center}
.catalog-more[hidden],.catalog-state[hidden]{display:none!important}
.catalog-more{margin-block:1rem;cursor:pointer}
[data-product-facts] dt{font-weight:700}
[data-product-facts] dd{margin:0 0 .5rem;overflow-wrap:anywhere}
@media(max-width:900px){.catalog-waterfall{columns:3}}
@media(max-width:700px){.catalog-waterfall{columns:2;column-gap:12px}.catalog-waterfall .waterfall-live-product{margin-bottom:12px}}
@media(max-width:390px){.catalog-waterfall{column-gap:10px}.catalog-waterfall .waterfall-live-product{margin-bottom:10px}}
`);
console.log(`Built ${pageNames.length} page templates and the read-only catalog layout.`);
