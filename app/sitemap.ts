import type { MetadataRoute } from 'next';

import { extensions, profile, routes } from '@/portfolio.config';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = routes
    .filter((route) => route.path !== '/settings')
    .map((route) => ({
      url: new URL(route.path, profile.siteUrl).toString(),
      changeFrequency: 'monthly' as const,
      priority: route.path === '/' ? 1 : 0.8,
    }));

  const extensionPages = extensions.map((extension) => ({
    url: new URL(`/extensions/${extension.id}`, profile.siteUrl).toString(),
    changeFrequency: 'yearly' as const,
    priority: 0.3,
  }));

  return [...pages, ...extensionPages];
}
