import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist");
const baseUrl = (process.env.VITE_SITE_URL || "https://sieme.in").replace(/\/$/, "");

const routes = [
  {
    path: "/",
    title: "SIEME — Intelligence Democratized",
    description: "SIEME creates intelligent software platforms (LVORA, SPACE, BEE), enterprise solutions, and connected consumer products.",
    heading: "Intelligence Democratized. Luxury Elevated.",
    body: "SIEME creates intelligent software platforms (LVORA for healthcare, SPACE for private meetings & HR, BEE for enterprise ERP) and connected consumer products.",
  },
  {
    path: "/business-solutions",
    title: "Business Solutions | SIEME",
    description: "Explore LVORA, SPACE, and BEE — SIEME's unified business solutions for healthcare, workspace collaboration, and enterprise ERP.",
    heading: "Business solutions built to scale.",
    body: "Explore LVORA (Healthcare simplified), SPACE (Track. Meet. Blend.), and BEE (Enterprise Resource Planning) built to unify operations.",
  },
  {
    path: "/intelligence",
    title: "Intelligence | SIEME",
    description: "Explore SIEME Intelligence — connected hardware (Watch, Audio, Drive) and contextual SI modules (BEE SI, LVORA SI).",
    heading: "Intelligence across every device.",
    body: "Connected consumer hardware (Smart Watches, Audio, Drive) and upcoming SI modules (BEE SI, LVORA SI) designed to work naturally together.",
  },
  {
    path: "/products",
    title: "Business Solutions | SIEME",
    description: "Explore LVORA, SPACE, and BEE — SIEME's unified business solutions for healthcare, workspace collaboration, and enterprise ERP.",
    heading: "Business solutions built to scale.",
    body: "Explore LVORA (Healthcare simplified), SPACE (Track. Meet. Blend.), and BEE (Enterprise Resource Planning).",
    noIndex: true,
  },
  {
    path: "/about",
    title: "About Us | SIEME",
    description: "Learn about SIEME's mission to make intelligent software and connected hardware accessible.",
    heading: "Who we are",
    body: "Technology should never be exclusive. Luxury should never be out of reach.",
  },
  {
    path: "/careers",
    title: "Careers | SIEME",
    description: "Explore open roles and join the SIEME team.",
    heading: "Build what comes next.",
    body: "Join our team and build the future of intelligent technology. Open roles include Senior Frontend Engineer, Product Designer, and Platform & SI Engineer.",
  },
  {
    path: "/contact",
    title: "Contact | SIEME",
    description: "Contact SIEME or schedule a tailored demo.",
    heading: "Let's Connect",
    body: "Reach out for support, sales, partnerships or schedule a demo. Email: info@sieme.in.",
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

// 1. Generate sitemap.xml (exclude noIndex legal drafts)
const today = new Date().toISOString().split("T")[0];
const indexableRoutes = routes.filter((r) => !r.noIndex);
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableRoutes
  .map(
    (r) => `  <url>
    <loc>${baseUrl}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${r.path === "/" ? "1.0" : "0.8"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");

// 2. Prerender per-route static HTML with full crawler-readable content inside #root
const baseIndexHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");

function renderPrerenderedHtml(r) {
  const robotsTag = r.noIndex
    ? `\n    <meta name="robots" content="noindex,nofollow" />`
    : "";
  const headInject = `  <meta name="description" content="${r.description}" />\n    <link rel="canonical" href="${baseUrl}${r.path}" />${robotsTag}\n  </head>`;
  const bodyContent = `<div id="root"><main style="max-width:800px;margin:40px auto;font-family:sans-serif;padding:0 24px"><h1>${r.heading}</h1><p>${r.body}</p><nav><a href="/">Home</a> | <a href="/business-solutions">Business Solutions</a> | <a href="/intelligence">Intelligence</a> | <a href="/about">About</a> | <a href="/careers">Careers</a> | <a href="/contact">Contact</a></nav></main></div>`;

  return baseIndexHtml
    .replace(/<title>.*?<\/title>/, `<title>${r.title}</title>`)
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
    `<div id="root"><main style="max-width:600px;margin:40px auto;font-family:sans-serif;padding:0 24px"><h1>Page not found</h1><p>The page you are looking for does not exist.</p><a href="/">Back to Home</a></main></div>`
  );
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

console.log(`[postbuild-seo] Generated sitemap.xml (${indexableRoutes.length} URLs) and ${routes.length} full-content prerendered routes + 404.html.`);
