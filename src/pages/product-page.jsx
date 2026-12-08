import SeoHead from "../components/SeoHead";
import ConsumerProductsShowcase from "@/components/ui/consumer-products-showcase";
import { siteConfig } from "@/config/site";
import { SIEME_PRODUCTS } from "@/data/sieme-products";
import {
  buildProductCollectionSchemas,
  normalizeBaseUrl,
} from "@/lib/seo-schema";

export default function ProductPage() {
  const baseUrl = normalizeBaseUrl(siteConfig.brand.siteUrl);

  return (
    <>
      <SeoHead
        title="Product"
        description="Explore SIEME Watch, SIEME Audio, and SIEME Drive — intelligent hardware designed to work naturally across everyday life."
        keywords="SIEME Watch, SIEME Audio, SIEME Drive, smart watch, connected audio, Android car player"
        path="/product"
        pageType="CollectionPage"
        image="/og-image.png"
        imageAlt="SIEME Connected Consumer Hardware"
        extraSchemas={buildProductCollectionSchemas(baseUrl, SIEME_PRODUCTS)}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Product", path: "/product" },
        ]}
      />
      <ConsumerProductsShowcase />
    </>
  );
}
