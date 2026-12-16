import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono } from 'next/font/google';

import Layout from '@/components/Layout';
import { bootScript } from '@/lib/bootScript';
import { profile } from '@/portfolio.config';

import '@/styles/globals.css';
import '@/styles/themes.css';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: `${profile.name} | Portfolio`,
    template: `%s | ${profile.name}`,
  },
  description: profile.metaDescription,
  keywords: profile.keywords,
  authors: [{ name: profile.name, url: profile.siteUrl }],
  creator: profile.name,
  openGraph: {
    type: 'website',
    title: `${profile.name}'s Portfolio`,
    description: profile.ogDescription,
    url: profile.siteUrl,
    siteName: `${profile.name}'s Portfolio`,
    images: [profile.ogImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${profile.name}'s Portfolio`,
    description: profile.ogDescription,
  },
};

export const viewport: Viewport = {
  // Updated to the visitor's theme on the client
  themeColor: '#1f2428',
  colorScheme: 'dark light',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={jetbrainsMono.variable} suppressHydrationWarning>
      <head>
        {/* Applies saved settings before first paint. The type flips on the
            client so React doesn't warn about rendering a script tag. */}
        <script
          type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: bootScript }}
        />
      </head>
      <body>
        <a href="#main-editor" className="skip-link">
          Skip to content
        </a>
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
