import type { MetadataRoute } from 'next';
import { publicConfig } from '../lib/signup.mjs';
export const dynamic = 'force-dynamic';
export default function robots(): MetadataRoute.Robots {
  const { enabled, origin } = publicConfig();
  return enabled ? { rules: { userAgent: '*', allow: '/' }, sitemap: `${origin}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } };
}
