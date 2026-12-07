import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Navbar from "../../src/components/navbar";
import Footer from "../../src/components/footer";
import Discover from "../../src/components/discover";
import BrandShowcase from "../../src/components/BrandShowcase";
import CTA from "../../src/components/CTA";
import Hero from "../../src/components/hero";
import { FlooLandingScroll } from "../../src/components/ui/floo-landing-scroll";
import { SiemeEntryLoader } from "../../src/components/ui/sieme-entry-loader";
import NotFound from "../../src/pages/notFound";
import About from "../../src/pages/about";
import Products from "../../src/pages/product";
import Intelligence from "../../src/pages/intelligence";
import TestimonialsMarquee from "../../src/components/ui/testimonials-with-marquee";
import { PrivacyPolicy, TermsOfService } from "../../src/pages/legal";
import { siteConfig } from "../../src/config/site";

describe("UI Components", () => {
  it("Hero renders required SIEME tagline and ecosystem offerings", () => {
    render(
      <MemoryRouter>
        <Hero />
      </MemoryRouter>
    );
    expect(screen.getByText("Intelligence")).toBeInTheDocument();
    expect(screen.getByText("Democratized.")).toBeInTheDocument();
    expect(screen.getByText("Luxury Elevated.")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Services & SaaS/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Smart Hardware/i })).toBeInTheDocument();
    expect(screen.getByText("SIEME Watch")).toBeInTheDocument();
    expect(screen.getByText("SIEME Audio")).toBeInTheDocument();
    expect(screen.getByText("SIEME Drive")).toBeInTheDocument();
    expect(screen.getByText("Book a demo").closest("a")).toHaveAttribute("href", "/contact#schedule-demo");
  });

  it("FlooLandingScroll renders standalone without router context", () => {
    render(<FlooLandingScroll scrollMode="container" showInternalNav />);
    expect(screen.getByText("Intelligence")).toBeInTheDocument();
    expect(screen.getByText("Democratized.")).toBeInTheDocument();
    expect(screen.getByText("Luxury Elevated.")).toBeInTheDocument();
  });

  it("Discover renders AboutSection3 layout with verbatim SIEME copy and CTA", () => {
    const { container } = render(
      <MemoryRouter>
        <Discover />
      </MemoryRouter>
    );
    expect(container.querySelector("#discover")).toBeInTheDocument();
    expect(container.querySelector("#discover image")).toHaveAttribute(
      "href",
      "/PHOTO-2026-12-04-16-21-09.jpg"
    );
    expect(screen.getByText("DISCOVER SIEME")).toBeInTheDocument();
    expect(
      screen.getByText("Discover SIEME. Precision Experienced by Everyone.")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/At SIEME, we envision a future where the world’s finest technology/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/We exist to remove the barriers between aspiration and ownership/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Every SIEME creation is an expression of precision, elegance, and purpose/i)
    ).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("UPTIME")).toBeInTheDocument();
    expect(screen.getByText("BOOK A BRIEFING").closest("a")).toHaveAttribute(
      "href",
      "/contact#schedule-demo"
    );
  });

  it("BrandShowcase renders MotionFlow feature grid pillars without images", () => {
    const { container } = render(
      <MemoryRouter>
        <BrandShowcase />
      </MemoryRouter>
    );
    expect(container.querySelector("#brand-showcase")).toBeInTheDocument();
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(screen.getByText("Built Around One Standard")).toBeInTheDocument();
    expect(screen.getByText("Premium Without Pretension.")).toBeInTheDocument();
    expect(screen.getByText("Innovation Without Complexity.")).toBeInTheDocument();
    expect(screen.getByText("Luxury Without Limits.")).toBeInTheDocument();
    expect(screen.getByText("Calibrating flagship suite")).toBeInTheDocument();
    expect(screen.getByText("@sieme_core")).toBeInTheDocument();
    expect(screen.getByText("Flagship divisions")).toBeInTheDocument();
    expect(screen.getByText("Explore the ecosystem").closest("a")).toHaveAttribute(
      "href",
      "/products"
    );
  });

  it("CTA renders SIEME messaging and animated Schedule demo button linking to contact", () => {
    render(
      <MemoryRouter>
        <CTA />
      </MemoryRouter>
    );
    expect(
      screen.getByText("Let’s build smarter experiences together")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Discover how LVORA, SPACE, BEE, and INTELLIGENT CONSUMER PRODUCTS/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Schedule demo").closest("a")).toHaveAttribute(
      "href",
      "/contact#schedule-demo"
    );
  });

  it("Footer renders legal links and Cookie Preferences button", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );
    expect(screen.getByText("Privacy Policy").closest("a")).toHaveAttribute("href", "/privacy");
    expect(screen.getByText("Terms & Conditions").closest("a")).toHaveAttribute("href", "/terms");
    expect(screen.getByText("Cookies").closest("a")).toHaveAttribute("href", "/cookies");
    expect(screen.getByText("Security").closest("a")).toHaveAttribute("href", "/security");
    expect(screen.queryByRole("link", { name: "Resources" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cookie Preferences" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Your privacy choices" })).toBeInTheDocument();
    expect(screen.getByText("privacy notice").closest("a")).toHaveAttribute("href", "/privacy");
    expect(screen.getByText("service terms").closest("a")).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("button", { name: "Scroll back to top" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Switch footer to light appearance" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Switch footer to dark appearance" })).toBeInTheDocument();
    expect(
      screen.getByLabelText(`Email ${siteConfig.contact.email}`).closest("a")
    ).toHaveAttribute("href", `mailto:${siteConfig.contact.email}`);
  });

  it("NotFound renders 404 heading and home link", () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    );
    expect(screen.getByText("Page not found")).toBeInTheDocument();
    expect(screen.getByText("Back to Home").closest("a")).toHaveAttribute("href", "/");
  });

  it("siteConfig uses active info@sieme.in email", () => {
    expect(siteConfig.contact.email).toBe("info@sieme.in");
  });

  it("SiemeEntryLoader renders SIEME brand mark on initial root entry and skips on subroutes", () => {
    window.history.pushState({}, "", "/products");
    const { container: subrouteContainer } = render(<SiemeEntryLoader />);
    expect(subrouteContainer.firstChild).toBeNull();

    window.history.pushState({}, "", "/");
    render(<SiemeEntryLoader forceShow />);
    const loader = screen.getByRole("status", { name: "Loading SIEME" });
    expect(loader).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "SIEME" })).toBeInTheDocument();
    expect(screen.getByText("Intelligence Democratized")).toBeInTheDocument();
  });

  it("Navbar uses monochrome hero palette without green/teal classes and toggles scroll & mobile states", () => {
    Object.defineProperty(window, "scrollY", { value: 0, writable: true, configurable: true });
    const { container } = render(
      <MemoryRouter initialEntries={["/"]}>
        <Navbar />
      </MemoryRouter>
    );

    const headerInner = container.querySelector("header > div");
    expect(headerInner).toBeInTheDocument();
    expect(headerInner).not.toHaveClass("rounded-full");
    expect(container.innerHTML).not.toMatch(/teal|emerald|green|13,\s*148,\s*136/i);

    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Business Solutions" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Intelligence" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Products" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Resources" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign Up" })).toBeInTheDocument();

    window.scrollY = 120;
    fireEvent.scroll(window);
    expect(headerInner).toHaveClass("rounded-full");

    window.scrollY = 0;
    fireEvent.scroll(window);
    expect(headerInner).not.toHaveClass("rounded-full");

    const toggleBtn = screen.getByRole("button", { name: "Toggle navigation menu" });
    fireEvent.click(toggleBtn);
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).not.toBeInTheDocument();
  });

  it("About renders Our Story, Core Principles statement, Core values, and Who we are sections", () => {
    const { container } = render(
      <MemoryRouter>
        <About />
      </MemoryRouter>
    );
    expect(screen.getByText("SIEME · Our Story")).toBeInTheDocument();
    expect(screen.getByText("Built around one simple belief.")).toBeInTheDocument();
    expect(
      screen.getByText(/Technology becomes truly valuable when it makes life easier/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Core values")).toBeInTheDocument();
    expect(screen.getByText("Innovation")).toBeInTheDocument();
    expect(screen.getByText("Accessibility")).toBeInTheDocument();
    expect(screen.getByText("Quality")).toBeInTheDocument();
    expect(screen.getByText("Trust")).toBeInTheDocument();
    expect(screen.getByText("Who we are..")).toBeInTheDocument();
    expect(
      screen.getByText(/Through LVORA, BEE, SPACE, and SIEME Intelligence/i)
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/landingpagedashbordimg.webP"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/PHOTO-2026-11-25-11-44-26.jpg"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/PHOTO-2026-12-04-16-21-09.jpg"]')
    ).toBeInTheDocument();
  });

  it("PrivacyPolicy and TermsOfService render October 2026 terms and clauses", () => {
    render(
      <MemoryRouter>
        <PrivacyPolicy />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: "Privacy Policy" })).toBeInTheDocument();
    expect(screen.getByText("Last updated: October 2026")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1. Introduction & acceptance" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "5. No liability for attacks or data loss" })).toBeInTheDocument();

    render(
      <MemoryRouter>
        <TermsOfService />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: "Terms & Conditions" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "4. Accounts, fees & strict no-refund policy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "9. Custom development, agreements & universal rollout" })).toBeInTheDocument();
  });

  it("Business Solutions (Products) renders LVORA, SPACE, BEE showcases, product images, and division marquee", () => {
    const { container } = render(
      <MemoryRouter>
        <Products />
      </MemoryRouter>
    );
    expect(container.querySelector("#lvora")).toBeInTheDocument();
    expect(container.querySelector("#space")).toBeInTheDocument();
    expect(container.querySelector("#bee")).toBeInTheDocument();
    expect(container.querySelector("#sieme-intelligence")).not.toBeInTheDocument();

    expect(
      container.querySelector('img[src="/landingpagedashbordimg.webP"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/PHOTO-2026-11-25-11-44-26.jpg"]')
    ).toBeInTheDocument();

    expect(screen.getByText("Streamline every clinical workflow")).toBeInTheDocument();
    expect(screen.getByText("Deliver projects and hiring on rhythm")).toBeInTheDocument();
    expect(screen.getByText("Unify enterprise supply to finance")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Built to deliver across every SIEME division" })
    ).toBeInTheDocument();
    expect(screen.getAllByText("LVORA Clinical Suite").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("BEE Enterprise ERP").length).toBeGreaterThanOrEqual(1);
  });

  it("Intelligence renders sticky stacked deck, interactive device/SI tabs, and FAQ accordion", () => {
    const { container } = render(
      <MemoryRouter>
        <Intelligence />
      </MemoryRouter>
    );
    expect(container.querySelector("#intelligence-deck")).toBeInTheDocument();
    expect(container.querySelector("#sieme-intelligence")).toBeInTheDocument();
    expect(container.querySelector("#hardware-ecosystem")).toBeInTheDocument();
    expect(container.querySelector("#platform-si")).toBeInTheDocument();
    expect(screen.getByText("Intelligence across every device.")).toBeInTheDocument();
    expect(screen.getAllByText("SIEME Watch").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("SIEME Audio").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("SIEME Drive").length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("tab", { name: "BEE SI" }));
    expect(screen.getAllByText("Predictive ERP intelligence.").length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("tab", { name: "Applied SI" }));
    expect(
      screen.getByText("Predictive ERP intelligence with BEE SI")
    ).toBeInTheDocument();

    const faqBtn = screen.getByRole("button", {
      name: /Which devices are included in the SIEME Intelligence ecosystem/i,
    });
    fireEvent.click(faqBtn);
    expect(faqBtn).toHaveAttribute("aria-expanded", "true");
  });

  it("TestimonialsMarquee renders word-by-word animated title and marquee track", () => {
    render(<TestimonialsMarquee />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Trusted by developers worldwide"
    );
    expect(screen.getAllByText("Sarah Mitchell").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("David Chen").length).toBeGreaterThanOrEqual(1);
  });
});
