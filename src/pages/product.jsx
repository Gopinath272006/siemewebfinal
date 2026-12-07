import SeoHead from "../components/SeoHead";
import ProductsShowcase from "@/components/ui/products-showcase";

export default function Products() {
  return (
    <>
      <SeoHead
        title="Business Solutions"
        description="Explore LVORA, SPACE, and BEE — SIEME's unified business solutions for healthcare, workspace collaboration, and enterprise ERP."
        path="/business-solutions"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Business Solutions", path: "/business-solutions" },
        ]}
      />
      <ProductsShowcase />
    </>
  );
}
