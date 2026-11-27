# HomisePro — static storefront

Plain HTML/CSS/JS. No build step and no server needed.

## Deploy to Cloudflare Pages (homisepro.com)
1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
2. Name the project `homisepro` and upload this folder (or the zip). Click **Deploy**.
3. Open the project → **Custom domains** → **Set up a custom domain** → `homisepro.com` (add `www.homisepro.com` too).
   The domain is already on Cloudflare, so DNS is set up for you automatically.

`_headers` (security headers), `404.html`, `robots.txt` and `sitemap.xml` are picked up automatically.

## Before launch: replace these placeholders
Search all files for `[` and replace:
- `[Business street address, City, State ZIP]`: contact page and every legal page
- `[State]`: governing law in terms-of-service.html
- Check `support@homisepro.com` is a real inbox (Cloudflare Email Routing is free).

Have a lawyer review the legal pages. They are solid templates, not legal advice.

## Editing products
Everything is in `js/products.js`: name, price, compareAt (sale price), badge, images, description, details.
Copy one block to add a product, then add its URL to `sitemap.xml`.
Product photos currently come from Unsplash (free license). Swap in the client's real product photos before going live.

## Payments (currently SIMULATED)
`js/checkout.js` → `simulatePayment()` fakes a card processor. No card data leaves the browser.
Test cards: `4242 4242 4242 4242` succeeds, `4000 0000 0000 0002` is declined, `4000 0000 0000 9995` fails with insufficient funds.

To go live (recommended: **Stripe**):
- Easiest: create Stripe **Payment Links** / **Checkout**, and send the bag to a Cloudflare Pages Function that creates a Checkout Session (server-side secret key). Redirect to Stripe and handle the success URL.
- Or embed **Stripe Payment Element** in place of the card fields.
- Never put a secret key in front-end JS. Remove the yellow test banner on checkout.html.
- Turn on Stripe Tax (or similar) for US sales tax.

## Forms
The newsletter and contact forms validate on the front end and show a success message, but nothing is sent yet.
Connect them to Formspree, Mailchimp, Klaviyo, or a Cloudflare Pages Function before launch.
