import type { MetadataRoute } from 'next';

import { profile } from '@/portfolio.config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/settings' },
    sitemap: new URL('/sitemap.xml', profile.siteUrl).toString(),
  };
}
