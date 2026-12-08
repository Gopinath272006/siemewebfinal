/**
 * Shared Schema.org JSON-LD graph and route SEO helpers.
 * Intentionally runtime-agnostic (no import.meta) so both React SeoHead and
 * Node scripts/postbuild-seo.mjs share a single source of truth.
 */

export function normalizeBaseUrl(siteUrl) {
  return (siteUrl || "https://sieme.in").replace(/\/$/, "");
}

export function getIntelligenceFaqItems(contactEmail = "info@sieme.in") {
  return [
    {
      question: "What is SIEME Intelligence?",
      answer:
        "SIEME Intelligence connects personal consumer hardware (SIEME Watch, SIEME Audio, SIEME Drive) with context-aware software modules (BEE SI and LVORA SI) so your devices and business suites operate naturally together.",
    },
    {
      question: "Which devices are included in the SIEME Intelligence ecosystem?",
      answer:
        "The consumer hardware lineup includes SIEME Watch (health, fitness, and lifestyle), SIEME Audio (immersive sound and smart assistance), and SIEME Drive (connected navigation, mobility, and cabin diagnostics).",
    },
    {
      question: "How do BEE SI and LVORA SI work with Business Solutions?",
      answer:
        "BEE SI delivers natural-language operational forecasting and inventory queries inside BEE Enterprise ERP, while LVORA SI structures consultation summaries and follow-up insights inside LVORA Healthcare. Both SI modules are currently in development.",
    },
    {
      question: "How can I join the waitlist or book an SI briefing?",
      answer: `You can join the waitlist for SIEME Watch, Audio, or Drive or request a briefing via our contact page, or email our team directly at ${contactEmail}.`,
    },
  ];
}

export const CONSUMER_PRODUCT_SUMMARIES = [
  {
    slug: "watch",
    name: "SIEME Watch",
    category: "Smart Watches & Wearable Health Systems",
    imageSrc: "/product-watch.jpg",
    description:
      "SIEME Watch — Beyond Time. Beyond Health. More than a watch — your intelligent companion for life.",
    features: ["Precision", "Health", "Presence"],
  },
  {
    slug: "audio",
    name: "SIEME Audio",
    category: "Connected Personal Audio Hardware",
    imageSrc: "/product-audio.jpg",
    description:
      "SIEME Audio — Always Connected. Never Attached. Immersive sound and intelligent assistance designed to keep you present.",
    features: ["Immersion", "Freedom", "Translation", "Clarity"],
  },
  {
    slug: "drive",
    name: "SIEME Drive",
    category: "Connected Android Automotive Infotainment",
    imageSrc: "/product-drive.jpg",
    description:
      "SIEME Drive — Android Car Player. Your Car. Now Intelligent. Connected navigation, media, and voice control.",
    features: ["Cockpit", "Navigation", "Voice", "Experience"],
  },
];

export const BUSINESS_PLATFORM_SUMMARIES = [
  {
    id: "lvora",
    name: "LVORA",
    category: "MedicalApplication",
    applicationSubCategory: "Healthcare Management & Patient Operations",
    imageSrc: "/lvora-logo.jpg",
    url: "https://lvora.sieme.in/",
    description:
      "LVORA unifies hospital and clinic appointments, digital health records, patient flow, and streamlined billing on one cloud platform.",
  },
  {
    id: "space",
    name: "SPACE",
    category: "BusinessApplication",
    applicationSubCategory: "Private Video Conferencing & HR Operations",
    imageSrc: "/space-logo.webp",
    url: "https://space.sieme.in/",
    description:
      "SPACE brings team meetings, attendance tracking, employee coordination, and private collaboration workflows into one unified operating space.",
  },
  {
    id: "bee",
    name: "BEE",
    category: "BusinessApplication",
    applicationSubCategory: "Enterprise Resource Planning (ERP)",
    imageSrc: "/bee-logo.jpg",
    description:
      "BEE (Business Ecosystem Engine) integrates procurement, inventory, manufacturing, sales, finance, and real-time analytics in one high-velocity ERP system.",
  },
];

export function buildBusinessSolutionsSchemas(baseUrl) {
  const orgRef = { "@id": `${baseUrl}/#organization` };
  return [
    {
      "@type": "ItemList",
      "@id": `${baseUrl}/business-solutions#software-suite`,
      name: "SIEME Enterprise Software Suite",
      numberOfItems: BUSINESS_PLATFORM_SUMMARIES.length,
      itemListElement: BUSINESS_PLATFORM_SUMMARIES.map((app, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "SoftwareApplication",
          name: app.name,
          applicationCategory: app.category,
          applicationSubCategory: app.applicationSubCategory,
          operatingSystem: "Web, iOS, Android",
          description: app.description,
          image: `${baseUrl}${app.imageSrc}`,
          url: app.url || `${baseUrl}/business-solutions#${app.id}`,
          provider: orgRef,
        },
      })),
    },
  ];
}

export function buildProductCollectionSchemas(baseUrl, products = CONSUMER_PRODUCT_SUMMARIES) {
  const orgRef = { "@id": `${baseUrl}/#organization` };
  return [
    {
      "@type": "ItemList",
      "@id": `${baseUrl}/product#hardware-catalog`,
      name: "SIEME Intelligent Consumer Hardware",
      numberOfItems: products.length,
      itemListElement: products.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${baseUrl}/product/${item.slug}`,
        item: {
          "@type": "Product",
          name: item.name,
          description: item.metaDescription || item.description,
          image: `${baseUrl}${item.imageSrc}`,
          url: `${baseUrl}/product/${item.slug}`,
          brand: orgRef,
        },
      })),
    },
  ];
}

export function buildProductDetailSchemas(baseUrl, product) {
  const orgRef = { "@id": `${baseUrl}/#organization` };
  const productUrl = `${baseUrl}/product/${product.slug}`;
  const features = Array.isArray(product.pillars)
    ? product.pillars.map((p) => ({ name: p.title, value: p.description }))
    : (product.features || []).map((name) => ({ name, value: "Included" }));

  return [
    {
      "@type": "Product",
      "@id": `${productUrl}#product`,
      name: product.name,
      description: product.metaDescription || product.description || product.lead,
      category: product.category || product.eyebrow || "Connected Consumer Hardware",
      image: [`${baseUrl}${product.imageSrc}`],
      url: productUrl,
      brand: orgRef,
      manufacturer: orgRef,
      ...(features.length > 0
        ? {
            additionalProperty: features.map((feat) => ({
              "@type": "PropertyValue",
              name: feat.name,
              value: feat.value,
            })),
          }
        : {}),
    },
  ];
}

export function buildIntelligenceSchemas(baseUrl, contactEmail = "info@sieme.in") {
  const faqs = getIntelligenceFaqItems(contactEmail);
  return [
    {
      "@type": "FAQPage",
      "@id": `${baseUrl}/intelligence#faq`,
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildSeoGraph({
  baseUrl: rawBaseUrl,
  path = "/",
  title,
  description,
  pageType = "WebPage",
  imageUrl,
  imageWidth = 1200,
  imageHeight = 630,
  contactEmail = "info@sieme.in",
  socialUrls = [],
  breadcrumbs = null,
  extraSchemas = [],
}) {
  const baseUrl = normalizeBaseUrl(rawBaseUrl);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath}`;
  const ogImage = imageUrl || `${baseUrl}/og-image.png`;
  const logoImage = `${baseUrl}/favicon.png`;
  const orgId = `${baseUrl}/#organization`;
  const websiteId = `${baseUrl}/#website`;
  const webpageId = `${canonicalUrl}#webpage`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;

  const graph = [
    {
      "@type": "Organization",
      "@id": orgId,
      name: "SIEME",
      legalName: "SIEME",
      slogan: "Intelligence Democratized. Luxury Elevated.",
      url: baseUrl,
      email: contactEmail,
      description,
      logo: {
        "@type": "ImageObject",
        "@id": `${baseUrl}/#logo`,
        url: logoImage,
        contentUrl: logoImage,
        width: 512,
        height: 512,
        caption: "SIEME",
      },
      image: { "@id": `${baseUrl}/#logo` },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: contactEmail,
        availableLanguage: ["English"],
      },
      knowsAbout: [
        "Enterprise Resource Planning",
        "Healthcare Cloud Platforms",
        "Workspace Collaboration Systems",
        "Smart Wearable Technology",
        "Spatial Audio Hardware",
        "Connected Automotive Systems",
      ],
      ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: baseUrl,
      name: "SIEME",
      description,
      publisher: { "@id": orgId },
      inLanguage: "en-US",
    },
    {
      "@type": pageType,
      "@id": webpageId,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { "@id": websiteId },
      about: { "@id": orgId },
      inLanguage: "en-US",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: ogImage,
        width: imageWidth,
        height: imageHeight,
      },
      ...(breadcrumbs && breadcrumbs.length > 0
        ? { breadcrumb: { "@id": breadcrumbId } }
        : {}),
    },
  ];

  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: breadcrumbs.map((b, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: b.name,
        item: `${baseUrl}${b.path.startsWith("/") ? b.path : `/${b.path}`}`,
      })),
    });
  }

  if (Array.isArray(extraSchemas) && extraSchemas.length > 0) {
    graph.push(...extraSchemas);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
