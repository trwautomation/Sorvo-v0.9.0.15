'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useConsent } from './ConsentProvider';

/**
 * Meta Pixel Tag Component
 *
 * Consent Category: MARKETING
 *
 * This component loads and configures Meta (Facebook) Pixel tracking when
 * marketing consent is granted. It handles both initial page load and
 * client-side navigation events for single-page application (SPA) support.
 *
 * Pixel ID: 3793021290992633
 *
 * EEA Compliance:
 * - Respects GDPR and ePrivacy requirements for the European Economic Area
 * - No scripts or tracking code loads until explicit marketing consent is granted
 * - Works seamlessly with the consent management system
 *
 * How it works:
 * 1. If marketing consent is already granted on mount, initialize immediately
 * 2. If marketing consent is granted later (user accepts), initialize at that moment
 * 3. Track page views on client-side navigation using Next.js router
 * 4. First PageView is fired immediately after initialization
 *
 * Why manual PageView tracking:
 * - Next.js uses client-side navigation (no full page reloads)
 * - Automatic PageView tracking only fires on hard page loads
 * - Manual tracking ensures every route change is captured
 *
 * Adding additional Meta Pixel events:
 * - Import fbqEvent helper or call window.fbq directly
 * - Check hasMarketingConsent() before calling
 *
 * Common events:
 * ```tsx
 * // ViewContent - when viewing a product page
 * window.fbq('track', 'ViewContent', {
 *   content_name: 'Product Name',
 *   content_ids: ['SKU123'],
 *   content_type: 'product',
 *   value: 29.99,
 *   currency: 'EUR'
 * });
 *
 * // AddToCart - when adding item to cart
 * window.fbq('track', 'AddToCart', {
 *   content_ids: ['SKU123'],
 *   content_type: 'product',
 *   value: 29.99,
 *   currency: 'EUR'
 * });
 *
 * // Purchase - when completing a purchase
 * window.fbq('track', 'Purchase', {
 *   content_ids: ['SKU123', 'SKU456'],
 *   content_type: 'product',
 *   value: 59.98,
 *   currency: 'EUR',
 *   num_items: 2
 * });
 * ```
 */

declare global {
  interface Window {
    fbq: {
      (...args: unknown[]): void;
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: Window['fbq'];
  }
}

const META_PIXEL_ID = '3793021290992633';
const FB_SCRIPT_SRC = 'https://connect.facebook.net/en_US/fbevents.js';
const FB_SCRIPT_ID = 'meta-pixel-script';

function initializeMetaPixel(): void {
  if (typeof window === 'undefined') {
    return;
  }

  if (window.fbq && window.fbq.loaded) {
    return;
  }

  const fbq: Window['fbq'] = function (...args: unknown[]) {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, args as Parameters<typeof fbq.callMethod>);
    } else {
      fbq.queue?.push(args);
    }
  };

  if (!window._fbq) {
    window._fbq = fbq;
  }

  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];

  window.fbq = fbq;

  const existingScript =
    document.getElementById(FB_SCRIPT_ID) ||
    document.querySelector(`script[src="${FB_SCRIPT_SRC}"]`);

  if (!existingScript) {
    const script = document.createElement('script');
    script.id = FB_SCRIPT_ID;
    script.async = true;
    script.src = FB_SCRIPT_SRC;
    const firstScript = document.getElementsByTagName('script')[0];
    firstScript?.parentNode?.insertBefore(script, firstScript);
  }

  window.fbq('init', META_PIXEL_ID);
}

export function MetaPixelTag() {
  const { hasMarketingConsent } = useConsent();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialized = useRef(false);
  const lastTrackedPath = useRef<string | null>(null);

  const qs = searchParams?.toString();
  const currentUrl = qs ? `${pathname}?${qs}` : pathname;

  useEffect(() => {
    if (!hasMarketingConsent()) {
      return;
    }

    if (!initialized.current) {
      initializeMetaPixel();
      initialized.current = true;
      window.fbq('track', 'PageView');
      lastTrackedPath.current = currentUrl;
    }
  }, [hasMarketingConsent, currentUrl]);

  useEffect(() => {
    if (!initialized.current) {
      return;
    }

    if (!hasMarketingConsent()) {
      return;
    }

    if (lastTrackedPath.current === currentUrl) {
      return;
    }

    window.fbq('track', 'PageView');
    lastTrackedPath.current = currentUrl;
  }, [currentUrl, hasMarketingConsent]);

  return null;
}
