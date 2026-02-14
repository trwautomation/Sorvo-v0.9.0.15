'use client';

import { useState } from 'react';
import { Cookie } from 'lucide-react';
import { useConsent } from './ConsentProvider';
import { acceptAllConsent, rejectNonEssentialConsent, ConsentState } from '@/lib/consent';

export function CookieBanner() {
  const { consentGiven, updateConsent } = useConsent();
  const [showCustomize, setShowCustomize] = useState(false);
  const [customConsent, setCustomConsent] = useState<ConsentState>({
    essential: true,
    analytics: false,
    marketing: false,
  });

  if (consentGiven) {
    return null;
  }

  const handleAcceptAll = () => {
    updateConsent(acceptAllConsent());
  };

  const handleRejectNonEssential = () => {
    updateConsent(rejectNonEssentialConsent());
  };

  const handleSaveCustom = () => {
    updateConsent(customConsent);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 animate-in slide-in-from-bottom duration-300">
      <div className="bg-linen border-t border-charcoal/[0.12] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {!showCustomize ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-start gap-2.5 sm:gap-3 flex-1">
                <Cookie className="w-4 h-4 sm:w-5 sm:h-5 text-graphite/70 flex-shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-graphite">
                  Wij gebruiken cookies om je ervaring te verbeteren en voor marketing.
                  Je kunt je voorkeuren aanpassen of alle cookies accepteren.
                </p>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
                <button
                  onClick={handleRejectNonEssential}
                  className="flex-[1.2] sm:flex-none px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium text-graphite/80 hover:text-graphite border border-charcoal/[0.2] rounded-md hover:bg-charcoal/[0.05] transition-colors whitespace-nowrap"
                >
                  Niet-essentieel weigeren
                </button>
                <button
                  onClick={() => setShowCustomize(true)}
                  className="flex-[0.8] sm:flex-none px-1.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-graphite/80 hover:text-graphite border border-charcoal/[0.2] rounded-md hover:bg-charcoal/[0.05] transition-colors whitespace-nowrap"
                >
                  Aanpassen
                </button>
                <button
                  onClick={handleAcceptAll}
                  className="flex-1 sm:flex-none px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium text-linen bg-charcoal hover:bg-charcoal/90 rounded-md transition-colors whitespace-nowrap"
                >
                  Alles accepteren
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-graphite">Cookievoorkeuren</h3>
                <button
                  onClick={() => setShowCustomize(false)}
                  className="text-graphite/60 hover:text-graphite transition-colors"
                  aria-label="Sluit aanpassingenpaneel"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-charcoal/[0.08]">
                  <div>
                    <p className="text-sm font-medium text-graphite">Essentieel</p>
                    <p className="text-xs text-graphite/60">Vereist voor websitefunctionaliteit</p>
                  </div>
                  <div className="relative inline-flex h-5 w-9 items-center rounded-full bg-charcoal cursor-not-allowed opacity-60">
                    <span className="inline-block h-3.5 w-3.5 transform rounded-full bg-white translate-x-4" />
                  </div>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-charcoal/[0.08]">
                  <div>
                    <p className="text-sm font-medium text-graphite">Analytisch</p>
                    <p className="text-xs text-graphite/60">Helpt ons begrijpen hoe bezoekers onze site gebruiken</p>
                  </div>
                  <button
                    onClick={() => setCustomConsent(prev => ({ ...prev, analytics: !prev.analytics }))}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      customConsent.analytics ? 'bg-charcoal' : 'bg-charcoal/30'
                    }`}
                    role="switch"
                    aria-checked={customConsent.analytics}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        customConsent.analytics ? 'translate-x-4' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-graphite">Marketing</p>
                    <p className="text-xs text-graphite/60">Gebruikt voor advertenties en gepersonaliseerde inhoud</p>
                  </div>
                  <button
                    onClick={() => setCustomConsent(prev => ({ ...prev, marketing: !prev.marketing }))}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      customConsent.marketing ? 'bg-charcoal' : 'bg-charcoal/30'
                    }`}
                    role="switch"
                    aria-checked={customConsent.marketing}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        customConsent.marketing ? 'translate-x-4' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowCustomize(false)}
                  className="px-4 py-2 text-sm font-medium text-graphite/80 hover:text-graphite border border-charcoal/[0.2] rounded-md hover:bg-charcoal/[0.05] transition-colors"
                >
                  Annuleren
                </button>
                <button
                  onClick={handleSaveCustom}
                  className="px-4 py-2 text-sm font-medium text-linen bg-charcoal hover:bg-charcoal/90 rounded-md transition-colors"
                >
                  Voorkeuren opslaan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
