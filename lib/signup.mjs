import { isIP } from 'node:net';
import { shopifyLinks } from './shopify.mjs';

const ACCEPTED = 'If a confirmation is needed, look out for an email from Lommi. Confirm your address to join the list. Already confirmed? You do not need to do anything.';
const UNAVAILABLE = 'Early access is temporarily unavailable. Please try again later.';
const COUNTRIES = new Set(['US', 'CA', 'MX', 'OTHER']);
const PRESERVED = new Set(['email_already_exists', 'subscriber_already_exists', 'subscriber_suppressed', 'subscriber_blocked', 'email_blocked']);
const MAX_BODY = 4096;
const TEST_KEY = /^[123]x0+/;

function normalizeEmail(value) {
  if (typeof value !== 'string') throw new Error('Enter a valid email address.');
  const email = value.trim().toLowerCase();
  const parts = email.split('@');
  const [local, domain] = parts;
  if (parts.length !== 2 || email.length > 254 || !local || local.length > 64 ||
      !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..') ||
      !domain || !domain.includes('.') || domain.length > 253 ||
      !domain.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) throw new Error('Enter a valid email address.');
  return email;
}

export function publicConfig(env = process.env) {
  let origin = '';
  try {
    const url = new URL(env.APP_ORIGIN || '');
    const localDev = env.NODE_ENV !== 'production' && !env.VERCEL && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if ((url.protocol === 'https:' || (localDev && url.protocol === 'http:')) && !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash) origin = url.origin;
  } catch { /* Unconfigured origin keeps signup closed. */ }
  let supportEmail = '';
  try { supportEmail = normalizeEmail(env.SUPPORT_EMAIL); } catch { /* No invented contact. */ }
  const username = /^[a-zA-Z0-9_-]{1,80}$/.test(env.BUTTONDOWN_USERNAME || '') ? env.BUTTONDOWN_USERNAME : '';
  const legalName = (env.LEGAL_NAME || '').trim();
  const legalAddress = (env.LEGAL_ADDRESS || '').trim();
  const merchantCountry = /^[A-Z]{2}$/.test(env.MERCHANT_COUNTRY || '') ? env.MERCHANT_COUNTRY : '';
  const production = env.VERCEL_ENV === 'production' || env.NODE_ENV === 'production';
  const siteKey = (env.TURNSTILE_SITE_KEY || '').trim();
  const validKeys = Boolean(siteKey && env.TURNSTILE_SECRET_KEY && (!production || (!TEST_KEY.test(siteKey) && !TEST_KEY.test(env.TURNSTILE_SECRET_KEY))));
  const canOpen = Boolean(env.WAITLIST_ENABLED === 'true' && env.VERCEL_ENV !== 'preview' && origin && supportEmail && legalName && legalAddress && merchantCountry);
  const shopify = env.WAITLIST_MODE === 'shopify';
  const newsletterUrl = shopify ? shopifyLinks(env).signupUrl : username ? `https://buttondown.com/${username}` : '';
  const hosted = Boolean(canOpen && newsletterUrl && (shopify || env.WAITLIST_MODE === 'hosted'));
  const enabled = Boolean(canOpen && !shopify && env.WAITLIST_MODE !== 'hosted' && username && validKeys && env.BUTTONDOWN_API_KEY);
  return { enabled, hosted, available: enabled || hosted, origin, siteKey: enabled ? siteKey : '', legalName, legalAddress, merchantCountry, supportEmail, newsletterUrl, newsletterProvider: shopify ? 'Shopify' : 'Buttondown' };
}

export function validateSignup(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !['email', 'country', 'consent', 'website', 'token', 'interest'].includes(key))) throw new Error('Invalid form fields.');
  const email = normalizeEmail(value.email);
  if (!COUNTRIES.has(value.country)) throw new Error('Choose your country or region.');
  if (value.consent !== true) throw new Error('Please confirm your consent to receive email updates.');
  if (typeof value.token !== 'string' || !value.token || value.token.length > 2048) throw new Error('Complete the verification and try again.');
  if (typeof value.website !== 'string' || value.website.length > 200) throw new Error('Invalid form fields.');
  const interest = value.interest ?? 'updates';
  if (!['updates', 'preorder'].includes(interest)) throw new Error('Invalid signup interest.');
  return { email, country: value.country, token: value.token, interest };
}

function reply(status, message, headers = {}) {
  return Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function boundedJson(request) {
  const length = request.headers.get('content-length');
  if (length && Number(length) > MAX_BODY) throw Object.assign(new Error('Too large'), { status: 413 });
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing form');
  let size = 0;
  const chunks = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY) { await reader.cancel(); throw Object.assign(new Error('Too large'), { status: 413 }); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

export async function handleSignup(request, env = process.env, dependencies = {}) {
  const config = publicConfig(env);
  if (!config.enabled) return reply(503, UNAVAILABLE);
  if (request.method !== 'POST') return reply(405, 'Use the signup form.', { Allow: 'POST' });
  if (request.headers.get('origin') !== config.origin || request.headers.get('sec-fetch-site') === 'cross-site') return reply(403, 'Please use the signup form on the Lommi website.');
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) return reply(415, 'The form could not be read.');
  let input;
  try { input = await boundedJson(request); }
  catch (error) { return reply(error.status === 413 ? 413 : 400, 'The form could not be read. Please try again.'); }
  if (input && typeof input === 'object' && typeof input.website === 'string' && input.website) return reply(202, ACCEPTED);
  let signup;
  try { signup = validateSignup(input); }
  catch (error) { return reply(400, error.message); }
  const fetcher = dependencies.fetch || fetch;
  const now = dependencies.now || (() => new Date());
  const forwarded = request.headers.get('x-vercel-forwarded-for') || '';
  const ip = env.VERCEL === '1' && isIP(forwarded) ? forwarded : undefined;
  try {
    const verification = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: signup.token });
    if (ip) verification.set('remoteip', ip);
    const challengeResponse = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: verification, signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (!challengeResponse.ok) return reply(503, UNAVAILABLE);
    const challenge = await challengeResponse.json();
    if (challenge.success !== true || challenge.hostname !== new URL(config.origin).hostname || challenge.action !== 'waitlist') return reply(403, 'Verification expired or failed. Please verify again.');
    const subscriber = { email_address: signup.email, type: 'unactivated', metadata: { country: signup.country, interest: signup.interest, source: 'lommi-website', consent_version: 'launch-updates-v1', consent_at: now().toISOString() }, referrer_url: `${config.origin}/signup`, ...(ip ? { ip_address: ip } : {}) };
    const response = await fetcher('https://api.buttondown.com/v1/subscribers', { method: 'POST', headers: { Authorization: `Token ${env.BUTTONDOWN_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(subscriber), signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (response.status === 429) return reply(429, 'We are receiving a lot of signups. Please try again later.', { 'Retry-After': '3600' });
    const result = await response.json();
    if (response.status === 201 && result.type === 'unactivated') return reply(202, ACCEPTED);
    if (response.status === 400 && PRESERVED.has(result.code)) return reply(202, ACCEPTED);
    return reply(503, UNAVAILABLE);
  } catch { return reply(503, UNAVAILABLE); }
}
