import SeoHead from "../components/SeoHead";
import ProductsShowcase from "@/components/ui/products-showcase";
import { siteConfig } from "@/config/site";
import {
  buildBusinessSolutionsSchemas,
  normalizeBaseUrl,
} from "@/lib/seo-schema";

export default function Products() {
  const baseUrl = normalizeBaseUrl(siteConfig.brand.siteUrl);

  return (
    <>
      <SeoHead
        title="Business Solutions"
        description="Explore LVORA, SPACE, and BEE — SIEME's unified business solutions for healthcare, workspace collaboration, and enterprise ERP."
        keywords="LVORA healthcare software, SPACE meetings HR platform, BEE enterprise ERP, SIEME business solutions"
        path="/business-solutions"
        pageType="CollectionPage"
        image="/og-image.png"
        imageAlt="SIEME Business Solutions — LVORA, SPACE, and BEE"
        extraSchemas={buildBusinessSolutionsSchemas(baseUrl)}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Business Solutions", path: "/business-solutions" },
        ]}
      />
      <ProductsShowcase />
    </>
  );
}
