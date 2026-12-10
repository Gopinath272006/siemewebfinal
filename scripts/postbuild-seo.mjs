import fs from "node:fs";
import path from "node:path";
import {
  buildBusinessSolutionsSchemas,
  buildIntelligenceSchemas,
  buildProductCollectionSchemas,
  buildProductDetailSchemas,
  buildSeoGraph,
  CONSUMER_PRODUCT_SUMMARIES,
  normalizeBaseUrl,
} from "../src/lib/seo-schema.js";
import { HERO_IMAGE_URLS } from "../src/lib/hero-assets.js";

const distDir = path.resolve("dist");
const baseUrl = normalizeBaseUrl(process.env.VITE_SITE_URL || "https://sieme.in");

const productBySlug = Object.fromEntries(
  CONSUMER_PRODUCT_SUMMARIES.map((p) => [p.slug, p])
);

const routes = [
  {
    path: "/",
    title: "SIEME — Intelligence Democratized",
    description:
      "SIEME creates intelligent software platforms (LVORA, SPACE, BEE), enterprise solutions, and connected consumer products.",
    keywords:
      "SIEME, enterprise software, LVORA, SPACE, BEE ERP, SIEME Watch, SIEME Audio, SIEME Drive, SIEME Intelligence",
    pageType: "WebPage",
    priority: "1.0",
    imagePath: "/og-image.png",
    imageAlt: "SIEME — Intelligence Democratized",
    heading: "Intelligence Democratized. Luxury Elevated.",
    body: "SIEME creates intelligent software platforms (LVORA for healthcare, SPACE for private meetings & HR, BEE for enterprise ERP) and connected consumer products.",
    breadcrumbs: [{ name: "Home", path: "/" }],
  },
  {
    path: "/business-solutions",
    title: "Business Solutions | SIEME",
    description:
      "Explore LVORA, SPACE, and BEE — SIEME's unified business solutions for healthcare, workspace collaboration, and enterprise ERP.",
    keywords:
      "LVORA healthcare software, SPACE meetings HR platform, BEE enterprise ERP, SIEME business solutions",
    pageType: "CollectionPage",
    priority: "0.9",
    imagePath: "/og-image.png",
    imageAlt: "SIEME Business Solutions — LVORA, SPACE, and BEE",
    heading: "Business solutions built to scale.",
    body: "Explore LVORA (Healthcare simplified), SPACE (Track. Meet. Blend.), and BEE (Enterprise Resource Planning) built to unify operations.",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Business Solutions", path: "/business-solutions" },
    ],
    extraSchemas: buildBusinessSolutionsSchemas(baseUrl),
  },
  {
    path: "/product",
    title: "Product | SIEME",
    description:
      "Explore SIEME Watch, SIEME Audio, and SIEME Drive — intelligent hardware designed to work naturally across everyday life.",
    keywords:
      "SIEME Watch, SIEME Audio, SIEME Drive, smart watch, connected audio, Android car player",
    pageType: "CollectionPage",
    priority: "0.9",
    imagePath: "/og-image.png",
    imageAlt: "SIEME Connected Consumer Hardware",
    heading: "Intelligent hardware, built for life.",
    body: "Discover SIEME Watch (Beyond Time. Beyond Health.), SIEME Audio (Always Connected. Never Attached.), and SIEME Drive (Your Car. Now Intelligent.).",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Product", path: "/product" },
    ],
    extraSchemas: buildProductCollectionSchemas(baseUrl),
  },
  {
    path: "/product/watch",
    title: "SIEME Watch | SIEME",
    description:
      "SIEME Watch — Beyond Time. Beyond Health. More than a watch — your intelligent companion for life.",
    keywords: "SIEME Watch, smart wearable, health watch, fitness companion, readiness tracking",
    pageType: "ItemPage",
    priority: "0.9",
    imagePath: "/product-watch.jpg",
    imageAlt: "SIEME Watch — Beyond Time. Beyond Health.",
    heading: "Beyond Time. Beyond Health.",
    body: "Precision, Health, and Presence — SIEME Watch brings time, health and everyday intelligence together in one considered experience.",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Product", path: "/product" },
      { name: "SIEME Watch", path: "/product/watch" },
    ],
    extraSchemas: buildProductDetailSchemas(baseUrl, productBySlug.watch),
  },
  {
    path: "/product/audio",
    title: "SIEME Audio | SIEME",
    description:
      "SIEME Audio — Always Connected. Never Attached. Immersive sound and intelligent assistance.",
    keywords: "SIEME Audio, spatial audio, real-time translation earbuds, connected personal audio",
    pageType: "ItemPage",
    priority: "0.9",
    imagePath: "/product-audio.jpg",
    imageAlt: "SIEME Audio — Always Connected. Never Attached.",
    heading: "Always Connected. Never Attached.",
    body: "Immersion, Freedom, Translation, and Clarity — designed to keep you connected to what matters while staying present in the moment.",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Product", path: "/product" },
      { name: "SIEME Audio", path: "/product/audio" },
    ],
    extraSchemas: buildProductDetailSchemas(baseUrl, productBySlug.audio),
  },
  {
    path: "/product/drive",
    title: "SIEME Drive | SIEME",
    description:
      "SIEME Drive — Android Car Player. Your Car. Now Intelligent. Beyond driving with connected navigation and voice control.",
    keywords: "SIEME Drive, Android car player, connected car display, automotive navigation",
    pageType: "ItemPage",
    priority: "0.9",
    imagePath: "/product-drive.jpg",
    imageAlt: "SIEME Drive — Your Car. Now Intelligent.",
    heading: "Your Car. Now Intelligent.",
    body: "Cockpit, Navigation, Voice, and Experience — an intelligent Android automotive experience bringing navigation, entertainment, and voice control together.",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Product", path: "/product" },
      { name: "SIEME Drive", path: "/product/drive" },
    ],
    extraSchemas: buildProductDetailSchemas(baseUrl, productBySlug.drive),
  },
  {
    path: "/intelligence",
    title: "Intelligence | SIEME",
    description:
      "Explore SIEME Intelligence — connected hardware (Watch, Audio, Drive) and contextual SI modules (BEE SI, LVORA SI).",
    keywords:
      "SIEME Intelligence, BEE SI, LVORA SI, connected hardware ecosystem, predictive ERP analytics",
    pageType: "WebPage",
    priority: "0.9",
    imagePath: "/og-image.png",
    imageAlt: "SIEME Intelligence Ecosystem",
    heading: "Intelligence across every device.",
    body: "Connected consumer hardware (Smart Watches, Audio, Drive) and upcoming SI modules (BEE SI, LVORA SI) designed to work naturally together.",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Intelligence", path: "/intelligence" },
    ],
    extraSchemas: buildIntelligenceSchemas(baseUrl, "info@sieme.in"),
  },
  {
    path: "/products",
    title: "Product | SIEME",
    description:
      "Explore SIEME Watch, SIEME Audio, and SIEME Drive — intelligent hardware designed to work naturally across everyday life.",
    pageType: "CollectionPage",
    heading: "Intelligent hardware, built for life.",
    body: "Discover SIEME Watch, SIEME Audio, and SIEME Drive.",
    noIndex: true,
  },
  {
    path: "/about",
    title: "About Us | SIEME",
    description:
      "Learn about SIEME's mission to make intelligent software and connected hardware accessible.",
    keywords: "About SIEME, SIEME mission, SIEME story, technology accessibility",
    pageType: "AboutPage",
    priority: "0.8",
    imagePath: "/og-image.png",
    imageAlt: "About SIEME",
    heading: "Who we are",
    body: "Technology should never be exclusive. Luxury should never be out of reach.",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "About Us", path: "/about" },
    ],
  },
  {
    path: "/careers",
    title: "Careers | SIEME",
    description: "Explore open roles and join the SIEME team.",
    keywords: "SIEME careers, engineering jobs, product design roles, SIEME Talent Network",
    pageType: "WebPage",
    priority: "0.8",
    imagePath: "/og-image.png",
    imageAlt: "Careers at SIEME",
    heading: "Build what comes next.",
    body: "Join our team and build the future of intelligent technology across enterprise software, cloud systems, and connected consumer hardware.",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Careers", path: "/careers" },
    ],
  },
  {
    path: "/contact",
    title: "Contact | SIEME",
    description: "Contact SIEME or schedule a tailored demo.",
    keywords: "Contact SIEME, schedule demo, enterprise briefing, product support, waitlist",
    pageType: "ContactPage",
    priority: "0.8",
    imagePath: "/og-image.png",
    imageAlt: "Contact SIEME",
    heading: "Let's Connect",
    body: "Reach out for support, sales, partnerships or schedule a demo. Email: info@sieme.in.",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Contact", path: "/contact" },
    ],
  },
  {
    path: "/privacy",
    title: "Privacy Policy | SIEME",
    description: "How SIEME collects, uses, and protects your information.",
    heading: "Privacy Policy",
    body: "NEEDS LEGAL REVIEW. Contact and demo submissions are emailed to info@sieme.in. Lists data processors and retention.",
    noIndex: true,
  },
  {
    path: "/terms",
    title: "Terms of Service | SIEME",
    description: "Terms governing your use of the SIEME website.",
    heading: "Terms of Service",
    body: "NEEDS LEGAL REVIEW. Terms governing your use of the SIEME website.",
    noIndex: true,
  },
  {
    path: "/cookies",
    title: "Cookie Policy | SIEME",
    description: "How cookies and consent preferences work on SIEME.",
    heading: "Cookie Policy",
    body: "NEEDS LEGAL REVIEW. Essential cookies and consent-gated analytics.",
    noIndex: true,
  },
  {
    path: "/security",
    title: "Security | SIEME",
    description: "Security controls implemented on the SIEME website.",
    heading: "Security",
    body: "NEEDS LEGAL REVIEW. HTTPS, security headers, input validation, and responsible disclosure via info@sieme.in.",
    noIndex: true,
  },
  {
    path: "/refund-policy",
    title: "Refund & Returns Policy | SIEME",
    description: "Refund and returns policy for when the SIEME Shop opens.",
    heading: "Refund & Returns Policy",
    body: "NEEDS LEGAL REVIEW. Applies when the SIEME Shop opens.",
    noIndex: true,
  },
  {
    path: "/shipping-policy",
    title: "Shipping Policy | SIEME",
    description: "Shipping policy for when the SIEME Shop opens.",
    heading: "Shipping Policy",
    body: "NEEDS LEGAL REVIEW. Applies when the SIEME Shop opens.",
    noIndex: true,
  },
];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeAttr(value) {
  return escapeXml(value);
}

// 1. Generate sitemap.xml (with image:image metadata, excluding noIndex legal drafts)
const today = new Date().toISOString().split("T")[0];
const indexableRoutes = routes.filter((r) => !r.noIndex);
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${indexableRoutes
  .map((r) => {
    const imgLoc = `${baseUrl}${r.imagePath || "/og-image.png"}`;
    const imgTitle = r.imageAlt || r.title;
    return `  <url>
    <loc>${escapeXml(`${baseUrl}${r.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${r.priority || "0.8"}</priority>
    <image:image>
      <image:loc>${escapeXml(imgLoc)}</image:loc>
      <image:title>${escapeXml(imgTitle)}</image:title>
    </image:image>
  </url>`;
  })
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");

// 2. Prerender per-route static HTML with full crawler-readable metadata & Schema.org graph
const rawIndexHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");

// Prioritize external CSS before modulepreload/module scripts so render starts with full styles
function prioritizeStylesheets(html) {
  const stylesheetMatches = html.match(/<link rel="stylesheet"[^>]*>\s*/g);
  if (!stylesheetMatches || stylesheetMatches.length === 0) return html;
  let cleaned = html;
  for (const tag of stylesheetMatches) {
    cleaned = cleaned.replace(tag, "");
  }
  const stylesBlock = stylesheetMatches.map((s) => `    ${s.trim()}`).join("\n");
  return cleaned.replace(
    /<script type="module"/,
    `${stylesBlock}\n    <script type="module"`
  );
}

const baseIndexHtml = prioritizeStylesheets(rawIndexHtml);

function renderSsrShell(heading, body, showSecondaryCta = true) {
  return `<div id="root"><div class="sieme-ssr"><header class="sieme-ssr-hdr"><div class="sieme-ssr-hdr-in"><a href="/" class="sieme-ssr-brand">SIEME</a><nav class="sieme-ssr-nav" aria-label="Primary"><a href="/">Home</a><a href="/business-solutions">Business Solutions</a><a href="/product">Product</a><a href="/intelligence">Intelligence</a><a href="/about">About Us</a><a href="/careers">Careers</a><a href="/contact">Contact</a></nav><a href="/contact#schedule-demo" class="sieme-ssr-cta">Schedule Demo</a></div></header><main class="sieme-ssr-main"><h1 class="sieme-ssr-title">${heading}</h1><p class="sieme-ssr-desc">${body}</p>${showSecondaryCta ? '<a href="/contact#schedule-demo" class="sieme-ssr-cta">Schedule Demo</a>' : '<a href="/" class="sieme-ssr-cta">Back to Home</a>'}</main></div></div>`;
}

function renderPrerenderedHtml(r) {
  const canonicalUrl = `${baseUrl}${r.path}`;
  const ogImageUrl = `${baseUrl}${r.imagePath || "/og-image.png"}`;
  const ogImageAlt = r.imageAlt || "SIEME — Intelligence Democratized";
  const robotsContent = r.noIndex
    ? "noindex,nofollow"
    : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";

  const seoGraph = buildSeoGraph({
    baseUrl,
    path: r.path,
    title: r.title,
    description: r.description,
    pageType: r.pageType || "WebPage",
    imageUrl: ogImageUrl,
    contactEmail: "info@sieme.in",
    breadcrumbs: r.breadcrumbs || null,
    extraSchemas: r.extraSchemas || [],
  });

  const headInject = [
    `  <meta name="description" content="${escapeAttr(r.description)}" />`,
    ...(r.keywords ? [`    <meta name="keywords" content="${escapeAttr(r.keywords)}" />`] : []),
    `    <meta name="author" content="SIEME" />`,
    `    <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
    `    <meta name="robots" content="${robotsContent}" />`,
    `    <meta property="og:type" content="${r.pageType === "ItemPage" ? "product" : "website"}" />`,
    `    <meta property="og:site_name" content="SIEME" />`,
    `    <meta property="og:locale" content="en_US" />`,
    `    <meta property="og:title" content="${escapeAttr(r.title)}" />`,
    `    <meta property="og:description" content="${escapeAttr(r.description)}" />`,
    `    <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    `    <meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`,
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="630" />`,
    `    <meta property="og:image:alt" content="${escapeAttr(ogImageAlt)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeAttr(r.title)}" />`,
    `    <meta name="twitter:description" content="${escapeAttr(r.description)}" />`,
    `    <meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`,
    `    <meta name="twitter:image:alt" content="${escapeAttr(ogImageAlt)}" />`,
    `    <script type="application/ld+json">${JSON.stringify(seoGraph)}</script>`,
    // Home hero imagery downloads alongside the JS bundle so it is ready when the entry curtain lifts.
    ...(r.path === "/"
      ? [
          `    <link rel="preconnect" href="https://images.unsplash.com" />`,
          ...HERO_IMAGE_URLS.map(
            (url) => `    <link rel="preload" as="image" href="${escapeAttr(url)}" fetchpriority="high" />`
          ),
        ]
      : []),
    `  </head>`,
  ].join("\n");

  const bodyContent = renderSsrShell(r.heading, r.body, true);

  return baseIndexHtml
    .replace(/<title>.*?<\/title>/, `<title>${escapeAttr(r.title)}</title>`)
    .replace(/<\/head>/, headInject)
    .replace('<div id="root"></div>', bodyContent);
}

for (const r of routes) {
  const html = renderPrerenderedHtml(r);
  if (r.path === "/") {
    fs.writeFileSync(path.join(distDir, "index.html"), html, "utf8");
    continue;
  }
  const routeDir = path.join(distDir, r.path.replace(/^\//, ""));
  fs.mkdirSync(routeDir, { recursive: true });
  fs.writeFileSync(path.join(routeDir, "index.html"), html, "utf8");
}

// 3. Static 404.html served with HTTP 404 on unknown routes
const notFoundHtml = baseIndexHtml
  .replace(/<title>.*?<\/title>/, `<title>Page Not Found | SIEME</title>`)
  .replace(/<\/head>/, `  <meta name="robots" content="noindex,nofollow" />\n  </head>`)
  .replace(
    '<div id="root"></div>',
    renderSsrShell("Page not found", "The page you are looking for does not exist.", false)
  );
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

console.log(`[postbuild-seo] Generated sitemap.xml (${indexableRoutes.length} URLs with image entries) and ${routes.length} full-content prerendered routes + 404.html.`);
