# WooCommerce product import preparation

This document prepares a safe catalog workflow. It does not contain product records and does not import anything.

## Approved route

1. Obtain owner-approved product names, descriptions, SKUs, prices, currencies, category assignments, images, variation attributes, and publication status.
2. Map only supplied data to `templates/product-import-header.csv`, following the WooCommerce built-in CSV importer/exporter format for the installed WooCommerce version.
3. Keep new or changed items in draft status during staging review. Do not create a price, SKU, stock amount, review, rating, or image attribution to fill a missing field.
4. Validate the CSV in an isolated staging WordPress/WooCommerce site, review the importer mapping and warnings, then inspect each imported draft and its variations.
5. Compare SKUs and product IDs before import so existing records are updated only when explicitly intended. Do not choose an overwrite/update option without a reviewed mapping.
6. Publish only after a separate owner approval. This preview has no importer, credentials, product write endpoint, or production connection.

## Required approvals and inputs

- Store owner approval for the source file, field mapping, category taxonomy, and publish state.
- Verified product identity and variation relationships.
- Approved image files and rights/attribution details.
- Approved prices and store currency.
- A recoverable staging snapshot before a bulk staging import.
- Production import requires separate explicit approval, a verified production restore point, and a reviewed change list.

## Not included

No supplier feeds, private WooCommerce REST API credentials, write APIs, product records, or stock updates are stored in this repository.
