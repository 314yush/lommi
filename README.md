# Lommi

The launch website for Lommi, a kitchen robot companion whose articulated arm holds the user's phone. The phone supplies the camera and screen. The site introduces the physical product and planned Lommi OS, then offers a verified email waitlist when the operator activates it.

Built with Next.js App Router, React, TypeScript, self-hosted fonts, Buttondown and Cloudflare Turnstile. Vercel hosts both the frontend and the small server-side signup endpoint. No separate backend server, database, user accounts or payment processor is needed for this first release.

## Local development

```sh
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

Open http://127.0.0.1:4182. Without complete configuration, the site displays an honest “Early access opens soon” state. It does not pretend to accept emails. Keep `.env.local` private.

```sh
npm test
npm run typecheck
npm run build
npm run start
```

The API tests use mocked providers and send no email. No production account credentials are needed to build or run them.

## Deployment

Source lives in [314yush/lommi](https://github.com/314yush/lommi), with `main` connected to the [Lommi Vercel project](https://vercel.com/314yushs-projects/lommi-site). Pushes to `main` trigger production deployments; other branches receive preview deployments. The project uses Next.js, Node 22 and repository root `.`. GitHub Actions runs verification, not a second deploy pipeline.

The current deployment remains protected by Vercel Authentication, with `WAITLIST_ENABLED=false` in Production and Preview. A custom domain and live signup configuration are still required before public launch.

Configure the domain, sender, legal details, and production environment variables using [the launch runbook](docs/LAUNCH.md). Preview environments always disable live signup. `WAITLIST_ENABLED=true` only opens collection when all required settings exist. Unconfigured and preview deployments tell crawlers not to index them; `noindex` is not access control.

Do not put secrets in `NEXT_PUBLIC_*` variables. The server sends the client only an allowlisted public configuration. Neither checkout nor a fake payment flow is included.

## Product and payment status

The hero is an AI-generated concept render. It shows the user's phone on the arm; the phone is not included. Compatibility, connection method, hardware specification, feature delivery, pricing and shipping remain unannounced. The logo and colors come from the approved Lommi brand kit. Font licenses are included in `public/fonts`.

Dodo's published policy excludes physical goods, including hardware, and prelaunch offerings without immediate usable value. Keep payments off. See [the payment decision and future checkout flow](docs/PAYMENTS.md) for the next phase.

## Useful files

| File | Purpose |
| --- | --- |
| `app/page.tsx` | Landing page and product story |
| `components/OSExplorer.tsx` | Keyboard-accessible OS feature explorer |
| `components/Waitlist.tsx` | Consent form, Turnstile, inbox and error states |
| `lib/signup.mjs` | Input validation and server-to-server signup orchestration |
| `app/api/waitlist/route.ts` | Vercel function entry point |
| `tests/signup.test.mjs` | Provider and abuse-boundary tests |
| `docs/LAUNCH.md` | Domain, email, GitHub and Vercel setup |
| `docs/PAYMENTS.md` | Why Dodo is unsuitable and the later reservation design |
| `design/BRAND-GUIDE.md` | Approved identity |

## Before opening the list

Run the verification commands, configure production services, test a real email you control through confirmation and unsubscribe, and complete the release checks in the runbook. Mocked tests and a successful build do not prove real email delivery. The website's privacy notice must reflect the actual operator and service setup before activation.
