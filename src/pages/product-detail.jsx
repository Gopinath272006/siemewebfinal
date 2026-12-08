import { useParams } from "react-router-dom";
import SeoHead from "../components/SeoHead";
import ProductDetailShowcase from "@/components/ui/product-detail-showcase";
import { siteConfig } from "@/config/site";
import { getSiemeProductBySlug } from "@/data/sieme-products";
import {
  buildProductDetailSchemas,
  normalizeBaseUrl,
} from "@/lib/seo-schema";
import NotFound from "./notFound";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const product = getSiemeProductBySlug(slug);

  if (!product) {
    return <NotFound />;
  }

  const baseUrl = normalizeBaseUrl(siteConfig.brand.siteUrl);

  return (
    <>
      <SeoHead
        title={product.name}
        description={product.metaDescription}
        keywords={`${product.name}, ${product.headlineFirst} ${product.headlineAccent}, SIEME hardware`}
        path={`/product/${product.slug}`}
        pageType="ItemPage"
        image={product.imageSrc}
        imageAlt={product.imageAlt}
        extraSchemas={buildProductDetailSchemas(baseUrl, product)}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Product", path: "/product" },
          { name: product.name, path: `/product/${product.slug}` },
        ]}
      />
      <ProductDetailShowcase product={product} />
    </>
  );
}
