import { writeFile } from 'node:fs/promises';
import { findDuplicates } from './normalize.mjs';

const csv = value => `"${String(value??'').replace(/"/g,'""')}"`;
export function preflight(products,{existingSkus=[]}={}) {
  const duplicateSkus=products.filter((p,i)=>products.findIndex(q=>q.sku===p.sku)!==i).map(p=>p.sku);
  const conflicts=products.filter(p=>existingSkus.includes(p.sku)).map(p=>p.sku);
  const errors=[];
  for(const p of products){if(p.review_status!=='Approved')errors.push(`${p.product_id}: review_status must be Approved`);if(p.is_test)errors.push(`${p.product_id}: TEST products cannot be exported`);if(p.image_rights_status!=='Commercial Use Confirmed')errors.push(`${p.product_id}: commercial image use not confirmed`);if(p.authenticity_status!=='Confirmed')errors.push(`${p.product_id}: authenticity not confirmed`);}
  if(duplicateSkus.length)errors.push(`Duplicate SKU: ${[...new Set(duplicateSkus)].join(', ')}`);if(conflicts.length)errors.push(`Existing SKU conflict: ${conflicts.join(', ')}`);
  if(findDuplicates(products).length)errors.push('Duplicate product records detected');
  return {ok:errors.length===0,errors};
}
export function toWooCommerceCsv(products,options={}) {
  const check=preflight(products,options);if(!check.ok)throw new Error(check.errors.join('\n'));
  const headers=['Type','SKU','Name','Published','Visibility in catalog','Short description','Description','Regular price','Sale price','Categories','Images','Attribute 1 name','Attribute 1 value(s)','Attribute 1 visible','Attribute 2 name','Attribute 2 value(s)','Attribute 2 visible','In stock?','Stock','Meta: brand','Meta: source_url'];
  const rows=products.map(p=>['simple',p.sku,p.product_name,'0','visible','',p.description,p.regular_price,p.sale_price,[p.category,p.subcategory].filter(Boolean).join(' > '),p.images.sort((a,b)=>a.sort_order-b.sort_order).map(i=>i.original_url).filter(Boolean).join(', '),'Size',p.sizes.join(', '),'1','Color',p.colors.join(', '),'1',p.stock_status==='instock'?'1':'0',p.stock_quantity,p.brand,p.source_url]);
  return [headers,...rows].map(row=>row.map(csv).join(',')).join('\n')+'\n';
}
export async function writeWooCommerceCsv(path,products,options){await writeFile(path,toWooCommerceCsv(products,options));}
