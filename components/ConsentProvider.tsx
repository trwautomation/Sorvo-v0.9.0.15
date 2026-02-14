'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  ConsentState,
  DEFAULT_CONSENT,
  getStoredConsent,
  setStoredConsent,
  hasConsentBeenGiven,
} from '@/lib/consent';

/**
 * Consent Provider
 *
 * Provides cookie consent state throughout the application.
 *
 * Usage:
 * 1. Wrap your app with <ConsentProvider>
 * 2. Use useConsent() hook to access consent state and methods
 *
 * Adding new tags:
 * - For marketing tags (Google Ads, Facebook Pixel, etc.):
 *   Check hasMarketingConsent() before loading
 * - For analytics tags (GA4, Mixpanel, etc.):
 *   Check hasAnalyticsConsent() before loading
 *
 * Future Google Consent Mode v2 integration:
 * Map consent state to Google signals in the gtag component:
 * - analytics -> analytics_storage
 * - marketing -> ad_storage, ad_user_data, ad_personalization
 */

interface ConsentContextValue {
  consent: ConsentState;
  consentGiven: boolean;
  hasMarketingConsent: () => boolean;
  hasAnalyticsConsent: () => boolean;
  updateConsent: (consent: ConsentState) => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

interface ConsentProviderProps {
  children: ReactNode;
}

export function ConsentProvider({ children }: ConsentProviderProps) {
  const [consent, setConsent] = useState<ConsentState>(DEFAULT_CONSENT);
  const [consentGiven, setConsentGiven] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = getStoredConsent();
    if (stored) {
      setConsent(stored);
      setConsentGiven(true);
    } else {
      setConsentGiven(hasConsentBeenGiven());
    }
  }, []);

  const updateConsent = useCallback((newConsent: ConsentState) => {
    setConsent(newConsent);
    setStoredConsent(newConsent);
    setConsentGiven(true);
  }, []);

  const hasMarketingConsent = useCallback(() => {
    return consent.marketing;
  }, [consent.marketing]);

  const hasAnalyticsConsent = useCallback(() => {
    return consent.analytics;
  }, [consent.analytics]);

  const value: ConsentContextValue = {
    consent,
    consentGiven,
    hasMarketingConsent,
    hasAnalyticsConsent,
    updateConsent,
  };

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ConsentContext.Provider value={value}>
      {children}
    </ConsentContext.Provider>
  );
}

const defaultContextValue: ConsentContextValue = {
  consent: DEFAULT_CONSENT,
  consentGiven: false,
  hasMarketingConsent: () => false,
  hasAnalyticsConsent: () => false,
  updateConsent: () => {},
};

export function useConsent() {
  const context = useContext(ConsentContext);
  if (!context) {
    return defaultContextValue;
  }
  return context;
}
