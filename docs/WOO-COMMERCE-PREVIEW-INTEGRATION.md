# WooCommerce Store API integration for the static preview

The GitHub Pages preview is static. It does not connect to WooCommerce and currently shows an honest empty state in **New Arrivals**. The adapter in `assets/woocommerce-products.js` is intentionally dormant unless WordPress exposes the Store API discovery link or a configured `data-wc-store-api` root.

## Requirements before enabling a feed

1. For initial integration work, use a separate, authorized staging WordPress/WooCommerce site. Do not point the static preview at production without separate approval.
2. If production integration is approved later, use only the public Store API read endpoint and document the exact source domain and allowed preview origin before connecting it.
3. Confirm that the Store API endpoint returns only genuine **published** products. The intended read-only endpoint is `/wp-json/wc/store/v1/products?per_page=4&orderby=date&order=desc`.
4. Allow only the preview origin if cross-origin access is needed. Do not use credentials, customer data, supplier cost, inventory quantities, draft product records, or private API keys.
5. Verify product names, prices, currency and images against the approved catalog. Render only returned fields; an empty or failed response must remain an empty/unavailable state.
6. Keep write and transaction paths disabled: no cart, checkout, add-to-cart, payment, product mutation, or authenticated Store API calls.
7. Re-test browser console/network behavior and all supported viewports before publishing a connected preview.

The adapter uses an unauthenticated GET with `credentials: 'omit'`; it does not fabricate fallback products or prices. A static preview with no WordPress discovery link or explicit API root must continue to show its disconnected empty state.
