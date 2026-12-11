export const IMAGE_RIGHTS = ['Public Source', 'Commercial Use Confirmed', 'Pending Review'];
export const REVIEW_STATUSES = ['Collected', 'Image Review', 'Data Review', 'Authorization Review', 'Approved', 'Rejected', 'Imported Draft'];
export const AUTHENTICITY_STATUSES = ['Pending Review', 'Confirmed', 'Rejected'];
export const PRODUCT_FIELDS = ['product_id','source_url','collected_at','product_name','brand','category','subcategory','sku','description','regular_price','sale_price','currency','images','sizes','colors','stock_status','stock_quantity','supplier','image_rights_status','authenticity_status','review_status','is_test'];

export function assertEnum(value, values, field) {
  if (!values.includes(value)) throw new Error(`${field} must be one of: ${values.join(', ')}`);
  return value;
}
