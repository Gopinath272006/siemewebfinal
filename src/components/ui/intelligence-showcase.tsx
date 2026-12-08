"use client";

import * as React from "react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  BrainCircuit,
  Car,
  Compass,
  Cpu,
  Globe,
  Headphones,
  Minus,
  Plus,
  Sparkles,
  User,
  Watch,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { getIntelligenceFaqItems } from "@/lib/seo-schema";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";
import { MetalSignetCta } from "@/components/ui/metal-signet-cta";
import { CardDeal, type DealCard } from "@/components/ui/card-deal";
import { FeatureBento } from "@/components/ui/feature-bento";

const OPEN_ECOSYSTEM_CARDS: DealCard[] = [
  {
    label: "SIEME Watch: More than a watch — your intelligent companion for life.",
    content: (
      <div className="h-full w-full rounded-[var(--radius)] border border-[color-mix(in_srgb,var(--deal-ink,#032d60)_12%,transparent)] bg-[var(--deal-bg,#ffffff)] text-[var(--deal-ink,#032d60)] [container-type:size]">
        <div className="flex h-full flex-col justify-between p-[6cqw]">
          <div className="flex items-start justify-between gap-[3cqw]">
            <span className="text-[7.2cqw] leading-[1.04] font-semibold tracking-[-0.03em]">
              SIEME Watch
            </span>
            <Watch
              className="h-[6cqw] w-[6cqw] shrink-0 text-[var(--deal-mute,#0176d3)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <span className="max-w-[86%] text-[3.8cqw] leading-[1.32] text-[var(--deal-mute,#1e3a5f)]">
            More than a watch — your intelligent companion for life.
          </span>
        </div>
      </div>
    ),
  },
  {
    label:
      "SIEME Audio: Immersive sound. Intelligent assistance. A better way to experience audio.",
    content: (
      <div className="h-full w-full rounded-[var(--radius)] border border-[color-mix(in_srgb,var(--deal-ink,#032d60)_12%,transparent)] bg-[var(--deal-bg,#ffffff)] text-[var(--deal-ink,#032d60)] [container-type:size]">
        <div className="flex h-full flex-col justify-between p-[6cqw]">
          <div className="flex items-start justify-between gap-[3cqw]">
            <span className="text-[7.2cqw] leading-[1.04] font-semibold tracking-[-0.03em]">
              SIEME Audio
            </span>
            <Headphones
              className="h-[6cqw] w-[6cqw] shrink-0 text-[var(--deal-mute,#0176d3)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <span className="max-w-[86%] text-[3.8cqw] leading-[1.32] text-[var(--deal-mute,#1e3a5f)]">
            Immersive sound. Intelligent assistance. A better way to experience
            audio.
          </span>
        </div>
      </div>
    ),
  },
  {
    label:
      "SIEME Drive: Beyond driving. A more intelligent, connected and effortless cockpit.",
    content: (
      <div className="h-full w-full rounded-[var(--radius)] border border-[color-mix(in_srgb,var(--deal-ink,#032d60)_12%,transparent)] bg-[var(--deal-bg,#ffffff)] text-[var(--deal-ink,#032d60)] [container-type:size]">
        <div className="flex h-full flex-col justify-between p-[6cqw]">
          <div className="flex items-start justify-between gap-[3cqw]">
            <span className="text-[7.2cqw] leading-[1.04] font-semibold tracking-[-0.03em]">
              SIEME Drive
            </span>
            <Car
              className="h-[6cqw] w-[6cqw] shrink-0 text-[var(--deal-mute,#0176d3)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <span className="max-w-[86%] text-[3.8cqw] leading-[1.32] text-[var(--deal-mute,#1e3a5f)]">
            Beyond driving. A more intelligent, connected and effortless
            cockpit.
          </span>
        </div>
      </div>
    ),
  },
  {
    label: "BEE & LVORA SI: Predictive ERP and clinical intelligence built in.",
    content: (
      <div className="h-full w-full rounded-[var(--radius)] border border-[color-mix(in_srgb,var(--deal-ink,#032d60)_12%,transparent)] bg-[var(--deal-bg,#ffffff)] text-[var(--deal-ink,#032d60)] [container-type:size]">
        <div className="flex h-full flex-col justify-between p-[6cqw]">
          <div className="flex items-start justify-between gap-[3cqw]">
            <span className="text-[7.2cqw] leading-[1.04] font-semibold tracking-[-0.03em]">
              BEE &amp; LVORA SI
            </span>
            <Cpu
              className="h-[6cqw] w-[6cqw] shrink-0 text-[var(--deal-mute,#0176d3)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <span className="max-w-[78%] text-[3.8cqw] leading-[1.32] text-[var(--deal-mute,#1e3a5f)]">
            Predictive ERP and clinical intelligence built in.
          </span>
        </div>
      </div>
    ),
  },
];

const FAQ_ITEMS = getIntelligenceFaqItems(siteConfig.contact.email);

const INTELLIGENCE_PRINCIPLES = [
  {
    title: "Personal",
    description: "An intelligent presence designed around you.",
    icon: User,
  },
  {
    title: "Context",
    description: "Technology that understands the moment.",
    icon: Compass,
  },
  {
    title: "Learning",
    description: "A companion that becomes more useful with you.",
    icon: BrainCircuit,
  },
  {
    title: "Everywhere",
    description: "One intelligence across many moments.",
    icon: Globe,
  },
] as const;

export default function IntelligenceShowcase() {
  const [deepDiveTab, setDeepDiveTab] = useState<"hardware" | "si" | "suite">(
    "hardware"
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const prefersReduced = getPrefersReducedMotion();
  const isConstrained = getIsConstrainedDevice();
  const skipFloatMotion = prefersReduced || isConstrained;
  const saddleRef = useRef<HTMLDivElement>(null);
  const saddleInView = useElementInView(saddleRef, {
    once: true,
    threshold: 0.2,
    disabled: prefersReduced,
  });

  return (
    <div className="bg-[#040a26] text-white">
      {/* 1. FULL-SCREEN ROYAL-BLUE BLOOM HERO WITH WHITE TEXT & CHROME 3D SIGNET */}
      <MetalSignetCta
        id="intelligence-hero"
        as="h1"
        variant="hero"
        layout="fullscreen"
        theme="monochrome"
        tone="dark"
        finish="polished"
        showControls={false}
        backdrop={
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[#040a26]" />
            {/* Wide soft royal-blue studio bloom rising from lower center */}
            <div
              className="absolute inset-x-[-20%] bottom-0 h-full"
              style={{
                background:
                  "radial-gradient(62% 72% at 50% 100%, #dfe7ff 0%, #7d9bff 14%, #2f63ff 28%, #0a45ff 44%, #0a2a9e 62%, #071547 80%, transparent 96%)",
              }}
            />
            {/* Central circular dome highlight matching the reference bloom */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle 34vmax at 50% 56%, rgba(47, 99, 255, 0.85) 0%, rgba(10, 69, 255, 0.42) 38%, transparent 72%)",
              }}
            />
            {/* Soft ice-sky lower horizon glow transitioning cleanly to white */}
            <div
              className="absolute inset-x-0 bottom-0 h-[16svh]"
              style={{
                background:
                  "linear-gradient(180deg, rgba(223,231,255,0) 0%, rgba(223,231,255,0.28) 32%, rgba(235,243,255,0.78) 68%, #ffffff 100%)",
              }}
            />
          </div>
        }
        label="SIEME Intelligence four-point metallic signet"
        kicker="SIEME · Intelligence"
        headline="Intelligence,"
        accent="Made Personal."
        body="SIEME Intelligence turns technology into a natural companion — understanding context, anticipating needs and helping devices feel less like tools and more like part of life."
        primary={{
          label: "Book SI briefing",
          href: "/contact?topic=SIEME%20Intelligence#schedule-demo",
        }}
        secondary={{
          label: "Explore ecosystem",
          href: "#sieme-intelligence",
        }}
        facts={[
          "Watch · Audio · Drive Waitlist",
          `BEE SI & LVORA SI ${siteConfig.claims.aiStatusBadge}`,
          `${siteConfig.claims.reliabilityValue} Platform Reliability`,
        ]}
      />

      {/* 2. WHITE SCROLL-DEALT 3D CARD GRID: SIEME IS OPEN TO EVERY HUMAN, DEVICE, AND PLATFORM */}
      <div id="sieme-intelligence" className="scroll-mt-16 bg-white">
        <CardDeal
          cards={OPEN_ECOSYSTEM_CARDS}
          tint="#0a45ff"
          tintInk="#ffffff"
          lightOpacity={0.34}
          cardShadow="0 22px 55px -18px rgba(3, 45, 96, 0.14)"
          curl={100}
          columns={2}
          aspect={0.6}
          radius={24}
          length={3.6}
          overlay={
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[22svh]"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.25) 35%, rgba(255,255,255,0.82) 76%, #ffffff 100%)",
                opacity: "clamp(0, (var(--form) - 0.6) * 2.5, 1)",
              }}
            />
          }
        >
          <div className="absolute inset-0 bg-white" />
          <div
            className="absolute inset-x-[-20%] bottom-0 h-[105svh]"
            style={{
              opacity: "calc(var(--form) * 0.48)",
              translate: "0 calc((1 - var(--form)) * 18svh)",
            }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(55%_62%_at_50%_100%,#e0eeff_0%,#bfdbfe_26%,#93c5fd_48%,transparent_78%)]" />
          </div>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 pb-[6svh] text-center">
            <div
              style={{
                opacity: "clamp(0, 1 - (var(--p) - 0.01) * 11, 1)",
                translate: "0 calc(clamp(0, var(--p) - 0.01, 0.1) * -60svh)",
              }}
            >
              <h2
                className="mx-auto max-w-6xl text-[clamp(1.35rem,3.1vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.032em] text-[#111111]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span className="block sm:whitespace-nowrap">
                  Beyond assistance.
                </span>
                <span className="block text-[#0176d3] sm:whitespace-nowrap">
                  Intelligence that works with you, wherever you are.
                </span>
              </h2>
              <p className="mt-4 max-w-md mx-auto text-xs sm:text-sm text-zinc-600">
                Scroll to explore the connected ecosystem.
              </p>
            </div>
          </div>
        </CardDeal>
      </div>

      {/* 3. FEATURE BENTO MODULES GRID + TRUST CARD OVER BLUE */}
      <section className="bg-gradient-to-b from-[#ffffff] via-[#d7eaff] to-[#9cc8ff] pt-12 sm:pt-16 pb-0">
        <div className="px-6 text-center max-w-5xl mx-auto mb-10">
          <h2
            className="mx-auto text-[clamp(2rem,5.2vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.032em] text-balance text-[#111111]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            <span className="block">Meet the modules powering</span>
            <span className="block text-[#0176d3]">SIEME Intelligence</span>
          </h2>
          <p className="mt-4 max-w-md mx-auto text-xs sm:text-sm text-zinc-600">
            Hardware devices and contextual SI built to work naturally together.
          </p>
        </div>

        <FeatureBento
          id="sieme-modules"
          transparentBackground
          embedded
          className="mb-14"
          heroCard={{
            badge: "Waitlist Open · Hardware & SI",
            title: (
              <>
                SIEME Watch, Audio
                <br />
                &amp; Drive
              </>
            ),
            description:
              "Your intelligent watch companion for life, immersive audio assistance, and an effortless connected cockpit built as one.",
          }}
          statTopCard={{
            value: "4",
            label: "Unified Divisions",
            Icon: Cpu,
          }}
          featureCard={{
            title: "BEE SI & LVORA SI",
            description:
              "Predictive ERP queries and clinical summaries built directly into daily work.",
            Icon: Sparkles,
          }}
          ctaCard={{
            badge: "Waitlist Open",
            title: (
              <>
                Book Your
                <br />
                SI Briefing
              </>
            ),
            href: "/contact?topic=SIEME%20Intelligence#schedule-demo",
            ariaLabel: "Book your SIEME Intelligence briefing",
          }}
          statMidCard={{
            value: "12",
            label: "BEE ERP Modules",
          }}
          statBottomCard={{
            value: siteConfig.claims.reliabilityValue,
            label: "Platform Reliability",
          }}
        />

        {/* Curved Saddle Reliability Card bridging Sky-Blue & Deep-Blue (exact match to Image 1) */}
        <div className="relative pt-4">
          {/* Deep Royal Blue lower backdrop with gentle curved upper shoulders */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 top-[44%] bg-[#0039b8]"
            style={{
              clipPath: "ellipse(75% 100% at 50% 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 top-[54%] bg-[#0039b8]"
          />

          <motion.div
            ref={saddleRef}
            initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.985 }}
            animate={
              prefersReduced || saddleInView
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 24, scale: 0.985 }
            }
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 px-4 sm:px-6 lg:px-10 max-w-5xl mx-auto pb-14"
          >
            <div className="relative">
              {/* Top-left floating 3D glossy heart + cursor + sparkles */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute -top-5 left-4 sm:left-12 z-20",
                  !skipFloatMotion && "animate-float-slow"
                )}
              >
                <svg
                  width="92"
                  height="84"
                  viewBox="0 0 92 84"
                  fill="none"
                  className={isConstrained ? undefined : "drop-shadow-[0_10px_16px_rgba(3,45,96,0.2)]"}
                >
                  <defs>
                    <linearGradient id="siemeHeartGrad" x1="16" y1="8" x2="66" y2="66" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ff94b2" />
                      <stop offset="0.55" stopColor="#f43f5e" />
                      <stop offset="1" stopColor="#be123c" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M44 70C44 70 12 49 12 27C12 16.5 20.5 9 30 9C36.4 9 41.8 12.6 44 17.5C46.2 12.6 51.6 9 58 9C67.5 9 76 16.5 76 27C76 49 44 70 44 70Z"
                    fill="url(#siemeHeartGrad)"
                  />
                  <ellipse cx="28" cy="22" rx="7" ry="4" transform="rotate(-24 28 22)" fill="white" fillOpacity="0.4" />
                  <path d="M77 20L80 26L86 29L80 32L77 38L74 32L68 29L74 26L77 20Z" fill="#facc15" />
                  <path d="M78 52L80 56L84 58L80 60L78 64L76 60L72 58L76 56L78 52Z" fill="#facc15" />
                  <path d="M52 46L67 60L59 61L62 71L57 73L54 63L48 68L52 46Z" fill="#2563eb" stroke="white" strokeWidth="1.5" />
                </svg>
              </div>

              {/* Bottom-right floating 3D human-to-SI synergy badge + sparkles */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute -bottom-5 right-4 sm:right-16 z-20",
                  !skipFloatMotion && "animate-float-slow-reverse"
                )}
              >
                <div className="relative flex items-center gap-1.5 rounded-full bg-white/95 border border-sky-200 px-3.5 py-2 shadow-[0_14px_28px_-8px_rgba(3,45,96,0.35)]">
                  <span className="w-7 h-7 rounded-full bg-[#0176d3] text-white flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[11px] font-bold text-[#032d60] pr-1">
                    Human + SI Sync
                  </span>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="absolute -top-4 right-2"
                  >
                    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" fill="#facc15" />
                  </svg>
                </div>
              </div>

              {/* Saddle-curved SVG surface matching Image 1 */}
              <div className="relative px-6 sm:px-14 pt-20 pb-20 sm:pt-24 sm:pb-24">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 1000 520"
                  preserveAspectRatio="none"
                  className={cn(
                    "pointer-events-none absolute inset-0 w-full h-full",
                    !isConstrained && "drop-shadow-[0_14px_28px_rgba(3,45,96,0.16)]"
                  )}
                >
                  <defs>
                    <linearGradient id="siemeSaddleBg" x1="0" y1="0" x2="1000" y2="520" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#f2f8ff" />
                      <stop offset="0.55" stopColor="#dceeff" />
                      <stop offset="1" stopColor="#c3e1ff" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 18 36 Q 500 94 982 6 A 18 18 0 0 1 1000 24 L 1000 496 A 18 18 0 0 1 982 514 Q 500 442 18 488 A 18 18 0 0 1 0 470 L 0 54 A 18 18 0 0 1 18 36 Z"
                    fill="url(#siemeSaddleBg)"
                  />
                </svg>

                <div className="relative z-10 max-w-4xl mx-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 text-left">
                    {INTELLIGENCE_PRINCIPLES.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.title}
                          className="rounded-2xl bg-white/95 border border-sky-200/80 p-6 sm:p-7 shadow-[0_14px_32px_-16px_rgba(3,45,96,0.18)]"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <h3
                              className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#111111]"
                              style={{ fontFamily: "var(--font-sans)" }}
                            >
                              {item.title}
                            </h3>
                            <span className="w-9 h-9 rounded-xl bg-[#eaf3ff] border border-sky-200/70 text-[#0176d3] flex items-center justify-center shrink-0">
                              <Icon
                                className="w-4.5 h-4.5"
                                strokeWidth={1.85}
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                          <p className="mt-2.5 text-sm sm:text-base text-zinc-600 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. DEEP DIVE COLORED BENTO GRID (exact match to Image 2) */}
      <section className="bg-gradient-to-b from-[#0039b8] via-[#0e32d1] to-[#1d2de0] text-white py-14 md:py-20 px-4 sm:px-6 lg:px-10">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-5">
            <h2
              className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-white"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Your SIEME Intelligence deep dive starts here
            </h2>

            {/* Grouped Translucent Pill Switcher matching Image 2 */}
            <div
              role="tablist"
              aria-label="SIEME Intelligence deep dive categories"
              className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/25 bg-white/10 p-1 backdrop-blur-xs"
            >
              {[
                { id: "hardware" as const, label: "Smart Hardware" },
                { id: "si" as const, label: "Applied SI" },
                { id: "suite" as const, label: "Unified Suite" },
              ].map((tab) => {
                const active = deepDiveTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDeepDiveTab(tab.id)}
                    className={cn(
                      "px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer",
                      active
                        ? "bg-[#032d60] text-white shadow-xs"
                        : "bg-white text-[#032d60] hover:bg-sky-50"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Row, 4-Card Bento Grid matching Image 2 */}
          <motion.div
            key={deepDiveTab}
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-5"
          >
            {/* Row 1 Left: Bright Gold Card (7 cols) */}
            <Link
              to={
                deepDiveTab === "si"
                  ? "/contact?topic=SIEME%20Intelligence#schedule-demo"
                  : "/contact?topic=Waitlist%3A%20SIEME%20Watch#schedule-demo"
              }
              className="md:col-span-7 rounded-[20px] bg-[#fcc419] hover:bg-[#f5bc0f] text-[#032d60] p-7 sm:p-8 flex flex-col justify-between min-h-[260px] transition-colors group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-black/10 px-3 py-1 text-[11px] font-semibold text-[#032d60]">
                    {deepDiveTab === "si"
                      ? "BEE SI · In development"
                      : "Wearable Biometrics"}
                  </span>
                  <h3
                    className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] leading-[1.15] max-w-md"
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    {deepDiveTab === "si"
                      ? "Predictive ERP intelligence with BEE SI"
                      : "Step into SIEME Watch for health & fitness"}
                  </h3>
                </div>
                <span className="w-9 h-9 rounded-full bg-white text-[#032d60] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 shadow-xs">
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>

              <div className="flex items-end justify-between gap-4 pt-6">
                <span className="inline-flex items-center rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#032d60] shadow-xs">
                  {deepDiveTab === "si" ? "Book SI briefing" : "Join Watch waitlist"}
                </span>
                {/* Layered 3D Shield Graphic */}
                <div
                  aria-hidden="true"
                  className="w-20 h-20 rounded-2xl bg-[#032d60] text-white flex items-center justify-center shadow-lg rotate-3 group-hover:rotate-0 transition-transform"
                >
                  {deepDiveTab === "si" ? (
                    <Cpu className="w-9 h-9 text-[#fcc419]" />
                  ) : (
                    <Watch className="w-9 h-9 text-[#fcc419]" />
                  )}
                </div>
              </div>
            </Link>

            {/* Row 1 Right: Electric Azure Card with 3 Medallions (5 cols) */}
            <Link
              to="/contact?topic=Waitlist%3A%20SIEME%20Audio#schedule-demo"
              className="md:col-span-5 rounded-[20px] bg-[#0088ff] hover:bg-[#007ae6] text-white p-7 sm:p-8 flex flex-col justify-between min-h-[260px] transition-colors group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-[#032d60]/45 px-3 py-1 text-[11px] font-semibold text-white">
                    {deepDiveTab === "si" ? "LVORA SI" : "Audio & Drive"}
                  </span>
                  <h3
                    className="text-xl sm:text-2xl font-bold tracking-[-0.025em] leading-[1.2]"
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    {deepDiveTab === "si"
                      ? "Clinical clarity in seconds."
                      : "Hardware built to move as one."}
                  </h3>
                </div>
                <span className="w-9 h-9 rounded-full bg-white text-[#032d60] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 shadow-xs">
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>

              {/* 3 Metallic Medallion Showcase matching Image 2 */}
              <div className="mt-5 rounded-xl bg-gradient-to-b from-[#0269d4] to-[#7dd3fc]/60 p-4 flex items-center justify-center gap-3">
                {[
                  { label: "Watch", Icon: Watch, ring: "from-slate-100 to-slate-300" },
                  { label: "Audio", Icon: Headphones, ring: "from-amber-200 to-yellow-400" },
                  { label: "Drive", Icon: Car, ring: "from-fuchsia-200 to-indigo-300" },
                ].map((medal, mIdx) => {
                  const MIcon = medal.Icon;
                  return (
                    <div
                      key={medal.label}
                      className={cn(
                        "w-14 h-14 rounded-full bg-gradient-to-br p-0.5 shadow-md flex items-center justify-center",
                        medal.ring,
                        mIdx === 1 && "translate-y-2 scale-105"
                      )}
                    >
                      <div className="w-full h-full rounded-full bg-white/95 text-[#032d60] flex flex-col items-center justify-center">
                        <MIcon className="w-4 h-4" aria-hidden="true" />
                        <span className="text-[8px] font-bold uppercase mt-0.5">
                          {medal.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Link>

            {/* Row 2 Left: Separate Deep Navy Card (4 cols) */}
            <Link
              to="/business-solutions"
              className="md:col-span-4 rounded-[20px] bg-gradient-to-br from-[#062a5e] via-[#041d46] to-[#010f29] hover:brightness-110 text-white p-7 flex flex-col justify-between min-h-[210px] transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white">
                  Business Solutions
                </span>
                <span className="w-9 h-9 rounded-full bg-white text-[#032d60] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
              <div className="pt-4 space-y-1.5">
                <h3
                  className="text-xl font-bold leading-snug"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Unite LVORA, SPACE &amp; BEE workflows.
                </h3>
                <p className="text-xs text-sky-200/80">
                  Enterprise &amp; healthcare core
                </p>
              </div>
            </Link>

            {/* Row 2 Right: Separate Bright Mint-Teal Card with 3 Circular Badges (8 cols) */}
            <div className="md:col-span-8 rounded-[20px] bg-[#10d9b4] text-[#032d60] p-7 sm:p-8 flex flex-col justify-between min-h-[210px]">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2.5">
                  <span className="inline-block rounded-full bg-black/10 px-3 py-1 text-[11px] font-semibold text-[#032d60]">
                    SIEME Intelligence Waitlist
                  </span>
                  <h3
                    className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] leading-[1.15] max-w-md"
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    Join the SIEME Intelligence waitlist today.
                  </h3>
                </div>
                <Link
                  to="/contact?topic=SIEME%20Intelligence#schedule-demo"
                  aria-label="Join SIEME Intelligence waitlist"
                  className="w-9 h-9 rounded-full bg-white text-[#032d60] flex items-center justify-center shrink-0 hover:scale-105 transition-transform shadow-xs"
                >
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
                <Link
                  to="/contact?topic=SIEME%20Intelligence#schedule-demo"
                  className="inline-flex items-center rounded-full bg-white hover:bg-sky-50 px-5 py-2.5 text-xs font-semibold text-[#032d60] shadow-xs transition-colors"
                >
                  Book briefing
                </Link>

                {/* 3 Circular Framed Device Badges matching Image 2 bottom-right */}
                <div aria-hidden="true" className="flex items-center -space-x-2">
                  {[
                    { Icon: Watch, ring: "border-[#032d60] bg-white" },
                    { Icon: Headphones, ring: "border-[#fcc419] bg-[#032d60] text-white" },
                    { Icon: Car, ring: "border-white bg-[#0088ff] text-white" },
                  ].map((item, idx) => {
                    const BIcon = item.Icon;
                    return (
                      <span
                        key={idx}
                        className={cn(
                          "w-12 h-12 rounded-full border-[3px] flex items-center justify-center shadow-sm",
                          item.ring
                        )}
                      >
                        <BIcon className="w-5 h-5" />
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 7. VIBRANT VIOLET CTA SECTION + FLOATING 3D SPARKLES & BLUE CURSOR + CURVED WHITE DOME (exact match to Image 3) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#745bf7] via-[#8e6cf8] to-[#a27bfa] text-white pt-24 [content-visibility:auto] [contain-intrinsic-size:1px_520px]">
        {/* Floating Golden Sparkle (Left) */}
        <svg
          aria-hidden="true"
          width="34"
          height="34"
          viewBox="0 0 34 34"
          fill="none"
          className={cn(
            "pointer-events-none hidden sm:block absolute top-14 left-[14%] drop-shadow-md",
            !skipFloatMotion && "animate-float-slow"
          )}
        >
          <path d="M17 0L21.5 12.5L34 17L21.5 21.5L17 34L12.5 21.5L0 17L12.5 12.5L17 0Z" fill="#fde047" />
        </svg>

        {/* Floating Pink-Coral Sparkle (Bottom-Left) */}
        <svg
          aria-hidden="true"
          width="26"
          height="26"
          viewBox="0 0 26 26"
          fill="none"
          className={cn(
            "pointer-events-none hidden sm:block absolute bottom-28 left-[22%] drop-shadow-md",
            !skipFloatMotion && "animate-float-slow-reverse"
          )}
        >
          <path d="M13 0L16.5 9.5L26 13L16.5 16.5L13 26L9.5 16.5L0 13L9.5 9.5L13 0Z" fill="#fb7185" />
        </svg>

        {/* Floating Giant 3D Glossy Blue Cursor Arrow (Top-Right, exact match to Image 3) */}
        <svg
          aria-hidden="true"
          width="112"
          height="112"
          viewBox="0 0 112 112"
          fill="none"
          className={cn(
            "pointer-events-none hidden md:block absolute top-6 right-[11%] drop-shadow-[0_14px_20px_rgba(3,45,96,0.28)]",
            !skipFloatMotion && "animate-float-slow-reverse"
          )}
        >
          <defs>
            <linearGradient id="sieme3dCursor" x1="20" y1="10" x2="86" y2="96" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60a5fa" />
              <stop offset="0.5" stopColor="#0284e7" />
              <stop offset="1" stopColor="#0349a8" />
            </linearGradient>
          </defs>
          <path
            d="M28 16L88 64L59 69L71 96L55 103L43 76L22 92L28 16Z"
            fill="url(#sieme3dCursor)"
            stroke="#93c5fd"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>

        {/* Floating Pink Sparkle (Mid-Right) */}
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          className={cn(
            "pointer-events-none hidden sm:block absolute top-1/2 right-[20%] drop-shadow-sm",
            !skipFloatMotion && "animate-float-slow"
          )}
        >
          <path d="M10 0L12.6 7.4L20 10L12.6 12.6L10 20L7.4 12.6L0 10L7.4 7.4L10 0Z" fill="#fb7185" />
        </svg>

        {/* Floating Golden Sparkle (Bottom-Right) */}
        <svg
          aria-hidden="true"
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          className={cn(
            "pointer-events-none hidden sm:block absolute bottom-24 right-[25%] drop-shadow-md",
            !skipFloatMotion && "animate-float-slow-reverse"
          )}
        >
          <path d="M14 0L17.8 10.2L28 14L17.8 17.8L14 28L10.2 17.8L0 14L10.2 10.2L14 0Z" fill="#fde047" />
        </svg>

        <div className="relative z-10 px-6 text-center max-w-3xl mx-auto space-y-5 pb-20">
          <h2
            className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.06]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            <span className="block">Get started with</span>
            <span className="block">SIEME Intelligence</span>
          </h2>
          <div>
            <Link
              to="/contact?topic=SIEME%20Intelligence#schedule-demo"
              className="inline-flex items-center justify-center rounded-full bg-white hover:bg-sky-50 text-[#032d60] px-7 py-3 text-sm font-bold shadow-lg transition-colors"
            >
              Book SI briefing
            </Link>
          </div>
          <p className="text-xs sm:text-sm text-white/95">
            Waitlist open for Watch, Audio &amp; Drive &middot; BEE SI &amp; LVORA
            SI {siteConfig.claims.aiStatusBadge.toLowerCase()}
          </p>
        </div>

        {/* Wide Smooth Curved White Dome transitioning into FAQ (exact match to Image 3) */}
        <div
          aria-hidden="true"
          className="h-16 sm:h-24 w-[136%] -ml-[18%] rounded-t-[100%] bg-white"
        />
      </section>

      {/* 8. CLEAN WHITE FAQ ACCORDION (f_16) */}
      <section className="bg-white px-6 sm:px-8 lg:px-12 py-12 md:py-16 [content-visibility:auto] [contain-intrinsic-size:1px_480px]">
        <div className="max-w-4xl mx-auto">
          <h2
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-center text-[#032d60] mb-10"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Frequently Asked Questions
          </h2>

          <div className="divide-y divide-zinc-200 border-b border-zinc-200">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-sm sm:text-base font-medium text-[#032d60] group-hover:text-[#0176d3] transition-colors">
                      {item.question}
                    </span>
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-700 shrink-0">
                      {isOpen ? (
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-xs sm:text-sm text-zinc-600 leading-relaxed pr-8">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
