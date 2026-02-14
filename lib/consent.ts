/**
 * Cookie Consent Management
 *
 * This module provides types and utilities for managing user cookie consent.
 *
 * Consent Categories:
 * - essential: Always enabled, required for site functionality (cannot be disabled)
 * - analytics: Tracking for site analytics (e.g., Google Analytics 4)
 * - marketing: Marketing and advertising (e.g., Google Ads, Facebook Pixel)
 *
 * Future: This system is designed to be extended for Google Consent Mode v2.
 * The consent state can be mapped to Google consent signals:
 * - analytics_storage: maps to analytics consent
 * - ad_storage, ad_user_data, ad_personalization: maps to marketing consent
 */

export interface ConsentState {
  essential: true;
  analytics: boolean;
  marketing: boolean;
}

export const CONSENT_STORAGE_KEY = 'cookie_consent';

export const DEFAULT_CONSENT: ConsentState = {
  essential: true,
  analytics: false,
  marketing: false,
};

export function getStoredConsent(): ConsentState | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!stored) {
      return null;
    }

    const parsed = JSON.parse(stored);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof parsed.analytics === 'boolean' &&
      typeof parsed.marketing === 'boolean'
    ) {
      return {
        essential: true,
        analytics: parsed.analytics,
        marketing: parsed.marketing,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredConsent(consent: ConsentState): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consent));
  } catch {
    console.warn('Failed to store consent preferences');
  }
}

export function hasConsentBeenGiven(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  return localStorage.getItem(CONSENT_STORAGE_KEY) !== null;
}

export function acceptAllConsent(): ConsentState {
  return {
    essential: true,
    analytics: true,
    marketing: true,
  };
}

export function rejectNonEssentialConsent(): ConsentState {
  return {
    essential: true,
    analytics: false,
    marketing: false,
  };
}
