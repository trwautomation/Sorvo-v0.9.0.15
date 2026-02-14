/**
 * Google Tag (gtag.js) Bootstrap Utility
 *
 * This module provides a shared gtag initialization that can be used by
 * multiple Google services (Google Ads, GA4, etc.).
 *
 * Key Design Principles:
 * 1. Idempotent: initializeGtag() only loads the script and initializes once
 * 2. Shared: Multiple tags (Ads, GA4) share the same gtag instance
 * 3. Consent-aware: Tags should only call gtagConfig() after consent is granted
 *
 * Usage:
 * 1. Call initializeGtag() once when any marketing/analytics consent is granted
 * 2. Call gtagConfig(id) to register each service (Ads, GA4)
 * 3. Use gtagEvent() to track custom events
 *
 * Adding Google Analytics 4:
 * - Create a GoogleAnalyticsTag component similar to GoogleAdsTag
 * - Check hasAnalyticsConsent() before calling initializeGtag() and gtagConfig()
 * - Call gtagConfig('G-XXXXXXXXXX') with your GA4 measurement ID
 *
 * Future Google Consent Mode v2:
 * - Before initializeGtag(), set default consent state:
 *   gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ... })
 * - When consent changes, update with:
 *   gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted', ... })
 */

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

let gtagInitialized = false;

export function initializeGtag(): void {
  if (typeof window === 'undefined') {
    return;
  }

  if (gtagInitialized) {
    return;
  }

  gtagInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=AW-17780494140';
  document.head.appendChild(script);
}

export function gtagConfig(id: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined' || !window.gtag) {
    return;
  }

  if (params) {
    window.gtag('config', id, params);
  } else {
    window.gtag('config', id);
  }
}

export function gtagEvent(
  eventName: string,
  params?: Record<string, unknown>
): void {
  if (typeof window === 'undefined' || !window.gtag) {
    return;
  }

  if (params) {
    window.gtag('event', eventName, params);
  } else {
    window.gtag('event', eventName);
  }
}

export function isGtagInitialized(): boolean {
  return gtagInitialized;
}
