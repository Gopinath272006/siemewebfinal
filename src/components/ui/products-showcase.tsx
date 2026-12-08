"use client";

import * as React from "react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import { motion as motionReact } from "motion/react";
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  Cog,
  Factory,
  FileText,
  Filter,
  Layers,
  LifeBuoy,
  MessageSquare,
  Minimize2,
  Package,
  Pill,
  Receipt,
  RefreshCw,
  Search,
  ShoppingCart,
  Star,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { trackEvent } from "@/lib/analytics";
import { getStoredUtmParams } from "@/lib/utm";
import { submitToWeb3Forms } from "@/lib/web3forms";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";
import {
  VerticalMarqueeDemo,
  type VerticalMarqueeItem,
} from "@/components/ui/marquee-03";

const QUICK_JUMP_ITEMS = [
  { id: "lvora", label: "LVORA" },
  { id: "space", label: "SPACE" },
  { id: "bee", label: "BEE" },
];

const LVORA_FEATURES = [
  { label: "Patient management", Icon: Users },
  { label: "Pharmacy", Icon: Pill },
  { label: "Medical records", Icon: FileText },
  { label: "Billing", Icon: Receipt },
  { label: "Analytics", Icon: BarChart3 },
  { label: "Multi-branch", Icon: Building2 },
];

const SPACE_FEATURES = [
  { label: "Meeting schedule", Icon: Calendar },
  { label: "Employees portal", Icon: UserCheck },
  { label: "HR interview", Icon: MessageSquare },
  { label: "Team collaboration", Icon: Users },
  { label: "Help & centre", Icon: LifeBuoy },
  { label: "Task align", Icon: CheckSquare },
];

const BEE_FEATURES = [
  { label: "Engineering", Icon: Cog },
  { label: "Planning", Icon: Calendar },
  { label: "Purchase", Icon: ShoppingCart },
  { label: "Inventory", Icon: Package },
  { label: "Quality", Icon: ClipboardCheck },
  { label: "Production", Icon: Factory },
  { label: "Job Work", Icon: Wrench },
  { label: "Delivery", Icon: Truck },
  { label: "Sales", Icon: TrendingUp },
  { label: "Management", Icon: Layers },
  { label: "Finance", Icon: Wallet },
  { label: "HR & Admin", Icon: UserCheck },
];

const SPACE_BOARD_ROWS = [
  {
    name: "Q4 Product Roadmap Sync",
    code: "SPC-01",
    progress: 82,
    barColor: "bg-emerald-500",
    status: "In Progress",
    statusClass: "bg-sky-50 text-sky-700 border-sky-200",
    team: "Engineering",
    initials: "ER",
  },
  {
    name: "Senior Systems Engineer Interview",
    code: "SPC-02",
    progress: 70,
    barColor: "bg-emerald-500",
    status: "Shortlisted",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    team: "Talent Ops",
    initials: "TO",
  },
  {
    name: "Employee Self-Service Rollout",
    code: "SPC-03",
    progress: 64,
    barColor: "bg-amber-400",
    status: "Active",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    team: "People Ops",
    initials: "PO",
  },
  {
    name: "Design & Hardware Review",
    code: "SPC-04",
    progress: 92,
    barColor: "bg-emerald-500",
    status: "Scheduled",
    statusClass: "bg-sky-50 text-sky-700 border-sky-200",
    team: "Product",
    initials: "PR",
  },
  {
    name: "Help & Centre Knowledge Base",
    code: "SPC-05",
    progress: 48,
    barColor: "bg-amber-400",
    status: "Awaiting Review",
    statusClass: "bg-amber-50 text-amber-800 border-amber-200",
    team: "Support",
    initials: "SP",
  },
  {
    name: "Distributed Sprint Alignment",
    code: "SPC-06",
    progress: 76,
    barColor: "bg-emerald-500",
    status: "In Progress",
    statusClass: "bg-sky-50 text-sky-700 border-sky-200",
    team: "Operations",
    initials: "OP",
  },
];

const BEE_PIPELINE_COLS = [
  {
    title: "Planning & Purchase",
    accent: "border-t-orange-500",
    cards: [
      { title: "Vendor Requisition", tag: "Purchase", code: "BEE-104" },
      { title: "BOM Engineering", tag: "Engineering", code: "BEE-108" },
    ],
  },
  {
    title: "Inventory & Quality",
    accent: "border-t-amber-500",
    cards: [
      { title: "Batch QC Inspection", tag: "Quality", code: "BEE-201" },
      { title: "Multi-Warehouse Stock", tag: "Inventory", code: "BEE-209" },
    ],
  },
  {
    title: "Production & Finance",
    accent: "border-t-violet-500",
    cards: [
      { title: "Assembly Job Work", tag: "Production", code: "BEE-312" },
      { title: "Ledger & GST Close", tag: "Finance", code: "BEE-319" },
    ],
  },
];

const ECOSYSTEM_MARQUEE_ITEMS: VerticalMarqueeItem[] = [
  {
    name: "LVORA Clinical Suite",
    username: "@lvora · Healthcare",
    badge: "LV",
    body: "Unifies patient management, pharmacy, medical records, billing, and multi-branch clinical analytics inside one calm interface.",
  },
  {
    name: "SPACE Workspace",
    username: "@space · Team & HR OS",
    badge: "SP",
    body: "Brings meeting schedules, employee self-service portals, structured HR interviews, and team collaboration into one shared rhythm.",
  },
  {
    name: "BEE Enterprise ERP",
    username: "@bee · Operations",
    badge: "BE",
    body: "Connects engineering, planning, purchase, inventory, quality, production, finance, and sales under real-time operational control.",
  },
  {
    name: "SIEME Watch",
    username: "@watch · Waitlist Open",
    badge: "SW",
    body: "Beyond Time. Beyond Watches. Continuous health, fitness, and lifestyle intelligence synced natively across your SIEME stack.",
  },
  {
    name: "SIEME Audio & Drive",
    username: "@mobility · Hardware",
    badge: "AD",
    body: "Always connected, never attached — pairing spatial audio assistance with real-time connected cabin intelligence for every journey.",
  },
  {
    name: "BEE & LVORA SI",
    username: `@sieme_si · ${siteConfig.claims.aiStatusBadge}`,
    badge: "SI",
    body: "Context-aware enterprise and personal intelligence designed to answer operational questions and elevate everyday decisions.",
  },
  {
    name: "LVORA Multi-Branch",
    username: "@lvora · Clinics",
    badge: "LB",
    body: "Coordinated scheduling, patient intake, and real-time clinical oversight engineered to scale cleanly across clinic locations.",
  },
  {
    name: "SPACE Portal & Align",
    username: "@space · Workflows",
    badge: "SA",
    body: "Clear task ownership, help centre knowledge bases, and self-service portals built so nothing falls between team handoffs.",
  },
  {
    name: "BEE Quality & GST",
    username: "@bee · Compliance",
    badge: "BQ",
    body: "Structured batch quality inspection, multi-warehouse stock visibility, and automated GST accounting inside one unified system.",
  },
];

const DIVISION_HEADLINE_WORDS = "Built to deliver across connected SIEME ecosystem".split(" ");

const ONBOARDING_CARDS = [
  {
    Icon: Minimize2,
    lead: "Simplify · Where we started",
    body: " — We began by studying where teams lose time, then shaped SIEME to simplify everyday workflows, remove unnecessary complexity and make adoption confident from day one.",
  },
  {
    Icon: RefreshCw,
    lead: "Synchronize · What we deliver",
    body: " — Today SIEME synchronizes people, processes and information in one connected ecosystem, so every department works from the same live data and decisions move faster.",
  },
  {
    Icon: TrendingUp,
    lead: "Scale · What we deliver",
    body: " — With intelligence woven across the ecosystem, SIEME gives organizations a foundation to keep improving and scale with confidence.",
  },
];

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

/** Shared product eyebrow badge displaying the compact product mark before its label. */
function ProductEyebrow({
  label,
  logoSrc,
  logoAlt,
}: {
  label: string;
  logoSrc: string;
  logoAlt: string;
}) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <img
        src={logoSrc}
        alt={logoAlt}
        className="w-9 h-9 rounded-md object-contain shrink-0"
      />
      <p className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
        {label}
      </p>
    </div>
  );
}

export interface ProductsShowcaseProps {
  sourceRoute?: string;
  sourceTopic?: string;
  sourceMessage?: string;
}

export default function ProductsShowcase({
  sourceRoute = "/business-solutions",
  sourceTopic = "Business Solutions Demo",
  sourceMessage = "Demo request from SIEME Business Solutions showcase",
}: ProductsShowcaseProps = {}) {
  const [activeQuickId, setActiveQuickId] = useState<string>("lvora");
  const [workEmail, setWorkEmail] = useState("");
  const [demoSubmitting, setDemoSubmitting] = useState(false);
  const [demoStatus, setDemoStatus] = useState("");
  const [demoError, setDemoError] = useState("");

  const scrollToSection = (sectionId: string) => {
    setActiveQuickId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: getPrefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  const handleBottomDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDemoSubmitting(true);
    setDemoStatus("");
    setDemoError("");
    trackEvent("demo_request", { source: "business_solutions_bottom_cta" });

    try {
      const utm = getStoredUtmParams();
      await submitToWeb3Forms({
        subject: `SIEME Demo Request: ${sourceTopic}`,
        replyTo: workEmail.trim(),
        fields: {
          inquiry_type: "demo",
          email: workEmail.trim(),
          topic: sourceTopic,
          message: sourceMessage,
          source_route: sourceRoute,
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
      {/* TOP INTRO + STICKY QUICK JUMP NAV */}
      <section className="px-6 sm:px-8 lg:px-12 pt-12 pb-6 md:pt-16 md:pb-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-zinc-200 pb-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-600">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0a45ff]" aria-hidden="true" />
              <span>The SIEME Experience</span>
            </span>
            <h1
              className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.04] tracking-[-0.032em] font-semibold text-balance text-[#111111]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              One ecosystem.{" "}
              <span className="block sm:inline text-[#0176d3]">
                Many possibilities.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              Discover a family of intelligent products built to work naturally
              together.
            </p>
          </div>

          <nav
            aria-label="Business solutions sections"
            className="flex flex-wrap items-center gap-2"
          >
            {QUICK_JUMP_ITEMS.map((item) => {
              const isSelected = activeQuickId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer border",
                    isSelected
                      ? "bg-[#0a45ff] text-white border-[#0a45ff] hover:bg-[#0035db] shadow-[0_8px_20px_-6px_rgba(10,69,255,0.45)]"
                      : "bg-zinc-50 text-[#111111] border-zinc-200 hover:border-[#0a45ff]/40 hover:text-[#0a45ff]"
                  )}
                >
                  {item.label}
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

      {/* 1. LVORA — Split Showcase with Real Dashboard Image */}
      <div className="px-6 sm:px-8 lg:px-12 py-12 md:py-20 max-w-7xl mx-auto">
        <ScrollSection id="lvora">
          {(inView, prefersReduced) => (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <motion.div
                initial={prefersReduced ? false : "hidden"}
                animate={prefersReduced || inView ? "visible" : "hidden"}
                variants={sectionRevealVariants}
                className="lg:col-span-5 space-y-6"
              >
                <ProductEyebrow
                  label="LVORA"
                  logoSrc="/lvora-logo.jpg"
                  logoAlt="LVORA logo"
                />

                <h2
                  className="text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.05] tracking-[-0.032em] font-semibold text-balance text-[#111111]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Healthcare{" "}
                  <span className="block text-[#0176d3]">simplified</span>
                </h2>

                <p className="text-base leading-relaxed text-zinc-600">
                  Streamline every clinical touchpoint - from patient intake and
                  scheduling to electronic medical records, billing and real-time
                  analytics.
                </p>

                <div className="flex flex-wrap gap-2">
                  {LVORA_FEATURES.map(({ label, Icon }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-zinc-200/90 text-xs font-medium text-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <Icon className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to="/contact?topic=LVORA#schedule-demo"
                    className="inline-flex items-center justify-center rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-6 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors"
                  >
                    Try LVORA demo
                  </Link>
                  <a
                    href={siteConfig.products.lvora.exploreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("product_explore_click", { product: "LVORA" })
                    }
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#111111] hover:text-[#0a45ff] transition-colors"
                  >
                    <span>Explore LVORA</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : "hidden"}
                animate={prefersReduced || inView ? "visible" : "hidden"}
                variants={cardRevealVariants}
                className="lg:col-span-7"
              >
                <div
                  className="relative overflow-hidden rounded-2xl pt-6 pl-6 sm:pt-10 sm:pl-10 aspect-[4/3] flex items-end justify-end"
                  style={{
                    background:
                      "radial-gradient(60% 60% at 12% 92%, #f97316 0%, transparent 65%), linear-gradient(135deg, #56642b 0%, #9a5b1e 38%, #ea580c 58%, #8b2fc9 86%, #6d28d9 100%)",
                  }}
                >
                  <div className="w-full h-full rounded-tl-xl overflow-hidden bg-white shadow-[0_24px_60px_-14px_rgba(0,0,0,0.45)] border-t border-l border-white/50">
                    <img
                      src="/landingpagedashbordimg.webP"
                      alt="SIEME LVORA clinical management dashboard showing patients today, revenue, visits chart, and tenant database usage"
                      className="w-full h-full object-cover object-top-left"
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </ScrollSection>
      </div>

      {/* 2. SPACE — Split Showcase with Live SPACE Workspace Board */}
      <div className="px-6 sm:px-8 lg:px-12 py-12 md:py-20 max-w-7xl mx-auto">
        <ScrollSection id="space">
          {(inView, prefersReduced) => (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <motion.div
                initial={prefersReduced ? false : "hidden"}
                animate={prefersReduced || inView ? "visible" : "hidden"}
                variants={sectionRevealVariants}
                className="lg:col-span-5 space-y-6"
              >
                <ProductEyebrow
                  label="SPACE"
                  logoSrc="/space-logo.webp"
                  logoAlt="SPACE logo"
                />

                <h2
                  className="text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.05] tracking-[-0.032em] font-semibold text-balance text-[#111111]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Track. Meet.{" "}
                  <span className="block text-[#0176d3]">Blend.</span>
                </h2>

                <p className="text-base leading-relaxed text-zinc-600">
                  Streamline team coordination, meeting schedules, employee
                  self-service, and end-to-end HR interviews in one intelligent
                  workspace.
                </p>

                <div className="flex flex-wrap gap-2">
                  {SPACE_FEATURES.map(({ label, Icon }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-zinc-200/90 text-xs font-medium text-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <Icon className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to="/contact?topic=SPACE#schedule-demo"
                    className="inline-flex items-center justify-center rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-6 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors"
                  >
                    Try SPACE demo
                  </Link>
                  <a
                    href={siteConfig.products.space.exploreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("product_explore_click", { product: "SPACE" })
                    }
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#111111] hover:text-[#0a45ff] transition-colors"
                  >
                    <span>Explore SPACE</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : "hidden"}
                animate={prefersReduced || inView ? "visible" : "hidden"}
                variants={cardRevealVariants}
                className="lg:col-span-7"
              >
                <div
                  className="relative overflow-hidden rounded-2xl pt-6 pl-6 sm:pt-10 sm:pl-10 aspect-[4/3] flex items-end justify-end"
                  style={{
                    background:
                      "radial-gradient(60% 60% at 14% 92%, #f97316 0%, transparent 65%), linear-gradient(135deg, #56642b 0%, #c2511a 42%, #ea580c 60%, #be185d 88%, #9333ea 100%)",
                  }}
                >
                  <div className="w-full h-full rounded-tl-xl overflow-hidden bg-white shadow-[0_24px_60px_-14px_rgba(0,0,0,0.45)] border-t border-l border-white/50 p-4 sm:p-6 flex flex-col">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
                      <span className="text-xs font-semibold text-zinc-900">
                        SPACE Operations
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[10px] text-zinc-600">
                          <Search className="w-3 h-3" aria-hidden="true" />
                          <span>Find a workflow</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[10px] text-zinc-700">
                          <Filter className="w-3 h-3" aria-hidden="true" />
                          <span>Filter</span>
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-2 py-2 border-b border-zinc-100 text-[9px] font-mono uppercase tracking-wider text-zinc-500">
                      <div className="col-span-5">Workspace Item</div>
                      <div className="col-span-2 hidden sm:block">ID</div>
                      <div className="col-span-3">Progress</div>
                      <div className="col-span-4 sm:col-span-2 text-right">Status</div>
                    </div>

                    <div className="flex-1 divide-y divide-zinc-100 overflow-hidden">
                      {SPACE_BOARD_ROWS.map((row) => (
                        <div
                          key={row.code}
                          className="grid grid-cols-12 gap-2 py-2.5 items-center text-[10px] sm:text-[11px]"
                        >
                          <div className="col-span-5 font-medium text-zinc-900 truncate">
                            {row.name}
                          </div>
                          <div className="col-span-2 hidden sm:block font-mono text-[10px] text-zinc-500">
                            {row.code}
                          </div>
                          <div className="col-span-3 flex items-center gap-1.5">
                            <div className="flex-1 h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${row.barColor}`}
                                style={{ width: `${row.progress}%` }}
                              />
                            </div>
                            <span className="text-[9px] text-zinc-500 font-mono">
                              {row.progress}%
                            </span>
                          </div>
                          <div className="col-span-4 sm:col-span-2 flex justify-end">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[9px] font-medium whitespace-nowrap ${row.statusClass}`}
                            >
                              {row.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </ScrollSection>
      </div>

      {/* 3. BEE — Split Showcase with Real BEE 3D Visual + Live ERP Pipeline */}
      <div className="px-6 sm:px-8 lg:px-12 py-12 md:py-20 max-w-7xl mx-auto">
        <ScrollSection id="bee">
          {(inView, prefersReduced) => (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <motion.div
                initial={prefersReduced ? false : "hidden"}
                animate={prefersReduced || inView ? "visible" : "hidden"}
                variants={sectionRevealVariants}
                className="lg:col-span-5 space-y-6"
              >
                <ProductEyebrow
                  label="BEE"
                  logoSrc="/bee-logo.jpg"
                  logoAlt="BEE logo"
                />

                <h2
                  className="text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.05] tracking-[-0.032em] font-semibold text-balance text-[#111111]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Business Ecosystem{" "}
                  <span className="block text-[#0176d3]">Engine</span>
                </h2>

                <p className="text-base leading-relaxed text-zinc-600">
                  Integrate procurement, inventory, manufacturing, sales,
                  finance and real-time analytics inside one high-velocity
                  enterprise operating system.
                </p>

                <div className="flex flex-wrap gap-2">
                  {BEE_FEATURES.map(({ label, Icon }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200/90 text-xs font-medium text-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <Icon className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to="/contact?topic=BEE#schedule-demo"
                    className="inline-flex items-center justify-center rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-6 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors"
                  >
                    Try BEE demo
                  </Link>
                  <Link
                    to="/contact?topic=Waitlist%3A%20BEE#schedule-demo"
                    onClick={() =>
                      trackEvent("product_explore_click", { product: "BEE" })
                    }
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#111111] hover:text-[#0a45ff] transition-colors"
                  >
                    <span>Explore BEE</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : "hidden"}
                animate={prefersReduced || inView ? "visible" : "hidden"}
                variants={cardRevealVariants}
                className="lg:col-span-7"
              >
                <div
                  className="relative overflow-hidden rounded-2xl pt-6 pl-6 sm:pt-10 sm:pl-10 aspect-[4/3] flex items-end justify-end"
                  style={{
                    background:
                      "radial-gradient(60% 60% at 14% 90%, #fb923c 0%, transparent 65%), linear-gradient(135deg, #56642b 0%, #d95d16 42%, #ea580c 64%, #7c3aed 96%)",
                  }}
                >
                  <div className="w-full h-full rounded-tl-xl overflow-hidden bg-white shadow-[0_24px_60px_-14px_rgba(0,0,0,0.45)] border-t border-l border-white/50 p-4 sm:p-6 flex flex-col gap-4">
                    {/* BEE Identity Bar featuring Real BEE 3D Mark */}
                    <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl border border-zinc-200 bg-white p-1 flex items-center justify-center shrink-0 shadow-2xs">
                          <img
                            src="/PHOTO-2026-11-25-11-44-26.jpg"
                            alt="BEE Enterprise ERP 3D brand emblem"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-semibold text-zinc-950">
                            BEE Enterprise Engine
                          </div>
                          <div className="text-[10px] font-mono text-zinc-500">
                            12 INTEGRATED MODULES &middot; REAL-TIME ERP
                          </div>
                        </div>
                      </div>
                      <span className="hidden sm:inline-flex items-center rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[10px] font-medium text-orange-800">
                        Live Operations
                      </span>
                    </div>

                    {/* 3-Column Kanban Board matching Bonsai Image 1 */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 overflow-hidden">
                      {BEE_PIPELINE_COLS.map((col) => (
                        <div
                          key={col.title}
                          className={`rounded-xl bg-[#fafafa] border border-zinc-200/80 border-t-2 ${col.accent} p-2.5 space-y-2`}
                        >
                          <div className="text-[10px] font-semibold text-zinc-800 truncate">
                            {col.title}
                          </div>
                          {col.cards.map((card) => (
                            <div
                              key={card.code}
                              className="rounded-lg bg-white border border-zinc-200/80 p-2.5 space-y-1.5 shadow-2xs"
                            >
                              <div className="text-[10px] font-medium text-zinc-900">
                                {card.title}
                              </div>
                              <div className="flex items-center justify-between text-[9px] font-mono text-zinc-600">
                                <span>{card.tag}</span>
                                <span>{card.code}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </ScrollSection>
      </div>

      {/* 5. ECOSYSTEM MARQUEE (Word-by-word motion reveal + Canopy dual-row marquee) */}
      <ScrollSection id="ecosystem-divisions">
        {(inView, prefersReduced) => (
          <div className="py-16 md:py-24 w-full">
            <div className="px-6 sm:px-8 lg:px-12 max-w-3xl mx-auto text-center space-y-5 mb-12 md:mb-14">
              <h2
                className="text-[clamp(2rem,4.5vw,3.5rem)] font-semibold tracking-[-0.032em] leading-[1.05] text-balance text-[#111111]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {DIVISION_HEADLINE_WORDS.map((word, index) => (
                  <React.Fragment key={`division-word-${word}-${index}`}>
                    <motionReact.span
                      initial={
                        prefersReduced
                          ? false
                          : getIsConstrainedDevice()
                            ? { opacity: 0, y: 10 }
                            : { opacity: 0, filter: "blur(6px)", y: 12 }
                      }
                      animate={
                        prefersReduced || inView
                          ? getIsConstrainedDevice()
                            ? { opacity: 1, y: 0 }
                            : { opacity: 1, filter: "blur(0px)", y: 0 }
                          : getIsConstrainedDevice()
                            ? { opacity: 0, y: 10 }
                            : { opacity: 0, filter: "blur(6px)", y: 12 }
                      }
                      transition={{
                        duration: getIsConstrainedDevice() ? 0.25 : 0.4,
                        delay: prefersReduced
                          ? 0
                          : index * (getIsConstrainedDevice() ? 0.03 : 0.08),
                        ease: "easeInOut",
                      }}
                      className={cn(
                        "inline-block",
                        index >= 4 ? "text-[#0176d3]" : "text-[#111111]"
                      )}
                    >
                      {word}
                    </motionReact.span>
                    {index < DIVISION_HEADLINE_WORDS.length - 1 ? " " : null}
                  </React.Fragment>
                ))}
              </h2>

              <motionReact.p
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={prefersReduced || inView ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.5 }}
                className="text-sm sm:text-base text-zinc-600 max-w-2xl mx-auto leading-relaxed"
              >
                See how LVORA, SPACE, BEE, and connected SIEME Intelligence
                products are elevating daily workflows across clinics, teams,
                and enterprises people daily life.
              </motionReact.p>

              <motionReact.div
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={prefersReduced || inView ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.55 }}
              >
                <Link
                  to="/contact#schedule-demo"
                  className="inline-flex items-center justify-center rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-6 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors"
                >
                  Book a demo
                </Link>
              </motionReact.div>
            </div>

            <motionReact.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={
                prefersReduced || inView
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={{ duration: 0.6, delay: prefersReduced ? 0 : 0.65 }}
              className="w-full"
            >
              <VerticalMarqueeDemo items={ECOSYSTEM_MARQUEE_ITEMS} />
            </motionReact.div>

            <div className="mt-12 md:mt-14 text-center px-6">
              <Link
                to="/about"
                className="inline-flex items-center justify-center rounded-full border border-[#0a45ff]/25 bg-white hover:bg-[#0a45ff] hover:border-[#0a45ff] text-[#111111] hover:text-white px-6 py-2.5 text-xs font-semibold transition-colors"
              >
                Explore our story
              </Link>
            </div>
          </div>
        )}
      </ScrollSection>

      {/* 6. ADOPTION / SWITCH SWIFT SECTION (Matching Bonsai Image 4) */}
      <ScrollSection>
        {(inView, prefersReduced) => (
          <div className="px-6 sm:px-8 lg:px-12 py-16 md:py-24 max-w-6xl mx-auto">
            <motion.div
              initial={prefersReduced ? false : "hidden"}
              animate={prefersReduced || inView ? "visible" : "hidden"}
              variants={sectionRevealVariants}
              className="text-center max-w-2xl mx-auto space-y-2 mb-12"
            >
              <h2
                className="text-[clamp(2rem,4.5vw,3.5rem)] font-semibold tracking-[-0.032em] leading-[1.05] text-balance text-[#111111]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                We&apos;re here to make{" "}
                <span className="block text-[#0176d3]">your switch swift</span>
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500">
                Available for clinics, distributed teams, and enterprise deployments
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 border border-zinc-200 rounded-2xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-zinc-200 bg-white shadow-[0_8px_30px_-18px_rgba(15,23,42,0.08)]">
              {ONBOARDING_CARDS.map(({ Icon, lead, body }) => (
                <div key={lead} className="p-7 sm:p-8 space-y-4">
                  <Icon className="w-5 h-5 text-[#111111]" strokeWidth={1.6} aria-hidden="true" />
                  <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
                    <strong className="font-semibold text-[#111111]">{lead}</strong>
                    {body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-7 py-3 text-xs sm:text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors"
              >
                Learn more
              </Link>
            </div>
          </div>
        )}
      </ScrollSection>

      {/* 7. WHITE DEMO FORM SECTION + FULL-BLEED BLACK BAND (Matching Bonsai Image 5) */}
      <section className="pt-12 md:pt-16">
        <div className="px-6 sm:px-8 lg:px-12 pb-16 md:pb-20 max-w-3xl mx-auto text-center">
          <h2
            className="text-[clamp(2rem,4.5vw,3.5rem)] font-semibold tracking-[-0.032em] leading-[1.05] text-[#111111]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Get started <span className="text-[#0176d3]">in seconds.</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 max-w-xl mx-auto">
            Tell us which product you&apos;re interested in and we will respond within
            one business day.
          </p>

          {demoStatus && (
            <div
              role="status"
              className="mt-5 rounded-xl bg-zinc-100 border border-zinc-300 p-4 text-sm text-zinc-900"
            >
              {demoStatus}
            </div>
          )}
          {demoError && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-red-50 border border-red-300 p-4 text-sm text-red-900"
            >
              {demoError}
            </div>
          )}

          <form
            onSubmit={handleBottomDemoSubmit}
            className="mt-7 max-w-lg mx-auto flex flex-col sm:flex-row gap-3 justify-center"
          >
            <input
              type="email"
              required
              aria-label="Work Email"
              value={workEmail}
              onChange={(e) => setWorkEmail(e.target.value)}
              placeholder="Work Email"
              className="flex-1 rounded-full bg-white border border-zinc-300 focus:border-[#0a45ff] focus:outline-none px-5 py-3 text-zinc-950 text-sm"
            />
            <button
              type="submit"
              disabled={demoSubmitting}
              className="rounded-full bg-[#0a45ff] hover:bg-[#0035db] disabled:opacity-60 text-white px-7 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors cursor-pointer shrink-0"
            >
              {demoSubmitting ? "Sending..." : "Book a Demo"}
            </button>
          </form>
        </div>

        {/* Full-Bleed Black Showcase Band */}
        <div className="bg-black text-white px-6 sm:px-8 lg:px-12 py-16 md:py-24">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2
                className="text-3xl sm:text-5xl leading-[1.08] tracking-[-0.035em] font-semibold text-white"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Consolidate clinics, teams, and intelligence into one integrated
                platform.
              </h2>
              <div className="flex items-center gap-3 text-xs text-zinc-400">
                <div className="flex items-center gap-0.5 text-white" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-white" />
                  ))}
                </div>
                <span>
                  {siteConfig.claims.reliabilityValue} {siteConfig.claims.reliabilityLabel} &middot; LVORA &middot; SPACE &middot; BEE
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div
                className="rounded-2xl aspect-[2.1/1] flex items-center justify-center p-6"
                style={{
                  background:
                    "linear-gradient(125deg, #ea580c 0%, #f97316 32%, #1e1b4b 64%, #7c3aed 100%)",
                }}
              >
                <Link
                  to="/contact#schedule-demo"
                  className="inline-flex items-center justify-center rounded-full bg-white hover:bg-zinc-100 text-[#111111] px-7 py-3.5 text-sm font-medium shadow-lg transition-colors"
                >
                  Schedule a SIEME demo
                </Link>
              </div>

              <div className="rounded-2xl bg-[#161616] border border-zinc-800 p-7 space-y-5">
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  &ldquo;SIEME unifies healthcare management, enterprise operations,
                  workspace collaboration, and intelligent consumer devices into one
                  connected standard engineered for clarity and reliability.&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-white text-[#111111] font-mono text-[10px] font-bold flex items-center justify-center">
                    SI
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-white">
                      {siteConfig.brand.name} Technology
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {siteConfig.brand.tagline}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
