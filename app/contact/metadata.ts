import { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sorvo.store';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Neem contact op met Sorvo. Heb je vragen over onze producten, bestellingen of verzending? Stuur ons een bericht en we reageren binnen 24-48 uur.',
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: 'Contact Sorvo - Wij helpen je graag',
    description: 'Heb je een vraag of hulp nodig? Stuur ons een bericht en we nemen zo snel mogelijk contact met je op.',
    url: `${SITE_URL}/contact`,
    siteName: 'Sorvo',
    type: 'website',
    locale: 'nl_NL',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Sorvo - Wij helpen je graag',
    description: 'Heb je een vraag of hulp nodig? Stuur ons een bericht en we nemen zo snel mogelijk contact met je op.',
  },
};
