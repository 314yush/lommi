import type { MetadataRoute } from 'next';
import { publicConfig } from '../lib/signup.mjs';
export const dynamic = 'force-dynamic';
export default function robots(): MetadataRoute.Robots {
  const { available, origin } = publicConfig();
  return available ? { rules: { userAgent: '*', allow: '/' }, sitemap: `${origin}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } };
}
