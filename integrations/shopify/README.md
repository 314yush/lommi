# Lommi Shopify signup extension

Prepared December 1, 2026 for Horizon 4.5.0 on `bivm7g-0g.myshopify.com`. These are the changed files, not a complete standalone theme. Do not upload this folder as a new theme or overwrite unrelated theme files.

Theme version `fa6b6512560af726a65d14cc87160d91681c531f` is saved and awaiting publication approval. The save returned no pending files or push errors. The page itself remains unpublished, and both Vercel conversion flags remain disabled.

The unpublished **Lommi updates** page uses handle `lommi-updates` and template suffix `lommi-signup`. The new layout keeps Shopify's document head, theme variables, scripts, editor support and skip link, with a focused signup page. Other templates keep their original layout. The approved logo is included as a theme asset; the pending Files upload is not needed.

`blocks/email-signup.liquid` extends the existing native customer form with optional explicit consent, a visible email label and an editable submission message. Existing instances retain their defaults. The Lommi page enables consent and moves its submit button after the checkbox. No custom email endpoint or customer-account password is involved.

The custom section loads its page-scoped stylesheet explicitly. Pending theme previews did not deliver the new section's compiled stylesheet, so an explicit asset link provides the same styles in preview and after publication. Copy, colors, URLs and an optional replacement logo remain editable in the theme editor. The active theme font settings are inherited.

## Validation and limits

- Shopify previews checked at 1440px and 390px using `/pages/contact?view=lommi-signup`. This alternate-template preview does not change the Contact page or publish the signup page.
- New section, layout, template and asset validation performed with the Shopify Liquid validator.
- The existing Horizon email block reports four `color.placeholder` schema errors in the bundled stateless validator. The untouched original reports the same four findings; they were not introduced by this change. The stateless validator also cannot resolve global settings without the full theme. Preserve the existing merchant settings; Shopify's actual save/render result is the next platform check.
- A screenshot does not verify email delivery, confirmation, unsubscribe, or keyboard interaction. No customer signup or outgoing email was submitted during preparation.

## Before activation

1. Finish the pending Shopify admin verification/login and return browser control.
2. Supply public seller name, business address and support email; configure the sender and privacy policy.
3. Enable marketing double opt-in and confirm the wording matches actual behavior.
4. Obtain explicit owner approval to publish the saved **Horizon** theme update. The Shopify editing guide requires this separately from saving edits.
5. Publish the hidden signup page and test signup, confirmation, unsubscribe and rejoin with an owner-controlled email.
6. Set `SHOPIFY_SIGNUP_PAGE_HANDLE=lommi-updates`, enable `WAITLIST_ENABLED`, and redeploy the Vercel site after the flow passes.

Paid pre-orders remain separate: change the store currency from INR to USD, configure a compatible pre-order app and approved gateway, supply shipping/refund terms, and test checkout before enabling `PREORDERS_ENABLED`.
