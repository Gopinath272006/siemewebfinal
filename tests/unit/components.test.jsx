import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Navbar from "../../src/components/navbar";
import Footer from "../../src/components/footer";
import Discover from "../../src/components/discover";
import BrandShowcase from "../../src/components/BrandShowcase";
import CTA from "../../src/components/CTA";
import Hero from "../../src/components/hero";
import { FlooLandingScroll } from "../../src/components/ui/floo-landing-scroll";
import { SiemeEntryLoader } from "../../src/components/ui/sieme-entry-loader";
import { IntelligenceEntryLoader } from "../../src/components/ui/intelligence-entry-loader";
import NotFound from "../../src/pages/notFound";
import Home from "../../src/pages/home";
import About from "../../src/pages/about";
import Careers from "../../src/pages/careers";
import Contact from "../../src/pages/contact";
import Products from "../../src/pages/product";
import ProductPage from "../../src/pages/product-page";
import ProductDetailPage from "../../src/pages/product-detail";
import Intelligence from "../../src/pages/intelligence";
import ContactWithGlobe from "../../src/components/ui/contact-with-globe";
import JobSlider from "../../src/components/ui/job-slider";
import { MetalSignetCta } from "../../src/components/ui/metal-signet-cta";
import { CardDeal } from "../../src/components/ui/card-deal";
import { FeatureBento } from "../../src/components/ui/feature-bento";
import VerticalMarqueeDemo from "../../src/components/ui/marquee-03";
import TestimonialsMarquee from "../../src/components/ui/testimonials-with-marquee";
import { PrivacyPolicy, TermsOfService } from "../../src/pages/legal";
import {
  buildBusinessSolutionsSchemas,
  buildIntelligenceSchemas,
  buildProductDetailSchemas,
  buildSeoGraph,
} from "../../src/lib/seo-schema";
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
    expect(
      screen.getByRole("heading", { level: 2, name: "The SIEME Standard" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/From immersive automotive experiences to intelligent lifestyle solutions/i)
    ).toBeInTheDocument();
    expect(screen.queryByText("OUR VISION")).not.toBeInTheDocument();
    expect(screen.queryByText("OUR PROMISE")).not.toBeInTheDocument();
    expect(screen.queryByText("THE SIEME STANDARD")).not.toBeInTheDocument();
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
    expect(screen.getByText("INTELLIGENCE DEMOCRATIZED")).toBeInTheDocument();
    expect(screen.queryByLabelText("LinkedIn")).not.toBeInTheDocument();
    expect(screen.queryByText(/Made with/i)).not.toBeInTheDocument();
    expect(screen.getByText("Privacy Policy").closest("a")).toHaveAttribute("href", "/privacy");
    expect(
      screen.getByText(/We exist to remove the barriers between aspiration and ownership/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Every SIEME creation is an expression of precision, elegance, and purpose/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Terms & Conditions").closest("a")).toHaveAttribute("href", "/terms");
    expect(screen.getByText("Cookies").closest("a")).toHaveAttribute("href", "/cookies");
    expect(screen.getByText("Security").closest("a")).toHaveAttribute("href", "/security");
    expect(screen.queryByRole("link", { name: "Resources" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cookie Preferences" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Your privacy choices" })).toBeInTheDocument();
    expect(screen.getByText("privacy notice").closest("a")).toHaveAttribute("href", "/privacy");
    expect(screen.getByText("service terms").closest("a")).toHaveAttribute("href", "/terms");
    expect(screen.queryByRole("button", { name: "Scroll back to top" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Switch footer to light appearance" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Switch footer to dark appearance" })).not.toBeInTheDocument();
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

  it("IntelligenceEntryLoader renders only on /intelligence unless forced and supports Escape dismissal", () => {
    window.history.pushState({}, "", "/");
    const { container: rootContainer } = render(<IntelligenceEntryLoader />);
    expect(rootContainer.firstChild).toBeNull();

    window.history.pushState({}, "", "/intelligence");
    const { container: forcedContainer } = render(
      <IntelligenceEntryLoader forceShow />
    );
    const loader = screen.getByRole("status", {
      name: "Loading SIEME Intelligence",
    });
    expect(loader).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "SIEME Intelligence" })
    ).toBeInTheDocument();
    expect(screen.getByText("Intelligence")).toBeInTheDocument();
    expect(screen.getByText("The Signature")).toBeInTheDocument();
    expect(
      forcedContainer.querySelector('img[src="/intelligence-entry-bg.jpg"]')
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(loader).toHaveAttribute("data-phase", "exiting");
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
    expect(screen.getByRole("link", { name: "Product" })).toHaveAttribute("href", "/product");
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
    expect(toggleBtn.querySelectorAll('span[aria-hidden="true"] > span').length).toBe(3);
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");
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
    expect(
      screen.getByRole("heading", { name: "Built around one simple belief." })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Technology becomes truly valuable when it makes life easier/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Our Product")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Core values" })
    ).toBeInTheDocument();
    expect(screen.getByText("Innovation")).toBeInTheDocument();
    expect(screen.getByText("Accessibility")).toBeInTheDocument();
    expect(screen.getByText("Quality")).toBeInTheDocument();
    expect(screen.getByText("Trust")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Who we are.." })
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/intelligence-entry-bg.jpg"]')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Through LVORA, BEE, SPACE, and SIEME Intelligence/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Our Vision" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/world's most admired intelligent luxury technology brand/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Our Promise" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("To democratize intelligence without diminishing luxury.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("To elevate the everyday into the extraordinary.")
    ).toBeInTheDocument();
    const whoWeAreSection = container.querySelector('section[aria-label="Who we are"]');
    const coreValuesSection = container.querySelector(
      'section[aria-label="Core Values and Philosophy"]'
    );
    const ecosystemPillarsSection = container.querySelector(
      'section[aria-label="SIEME Ecosystem Pillars"]'
    );
    expect(whoWeAreSection?.querySelectorAll("img").length).toBe(0);
    expect(whoWeAreSection).toBeInTheDocument();
    expect(coreValuesSection).toBeInTheDocument();
    expect(coreValuesSection.textContent).toMatch(/maintain quality as the standard/i);
    expect(ecosystemPillarsSection).toBeInTheDocument();
    expect(
      whoWeAreSection.compareDocumentPosition(coreValuesSection) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      coreValuesSection.compareDocumentPosition(ecosystemPillarsSection) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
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
      container.querySelector('img[src="/lvora-logo.jpg"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/space-logo.webp"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/bee-logo.jpg"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/landingpagedashbordimg.webP"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('img[src="/PHOTO-2026-11-25-11-44-26.jpg"]')
    ).toBeInTheDocument();

    expect(screen.getByText("The SIEME Experience")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "One ecosystem. Many possibilities." })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Discover a family of intelligent products built to work naturally together.")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Healthcare simplified" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Track. Meet. Blend." })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Business Ecosystem Engine" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Built to deliver across connected SIEME ecosystem" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/connected SIEME Intelligence products are elevating daily workflows/i)
    ).toBeInTheDocument();
    expect(screen.getAllByText("LVORA Clinical Suite").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("BEE Enterprise ERP").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Simplify · Where we started")).toBeInTheDocument();
    expect(screen.getByText("Synchronize · What we deliver")).toBeInTheDocument();
    expect(screen.getByText("Scale · What we deliver")).toBeInTheDocument();
  });

  it("ProductPage renders SIEME Watch, SIEME Audio, and SIEME Drive with Explore links and images", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/product"]}>
        <ProductPage />
      </MemoryRouter>
    );
    expect(container.querySelector("#watch")).toBeInTheDocument();
    expect(container.querySelector("#audio")).toBeInTheDocument();
    expect(container.querySelector("#drive")).toBeInTheDocument();
    const watchImg = container.querySelector('img[src="/product-watch.jpg"]');
    const audioImg = container.querySelector('img[src="/product-audio.jpg"]');
    const driveImg = container.querySelector('img[src="/product-drive.jpg"]');
    expect(watchImg).toBeInTheDocument();
    expect(audioImg).toBeInTheDocument();
    expect(driveImg).toBeInTheDocument();
    expect(watchImg).toHaveClass("blur-[6px]");
    expect(audioImg).toHaveClass("blur-[6px]");
    expect(driveImg).toHaveClass("blur-[6px]");
    expect(screen.getByText(/Beyond Time\./i)).toBeInTheDocument();
    expect(screen.getByText(/Always Connected\./i)).toBeInTheDocument();
    expect(screen.getByText(/Your Car\./i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore SIEME Watch" })).toHaveAttribute("href", "/product/watch");
    expect(screen.getByRole("link", { name: "Explore SIEME Audio" })).toHaveAttribute("href", "/product/audio");
    expect(screen.getByRole("link", { name: "Explore SIEME Drive" })).toHaveAttribute("href", "/product/drive");
  });

  it("ProductDetailPage renders dedicated full details for watch, audio, drive and 404 for unknown slug", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/product/watch"]}>
        <Routes>
          <Route path="/product/:slug" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(
      container.querySelector('img[src="/product-watch.jpg"]')
    ).toHaveClass("blur-[2px]");
    expect(screen.getByText("SIEME · Watch")).toBeInTheDocument();
    expect(screen.getByText("Precision")).toBeInTheDocument();
    expect(screen.getByText("A refined timepiece with intelligent depth.")).toBeInTheDocument();
    expect(screen.getByText(/Every moment, made more meaningful/i)).toBeInTheDocument();
    expect(screen.getByText("Designed for confidence, pride and delight")).toBeInTheDocument();

    render(
      <MemoryRouter initialEntries={["/product/audio"]}>
        <Routes>
          <Route path="/product/:slug" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("SIEME · Audio")).toBeInTheDocument();
    expect(screen.getByText("Immersion")).toBeInTheDocument();
    expect(screen.getByText("Understanding that travels with you.")).toBeInTheDocument();
    expect(screen.getByText(/Freedom from the phone/i)).toBeInTheDocument();

    render(
      <MemoryRouter initialEntries={["/product/drive"]}>
        <Routes>
          <Route path="/product/:slug" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("SIEME · Drive — Android Car Player")).toBeInTheDocument();
    expect(screen.getByText("Cockpit")).toBeInTheDocument();
    expect(screen.getByText("See the way forward with confidence.")).toBeInTheDocument();
    expect(screen.getByText("An intelligent Android automotive experience")).toBeInTheDocument();

    render(
      <MemoryRouter initialEntries={["/product/unknown"]}>
        <Routes>
          <Route path="/product/:slug" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("Page not found")).toBeInTheDocument();
  });

  it("Intelligence renders 3D MetalSignet hero, CardDeal ecosystem grid, deep-dive tabs, and FAQ", () => {
    const { container } = render(
      <MemoryRouter>
        <Intelligence />
      </MemoryRouter>
    );
    const heroSection = container.querySelector("#intelligence-hero");
    const openSection = container.querySelector("#sieme-intelligence");
    expect(heroSection).toBeInTheDocument();
    expect(container.querySelector("#intelligence-deck")).not.toBeInTheDocument();
    expect(openSection).toBeInTheDocument();
    expect(screen.getByText("SIEME · Intelligence")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Intelligence, Made Personal."
    );
    expect(screen.getByText("Made Personal.")).toBeInTheDocument();
    expect(
      screen.getByText(/SIEME Intelligence turns technology into a natural companion/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Beyond assistance.")).toBeInTheDocument();
    expect(
      screen.getByText("Intelligence that works with you, wherever you are.")
    ).toBeInTheDocument();
    expect(heroSection.querySelector('a[href="/contact?topic=SIEME%20Intelligence#schedule-demo"]')).toBeInTheDocument();
    expect(heroSection.querySelector('a[href="#sieme-intelligence"]')).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup", { name: "Finish" })).not.toBeInTheDocument();
    expect(screen.queryByText("Drag to turn")).not.toBeInTheDocument();

    expect(screen.getAllByText("SIEME Watch").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("SIEME Audio").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("SIEME Drive").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("BEE & LVORA SI").length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText("More than a watch — your intelligent companion for life.").length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(
        "Immersive sound. Intelligent assistance. A better way to experience audio."
      ).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(
        "Beyond driving. A more intelligent, connected and effortless cockpit."
      ).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Personal")).toBeInTheDocument();
    expect(
      screen.getByText("An intelligent presence designed around you.")
    ).toBeInTheDocument();
    expect(screen.getByText("Context")).toBeInTheDocument();
    expect(
      screen.getByText("Technology that understands the moment.")
    ).toBeInTheDocument();
    expect(screen.getByText("Learning")).toBeInTheDocument();
    expect(
      screen.getByText("A companion that becomes more useful with you.")
    ).toBeInTheDocument();
    expect(screen.getByText("Everywhere")).toBeInTheDocument();
    expect(
      screen.getByText("One intelligence across many moments.")
    ).toBeInTheDocument();

    const modulesSection = container.querySelector("#sieme-modules");
    expect(modulesSection).toBeInTheDocument();
    expect(screen.getByText("Waitlist Open · Hardware & SI")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Your intelligent watch companion for life, immersive audio assistance, and an effortless connected cockpit built as one."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("BEE SI & LVORA SI")).toBeInTheDocument();
    expect(screen.getByText("BEE ERP Modules")).toBeInTheDocument();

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

  it("CardDeal renders accessible card labels and omits multi-strip layers on constrained devices", () => {
    const { container } = render(
      <CardDeal
        cards={[
          { label: "Watch: Health", content: <div>Watch</div> },
          { label: "Audio: Sound", content: <div>Audio</div> },
        ]}
      />
    );
    expect(screen.getByText("Watch: Health")).toBeInTheDocument();
    expect(screen.getByText("Audio: Sound")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-flat]").length).toBe(2);

    const origDescriptor = Object.getOwnPropertyDescriptor(
      Navigator.prototype,
      "hardwareConcurrency"
    );
    Object.defineProperty(navigator, "hardwareConcurrency", {
      value: 2,
      configurable: true,
    });
    try {
      const { container: lowEndContainer } = render(
        <CardDeal
          cards={[
            { label: "Drive: Nav", content: <div>Drive</div> },
          ]}
        />
      );
      expect(lowEndContainer.querySelectorAll("[data-strips]").length).toBe(0);
      expect(lowEndContainer.querySelectorAll("[data-flat]").length).toBe(1);
    } finally {
      if (origDescriptor) {
        Object.defineProperty(Navigator.prototype, "hardwareConcurrency", origDescriptor);
      }
      delete navigator.hardwareConcurrency;
    }
  });

  it("MetalSignetCta renders standalone without router context and switches metal finishes", () => {
    render(<MetalSignetCta theme="sieme" />);
    expect(screen.getByRole("img", { name: "SIEME Intelligence mark" })).toBeInTheDocument();
    expect(screen.getByText("Drag to turn")).toBeInTheDocument();
    const blackRadio = screen.getByRole("radio", { name: "Black" });
    fireEvent.click(blackRadio);
    expect(blackRadio).toHaveAttribute("aria-checked", "true");
  });

  it("FeatureBento renders standalone without router context", () => {
    render(<FeatureBento />);
    expect(screen.getByText("Live Ecosystem")).toBeInTheDocument();
    expect(screen.getByText("Instant Context")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Book your SIEME Intelligence briefing" })
    ).toHaveAttribute(
      "href",
      "/contact?topic=SIEME%20Intelligence#schedule-demo"
    );
  });

  it("VerticalMarqueeDemo renders monochrome card marquee columns cleanly", () => {
    render(<VerticalMarqueeDemo />);
    expect(screen.getAllByText("LVORA Clinical Suite").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("SPACE Workspace").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("BEE Enterprise ERP").length).toBeGreaterThanOrEqual(1);
  });

  it("TestimonialsMarquee renders word-by-word animated title and marquee track", () => {
    render(<TestimonialsMarquee />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Trusted by developers worldwide"
    );
    expect(screen.getAllByText("Sarah Mitchell").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("David Chen").length).toBeGreaterThanOrEqual(1);
  });

  it("ContactWithGlobe renders About Us styled contact UI with globe and SIEME channels", () => {
    const { container } = render(<ContactWithGlobe />);
    expect(screen.queryByText("SIEME · Contact")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Let’s talk.");
    expect(screen.getByText(siteConfig.contact.email).closest("a")).toHaveAttribute(
      "href",
      `mailto:${siteConfig.contact.email}`
    );
    expect(
      screen.getByRole("img", {
        name: "Interactive global wireframe representing SIEME worldwide reach",
      })
    ).toBeInTheDocument();
    expect(container.querySelector("#schedule-demo")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule Demo" })).toBeInTheDocument();
  });

  it("Contact page renders ContactWithGlobe wired to topic query params and #schedule-demo", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/contact?topic=LVORA#schedule-demo"]}>
        <Contact />
      </MemoryRouter>
    );
    expect(container.querySelector("#schedule-demo")).toBeInTheDocument();
    expect(container.querySelector("#name")).toBeInTheDocument();
    expect(container.querySelector("#email")).toBeInTheDocument();
    expect(container.querySelector("#message")).toBeInTheDocument();
    expect(screen.getByText("Selected topic:")).toBeInTheDocument();
    expect(container.querySelector("#productInterest")).toHaveValue("LVORA");
    fireEvent.click(screen.getByRole("button", { name: "Technical support" }));
    expect(container.querySelector("#message")).toHaveValue("Technical support: ");
  });

  it("JobSlider renders SIEME MNC career disciplines with zero-openings status and slide navigation", () => {
    const { container } = render(<JobSlider />);
    expect(container.querySelector('img[src="/careers-team-flag.jpg"]')).toBeInTheDocument();
    expect(screen.getByText("01 // ENGINEERING & INTELLIGENT SYSTEMS")).toBeInTheDocument();
    expect(screen.getByText("Frontend Systems Engineer")).toBeInTheDocument();
    expect(screen.getAllByText("No current openings").length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: "Next role category" }));
    expect(screen.getByText("02 // PRODUCT, DESIGN & HARDWARE")).toBeInTheDocument();
  });

  it("Careers page renders JobSlider, zero-openings notice, and Talent Network form", () => {
    const { container } = render(
      <MemoryRouter>
        <Careers />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Build what comes next.");
    expect(screen.getByText("0 Current Openings · Future Cohorts")).toBeInTheDocument();
    expect(container.querySelector("#upload-resume")).toBeInTheDocument();
    expect(container.querySelector("#career-name")).toBeInTheDocument();
    expect(container.querySelector("#career-email")).toBeInTheDocument();
    expect(container.querySelector("#career-phone")).toBeInTheDocument();
    expect(container.querySelector("#career-position")).toBeInTheDocument();
    expect(container.querySelector("#career-resume")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Frontend Systems Engineer/i }));
    expect(container.querySelector("#career-position")).toHaveValue("Frontend Systems Engineer");
  });

  it("Contact page submits FormData to Web3Forms with configured access key and handles errors", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, message: "OK" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: false, message: "Rate limit" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        })
      );

    try {
      const { container } = render(
        <MemoryRouter initialEntries={["/contact?topic=LVORA"]}>
          <Contact />
        </MemoryRouter>
      );

      fireEvent.change(container.querySelector("#name"), {
        target: { value: "Asha Rao" },
      });
      fireEvent.change(container.querySelector("#email"), {
        target: { value: "asha@example.com" },
      });
      fireEvent.change(container.querySelector("#message"), {
        target: { value: "Requesting an LVORA walkthrough." },
      });
      fireEvent.click(screen.getByRole("button", { name: "Schedule Demo" }));

      await waitFor(() => {
        expect(screen.getByRole("status")).toHaveTextContent(
          "Thank you! Your request has been submitted."
        );
      });

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      const [url, init] = fetchSpy.mock.calls[0];
      expect(url).toBe("https://api.web3forms.com/submit");
      expect(init.method).toBe("POST");
      expect(init.body).toBeInstanceOf(FormData);
      expect(init.body.get("access_key")).toBe(
        "57b0fa2d-e4c4-4c8d-aa0f-494d2603a70a"
      );
      expect(init.body.get("email")).toBe("asha@example.com");

      fireEvent.change(container.querySelector("#name"), {
        target: { value: "Asha Rao" },
      });
      fireEvent.change(container.querySelector("#email"), {
        target: { value: "asha@example.com" },
      });
      fireEvent.change(container.querySelector("#message"), {
        target: { value: "Retry message" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Schedule Demo" }));

      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent("Rate limit");
      });
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("Home page omits the Discover section and renders Hero, BrandShowcase, and CTA", () => {
    const { container } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );
    expect(container.querySelector("#discover")).not.toBeInTheDocument();
    expect(container.querySelector("#brand-showcase")).toBeInTheDocument();
    expect(container.querySelector("#cta")).toBeInTheDocument();
  });

  it("SEO schema builder emits MNC-grade Schema.org @graph with Organization logo, Product, SoftwareApplication, and FAQPage", () => {
    const baseUrl = "https://sieme.in";
    const orgGraph = buildSeoGraph({
      baseUrl,
      path: "/intelligence",
      title: "Intelligence | SIEME",
      description: "Explore SIEME Intelligence.",
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Intelligence", path: "/intelligence" },
      ],
      extraSchemas: buildIntelligenceSchemas(baseUrl, "info@sieme.in"),
    });

    expect(orgGraph["@context"]).toBe("https://schema.org");
    const types = orgGraph["@graph"].map((node) => node["@type"]);
    expect(types).toContain("Organization");
    expect(types).toContain("WebSite");
    expect(types).toContain("WebPage");
    expect(types).toContain("BreadcrumbList");
    expect(types).toContain("FAQPage");

    const orgNode = orgGraph["@graph"].find((n) => n["@type"] === "Organization");
    expect(orgNode.logo.url).toBe("https://sieme.in/favicon.png");

    const bizSchemas = buildBusinessSolutionsSchemas(baseUrl);
    expect(bizSchemas[0].itemListElement.map((el) => el.item.name)).toEqual([
      "LVORA",
      "SPACE",
      "BEE",
    ]);

    const watchSchemas = buildProductDetailSchemas(baseUrl, {
      slug: "watch",
      name: "SIEME Watch",
      metaDescription: "Smart health companion.",
      imageSrc: "/product-watch.jpg",
      pillars: [{ title: "Health", description: "Wellbeing view" }],
    });
    expect(watchSchemas[0]["@type"]).toBe("Product");
    expect(watchSchemas[0].image).toEqual(["https://sieme.in/product-watch.jpg"]);
  });

  it("Intelligence page renders FAQPage and Organization logo JSON-LD script", () => {
    render(
      <MemoryRouter>
        <Intelligence />
      </MemoryRouter>
    );
    const ldScripts = Array.from(
      document.querySelectorAll('script[type="application/ld+json"]')
    );
    const payloads = ldScripts.map((s) => JSON.parse(s.textContent || "{}"));
    const hasFaq = payloads.some(
      (doc) =>
        Array.isArray(doc["@graph"]) &&
        doc["@graph"].some((n) => n["@type"] === "FAQPage")
    );
    expect(hasFaq).toBe(true);
  });
});
