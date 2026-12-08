# Services store: publish plan (prepared 2026-12-08, NOT applied to main)

Nothing here runs before the owner's explicit go (relayed by Ghost).

## Branches
- `feat/services-store` → PR meklads/GH#13 (preview: store pages `noindex`, header item in partials only).
- `feat/services-store-publish` (on top of it) = the publish change, ready:
  1. `scripts/build-services-store.mjs`: `ROBOTS = 'index,follow'`, pages regenerated.
  2. `sitemap.xml`: `shop.html` and `shop-en.html` added (`digital-products.html` stays `noindex`, as the old shop was).
  3. Header item «متجر الخدمات» / "Services store" added to all 203 built pages by
     `node scripts/patch-header-store-link.mjs` (one line per page, right before the existing "view all" link; idempotent; tested on a full copy: second run patches 0, each page gets exactly one added line). No full `npm run build`.

## To publish (after the owner says go)
1. Merge `feat/services-store-publish` into main (it contains everything in PR #13). Prefer: retarget/replace PR #13 with this branch, or merge #13 then this branch.
2. Pushing main triggers `.github/workflows/deploy.yml`: Coolify webhook redeploy, then Cloudflare purge (only if the secrets are set; otherwise do both by hand).

## After publish: checklist
- [ ] GitHub Actions "deploy" run green (or Coolify: Redeploy the GH app manually).
- [ ] Cloudflare: Purge cache (Everything, or at least shop.html, shop-en.html, digital-products.html, sitemap.xml, assets/services-store.css, assets/services-store.js, data/services-store.json and the patched pages).
- [ ] `curl -sI https://3dgraphicshouse.com/shop.html` → 200; page shows «متجر الخدمات», robots `index,follow`.
- [ ] Same for `shop-en.html` and `digital-products.html` (all old products present).
- [ ] Header on 3 random pages (AR/EN, one in a subfolder) shows the item and the link resolves.
- [ ] One real test request from the live store page (owner, once), arrives by email; WhatsApp opens with the ready message.
- [ ] Mobile 375: no horizontal scroll, images load.
- [ ] Search Console: submit sitemap / request indexing for shop.html and shop-en.html.
- [ ] Roll back if needed: revert the merge commit on main (redeploys automatically).
