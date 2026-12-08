import SeoHead from "../components/SeoHead";
import Hero from "../components/hero";
import BrandShowcase from "../components/BrandShowcase";
import CTA from "../components/CTA";

export default function Home() {
  return (
    <>
      <SeoHead
        path="/"
        description="SIEME creates intelligent software platforms (LVORA, SPACE, BEE), enterprise solutions, and intelligent consumer products designed to work naturally together."
        keywords="SIEME, enterprise software, LVORA, SPACE, BEE ERP, SIEME Watch, SIEME Audio, SIEME Drive, SIEME Intelligence"
        breadcrumbs={[{ name: "Home", path: "/" }]}
      />
      <Hero />
      <BrandShowcase />
      <CTA />
    </>
  );
}
