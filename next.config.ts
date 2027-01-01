import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      { hostname: 'res.cloudinary.com', protocol: 'https' },
      { hostname: 'avatars.githubusercontent.com', protocol: 'https' },
      { hostname: 'imgur.com', protocol: 'https' },
      { hostname: 'media2.dev.to', protocol: 'https' },
    ],
  },
};

export default process.env.NODE_ENV === 'development'
  ? async (phase: string, context: { defaultConfig: unknown }) =>
      (await import('vibegarden/next/config')).withVibegarden(nextConfig)(
        phase,
        context
      )
  : nextConfig;
