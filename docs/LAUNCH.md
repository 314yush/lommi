# Launch and email operations

## What is built

The site can deploy to Vercel now with signup closed. Use [CONVERSION-SETUP.md](CONVERSION-SETUP.md) for the shortest launch path. Shopify Forms is now the chosen hosted signup path; see the conversion guide. Optional hosted Buttondown signup needs the public newsletter username and operator details; the embedded form additionally needs API and Turnstile credentials. A custom domain is optional. No invented business address or placeholder sender is published as real.

As of December 1, 2026, [314yush/lommi](https://github.com/314yush/lommi) is connected to [314yushs-projects / lommi-site](https://vercel.com/314yushs-projects/lommi-site). The production branch is `main`, the framework is Next.js, the root directory is `.`, and the project runtime is Node 22. Git pushes trigger Vercel deployments and the GitHub verification workflow. `WAITLIST_ENABLED=false` is configured in both Production and Preview. The production alias https://lommi-site.vercel.app is publicly accessible. Review deployment protection remains configured; no live signup service has been activated. CLI 68.0.0 was used temporarily; the globally installed older CLI was not changed.

The phone is the robot's head: user-owned camera and screen, held by the arm. The custom Lommi OS is described as the software system being built, not as an operating system that users must flash onto their phones. Phone compatibility and connection details remain open.

## The embedded form flow

1. Visitor reads about the physical companion and planned software.
2. Visitor enters email and country/region and explicitly checks email consent.
3. Turnstile verifies the submission. The server checks canonical origin, request size, fields, and the challenge's hostname and action.
4. The server creates a pending Buttondown subscriber with consent metadata.
5. The visitor sees a neutral inbox message. Buttondown sends the confirmation link.
6. The visitor confirms in Buttondown; only then are they active on the launch list.
7. Updates and unsubscribe links are managed in Buttondown. No additional app account is created.

The provider is the subscriber source of truth. No custom database or auth system is needed here. Duplicate, blocked and opted-out addresses are preserved; the website does not overwrite subscriber status. A person who wants to rejoin uses the hosted subscription page. API responses never expose subscriber IDs, stored addresses, or membership status.

## Optional Buttondown setup

Create the Lommi newsletter, configure an authenticated sending domain, a monitored reply-to address, the real sender name and mailing address, and its confirmation email. Use a dedicated account or newsletter credential with only the access the service supports; store it in Vercel as `BUTTONDOWN_API_KEY`. Set the public `BUTTONDOWN_USERNAME` to the correct hosted newsletter slug.

Keep confirmation enabled. This implementation explicitly submits `type: unactivated`, preserves existing subscribers, and avoids provider firewall bypass headers. New accounts have a documented default subscriber-create limit of 100 requests per day; arrange sufficient capacity with Buttondown before a launch spike. No API plan price or higher quota is assumed. Sources: [subscriber creation](https://docs.buttondown.com/api-subscribers-create), [error schema](https://docs.buttondown.com/api-error-codes).

Suggested confirmation subject: **One small step. Then you’re at the table.**

Suggested body, to enter in the provider's confirmation template:

> You asked to hear from Lommi. Confirm your email to get occasional build notes and launch news about our kitchen companion. Joining is free and doesn’t reserve a unit. If this wasn’t you, ignore this email.

Use the provider-generated confirmation link, not a hand-written token or URL. Include the real sender identity and mailing address in all launch updates. Do not import or email contacts without appropriate permission. No newsletter campaign is sent by this code.

## Turnstile and abuse controls

Create a managed Turnstile widget restricted to the production hostname. Put its public key in `TURNSTILE_SITE_KEY` and its secret in `TURNSTILE_SECRET_KEY`. The server validates tokens using Cloudflare's API and checks `hostname` and `action=waitlist`. Test keys cannot enable production signup. Tokens expire and are single-use; the form resets the widget after every attempt.

Before a public launch, configure a Vercel Firewall rate-limit rule for POST `/api/waitlist`, initially around 10 attempts per client IP per 10 minutes; review false positives for shared networks. Verify the rule and its availability in the actual Vercel plan. Turnstile and provider anti-abuse protections remain required. There is no misleading per-process rate counter in this app. Source: [Turnstile server verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

Only the Vercel-controlled `x-vercel-forwarded-for` header is trusted when `VERCEL=1`. Do not place another proxy in front without revisiting trusted-IP handling. IPs are forwarded for abuse prevention, not logged or saved by the application.

## Domain and configuration

You can use `APP_ORIGIN=https://lommi-site.vercel.app` now. To use a custom domain later, add the chosen domain in Vercel Project → Settings → Domains and apply exactly the DNS records Vercel supplies. Pick one canonical hostname and redirect the other to it. Set `APP_ORIGIN` to its HTTPS origin without a path. Use the same hostname in Turnstile. Add the email provider's exact DNS records separately; do not guess DKIM or SPF values, and do not create multiple SPF records for one hostname.

Set these variables in Vercel's **Production** environment, then redeploy:

For activation, change the project's Production `WAITLIST_ENABLED` value to `true` after the required settings and delivery checks are complete, then redeploy through the Git integration. Keep Preview disabled. Earlier CLI review deployments also had a deployment-level `false` override; do not reuse that override when activating the production site.

| Variable | Meaning |
| --- | --- |
| `WAITLIST_ENABLED` | `true` only after service setup and review |
| `WAITLIST_MODE` | `hosted` for the simplest launch, `embedded` for the form below |
| `APP_ORIGIN` | Canonical HTTPS website origin |
| `LEGAL_NAME` | Actual operator name |
| `LEGAL_ADDRESS` | Actual business mailing address, displayed publicly |
| `MERCHANT_COUNTRY` | Operator country, two uppercase letters |
| `SUPPORT_EMAIL` | Monitored public contact email |
| `BUTTONDOWN_USERNAME` | Public newsletter slug |
| `BUTTONDOWN_API_KEY` | Private API credential |
| `TURNSTILE_SITE_KEY` | Public widget key |
| `TURNSTILE_SECRET_KEY` | Private verification secret |

The private values must never be prefixed `NEXT_PUBLIC_`. Preview deployments keep collection disabled regardless of the flag. For an end-to-end test, use a temporary production deployment of a separate staging Vercel project, test hostname, separate Turnstile widget and separate Buttondown test list. Use only addresses you control. Remove test subscribers through the provider after testing.

## GitHub and Vercel

The directory is self-contained. Keep the unrelated cooking application's files outside this repository. The source archive excludes env files, dependencies, build outputs and platform account links.

The supplied public repository is connected and `main` is the production branch. No existing repository content was overwritten: the repository was empty before the initial push. The local `main` branch tracks `origin/main`.

Use feature branches and pull requests for subsequent changes. Require the `verify` GitHub check before merging if branch rules are configured. Configure Vercel Deployment Checks if the plan supports release gating; a green GitHub check alone does not automatically hold an independent Vercel deployment. Keep deployment protection enabled on review URLs. A `noindex` tag is not authentication.

The included GitHub Action only validates the site. Do not add a second automatic deploy workflow on top of Vercel's native integration. No Vercel token is needed in GitHub for this arrangement. Source: [Vercel GitHub integration](https://vercel.com/docs/git/vercel-for-github).

## Release checks

- `npm test`, `npm run typecheck`, and `npm run build` pass.
- Desktop and mobile hero clearly show the phone mounted on the robotic arm.
- Real operator, domain, public contact, compatibility caveats, and concept labels are correct.
- New controlled address gets a confirmation message and remains pending until clicked.
- Confirming activates that address; unsubscribe stops future updates.
- Submitting a confirmed or unsubscribed address does not overwrite it or silently reactivate it.
- Wrong origin, bot verification failure, expired token, provider outage, and rate limiting show safe errors.
- No emails, IPs, subscriber IDs or private credentials appear in app logs or responses.
- Firewall rule, provider quota, verified sender DNS, and reply-to mailbox are ready.
- Disable `WAITLIST_ENABLED` and redeploy to close collection if delivery or abuse issues occur.

## Routine operation

Review confirmed subscriber counts and region interest in Buttondown. Export only when needed and keep exports out of Git. Watch Vercel function errors and provider delivery/bounce signals; never add email addresses to log messages. Initially use the providers' dashboards rather than introducing analytics trackers. A later purchase does not automatically subscribe someone to marketing.
