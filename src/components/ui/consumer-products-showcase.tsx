"use client";

import * as React from "react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SIEME_PRODUCTS, type SiemeProduct } from "@/data/sieme-products";
import { trackEvent } from "@/lib/analytics";
import { getStoredUtmParams } from "@/lib/utm";
import { submitToWeb3Forms } from "@/lib/web3forms";
import {
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

const sectionRevealVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

const cardRevealVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] },
  },
};

function ScrollSection({
  id,
  children,
}: {
  id?: string;
  children: (inView: boolean, prefersReduced: boolean) => React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = getPrefersReducedMotion();
  const inView = useElementInView(ref, {
    once: true,
    threshold: 0.1,
    disabled: prefersReduced,
  });

  return (
    <section id={id} ref={ref} className="scroll-mt-24">
      {children(inView, prefersReduced)}
    </section>
  );
}

function ProductMediaFrame({ product }: { product: SiemeProduct }) {
  return (
    <div className="group relative rounded-[28px] bg-gradient-to-br from-[#f8faff] via-white to-[#edf4ff] border border-zinc-200/90 p-5 sm:p-8 shadow-[0_30px_80px_-28px_rgba(3,45,96,0.18)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(186,230,253,0.45)_0%,transparent_70%)]"
      />
      <div className="relative flex items-center justify-between gap-3 mb-4">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#0a45ff]"
            aria-hidden="true"
          />
          <span>{product.eyebrow}</span>
        </span>
      </div>

      <div
        className={cn(
          "relative rounded-2xl overflow-hidden border border-zinc-200/70 bg-white flex items-center justify-center",
          product.imageAspect === "square"
            ? "aspect-square max-h-[400px] mx-auto"
            : "aspect-[2/1] p-2 sm:p-4"
        )}
      >
        <img
          src={product.imageSrc}
          alt={product.imageAlt}
          className={cn(
            "w-full h-full blur-[6px] scale-[1.06] transition-transform duration-500 ease-out group-hover:scale-[1.08]",
            product.imageAspect === "square"
              ? "object-cover"
              : "object-contain"
          )}
        />
      </div>
    </div>
  );
}

export default function ConsumerProductsShowcase() {
  const [activeQuickId, setActiveQuickId] = useState<string>("watch");
  const [workEmail, setWorkEmail] = useState("");
  const [demoSubmitting, setDemoSubmitting] = useState(false);
  const [demoStatus, setDemoStatus] = useState("");
  const [demoError, setDemoError] = useState("");

  const scrollToSection = (sectionId: string) => {
    setActiveQuickId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({
        behavior: getPrefersReducedMotion() ? "auto" : "smooth",
      });
    }
  };

  const handleInterestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDemoSubmitting(true);
    setDemoStatus("");
    setDemoError("");
    trackEvent("demo_request", { source: "product_page_bottom_cta" });

    try {
      const utm = getStoredUtmParams();
      await submitToWeb3Forms({
        subject: "SIEME Product Early Access / Inquiry",
        replyTo: workEmail.trim(),
        fields: {
          inquiry_type: "demo",
          email: workEmail.trim(),
          topic: "SIEME Product Inquiry",
          message: "Early access / product inquiry from SIEME Product showcase",
          source_route: "/product",
          consent_given: true,
          utm_source: utm?.utm_source,
          utm_medium: utm?.utm_medium,
          utm_campaign: utm?.utm_campaign,
          utm_content: utm?.utm_content,
          utm_term: utm?.utm_term,
        },
      });
      setDemoStatus(
        "Thank you! Your request has been submitted. A SIEME specialist will reach out shortly."
      );
      setWorkEmail("");
    } catch (err) {
      setDemoError(
        err instanceof Error && err.message
          ? err.message
          : `Network error. Please try again or email ${siteConfig.contact.email}.`
      );
    } finally {
      setDemoSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#111111]">
      {/* TOP INTRO + QUICK JUMP NAV */}
      <section className="px-6 sm:px-8 lg:px-12 pt-12 pb-6 md:pt-16 md:pb-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-zinc-200 pb-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-600">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#0a45ff]"
                aria-hidden="true"
              />
              <span>SIEME Product Lineup</span>
            </div>
            <h1
              className="text-[clamp(2.25rem,5vw,4rem)] leading-[1.03] font-semibold tracking-[-0.034em] text-[#111111]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Intelligent hardware,{" "}
              <span className="text-[#0176d3]">built for life.</span>
            </h1>
            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">
              Discover SIEME Watch, SIEME Audio, and SIEME Drive — intelligent
              companions crafted to move naturally with you.
            </p>
          </div>

          <nav
            aria-label="Product divisions"
            className="flex flex-wrap items-center gap-2"
          >
            {SIEME_PRODUCTS.map((item) => {
              const active = activeQuickId === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => scrollToSection(item.slug)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer",
                    active
                      ? "bg-[#0a45ff] text-white border-[#0a45ff] shadow-[0_8px_20px_-8px_rgba(10,69,255,0.5)]"
                      : "bg-zinc-50 text-[#111111] border-zinc-200 hover:border-[#0a45ff]/40 hover:text-[#0a45ff]"
                  )}
                >
                  {item.name}
                </button>
              );
            })}
            <Link
              to="/intelligence"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-semibold bg-zinc-50 text-[#111111] border border-zinc-200 hover:border-[#0a45ff]/40 hover:text-[#0a45ff] transition-colors"
            >
              <span>SIEME Intelligence</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </section>

      {/* PRODUCT SPLIT SHOWCASES: WATCH, AUDIO, DRIVE */}
      {SIEME_PRODUCTS.map((product) => (
        <div
          key={product.slug}
          className="px-6 sm:px-8 lg:px-12 py-12 md:py-20 max-w-7xl mx-auto"
        >
          <ScrollSection id={product.slug}>
            {(inView, prefersReduced) => (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <motion.div
                  initial={prefersReduced ? false : "hidden"}
                  animate={prefersReduced || inView ? "visible" : "hidden"}
                  variants={sectionRevealVariants}
                  className={cn(
                    "lg:col-span-5 space-y-6",
                    product.reversed && "order-1 lg:order-2"
                  )}
                >
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
                    {product.name}
                  </p>

                  <h2
                    className="text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.05] tracking-[-0.032em] font-semibold text-balance text-[#111111]"
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    {product.headlineFirst}{" "}
                    <span className="block text-[#0176d3]">
                      {product.headlineAccent}
                    </span>
                  </h2>

                  <p className="text-base leading-relaxed text-zinc-600">
                    {product.lead}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {product.pillars.map((pillar) => (
                      <span
                        key={pillar.title}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white border border-zinc-200/90 text-xs font-medium text-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                      >
                        {pillar.title}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={() =>
                        trackEvent("product_explore_click", {
                          product: product.name,
                        })
                      }
                      aria-label={`Explore ${product.name}`}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-6 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors group"
                    >
                      <span>Explore</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                    <Link
                      to={`/contact?topic=${encodeURIComponent(product.name)}#schedule-demo`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#111111] hover:text-[#0a45ff] transition-colors"
                    >
                      <span>Join waitlist</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>

                <motion.div
                  initial={prefersReduced ? false : "hidden"}
                  animate={prefersReduced || inView ? "visible" : "hidden"}
                  variants={cardRevealVariants}
                  className={cn(
                    "lg:col-span-7",
                    product.reversed && "order-2 lg:order-1"
                  )}
                >
                  <ProductMediaFrame product={product} />
                </motion.div>
              </div>
            )}
          </ScrollSection>
        </div>
      ))}

      {/* BOTTOM EARLY ACCESS / BRIEFING BAR */}
      <section className="border-t border-zinc-200 bg-zinc-50/70 px-6 sm:px-8 lg:px-12 py-14 md:py-20">
        <div className="max-w-5xl mx-auto rounded-3xl bg-white border border-zinc-200/90 p-8 sm:p-12 shadow-[0_24px_60px_-28px_rgba(3,45,96,0.14)] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-2.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
              SIEME Hardware Ecosystem
            </p>
            <h2
              className="text-2xl sm:text-3xl font-semibold tracking-[-0.028em] text-[#111111]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Reserve early access for SIEME hardware.
            </h2>
            <p className="text-sm sm:text-base text-zinc-600">
              Enter your email to stay updated on SIEME Watch, Audio, and Drive
              launch availability.
            </p>
          </div>

          <form
            onSubmit={handleInterestSubmit}
            className="w-full lg:w-auto lg:min-w-[360px] space-y-2.5"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="product-waitlist-email" className="sr-only">
                Email address
              </label>
              <input
                id="product-waitlist-email"
                type="email"
                required
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                placeholder="you@domain.com"
                className="flex-1 rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm text-[#111111] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#0a45ff]"
              />
              <button
                type="submit"
                disabled={demoSubmitting}
                className="rounded-full bg-[#0a45ff] hover:bg-[#0035db] disabled:opacity-60 text-white px-5 py-2.5 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {demoSubmitting ? "Sending..." : "Get notified"}
              </button>
            </div>
            {demoStatus && (
              <p className="text-xs font-medium text-emerald-700">
                {demoStatus}
              </p>
            )}
            {demoError && (
              <p className="text-xs font-medium text-rose-700">{demoError}</p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
