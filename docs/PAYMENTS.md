# Lommi pre-order payments

The owner chose **Shopify**, an **India-based seller**, **US$119 paid in full**, and **6–8 weeks estimated delivery**. Follow [CONVERSION-SETUP.md](CONVERSION-SETUP.md) for the exact store, pre-order app, gateway, email-list and Vercel configuration.

The landing page stays on Vercel. `/pre-order` explains the offer, then hands off to the actual Shopify product page. Its pre-order app applies the selling plan before checkout. Shopify's pre-order selling plans do not support legacy cart permalinks, so the app does not construct a direct-to-cart shortcut. Shopify hosts payment confirmation and keeps the order record; no redirect parameter is treated as proof of payment.

India is not currently supported by Shopify Payments. Shopify documents PayPal Express support for Indian merchants accepting USD purchases, and lists PayPal Express as compatible with pre-orders. Account verification and acceptance of the actual product and delivery window remain necessary. Other third-party gateways need explicit pre-order-app compatibility checks. Sources: [supported countries](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries), [PayPal India](https://help.shopify.com/en/manual/payments/paypal/paypal-india), [pre-orders](https://help.shopify.com/en/manual/products/purchase-options/pre-orders), [technical limitations](https://shopify.dev/docs/apps/build/purchase-options/deferred).

The full amount is collected at checkout after the customer reviews the offer. Do not hold a card authorization for the 6–8 week delivery interval. Orders, customer support, cancellations, refunds, shipping and fulfillment are managed in Shopify for this release. Buying does not automatically subscribe the customer to marketing.

Shipping costs/destinations, taxes/duties, cancellation/refund terms, tested phone compatibility and public seller/support details still need to be finalized. There is no invented free-shipping offer, guaranteed arrival date, discount, or refund promise. The connected Shopify account exists, but its currency is still INR and its catalog is empty. The product and payment setup must be completed and verified before setting `PREORDERS_ENABLED=true`.

Dodo is unsuitable for this hardware sale: its [Merchant Acceptance Policy](https://docs.dodopayments.com/miscellaneous/merchant-acceptance) excludes physical goods, including hardware bundled with digital delivery, and prelaunch offerings without immediate usable value. Lommi OS does not make a robot purchase a digital-only sale.

No payment SDK, secret key or custom order database is required for this hosted-product flow. Before adding custom fulfillment or order emails later, implement durable order state, signature-verified webhooks, unique event IDs, idempotency, refund/dispute handling, and reconciliation. Test in the provider's supported test mode, not with unapproved real charges.
