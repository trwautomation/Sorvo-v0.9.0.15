'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useConsent } from './ConsentProvider';
import { initializeGtag, gtagConfig, gtagEvent } from '@/lib/gtag';

/**
 * Google Analytics 4 Tag Component
 *
 * Consent Category: ANALYTICS
 *
 * This component loads and configures Google Analytics 4 (GA4) tracking when
 * analytics consent is granted. It handles both initial page load and client-side
 * navigation events.
 *
 * GA4 Measurement ID: G-JQBVXTWBB3
 *
 * How it works:
 * 1. If analytics consent is already granted on mount, initialize immediately
 * 2. If analytics consent is granted later (user accepts), initialize at that moment
 * 3. Track page views on client-side navigation using Next.js router
 * 4. Shares the same gtag instance with GoogleAdsTag (no duplicate scripts)
 *
 * Technical Details:
 * - Uses send_page_view: false to prevent automatic page_view on config
 * - All page_view events are sent explicitly via gtagEvent for consistent tracking
 * - This prevents double-counting the first page view
 *
 * Adding additional GA4 events:
 * - Import gtagEvent from '@/lib/gtag'
 * - Call gtagEvent('event_name', { param1: 'value', param2: 123 })
 * - Common events: 'add_to_cart', 'purchase', 'begin_checkout', 'search'
 * - Custom events: gtagEvent('custom_event_name', { custom_param: 'value' })
 *
 * Example usage in other components:
 * ```tsx
 * import { gtagEvent } from '@/lib/gtag';
 * import { useConsent } from '@/components/ConsentProvider';
 *
 * function ProductPage() {
 *   const { hasAnalyticsConsent } = useConsent();
 *
 *   const handleAddToCart = () => {
 *     if (hasAnalyticsConsent()) {
 *       gtagEvent('add_to_cart', {
 *         currency: 'USD',
 *         value: 29.99,
 *         items: [{ item_id: 'SKU123', item_name: 'Product Name' }]
 *       });
 *     }
 *   };
 * }
 * ```
 */

const GA4_MEASUREMENT_ID = 'G-JQBVXTWBB3';

export function GoogleAnalyticsTag() {
  const { hasAnalyticsConsent, consentGiven } = useConsent();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialized = useRef(false);

  // Initialize GA4 when analytics consent is granted
  useEffect(() => {
    if (!consentGiven) {
      return;
    }

    if (!hasAnalyticsConsent()) {
      return;
    }

    if (!initialized.current) {
      // Initialize the shared gtag instance (idempotent - only loads once)
      initializeGtag();

      // Configure GA4 with send_page_view: false to prevent automatic page_view
      // We handle all page_view events manually for consistent tracking
      gtagConfig(GA4_MEASUREMENT_ID, { send_page_view: false });

      initialized.current = true;
    }
  }, [consentGiven, hasAnalyticsConsent]);

  // Track page views on route changes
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
