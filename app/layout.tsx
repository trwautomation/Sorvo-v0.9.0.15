import './globals.css';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Manrope, Inter } from 'next/font/google';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { generateOrganizationSchema, generateWebSiteSchema } from '@/lib/structuredData';
import { ConsentProvider } from '@/components/ConsentProvider';
import { CookieBanner } from '@/components/CookieBanner';
import { GoogleAdsTag } from '@/components/GoogleAdsTag';
import { GoogleAnalyticsTag } from '@/components/GoogleAnalyticsTag';
import { MetaPixelTag } from '@/components/MetaPixelTag';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sorvo.store';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Sorvo | Beter wonen begint hier',
    template: '%s | Sorvo',
  },
  description: 'Ontdek zorgvuldig geselecteerde woonaccessoires die eenvoud, gemak en modern design in elke ruimte samenbrengen.',
  authors: [{ name: 'Sorvo' }],
  openGraph: {
    type: 'website',
    locale: 'nl_NL',
    url: SITE_URL,
    siteName: 'Sorvo',
    title: 'Sorvo | Beter wonen begint hier',
    description: 'Ontdek zorgvuldig geselecteerde woonaccessoires die eenvoud, gemak en modern design in elke ruimte samenbrengen.',
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'Sorvo - Beter wonen begint hier',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sorvo | Beter wonen begint hier',
    description: 'Ontdek zorgvuldig geselecteerde woonaccessoires die eenvoud, gemak en modern design in elke ruimte samenbrengen.',
    images: [`${SITE_URL}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = generateOrganizationSchema();
  const webSiteSchema = generateWebSiteSchema();

  return (
    <html lang="nl">
      <head>
        <meta 
          name="facebook-domain-verification" 
          content="unujfkxc8o9hzhjy3kclyfnpj66kv3" 
        />
        
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
        />
      </head>
      <body className={`${inter.variable} ${manrope.variable} font-sans flex flex-col min-h-screen`}>
        <ConsentProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CookieBanner />
          <Suspense fallback={null}>
            <GoogleAdsTag />
            <GoogleAnalyticsTag />
            <MetaPixelTag />
          </Suspense>
        </ConsentProvider>
      </body>
    </html>
  );
}
