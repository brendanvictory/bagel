# NYBE Checkout — "What happens next" block

A small Shopify app with two checkout UI extensions that show the same block:

| Extension | Page | Target |
| --- | --- | --- |
| `thank-you-next-steps` | Thank you page (right after payment) | `purchase.thank-you.block.render` |
| `order-status-next-steps` | Order status page in customer accounts | `customer-account.order-status.block.render` |

The content (shipping days, the Mon–Wed ship schedule, tracking, storage tip, help email) lives in
**`shared/NextSteps.jsx`** — edit it there and redeploy. It's static content only: no network calls and no
order data, so it can't slow down or break checkout.

This folder is **not part of the theme**: Shopify's GitHub theme sync ignores it, and nothing here goes live
until it is deployed with the Shopify CLI below.

## One-time setup

Needs Node 20+ and a Shopify account that can create apps for the store (store owner or a collaborator).

```bash
cd tools/checkout-extension
npm install
npm run link      # Shopify CLI: log in, "Create a new app" (e.g. "NYBE Checkout"); fills client_id in shopify.app.toml
npm run deploy    # builds both extensions and releases a new app version
```

Then install the app on the store (the CLI prints an install link, or use the app's page in the Dev Dashboard).

## Show it on the pages

1. Shopify admin → **Settings → Checkout → Customize**.
2. Page dropdown → **Thank you** → **Add block** → **What happens next (Thank you)** → drag it where you want
   (e.g. under "Your order is confirmed") → **Save**.
3. Page dropdown → **Order status** → **Add block** → **What happens next (Order status)** → **Save**.

To remove it: delete the block in the same editor (or uninstall the app). Nothing else on the site changes.

## Try it before showing customers

`npm run dev` opens a preview link to test the block on a development checkout without publishing it.
