import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Metadata } from 'next';
import { TrustBadges } from '@/components/TrustBadges';
import { FeaturedCollections } from '@/components/FeaturedCollections';
import { FAQSection } from '@/components/FAQSection';
import { ContactFormSection } from '@/components/ContactFormSection';

export const revalidate = 3600; // 1 hour - Homepage with dynamic collections

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sorvo.store';

export const metadata: Metadata = {
  title: 'Sorvo | Beter wonen begint hier',
  description: 'Ontdek zorgvuldig geselecteerde woonaccessoires die eenvoud, gemak en modern design in elke ruimte samenbrengen.',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'Sorvo | Beter wonen begint hier',
    description: 'Ontdek zorgvuldig geselecteerde woonaccessoires die eenvoud, gemak en modern design in elke ruimte samenbrengen.',
    url: SITE_URL,
    siteName: 'Sorvo',
    type: 'website',
    locale: 'nl_NL',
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
};

export default function Home() {
  return (
    <>
      <section className="relative min-h-[90vh] py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/hero.webp"
            alt="Modern woonkamerinterieur"
            fill
            priority
            unoptimized
            className="object-cover hero-background"
            quality={90}
            sizes="90vw"
          />
          <div className="absolute inset-0 bg-white/60" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-end pb-24 lg:pb-32">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h1 className="text-5xl lg:text-6xl font-bold text-graphite leading-tight">
              Beter wonen
              <span className="block text-charcoal">begint hier</span>
            </h1>
            <p className="text-xl text-graphite leading-relaxed max-w-xl mx-auto">
              Ontdek zorgvuldig geselecteerde woonaccessoires die eenvoud, gemak en modern design in elke ruimte samenbrengen.
            </p>
            <div className="flex justify-center pt-2">
              <Link
                href="/producten"
                className="inline-flex items-center justify-center bg-charcoal text-linen px-10 py-5 rounded-md text-xl font-medium hover:bg-charcoal/[0.92] focus:outline-none focus:ring-2 focus:ring-sage/40 transition-all duration-[250ms] hover:translate-x-1 group"
              >
                Bekijk Producten
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <TrustBadges />

      <FeaturedCollections />

      <FAQSection />

      <ContactFormSection />
    </>
  );
}
