import SeoHead from "../components/SeoHead";
import IntelligenceShowcase from "@/components/ui/intelligence-showcase";
import { siteConfig } from "@/config/site";
import {
  buildIntelligenceSchemas,
  normalizeBaseUrl,
} from "@/lib/seo-schema";

export default function Intelligence() {
  const baseUrl = normalizeBaseUrl(siteConfig.brand.siteUrl);

  return (
    <>
      <SeoHead
        title="Intelligence"
        description="Explore SIEME Intelligence — connected hardware (Watch, Audio, Drive) and contextual SI modules (BEE SI, LVORA SI) built to work naturally together."
        keywords="SIEME Intelligence, BEE SI, LVORA SI, connected hardware ecosystem, predictive ERP analytics"
        path="/intelligence"
        image="/og-image.png"
        imageAlt="SIEME Intelligence Ecosystem"
        extraSchemas={buildIntelligenceSchemas(baseUrl, siteConfig.contact.email)}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Intelligence", path: "/intelligence" },
        ]}
      />
      <IntelligenceShowcase />
    </>
  );
}
