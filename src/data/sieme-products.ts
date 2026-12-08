export type SiemeProductSlug = "watch" | "audio" | "drive";

export interface SiemeProductPillar {
  title: string;
  description: string;
}

export interface SiemeProduct {
  slug: SiemeProductSlug;
  name: string;
  eyebrow: string;
  headlineFirst: string;
  headlineAccent: string;
  lead: string;
  pillars: readonly SiemeProductPillar[];
  statement: string;
  highlights: readonly string[];
  imageSrc: string;
  imageAlt: string;
  imageAspect: "landscape" | "square";
  reversed?: boolean;
  metaDescription: string;
}

export const SIEME_PRODUCTS: readonly SiemeProduct[] = [
  {
    slug: "watch",
    name: "SIEME Watch",
    eyebrow: "SIEME · Watch",
    headlineFirst: "Beyond Time.",
    headlineAccent: "Beyond Health.",
    lead: "More than a watch — your intelligent companion for life.",
    pillars: [
      {
        title: "Precision",
        description: "A refined timepiece with intelligent depth.",
      },
      {
        title: "Health",
        description: "A clearer view of your everyday wellbeing.",
      },
      {
        title: "Presence",
        description: "Intelligence that stays with you.",
      },
    ],
    statement:
      "Every moment, made more meaningful. SIEME Watch brings time, health and everyday intelligence together in one beautifully considered experience.",
    highlights: [
      "Time, health and everyday intelligence",
      "Designed for confidence, pride and delight",
      "A premium experience without unnecessary complexity",
    ],
    imageSrc: "/product-watch.jpg",
    imageAlt:
      "SIEME Watch collection displaying health, breathing, HRV, and readiness metrics",
    imageAspect: "landscape",
    reversed: false,
    metaDescription:
      "SIEME Watch — Beyond Time. Beyond Health. More than a watch — your intelligent companion for life.",
  },
  {
    slug: "audio",
    name: "SIEME Audio",
    eyebrow: "SIEME · Audio",
    headlineFirst: "Always Connected.",
    headlineAccent: "Never Attached.",
    lead: "Immersive sound. Intelligent assistance. A better way to experience audio.",
    pillars: [
      {
        title: "Immersion",
        description: "Sound designed to draw you in.",
      },
      {
        title: "Freedom",
        description: "Always connected. Never attached.",
      },
      {
        title: "Translation",
        description: "Understanding that travels with you.",
      },
      {
        title: "Clarity",
        description: "Immersive sound with intelligent assistance.",
      },
    ],
    statement:
      "Freedom from the phone. SIEME Audio is designed to keep you connected to what matters while letting you stay present in the moment.",
    highlights: [
      "Immersive sound and intelligent assistance",
      "Live translation and connected experiences",
      "A calm, effortless relationship with technology",
    ],
    imageSrc: "/product-audio.jpg",
    imageAlt:
      "SIEME Audio wireless earbuds designed for immersive sound and intelligent voice assistance",
    imageAspect: "square",
    reversed: true,
    metaDescription:
      "SIEME Audio — Always Connected. Never Attached. Immersive sound and intelligent assistance.",
  },
  {
    slug: "drive",
    name: "SIEME Drive",
    eyebrow: "SIEME · Drive — Android Car Player",
    headlineFirst: "Your Car.",
    headlineAccent: "Now Intelligent.",
    lead: "Beyond driving. A more intelligent, connected and effortless cockpit.",
    pillars: [
      {
        title: "Cockpit",
        description: "A cleaner, more capable centre of the drive.",
      },
      {
        title: "Navigation",
        description: "See the way forward with confidence.",
      },
      {
        title: "Voice",
        description: "Stay focused while intelligence listens.",
      },
      {
        title: "Experience",
        description: "A calmer cockpit for every journey.",
      },
    ],
    statement:
      "SIEME Drive transforms the everyday journey into an immersive automotive experience — bringing navigation, entertainment, voice control and intelligence naturally into the car.",
    highlights: [
      "Live navigation and connected entertainment",
      "Voice control with less distraction",
      "An intelligent Android automotive experience",
    ],
    imageSrc: "/product-drive.jpg",
    imageAlt:
      "SIEME Drive Android automotive cockpit display with navigation, media, and voice control",
    imageAspect: "landscape",
    reversed: false,
    metaDescription:
      "SIEME Drive — Android Car Player. Your Car. Now Intelligent. Beyond driving with connected navigation and voice control.",
  },
] as const;

export function getSiemeProductBySlug(
  slug?: string
): SiemeProduct | undefined {
  return SIEME_PRODUCTS.find((product) => product.slug === slug);
}
