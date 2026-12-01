import { shopifyLinks } from './shopify.mjs';

// Shopify owns product selection, payment, confirmation and the order record.
// Never infer a paid order from a return URL or a browser query parameter.
export function preorderConfig(env = process.env) {
  const validAmount = /^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/.test(env.PREORDER_PRICE || '') && Number(env.PREORDER_PRICE) > 0;
  const amount = validAmount ? Number(env.PREORDER_PRICE) : 119;
  // Owner-confirmed offer: US$119 in full, 6–8 weeks estimated delivery.
  const currency = ['USD', 'CAD'].includes(env.PREORDER_CURRENCY) ? env.PREORDER_CURRENCY : 'USD';
  const price = new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount).replace(/\.00$/, '');
  const kind = ['full', 'deposit'].includes(env.PREORDER_PAYMENT_KIND) ? env.PREORDER_PAYMENT_KIND : 'full';
  const delivery = (env.PREORDER_DELIVERY || '6–8 weeks after your order').trim();
  const refunds = (env.PREORDER_REFUNDS || '').trim();
  const shipping = (env.PREORDER_SHIPPING || '').trim();
  const balance = (env.PREORDER_BALANCE || '').trim();
  // Cart permalinks do not support Shopify pre-order selling plans. Send the
  // buyer to the real product page so its pre-order app can apply the plan.
  const checkoutUrl = shopifyLinks(env).productUrl;
  const operatorReady = Boolean(env.LEGAL_NAME?.trim() && env.LEGAL_ADDRESS?.trim() && /^[A-Z]{2}$/.test(env.MERCHANT_COUNTRY || '') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.SUPPORT_EMAIL || ''));
  const enabled = Boolean(env.PREORDERS_ENABLED === 'true' && env.VERCEL_ENV !== 'preview'
    && validAmount && env.PREORDER_CURRENCY === currency
    && env.PREORDER_PAYMENT_KIND === kind && env.PREORDER_DELIVERY?.trim() && delivery && refunds && shipping
    && (kind !== 'deposit' || balance) && operatorReady && checkoutUrl);
  return { enabled, price, amount, currency, kind, delivery, refunds, shipping, balance, checkoutUrl: enabled ? checkoutUrl : '' };
}
