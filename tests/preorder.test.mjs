import test from 'node:test';
import assert from 'node:assert/strict';
import { preorderConfig } from '../lib/preorder.mjs';

const offer = { PREORDERS_ENABLED: 'true', PREORDER_PRICE: '119', PREORDER_CURRENCY: 'USD', PREORDER_PAYMENT_KIND: 'full', SHOPIFY_STORE_DOMAIN: 'test-lommi.myshopify.com', SHOPIFY_PRODUCT_HANDLE: 'lommi', PREORDER_DELIVERY: 'Example delivery estimate', PREORDER_REFUNDS: 'Example refund policy', PREORDER_SHIPPING: 'Example shipping policy', LEGAL_NAME: 'Test Studio', LEGAL_ADDRESS: 'Test address', MERCHANT_COUNTRY: 'US', SUPPORT_EMAIL: 'help@example.com', VERCEL_ENV: 'production' };

test('an unconfigured offer displays the confirmed price without exposing checkout', () => {
  const cfg = preorderConfig({});
  assert.equal(cfg.enabled, false);
  assert.equal(cfg.checkoutUrl, '');
  assert.equal(cfg.price, '$119');
});

test('payment requires the complete offer, seller and explicit enablement', () => {
  for (const field of ['PREORDERS_ENABLED', 'PREORDER_PRICE', 'PREORDER_CURRENCY', 'PREORDER_PAYMENT_KIND', 'PREORDER_DELIVERY', 'PREORDER_REFUNDS', 'PREORDER_SHIPPING', 'LEGAL_NAME', 'LEGAL_ADDRESS', 'MERCHANT_COUNTRY', 'SUPPORT_EMAIL']) {
    const cfg = preorderConfig({ ...offer, [field]: '' });
    assert.equal(cfg.enabled, false, field);
    assert.equal(cfg.checkoutUrl, '', field);
  }
  assert.equal(preorderConfig(offer).enabled, true);
});

test('invalid and lookalike Shopify destinations cannot open payments', () => {
  for (const domain of ['javascript:alert(1)', 'https://test-lommi.myshopify.com', 'test-lommi.myshopify.com.evil.example', 'evil.example', 'user:pass@test-lommi.myshopify.com', 'test-lommi.myshopify.com:444', 'test-lommi.myshopify.com/cart', 'test-lommi.myshopify.com?amount=1', 'test-lommi.myshopify.com#changed', '-invalid.myshopify.com']) {
    const cfg = preorderConfig({ ...offer, SHOPIFY_STORE_DOMAIN: domain });
    assert.equal(cfg.enabled, false, domain);
    assert.equal(cfg.checkoutUrl, '');
  }
  for (const handle of ['', '../cart', 'lommi?price=1', 'lommi#checkout', '/lommi']) {
    assert.equal(preorderConfig({ ...offer, SHOPIFY_PRODUCT_HANDLE: handle }).enabled, false, handle);
  }
  assert.equal(preorderConfig(offer).checkoutUrl, 'https://test-lommi.myshopify.com/products/lommi');
});

test('preview deployments cannot expose a live payment link', () => {
  const cfg = preorderConfig({ ...offer, VERCEL_ENV: 'preview' });
  assert.equal(cfg.enabled, false);
  assert.equal(cfg.checkoutUrl, '');
});

test('a deposit requires an explanation of the remaining balance', () => {
  assert.equal(preorderConfig({ ...offer, PREORDER_PAYMENT_KIND: 'deposit' }).enabled, false);
  assert.equal(preorderConfig({ ...offer, PREORDER_PAYMENT_KIND: 'deposit', PREORDER_BALANCE: 'Example balance and payment timing' }).enabled, true);
});

test('invalid amounts and currencies never activate checkout with a fallback price', () => {
  for (const price of ['0', '-119', 'not-a-price', '119.001', '1e3', '1000000', ' 119', '00119']) {
    assert.equal(preorderConfig({ ...offer, PREORDER_PRICE: price }).enabled, false, price);
  }
  assert.equal(preorderConfig({ ...offer, PREORDER_CURRENCY: 'XXX' }).enabled, false);
});
