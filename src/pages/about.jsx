import SeoHead from "../components/SeoHead";
import AboutStoryShowcase from "@/components/ui/about-story-showcase";

export default function About() {
  return (
    <>
      <SeoHead
        title="About Us"
        description="SIEME · Our Story — Built around one simple belief. Learn who we are and our unified ecosystem."
        path="/about"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ]}
      />
      <AboutStoryShowcase />
    </>
  );
}
