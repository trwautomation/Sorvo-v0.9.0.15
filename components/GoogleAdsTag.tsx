'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useConsent } from './ConsentProvider';
import { initializeGtag, gtagConfig, gtagEvent } from '@/lib/gtag';

/**
 * Google Ads Tag Component
 *
 * Consent Category: MARKETING
 *
 * This component loads and configures Google Ads tracking when marketing
 * consent is granted. It handles both initial page load and client-side
 * navigation events.
 *
 * Conversion ID: AW-17780494140
 *
 * How it works:
 * 1. If marketing consent is already granted on mount, initialize immediately
 * 2. If marketing consent is granted later (user accepts), initialize at that moment
 * 3. Track page views on client-side navigation using Next.js router
 *
 * Adding additional marketing tags (e.g., Facebook Pixel):
 * - Create a similar component that checks hasMarketingConsent()
 * - Use the same pattern: initialize on consent grant, track page views
 *
 * Adding Google Analytics 4 (analytics consent category):
 * - Create a GoogleAnalyticsTag component
 * - Check hasAnalyticsConsent() instead of hasMarketingConsent()
 * - Call initializeGtag() (shared bootstrap) and gtagConfig('G-XXXXXXXXXX')
 */

const GOOGLE_ADS_ID = 'AW-17780494140';

export function GoogleAdsTag() {
  const { hasMarketingConsent, consentGiven } = useConsent();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialized = useRef(false);

  useEffect(() => {
    if (!consentGiven) {
      return;
    }

    if (!hasMarketingConsent()) {
      return;
    }

    if (!initialized.current) {
      initializeGtag();
      gtagConfig(GOOGLE_ADS_ID);
      initialized.current = true;
    }
  }, [consentGiven, hasMarketingConsent]);

  useEffect(() => {
    if (!initialized.current) {
      return;
    }

    const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');

    gtagEvent('page_view', {
      page_path: url,
      page_title: document.title,
    });
  }, [pathname, searchParams]);

  return null;
}
