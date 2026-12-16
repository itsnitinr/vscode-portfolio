import type { MetadataRoute } from 'next';

import { profile } from '@/portfolio.config';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name}'s Portfolio`,
    short_name: profile.name,
    description: profile.ogDescription,
    start_url: '/',
    display: 'standalone',
    background_color: '#24292e',
    theme_color: '#1f2428',
    icons: [{ src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' }],
  };
}
