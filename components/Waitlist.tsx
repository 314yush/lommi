'use client';

import Link from 'next/link';
import Script from 'next/script';
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';

type Turnstile = { render: (container: HTMLElement, options: Record<string, unknown>) => string; reset: (id: string) => void; remove: (id: string) => void };
declare global { interface Window { turnstile?: Turnstile } }
type Props = { enabled: boolean; siteKey: string; newsletterUrl: string };

export function Waitlist({ enabled, siteKey, newsletterUrl }: Props) {
  const [token, setToken] = useState('');
  const [status, setStatus] = useState<'idle' | 'busy' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const result = useRef<HTMLDivElement>(null);
  const mountWidget = useCallback(() => {
    if (!enabled || !widget.current || !window.turnstile || widgetId.current !== null) return;
    widgetId.current = window.turnstile.render(widget.current, {
      sitekey: siteKey, action: 'waitlist', theme: 'light', size: 'flexible',
      callback: (value: string) => { setToken(value); setVerificationError(''); },
      'expired-callback': () => { setToken(''); setVerificationError('Verification expired. Please verify again.'); },
      'error-callback': () => { setToken(''); setVerificationError('Verification could not load. Please reload or try another browser.'); },
    });
  }, [enabled, siteKey]);
  useEffect(() => {
    mountWidget();
    return () => { if (widgetId.current !== null) window.turnstile?.remove(widgetId.current); widgetId.current = null; };
  }, [mountWidget]);
  useEffect(() => { if (status === 'success' || status === 'error') result.current?.focus(); }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || !token || status === 'busy') return;
    const form = new FormData(event.currentTarget);
    setStatus('busy'); setMessage('');
    try {
      const response = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.get('email'), country: form.get('country'), consent: form.get('consent') === 'on', website: form.get('website') || '', token }), signal: AbortSignal.timeout(25000) });
      const data = await response.json();
      if (response.status === 202 && widgetId.current !== null) {
        // Remove the widget before replacing its container with the inbox view.
        // Cleanup must never turn an accepted subscription into a UI failure.
        try { window.turnstile?.remove(widgetId.current); } catch { /* Best-effort third-party cleanup. */ }
        widgetId.current = null;
      }
      setMessage(typeof data.message === 'string' ? data.message : 'Please try again later.');
      setStatus(response.status === 202 ? 'success' : 'error');
    } catch { setStatus('error'); setMessage('We could not reach the signup service. Please try again.'); }
    finally { setToken(''); if (widgetId.current !== null) window.turnstile?.reset(widgetId.current); }
  }

  if (!enabled) return <div className="signup-card closed-signup"><span className="small-orbit" aria-hidden="true">↗</span><p className="eyebrow">IN THE MAKING</p><h3>Early access opens soon.</h3><p>We’re getting the first chapter ready. Come back here to join the list for build notes and launch news.</p><div className="form-footnote">Free to join when it opens.<br />No payment or reservation today.</div></div>;

  return <div className="signup-card">
    <Script id="turnstile" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={mountWidget} onError={() => setVerificationError('Verification could not load. Please reload or try another browser.')} />
    {status === 'success' ? <div ref={result} tabIndex={-1} className="signup-result" role="status"><span className="small-orbit" aria-hidden="true">✓</span><h3>Check your inbox.</h3><p>{message}</p><p className="form-footnote">Check your spam folder too. If you previously unsubscribed, use our <a href={newsletterUrl}>subscription page</a> to choose to rejoin.</p></div> : <form onSubmit={submit} aria-label="Join Lommi early access">
      <h3>Be there from the beginning.</h3>
      <label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required disabled={status === 'busy'} />
      <label htmlFor="country">Where will you be cooking?</label><select id="country" name="country" defaultValue="" required disabled={status === 'busy'}><option value="" disabled>Select your country or region</option><option value="US">United States</option><option value="CA">Canada</option><option value="MX">Mexico</option><option value="OTHER">Somewhere else</option></select>
      <div className="honey" aria-hidden="true"><label htmlFor="website">Leave this empty</label><input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
      <label className="consent"><input name="consent" type="checkbox" required disabled={status === 'busy'} /><span>I’d like product and launch emails from Lommi. I can unsubscribe anytime. <Link href="/privacy">Privacy policy</Link>.</span></label>
      <div ref={widget} className="verification" />
      {verificationError && <p className="form-error" role="alert">{verificationError}</p>}
      {status === 'error' && <div ref={result} tabIndex={-1} role="alert" className="form-error">{message}</div>}
      <button className="button form-submit" type="submit" disabled={!token || status === 'busy'}>{status === 'busy' ? 'Sending…' : 'Join the early-access list'} <span aria-hidden="true">↗</span></button>
      <p className="form-footnote">We’ll email you a confirmation link. Joining is free and does not reserve a unit.</p>
    </form>}
  </div>;
}
