import { siteConfig } from "../config/site";
import { buildSeoGraph, normalizeBaseUrl } from "../lib/seo-schema";

export default function SeoHead({
  title,
  description,
  keywords = "",
  path = "/",
  pageType = "WebPage",
  image = "",
  imageAlt = "SIEME — Intelligence Democratized",
  imageWidth = 1200,
  imageHeight = 630,
  noIndex = false,
  breadcrumbs = null,
  extraSchemas = [],
}) {
  const baseUrl = normalizeBaseUrl(siteConfig.brand.siteUrl);
  const fullTitle = title ? `${title} | SIEME` : "SIEME — Intelligence Democratized";
  const metaDesc =
    description ||
    "SIEME creates intelligent software platforms (LVORA, SPACE, BEE), enterprise solutions, and intelligent consumer products designed to work naturally together.";
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath}`;
  const ogImage = image
    ? /^https?:\/\//i.test(image)
      ? image
      : `${baseUrl}${image.startsWith("/") ? image : `/${image}`}`
    : `${baseUrl}/og-image.png`;
  const sameAs = Object.values(siteConfig.social || {}).filter(Boolean);

  const seoGraph = buildSeoGraph({
    baseUrl,
    path: normalizedPath,
    title: fullTitle,
    description: metaDesc,
    pageType,
    imageUrl: ogImage,
    imageWidth,
    imageHeight,
    contactEmail: siteConfig.contact.email,
    socialUrls: sameAs,
    breadcrumbs,
    extraSchemas,
  });

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDesc} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="author" content="SIEME" />
      <link rel="canonical" href={canonicalUrl} />
      <meta
        name="robots"
        content={
          noIndex
            ? "noindex,nofollow"
            : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
        }
      />

      <meta property="og:type" content={pageType === "ItemPage" ? "product" : "website"} />
      <meta property="og:site_name" content="SIEME" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDesc} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content={String(imageWidth)} />
      <meta property="og:image:height" content={String(imageHeight)} />
      <meta property="og:image:alt" content={imageAlt} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDesc} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={imageAlt} />

      <script type="application/ld+json">{JSON.stringify(seoGraph)}</script>
    </>
  );
}
