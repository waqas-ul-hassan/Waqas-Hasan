/**
 * Brand Studio — Privacy-First Google Analytics 4 Integration
 * Zero tracking scripts load until explicit user consent is granted AND
 * VITE_GA4_MEASUREMENT_ID (e.g. G-XXXXXXXXXX) is configured in environment variables.
 */

export type AnalyticsConsent = 'granted' | 'denied' | 'unset';

const CONSENT_STORAGE_KEY = 'brand-studio-analytics-consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __brandStudioGaLoaded?: boolean;
  }
}

export function getGa4MeasurementId(): string {
  if (typeof import.meta === 'undefined') return '';
  const raw = import.meta.env?.VITE_GA4_MEASUREMENT_ID;
  const trimmed = raw ? String(raw).trim() : '';
  return /^G-[A-Z0-9]+$/i.test(trimmed) ? trimmed : '';
}

export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === 'undefined') return 'unset';
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'granted' || val === 'denied') return val;
    return 'unset';
  } catch {
    return 'unset';
  }
}

export function setAnalyticsConsent(consent: 'granted' | 'denied'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, consent);
  } catch {
    // Ignore storage quota / private mode failures gracefully
  }

  if (consent === 'granted') {
    initAnalyticsIfConsented();
  } else if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }
}

export function initAnalyticsIfConsented(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (getAnalyticsConsent() !== 'granted') return false;

  const measurementId = getGa4MeasurementId();
  if (!measurementId) return false;

  if (window.__brandStudioGaLoaded) {
    window.gtag?.('consent', 'update', { analytics_storage: 'granted' });
    return true;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };

  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    anonymize_ip: true,
    send_page_view: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
  window.__brandStudioGaLoaded = true;
  return true;
}

export function trackPageView(pathname: string, title: string): void {
  if (typeof window === 'undefined') return;
  if (getAnalyticsConsent() !== 'granted') return;
  const measurementId = getGa4MeasurementId();
  if (!measurementId) return;

  if (!window.__brandStudioGaLoaded) {
    initAnalyticsIfConsented();
  }

  window.gtag?.('event', 'page_view', {
    page_path: pathname,
    page_title: title,
    send_to: measurementId,
  });
}
