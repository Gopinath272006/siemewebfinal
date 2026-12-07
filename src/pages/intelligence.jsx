import SeoHead from "../components/SeoHead";
import IntelligenceShowcase from "@/components/ui/intelligence-showcase";

export default function Intelligence() {
  return (
    <>
      <SeoHead
        title="Intelligence"
        description="Explore SIEME Intelligence — connected hardware (Watch, Audio, Drive) and contextual SI modules (BEE SI, LVORA SI) built to work naturally together."
        path="/intelligence"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Intelligence", path: "/intelligence" },
        ]}
      />
      <IntelligenceShowcase />
    </>
  );
}
