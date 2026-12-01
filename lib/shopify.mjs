// Store ownership, product availability and payment settings are verified in
// Shopify during activation. Construct links only from the configured store.
export function shopifyLinks(env = process.env) {
  const domain = (env.SHOPIFY_STORE_DOMAIN || '').trim().toLowerCase();
  const validDomain = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.myshopify\.com$/.test(domain);
  const origin = validDomain ? `https://${domain}` : '';
  const handle = env.SHOPIFY_PRODUCT_HANDLE || '';
  const signupHandle = env.SHOPIFY_SIGNUP_PAGE_HANDLE || '';
  const validHandle = (value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 120;
  return {
    productUrl: origin && validHandle(handle) ? `${origin}/products/${handle}` : '',
    signupUrl: origin && validHandle(signupHandle) ? `${origin}/pages/${signupHandle}` : '',
  };
}
