# Verification record

November 30, 2026.

- 31 server tests passed after first observing them fail against the initial stub. They exercise config gating, input limits, explicit consent, origin checks, bot verification, duplicate and suppressed contacts, provider failures, rate limits, IP trust and non-disclosure.
- TypeScript check passed.
- Next.js production build passed.
- Browser review at 320, 390, 768 and 1440 CSS pixels found no horizontal overflow. The phone, arm and base are visible together in the hero.
- OS feature selection and arrow/Home keyboard navigation worked. The early-access link reached the honest closed state, privacy navigation worked, and the phone FAQ expanded.
- No browser console errors were observed during these checks.
- The security audit identified the initial Next.js version as vulnerable. Updated the exact version and lockfile to 16.4.6; installation audit reported zero vulnerabilities. Re-ran tests, typecheck and production build.
- Independent final code review found no critical or important issues.
- The first protected hosted deployment reached READY; authenticated checks returned HTTP 200 for the homepage, the phone hero and closed-waitlist content, and `noindex`. POST `/api/waitlist` returned the expected safe HTTP 503 while configuration was absent. The temporary automation bypass created by the verification CLI was revoked afterward; Vercel Authentication remained enabled.

- Review's minor widget-lifecycle finding was addressed: successful signup removes Turnstile before showing the inbox view; retries reset it. Cleanup cannot turn an accepted response into a UI failure. Subscriber and consent behavior are unchanged.

Provider requests in automated tests are mocked. Real email delivery, confirmation, unsubscribe and provider quota have not been tested; they require the actual Buttondown and Turnstile accounts plus the domain and operator details. Those checks are required before opening the list. No campaign or payment was sent.
