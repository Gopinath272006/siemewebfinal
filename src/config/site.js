/**
 * Centralized site configuration for SIEME Website.
 * Items marked TODO_OWNER require final values from the site owner.
 */
export const siteConfig = {
  features: {
    authEnabled: false, // Hidden until production DB & auth review are complete
    legalApproved: false, // Keeps legal pages noindex until counsel approves
  },
  brand: {
    name: "SIEME",
    tagline: "Intelligence Democratized. Luxury Elevated.",
    siteUrl: import.meta.env.VITE_SITE_URL || "https://sieme.in", // TODO_OWNER: Confirm final production domain
  },
  contact: {
    email: "info@sieme.in", // Active team & support inbox
    phone: null, // TODO_OWNER: Supply verified business phone number (e.g. "+91 ...")
    address: null, // TODO_OWNER: Supply verified registered office address(es)
    phonePlaceholderNotice: "Available upon request via info@sieme.in", // TODO_OWNER
    addressPlaceholderNotice: "Office details available via info@sieme.in", // TODO_OWNER
  },
  social: {
    whatsapp: null, // TODO_OWNER: Supply official WhatsApp Channel URL
    facebook: null, // TODO_OWNER: Supply official Facebook URL
    twitter: null, // TODO_OWNER: Supply official X/Twitter URL
    instagram: null, // TODO_OWNER: Supply official Instagram URL
    youtube: null, // TODO_OWNER: Supply official YouTube URL
    linkedin: null, // TODO_OWNER: Supply official LinkedIn URL
  },
  products: {
    lvora: {
      name: "LVORA",
      exploreUrl: "https://lvora.sieme.in/",
    },
    space: {
      name: "SPACE",
      exploreUrl: "https://space.sieme.in/",
    },
    bee: {
      name: "BEE",
      exploreUrl: null, // TODO_OWNER: Supply live BEE app URL (falls back to waitlist)
    },
    retail: {
      statusLabel: "Coming Soon / Join Waitlist",
      smartWatchesUrl: null, // TODO_OWNER: Supply Shop URL when live
      audioUrl: null, // TODO_OWNER: Supply Shop URL when live
      driveUrl: null, // TODO_OWNER: Supply Shop URL when live
      intelligenceUrl: null, // TODO_OWNER: Supply Shop URL when live
    },
  },
  claims: {
    // TODO_OWNER: Decide whether to keep, qualify (e.g. "99.9% Target Uptime"), or replace this metric
    reliabilityValue: "100%",
    reliabilityLabel: "Platform reliability",
    aiStatusBadge: "In development", // Wording for BEE SI & LVORA SI cards
  },
  integrations: {
    turnstileSiteKey: import.meta.env.VITE_TURNSTILE_SITE_KEY || "",
    analyticsProvider: import.meta.env.VITE_ANALYTICS_PROVIDER || "plausible", // "plausible" | "ga4"
    plausibleDomain: import.meta.env.VITE_PLAUSIBLE_DOMAIN || "",
    ga4MeasurementId: import.meta.env.VITE_GA4_MEASUREMENT_ID || "",
    sentryDsn: import.meta.env.VITE_SENTRY_DSN || "",
  },
};
