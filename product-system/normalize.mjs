import { createHash } from 'node:crypto';
import { AUTHENTICITY_STATUSES, IMAGE_RIGHTS, REVIEW_STATUSES, assertEnum } from './constants.mjs';

const text = value => value == null ? '' : String(value).trim();
const list = value => Array.isArray(value) ? value.map(text).filter(Boolean) : text(value).split(/[|,;]/).map(text).filter(Boolean);
const slug = value => text(value).normalize('NFKD').replace(/[^\w\s-]/g,'').trim().replace(/[\s_]+/g,'-').toLowerCase();
const digest = value => createHash('sha256').update(value).digest('hex');

export function uniqueSku(seed, used = new Set()) {
  const base = text(seed).toUpperCase().replace(/[^A-Z0-9-]/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'') || 'REVIEW';
  let sku = base, suffix = 2;
  while (used.has(sku)) sku = `${base}-${suffix++}`;
  used.add(sku);
  return sku;
}

export function normalizeProduct(input, { usedSkus = new Set(), collectedAt = new Date().toISOString() } = {}) {
  const sourceUrl = text(input.source_url || input.sourceUrl);
  const name = text(input.product_name || input.name);
  const productId = text(input.product_id) || `prd_${digest(`${sourceUrl}|${name}|${input.sku || ''}`).slice(0,16)}`;
  const images = (Array.isArray(input.images) ? input.images : list(input.images)).map((image, index) => typeof image === 'string'
    ? { original_url:image, local_path:'', role:index ? 'detail' : 'main', sort_order:index + 1, sha256:'', status:'pending' }
    : { original_url:text(image.original_url || image.url), local_path:text(image.local_path), role:image.role === 'main' ? 'main' : 'detail', sort_order:Number(image.sort_order) || index + 1, sha256:text(image.sha256), status:text(image.status) || 'pending' });
  const imageRights = text(input.image_rights_status) || 'Public Source';
  const authenticity = text(input.authenticity_status) || 'Pending Review';
  const review = text(input.review_status) || 'Collected';
  return {
    product_id:productId, source_url:sourceUrl, collected_at:text(input.collected_at) || collectedAt,
    product_name:name, brand:text(input.brand), category:text(input.category), subcategory:text(input.subcategory),
    sku:uniqueSku(text(input.sku) || `${input.is_test ? 'TEST-' : ''}${slug(name) || productId.slice(-8)}`, usedSkus),
    description:text(input.description), regular_price:text(input.regular_price), sale_price:text(input.sale_price), currency:text(input.currency),
    images, sizes:list(input.sizes), colors:list(input.colors), stock_status:text(input.stock_status),
    stock_quantity:input.stock_quantity === '' || input.stock_quantity == null ? '' : Number(input.stock_quantity), supplier:text(input.supplier),
    image_rights_status:assertEnum(imageRights, IMAGE_RIGHTS, 'image_rights_status'),
    authenticity_status:assertEnum(authenticity, AUTHENTICITY_STATUSES, 'authenticity_status'),
    review_status:assertEnum(review, REVIEW_STATUSES, 'review_status'), is_test:Boolean(input.is_test)
  };
}

export function findDuplicates(products) {
  const seen = new Map(), groups = [];
  const keys = product => [product.source_url && `url:${product.source_url}`, product.sku && `sku:${product.sku}`,
    product.product_name && `name:${product.product_name.toLowerCase()}`, ...product.images.filter(i=>i.sha256).map(i=>`image:${i.sha256}`)].filter(Boolean);
  products.forEach(product => keys(product).forEach(key => {
    if (seen.has(key)) groups.push({ reason:key.split(':')[0], key, product_ids:[seen.get(key), product.product_id] });
    else seen.set(key, product.product_id);
  }));
  return groups;
}
