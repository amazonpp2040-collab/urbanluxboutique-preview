# UrbanLuxBoutique Frontend Delivery

## Current preview

- Public preview: <https://amazonpp2040-collab.github.io/urbanluxboutique-preview/>
- Source branch: `codex/full-homepage-preview` (PR #3; keep open and unmerged until owner review).
- Hosting: GitHub Pages publishes the repository root. The site uses relative paths and can be served from the repository project path or a static-host document root.
- Required pages: Home, Shop, Collections, eight department routes, Product Detail, About, Contact, FAQ, Privacy Policy, Terms, and Shipping & Returns.

## Local verification

Run from the repository root with Node.js installed:

```sh
node build-site.mjs
node --check build-site.mjs
node --test tests/*.test.mjs
```

The build writes the static page tree in place. Review the resulting diff before committing. For a local preview, serve the repository root with a static HTTP server; do not point it at a production WordPress directory.

## Domain-ready static deployment

The site is a portable static frontend. To use an independent domain later, configure the chosen static host to publish the repository root and follow that provider's current custom-domain and TLS instructions. Domain, DNS, HTTPS, and production WordPress changes are outside this PR and require separate owner approval. Do not add a custom-domain file or alter DNS until the owner confirms the exact domain and host.

The GitHub Pages preview remains `noindex,nofollow`. Before any public launch, the owner must approve final legal/policy copy and business contact details, then explicitly review the SEO indexing change. No deployment to `urbanluxboutique.com` is included here.

## Store and data boundaries

- No WooCommerce endpoint is configured for the public preview; catalog pages show a truthful empty state.
- Do not seed products, prices, stock, testimonials, or contact details.
- Cart, checkout, add-to-cart, and payment are absent.
- The Contact page form is a local-only interaction demonstration. It validates fields in the browser and explicitly confirms that no message was sent or retained. Its fallback GET has no named controls, so form values are not included if JavaScript is unavailable.
- Privacy, Terms, and Shipping & Returns pages remain review frameworks. They are not approved legal or operational commitments.

## Rollback

GitHub Pages publishes the configured branch contents. To revert a future preview-only change, revert its commit on `codex/full-homepage-preview` and let Pages rebuild. Do not use force-push. Production deployment and DNS rollback require a separately approved plan based on the selected host.
