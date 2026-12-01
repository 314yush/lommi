'use client';

import Link from 'next/link';
import Script from 'next/script';
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';

type Turnstile = { render: (container: HTMLElement, options: Record<string, unknown>) => string; reset: (id: string) => void; remove: (id: string) => void };
declare global { interface Window { turnstile?: Turnstile } }
type Props = { enabled: boolean; hosted?: boolean; siteKey: string; newsletterUrl: string; newsletterProvider?: string; interest?: 'updates' | 'preorder' };

export function Waitlist({ enabled, hosted = false, siteKey, newsletterUrl, newsletterProvider = 'Buttondown', interest = 'updates' }: Props) {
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
      const response = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.get('email'), country: form.get('country'), consent: form.get('consent') === 'on', website: form.get('website') || '', token, interest }), signal: AbortSignal.timeout(25000) });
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

  if (hosted && newsletterUrl) return <div className="signup-card hosted-signup"><p className="eyebrow">A SEAT AT THE TABLE</p><h3>Good things are cooking.</h3><p>Get Lommi build notes, product news, and the next pre-order announcement in your inbox.</p><a className="button form-submit" href={newsletterUrl}>Sign up for updates <span aria-hidden="true">↗</span></a><p className="form-footnote">Continue to our email signup page, hosted by {newsletterProvider}. Free to join. Confirm your email to subscribe; unsubscribe anytime. <Link href="/privacy">Privacy policy</Link>.</p></div>;

  if (!enabled) return <div className="signup-card closed-signup"><span className="small-orbit" aria-hidden="true">✳</span><p className="eyebrow">THE LOMMI LETTER</p><h3>A little future in your inbox.</h3><p>Product reveals, build notes, and news about the first pre-orders.</p><p className="signup-availability" role="status">Email signup is not open yet. We’re finishing setup.</p><p className="form-footnote">No email has been collected. Joining the list will be free and won’t reserve a unit.</p></div>;

  return <div className="signup-card">
    <Script id="turnstile" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={mountWidget} onError={() => setVerificationError('Verification could not load. Please reload or try another browser.')} />
    {status === 'success' ? <div ref={result} tabIndex={-1} className="signup-result" role="status"><span className="small-orbit" aria-hidden="true">✓</span><h3>Check your inbox.</h3><p>{message}</p><p className="form-footnote">Check your spam folder too. If you previously unsubscribed, use our <a href={newsletterUrl}>subscription page</a> to choose to rejoin.</p><Link href="/pre-order" className="text-link">Explore the Lommi pre-order <span aria-hidden="true">↗</span></Link></div> : <form onSubmit={submit} aria-label="Sign up for Lommi updates">
      <h3>{interest === 'preorder' ? 'Hear when pre-orders open.' : 'Good things are cooking.'}</h3>
      <label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required disabled={status === 'busy'} />
      <label htmlFor="country">Where will you be cooking?</label><select id="country" name="country" defaultValue="" required disabled={status === 'busy'}><option value="" disabled>Select your country or region</option><option value="US">United States</option><option value="CA">Canada</option><option value="MX">Mexico</option><option value="OTHER">Somewhere else</option></select>
      <div className="honey" aria-hidden="true"><label htmlFor="website">Leave this empty</label><input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
      <label className="consent"><input name="consent" type="checkbox" required disabled={status === 'busy'} /><span>I’d like product and launch emails from Lommi. I can unsubscribe anytime. <Link href="/privacy">Privacy policy</Link>.</span></label>
      <div ref={widget} className="verification" />
      {verificationError && <p className="form-error" role="alert">{verificationError}</p>}
      {status === 'error' && <div ref={result} tabIndex={-1} role="alert" className="form-error">{message}</div>}
      <button className="button form-submit" type="submit" disabled={!token || status === 'busy'}>{status === 'busy' ? 'Sending…' : interest === 'preorder' ? 'Notify me about pre-orders' : 'Sign up for updates'} <span aria-hidden="true">↗</span></button>
      <p className="form-footnote">We’ll email you a confirmation link. Joining is free and does not reserve a unit.</p>
    </form>}
  </div>;
}
