import type { MetadataRoute } from 'next';
import { publicConfig } from '../lib/signup.mjs';
export const dynamic = 'force-dynamic';
export default function sitemap(): MetadataRoute.Sitemap {
  const { enabled, origin } = publicConfig();
  return enabled ? ['', '/privacy', '/terms', '/contact'].map(path => ({ url: `${origin}${path}` })) : [];
}
