import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  type AnalyticsConsent,
} from '../lib/seo/analytics';

/**
 * Compact, non-intrusive GDPR / Privacy consent control for optional GA4 analytics.
 * Analytics scripts never execute unless the visitor explicitly chooses "Accept".
 */
export function CookieConsentBanner() {
  const [consent, setConsent] = useState<AnalyticsConsent>(() =>
    getAnalyticsConsent()
  );

  if (consent !== 'unset') return null;

  const handleDecision = (choice: 'granted' | 'denied') => {
    setAnalyticsConsent(choice);
    setConsent(choice);
  };

  return (
    <aside
      role="dialog"
      aria-label="Privacy and analytics preferences"
      data-testid="cookie-consent-banner"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-[380px] z-40 bg-white border border-[#E4E4E7] shadow-[0_14px_34px_rgba(20,20,20,0.12)] p-4 space-y-3"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#0F3D2E] mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E]">
            Privacy Preferences
          </p>
          <p className="text-[12.5px] leading-relaxed text-[#52525B]">
            Brand Studio uses essential storage for your shopping bag and optional
            privacy-friendly analytics (GA4) only if you consent.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => handleDecision('denied')}
          data-testid="cookie-decline-btn"
          className="h-8 px-3 border border-[#E4E4E7] bg-[#FAFAF9] text-[#52525B] hover:border-[#141414] hover:text-[#141414] text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleDecision('granted')}
          data-testid="cookie-accept-btn"
          className="h-8 px-3.5 bg-[#0F3D2E] text-white hover:bg-[#16523F] text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer"
        >
          Accept Analytics
        </button>
      </div>
    </aside>
  );
}
