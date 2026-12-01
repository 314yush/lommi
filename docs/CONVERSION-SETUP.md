# Activate Lommi's conversion flows

Confirmed by the owner on December 1, 2026:

- **US$119, paid in full**, for the hardware pre-order.
- **6–8 weeks estimated delivery**, displayed as after the order.
- Seller operates from **India**; intended first audience is North America.
- **Shopify** for commerce. The Vercel landing page stays in place.

Shopify is now connected: `bivm7g-0g.myshopify.com`. The store was verified empty and currently uses INR. Currency must change to USD before entering 119 as the product price. An unpublished **Lommi updates** page now exists at the handle `lommi-updates`, assigned to `page.lommi-signup`. The Horizon theme extension and its desktop/mobile preview are prepared; email delivery and payment setup remain unfinished. See [SHOPIFY-PRODUCT.md](SHOPIFY-PRODUCT.md) for the prepared offer and [the theme notes](../integrations/shopify/README.md) for activation. Never interpret a successful build or screenshot as a live signup/payment test.

## One store, two visitor paths

**Pre-order:** Lommi hero → `/pre-order` → Shopify product page with its pre-order app → Shopify checkout → Shopify order confirmation and order email.

**Signup:** Lommi hero → `/signup` → Shopify-hosted newsletter page → confirmation email → Shopify email-subscriber segment. A free signup is not a reservation. Marketing consent is separate from a paid order.

The product-page handoff is deliberate: Shopify's pre-order selling plans do not support legacy cart permalinks. Let the app add the required selling plan and show its terms on the actual Shopify product page. No payment keys, custom checkout, customer passwords, or homemade order database are needed in this repo.

## Create the store and offer

1. Create the Shopify store using the real Indian operator details. Set the store currency to USD before the first sale, and confirm the chosen gateway accepts USD for the actual business and product.
2. Publish **Lommi — kitchen robot companion** as a physical product at **119.00 USD**. Clearly label it a pre-order with estimated delivery **6–8 weeks after ordering**. State that the customer supplies the phone. Use the existing concept image with its label; do not claim tested phone compatibility before it is established.
3. Install a compatible pre-order app and configure **100% payment at checkout**. Check compatibility with the store's payment gateway and the actual fulfillment window. Do not use a deferred balance or a card authorization held for eight weeks.
4. Configure eligible North American destinations, actual shipping rates, tax/duty presentation, inventory/batch controls, return/cancellation policy, and support contact. Those terms are not yet supplied by the owner; do not invent free shipping or a refund guarantee.
5. Keep checkout guest-friendly. Enable order confirmations; keep marketing opt-in optional and unchecked. Shopify Orders is the source of truth for paid, refunded, cancelled and fulfilled orders.

### Payments from India

India is not on Shopify Payments' supported-country list. Shopify documents **PayPal Express for Indian merchants accepting USD purchases**, subject to business verification and account approval. Its pre-order help documentation identifies PayPal Express as a supported option; confirm the chosen app and gateway actually accept the product and lead time before activating.

Other Indian gateways may accept international cards but may not support Shopify's pre-order selling plans. Verify that combination instead of treating gateway availability as pre-order compatibility. Shopify checkout is not itself a merchant account. Gateway fees, Shopify's applicable third-party transaction fees, and currency conversion must be included in unit economics.

## Create the email list in Shopify

1. Use the prepared native Shopify customer form on the **Lommi updates** page. It asks for email and includes a required, unchecked marketing-consent box. No Forms app is required for this version.
2. Configure the real public operator details, privacy policy and sender. Keep checkout/order consent separate from newsletter consent.
3. Enable marketing double opt-in in Shopify Notifications. Verify the actual pending/confirmed subscription states and confirmation message before opening the page.
4. Publish the reviewed Horizon theme update only after the owner explicitly approves publication. Publish the currently hidden page when these settings are ready. The theme's approved Lommi logo, ivory/forest palette, text and links are editable.
5. Test a controlled email through signup, confirmation, unsubscribe, and an intentional rejoin. Use Shopify's email-subscriber segment for campaigns; do not send to every customer record. Only then enable the Vercel signup flag and page handle.

This removes the need for a separate Buttondown account. The original embedded Buttondown integration remains an optional alternative if an on-site form is preferred later. The native Shopify form runs on the Shopify store, not inside the Next.js page. Shopify Forms is another possible option if richer survey fields or form analytics become necessary.

## Vercel configuration

The current public site can use `APP_ORIGIN=https://lommi-site.vercel.app`; a custom domain is optional. Set these in **Production**, then redeploy:

| Setting | Value |
| --- | --- |
| `APP_ORIGIN` | `https://lommi-site.vercel.app` or the chosen canonical origin |
| `LEGAL_NAME`, `LEGAL_ADDRESS`, `SUPPORT_EMAIL` | Real public seller/contact information |
| `MERCHANT_COUNTRY` | `IN` |
| `SHOPIFY_STORE_DOMAIN` | Actual `your-store.myshopify.com` hostname |
| `SHOPIFY_PRODUCT_HANDLE` | Published product handle, e.g. `lommi` |
| `SHOPIFY_SIGNUP_PAGE_HANDLE` | Published form-page handle, e.g. `lommi-updates` |
| `WAITLIST_MODE` | `shopify` |
| `WAITLIST_ENABLED` | `true` once the hosted form is verified |
| `PREORDER_PRICE` | `119` |
| `PREORDER_CURRENCY` | `USD` |
| `PREORDER_PAYMENT_KIND` | `full` |
| `PREORDER_DELIVERY` | `6–8 weeks after your order` |
| `PREORDER_SHIPPING` | Confirmed destinations and shipping/tax/duty treatment |
| `PREORDER_REFUNDS` | Confirmed cancellation/refund terms |
| `PREORDERS_ENABLED` | `true` after the product, app, gateway and policies are verified |

Only a matching `*.myshopify.com` store and valid page/product handles produce outbound URLs. Preview deployments cannot expose live signup or payment links. The code cannot prove store ownership, app configuration, price, inventory, payment availability or whether the store is password-protected: check those in Shopify before opening the flows.

## Verify and operate

- Run `npm run check` and inspect desktop/mobile routes.
- Test the hosted signup with an email the owner controls.
- Use the supported gateway's test procedure for successful, declined and abandoned checkout; do not make a real charge merely to test.
- Verify the $119 USD full payment, 6–8 week estimate, shipping eligibility, final tax/shipping total, terms and confirmation match across both sites.
- No return URL on Lommi claims payment success. Orders and refunds are managed in Shopify, not browser state.
- Keep product/app and Vercel offer settings synchronized. Close the relevant flag and redeploy if the offer changes or the services fail.

## Official references

- [Pre-orders](https://help.shopify.com/en/manual/products/purchase-options/pre-orders)
- [Purchase-option limitations](https://shopify.dev/docs/apps/build/purchase-options/deferred)
- [PayPal Express for India](https://help.shopify.com/en/manual/payments/paypal/paypal-india)
- [Shopify Payments supported countries](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries)
- [Shopify Forms landing pages](https://help.shopify.com/en/manual/promoting-marketing/create-marketing/forms-app/create)
- [Email consent and double opt-in](https://help.shopify.com/en/manual/promoting-marketing/create-marketing/customer-contact-information)
