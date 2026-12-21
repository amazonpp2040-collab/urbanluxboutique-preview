# Product system V1 test report

Date: 2026-12-11

Scope: local preview branch only. No production WordPress, server, DNS, Nginx, database, or product catalog was accessed or changed.

## Fixture coverage

All five records in `product-system/fixtures/test-products.json` are synthetic, explicitly marked `TEST`, and blocked from WooCommerce export.

1. `TEST-001`: ordered main/detail images and multiple sizes.
2. `TEST-002`: multiple sizes.
3. `TEST-003`: multiple colors; public-source status without commercial authorization.
4. `TEST-004`: missing brand, description, price, stock, supplier and media.
5. `TEST-005`: intentional duplicate source URL of `TEST-001`.

## Safety assertions

- Publicly accessible media defaults to `Public Source`, never commercial permission.
- Authentication, CAPTCHA, access-control, and rate-limit responses stop collection.
- Every collected item starts in review; no automatic approval or publication exists.
- WooCommerce export uses `Published = 0` and requires Approved review, confirmed authenticity, confirmed commercial-use rights, non-test data, unique products, and non-conflicting SKUs.
- `Urban Step` is absent from the exporter and fixtures.

Run `node build-site.mjs`, `node --check product-system/cli.mjs`, and `node --test tests/*.test.mjs` for current results.
