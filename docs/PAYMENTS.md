# Payment decision and future preorder flow

## Dodo does not fit the hardware sale

As checked November 30, 2026, Dodo's [Merchant Acceptance Policy](https://docs.dodopayments.com/miscellaneous/merchant-acceptance) excludes physical goods, including computer hardware and physical items bundled with digital delivery. It also excludes prelaunch offerings without immediate usable value. The phone-powered robot is still hardware, even if Lommi OS accompanies it. Do not describe a hardware deposit as a software membership to route around that restriction.

No Dodo SDK, deposit button or fake checkout is included. The first release collects a free confirmed email list. A future standalone software product would need a separate honest eligibility assessment; it does not make the robot order eligible.

## Later processor choice

Standard [Stripe Checkout](https://docs.stripe.com/payments/checkout) is a candidate for a hosted hardware checkout, subject to the actual merchant country, business verification and approval for the specific preorder model. This is standard payment processing, not Stripe Managed Payments as merchant of record. Do not assume the availability of an account or that the processor takes on the seller's tax and fulfillment obligations.

Before implementation, establish the legal seller and merchant country, supported shipping regions, validated phone compatibility, hardware price, deposit or full-payment amount, taxes/shipping presentation, delivery estimate, cancellation and refund policy, support channel, and warranty/returns approach. Obtain processor approval for the actual lead time and product before collecting deposits.

## Recommended staged offer

Start with the free list and product updates. When a working prototype, manufacturing plan and realistic delivery window exist, invite confirmed subscribers to a clearly defined early batch. A founder price and a refundable deposit can be considered after margins, refund economics and processor rules are settled; neither is promised by the current website. Avoid fabricated countdowns, inventory numbers or shipping dates.

## Implementation design for that phase

1. Visitor reviews the real product, compatible phones, eligible shipping locations, exact amount due now, any later balance, delivery estimate and refund terms.
2. Server creates a durable pending order, stores the terms version, and uses a server-owned product/price ID to create hosted checkout. Never trust a price supplied by the browser.
3. Provider collects payment details; the application does not handle card data. Keep order email separate from optional marketing consent.
4. A signature-verified webhook is authoritative for payment status. Store each event ID with a uniqueness constraint, make transitions idempotent, and handle retries and out-of-order events.
5. Record an order as paid only after verifying the appropriate successful-payment event, currency, amount and matching checkout/order identifiers. An immediate checkout redirect is not proof of payment; asynchronous methods need their final success event.
6. Confirmation page reads the server's order state using an unguessable, access-controlled lookup. If the webhook is pending, display pending. Send one transactional receipt/order confirmation per transition.
7. Provide a support and cancellation path, record refunds, and process refund/dispute webhooks. Reconcile orders with the provider regularly.
8. If using a deposit, reconfirm shipping details and collect the balance through a separate authorized checkout when the product is ready. Do not silently charge an undisclosed balance.

Use a durable SQL database for orders, payment events and fulfillment state at that stage. There is no need to introduce that database for today's email waitlist. Test success, cancellation, duplicate events, payment failure, delayed payment, refund, wrong amount/currency and a lost browser redirect before enabling live mode. Source: [Stripe fulfillment guidance](https://docs.stripe.com/checkout/fulfillment).

## Open decisions

- Merchant country and legal seller.
- Production device, phone support, connection method and price.
- Shipping regions and credible delivery window.
- Free list → invitation → refundable deposit versus full preorder.
- Exact cancellation, refund, balance, tax and shipping terms.

These decisions block paid checkout, not publishing the informational site or preparing its email integration.
