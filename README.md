# Lommi

The launch website for Lommi, a kitchen robot companion whose articulated arm holds the user's phone. The phone supplies the camera and screen. The site introduces the physical product and planned Lommi OS, then offers separate pre-order and email signup paths.

Built with Next.js App Router, React, TypeScript, self-hosted fonts, Shopify-hosted conversion flows, with an optional Buttondown/Turnstile embedded signup. Vercel hosts both the frontend and the small server-side signup endpoint. Signup links to a Shopify Forms landing page. Pre-orders open the Shopify product page so its pre-order app can apply the selling plan before checkout. The embedded Buttondown confirmation form remains optional. No separate backend server, database, or user login is needed.

## Local development

```sh
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

Open http://127.0.0.1:4182. Without complete configuration, signup and payment stay closed; both routes explain their status. It does not pretend to accept emails. Keep `.env.local` private.

```sh
npm test
npm run typecheck
npm run build
npm run start
```

The API tests use mocked providers and send no email. No production account credentials are needed to build or run them.

## Deployment

Source lives in [314yush/lommi](https://github.com/314yush/lommi), with `main` connected to the [Lommi Vercel project](https://vercel.com/314yushs-projects/lommi-site). Pushes to `main` trigger production deployments; other branches receive preview deployments. The project uses Next.js, Node 22 and repository root `.`. GitHub Actions runs verification, not a second deploy pipeline.

The production alias https://lommi-site.vercel.app is publicly accessible. Live signup and payment services are not configured. A custom domain is optional. Start with [the conversion setup guide](docs/CONVERSION-SETUP.md).

Configure the domain, sender, legal details, and production environment variables using [the launch runbook](docs/LAUNCH.md). Preview environments always disable live signup. `WAITLIST_ENABLED=true` only opens collection when all required settings exist. Unconfigured and preview deployments tell crawlers not to index them; `noindex` is not access control.

Do not put secrets in `NEXT_PUBLIC_*` variables. The server sends the client only an allowlisted public configuration. Checkout opens only after a complete offer and Shopify store/product are configured. The app never claims a payment succeeded from a redirect.

## Product and payment status

The hero is an AI-generated concept render. It shows the user's phone on the arm; the phone is not included. Compatibility, connection method, hardware specification, feature delivery and shipping remain unannounced. The confirmed full pre-order price is $119 USD, with estimated delivery 6–8 weeks after ordering. The seller operates from India. The logo and colors come from the approved Lommi brand kit. Font licenses are included in `public/fonts`.

Dodo's published policy excludes physical goods, including hardware, and prelaunch offerings without immediate usable value. Shopify is the selected commerce platform, with a compatible pre-order app and gateway still to be set up. See [payment setup](docs/PAYMENTS.md).

## Useful files

| File | Purpose |
| --- | --- |
| `app/page.tsx` | Landing page and product story |
| `app/pre-order/page.tsx` | Product offer and hosted checkout path |
| `app/signup/page.tsx` | Dedicated free signup path |
| `lib/preorder.mjs` | Validated offer and Shopify handoff configuration |
| `components/OSExplorer.tsx` | Keyboard-accessible OS feature explorer |
| `components/Waitlist.tsx` | Consent form, Turnstile, inbox and error states |
| `lib/signup.mjs` | Input validation and server-to-server signup orchestration |
| `app/api/waitlist/route.ts` | Vercel function entry point |
| `tests/signup.test.mjs` | Provider and abuse-boundary tests |
| `docs/LAUNCH.md` | Domain, email, GitHub and Vercel setup |
| `docs/PAYMENTS.md` | Hosted checkout setup and order operations |
| `design/BRAND-GUIDE.md` | Approved identity |

## Before opening the list

Run the verification commands, configure production services, test a real email you control through confirmation and unsubscribe, and complete the release checks in the runbook. Mocked tests and a successful build do not prove real email delivery. The website's privacy notice must reflect the actual operator and service setup before activation.
