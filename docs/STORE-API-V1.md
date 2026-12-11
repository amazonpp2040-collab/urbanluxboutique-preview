# WooCommerce Store API V1

On 2026-12-11, anonymous GET requests to the public WooCommerce Store API returned HTTP 200. The first two product pages returned empty arrays with `X-WP-Total: 0` and `X-WP-TotalPages: 0`. There were no published product fields, image URLs or product permalinks to inspect.

The public category endpoint confirmed these top-level WooCommerce IDs. Each category had a published product count of zero.

| Category | ID |
| --- | ---: |
| Shoes | 21 |
| Sunglasses | 23 |
| Watches | 19 |
| Bags | 20 |
| Clothing | 22 |
| Belts | 24 |
| Jewelry | 25 |
| Accessories | 26 |

Nike, Adidas, Jordan and Dior were absent as child categories of Shoes. When configured, the adapter checks the returned taxonomy, including empty categories, before requesting products by ID.

Responses to requests with `Origin: https://amazonpp2040-collab.github.io` did not contain `Access-Control-Allow-Origin`. The generated preview leaves `data-wc-store-api` empty. A browser-readable public endpoint and published products are needed to verify and activate a live connection.

The Chromium fixture intercepts requests within the test browser. Fixture products are defined in the test script and are absent from generated pages and public catalog responses.
