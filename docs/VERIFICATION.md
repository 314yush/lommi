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

## Deferred minor

After a successful signup the Turnstile widget is reset before the success view removes its container. Its registration is removed on component unmount, rather than immediately on success. This does not change subscriber or consent state; cleanup can be tightened before activation. It is recorded as a minor lifecycle issue, not a failed signup check.

Provider requests in automated tests are mocked. Real email delivery, confirmation, unsubscribe and provider quota have not been tested; they require the actual Buttondown and Turnstile accounts plus the domain and operator details. Those checks are required before opening the list. No campaign or payment was sent.
