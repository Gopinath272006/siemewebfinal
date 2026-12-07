import { siteConfig } from "../config/site";

const CONSENT_KEY = "sieme_cookie_consent";
let loaded = false;

export function getConsentChoice() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveConsentChoice(analyticsAccepted) {
  if (typeof window === "undefined") return;
  const payload = {
    necessary: true,
    analytics: Boolean(analyticsAccepted),
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
  if (payload.analytics) {
    loadAnalyticsIfConsented();
  }
  return payload;
}

export function loadAnalyticsIfConsented() {
  if (typeof window === "undefined" || loaded) return;
  const consent = getConsentChoice();
  if (!consent?.analytics) return;

  const { analyticsProvider, plausibleDomain, ga4MeasurementId } = siteConfig.integrations;
  if (analyticsProvider === "plausible" && plausibleDomain) {
    const script = document.createElement("script");
    script.defer = true;
    script.dataset.domain = plausibleDomain;
    script.src = "https://plausible.io/js/script.js";
    document.head.appendChild(script);
    loaded = true;
  } else if (analyticsProvider === "ga4" && ga4MeasurementId) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", ga4MeasurementId, { anonymize_ip: true });
    loaded = true;
  }
}

export function trackEvent(eventName, props = {}) {
  if (typeof window === "undefined") return;
  const consent = getConsentChoice();
  if (!consent?.analytics) return;

  if (typeof window.plausible === "function") {
    window.plausible(eventName, { props });
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, props);
  }
}
