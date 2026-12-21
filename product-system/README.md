# Local product intake system

This local-only tool imports authorized CSV/JSON data, reads public Yupoo category and album pages, archives public images, prepares review records, and exports approved records as WooCommerce drafts. It never signs in, solves challenges, bypasses access controls, publishes products, or connects to production WordPress.

Public availability is recorded as `Public Source`; it is not commercial permission. Only an explicit supplier grant may be applied in the review data as `Commercial Use Confirmed`. WooCommerce export also requires `Approved`, confirmed authenticity, confirmed commercial image use, a non-test record, no duplicate, and no SKU conflict.

Commands are printed by `node product-system/cli.mjs`. The static review workbench is at `/product-review/` in the preview build. It stores edits only in the browser and downloads reviewed JSON; it does not send data anywhere.
