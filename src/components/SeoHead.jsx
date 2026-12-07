import { siteConfig } from "../config/site";

export default function SeoHead({
  title,
  description,
  path = "/",
  noIndex = false,
  breadcrumbs = null,
}) {
  const baseUrl = siteConfig.brand.siteUrl.replace(/\/$/, "");
  const fullTitle = title ? `${title} | SIEME` : "SIEME — Intelligence Democratized";
  const metaDesc =
    description ||
    "SIEME creates intelligent software platforms (LVORA, SPACE, BEE), enterprise solutions, and intelligent consumer products designed to work naturally together.";
  const canonicalUrl = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const ogImage = `${baseUrl}/og-image.png`;

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "SIEME",
    url: baseUrl,
    email: siteConfig.contact.email,
  };

  const websiteSchema =
    path === "/"
      ? {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "SIEME",
          url: baseUrl,
        }
      : null;

  const breadcrumbSchema = breadcrumbs
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((b, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: b.name,
          item: `${baseUrl}${b.path}`,
        })),
      }
    : null;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDesc} />
      <link rel="canonical" href={canonicalUrl} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}

      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDesc} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDesc} />
      <meta name="twitter:image" content={ogImage} />

      <script type="application/ld+json">{JSON.stringify(orgSchema)}</script>
      {websiteSchema && (
        <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
      )}
      {breadcrumbSchema && (
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      )}
    </>
  );
}
