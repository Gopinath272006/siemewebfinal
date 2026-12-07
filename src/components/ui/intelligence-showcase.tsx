"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Building2,
  Car,
  Compass,
  Cpu,
  Headphones,
  Layers,
  Minus,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Watch,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { trackEvent } from "@/lib/analytics";
import {
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

interface DeckCardConfig {
  id: string;
  navLabel: string;
  shortTabTitle: string;
  badgeTitle: string;
  badgeSubtitle: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  gradientStyle: string;
  Icon: LucideIcon;
  visualType: "core" | "watch" | "audio" | "drive" | "platform-si";
}

const DECK_CARDS: DeckCardConfig[] = [
  {
    id: "sieme-core",
    navLabel: "SIEME Core",
    shortTabTitle: "SIEME intelligence runs on core systems",
    badgeTitle: "SIEME",
    badgeSubtitle: "Core Platform",
    headline: "Enterprise intelligence runs on core systems",
    description:
      "Everything in your ecosystem — personal hardware, clinical workflows, workspace collaboration, and enterprise ERP — connects seamlessly from the start with precision built in.",
    ctaLabel: "Explore Business Solutions",
    ctaHref: "/business-solutions",
    gradientStyle:
      "linear-gradient(125deg, #032659 0%, #0154b8 55%, #0176d3 100%)",
    Icon: Sparkles,
    visualType: "core",
  },
  {
    id: "sieme-watch",
    navLabel: "SIEME Watch",
    shortTabTitle: "Beyond time, built for everyday health",
    badgeTitle: "SIEME Watch",
    badgeSubtitle: "Biometrics & Health",
    headline: "Beyond Time. Beyond Watches.",
    description:
      "Continuous biometric tracking, adaptive fitness coaching, and effortless lifestyle sync — engineered to deliver calm, personal intelligence directly on your wrist.",
    ctaLabel: "Join Watch waitlist",
    ctaHref: "/contact?topic=Waitlist%3A%20SIEME%20Watch#schedule-demo",
    gradientStyle:
      "linear-gradient(125deg, #051640 0%, #1c2c8c 55%, #3742d6 100%)",
    Icon: Watch,
    visualType: "watch",
  },
  {
    id: "sieme-audio",
    navLabel: "SIEME Audio",
    shortTabTitle: "Spatial sound & voice clarity anywhere",
    badgeTitle: "SIEME Audio",
    badgeSubtitle: "Spatial Sound",
    headline: "Always connected. Never attached.",
    description:
      "Adaptive acoustic isolation and voice-first smart assistance tuned for deep focus, crystal-clear SPACE meetings, and natural hands-free control everywhere you move.",
    ctaLabel: "Join Audio waitlist",
    ctaHref: "/contact?topic=Waitlist%3A%20SIEME%20Audio#schedule-demo",
    gradientStyle:
      "linear-gradient(125deg, #03265e 0%, #015cc6 55%, #0284e7 100%)",
    Icon: Headphones,
    visualType: "audio",
  },
  {
    id: "sieme-drive",
    navLabel: "SIEME Drive",
    shortTabTitle: "Ground mobility with live routes & diagnostics",
    badgeTitle: "SIEME Drive",
    badgeSubtitle: "Connected Mobility",
    headline: "Your car. Now intelligence.",
    description:
      "Real-time route awareness, vehicle diagnostics, and seamless cabin connectivity that moves naturally between your daily commute, clinics, and workspaces.",
    ctaLabel: "Join Drive waitlist",
    ctaHref: "/contact?topic=Waitlist%3A%20SIEME%20Drive#schedule-demo",
    gradientStyle:
      "linear-gradient(125deg, #033836 0%, #0a6b62 55%, #129186 100%)",
    Icon: Car,
    visualType: "drive",
  },
  {
    id: "sieme-platform-si",
    navLabel: "BEE & LVORA SI",
    shortTabTitle: "Give every team complete business context",
    badgeTitle: "BEE & LVORA SI",
    badgeSubtitle: siteConfig.claims.aiStatusBadge,
    headline: "Give every team complete business context",
    description:
      "Ask BEE SI about inventory, procurement, and production forecasts, or summarize consultations with LVORA SI — unified intelligence built right into your operations.",
    ctaLabel: "Book SI briefing",
    ctaHref: "/contact?topic=SIEME%20Intelligence#schedule-demo",
    gradientStyle:
      "linear-gradient(125deg, #21104a 0%, #42339e 55%, #635bff 100%)",
    Icon: Cpu,
    visualType: "platform-si",
  },
];

interface InteractiveModule {
  id: string;
  label: string;
  category: string;
  Icon: LucideIcon;
  pillars: string[];
  headline: string;
  description: string;
  promptTitle: string;
  prompt: string;
  status: string;
}

const INTELLIGENCE_MODULES: InteractiveModule[] = [
  {
    id: "smart-watches",
    label: "SMART WATCHES",
    category: "Hardware",
    Icon: Watch,
    pillars: ["Health", "Fitness", "Lifestyle"],
    headline: "Beyond Time. Beyond Watches.",
    description:
      "Continuous biometric tracking, adaptive fitness coaching, and effortless sync with your SIEME ecosystem.",
    promptTitle: "Personal Biometrics",
    prompt: "Sync morning recovery score with today's schedule.",
    status: "Waitlist Open",
  },
  {
    id: "audio",
    label: "Audio",
    category: "Hardware",
    Icon: Headphones,
    pillars: ["Immersive Sound", "Smart Assistance"],
    headline: "Always connected. Never attached.",
    description:
      "Adaptive noise cancellation and voice-first smart assistance tuned for focus, calls, and spatial clarity.",
    promptTitle: "Voice Spatial Core",
    prompt: "Join SPACE standup with adaptive voice isolation.",
    status: "Waitlist Open",
  },
  {
    id: "drive",
    label: "Drive",
    category: "Hardware",
    Icon: Car,
    pillars: ["Navigation", "Mobility", "Connectivity"],
    headline: "Your car. Now intelligence.",
    description:
      "Real-time route awareness, vehicle diagnostics, and seamless cabin connectivity that moves with you.",
    promptTitle: "Connected Cabin",
    prompt: "Route to clinic branch B and check battery health.",
    status: "Waitlist Open",
  },
  {
    id: "intelligence",
    label: "SIEME Intelligence",
    category: "Personal SI",
    Icon: Sparkles,
    pillars: ["Context Aware", "Learning", "Personal AI"],
    headline: "Intelligence, made personal.",
    description:
      "Learns your routines across devices and platforms to surface the right action the exact moment you need it.",
    promptTitle: "Contextual Core",
    prompt: "Coordinate Watch, Audio, Drive, and workspace alerts.",
    status: siteConfig.claims.aiStatusBadge,
  },
  {
    id: "bee-si",
    label: "BEE SI",
    category: "Enterprise SI",
    Icon: Cpu,
    pillars: ["Operations", "Forecasting", siteConfig.claims.aiStatusBadge],
    headline: "Predictive ERP intelligence.",
    description:
      "Ask inventory, procurement, production, and financial operations questions in natural language.",
    promptTitle: "Ask BEE SI",
    prompt: "Which items are expected to run out next week?",
    status: siteConfig.claims.aiStatusBadge,
  },
  {
    id: "lvora-si",
    label: "LVORA SI",
    category: "Enterprise SI",
    Icon: Activity,
    pillars: ["Clinical Notes", "Follow-ups", siteConfig.claims.aiStatusBadge],
    headline: "Clinical clarity in seconds.",
    description:
      "Generate structured consultation summaries, follow-up schedules, and patient insights cleanly.",
    promptTitle: "Ask LVORA SI",
    prompt: "Summarize today's consultation notes.",
    status: siteConfig.claims.aiStatusBadge,
  },
];

const ECOSYSTEM_PILLS = [
  { label: "SIEME Watch", Icon: Watch },
  { label: "SIEME Audio", Icon: Headphones },
  { label: "SIEME Drive", Icon: Car },
  { label: "LVORA", Icon: Building2 },
  { label: "SPACE", Icon: Compass },
  { label: "BEE ERP", Icon: Layers },
  { label: "BEE SI", Icon: Cpu },
  { label: "LVORA SI", Icon: Activity },
];

const PLATFORM_PILLS = [
  { label: "LVORA Healthcare", Icon: Building2 },
  { label: "SPACE Collaboration", Icon: Compass },
  { label: "BEE Operations", Icon: Layers },
  { label: "SIEME Watch", Icon: Watch },
  { label: "SIEME Audio", Icon: Headphones },
  { label: "SIEME Drive", Icon: Car },
];

const CORE_VALUES = [
  {
    title: "Innovation",
    description:
      "We continuously explore new frontiers in software, SI, and connected hardware.",
  },
  {
    title: "Accessibility",
    description:
      "Intelligent technology should be intuitive, useful, and within reach for everyone.",
  },
  {
    title: "Quality",
    description:
      "Every platform and product is engineered for reliability, precision, and scale.",
  },
  {
    title: "Trust",
    description:
      "We earn long-term partnerships through transparency, security, and consistency.",
  },
];

const DIVISION_SPOTLIGHTS = [
  {
    tag: "SIEME WATCH",
    title: "Biometric health & fitness synced effortlessly",
    metric: "Waitlist Open",
    description:
      "Continuous health insights and daily readiness built to move naturally with your routine.",
    gradient: "from-[#032659] to-[#0176d3]",
    Icon: Watch,
  },
  {
    tag: "SIEME AUDIO",
    title: "Spatial sound & voice-first smart assistance",
    metric: "Waitlist Open",
    description:
      "Adaptive acoustic isolation tuned for focus, studio clarity, and SPACE collaboration.",
    gradient: "from-[#07194a] to-[#3742d6]",
    Icon: Headphones,
  },
  {
    tag: "SIEME DRIVE",
    title: "Connected cabin routing & live diagnostics",
    metric: "Waitlist Open",
    description:
      "Real-time route awareness and vehicle intelligence uniting your car with your calendar.",
    gradient: "from-[#033336] to-[#129186]",
    Icon: Car,
  },
  {
    tag: "BEE SI",
    title: "Predictive ERP queries in natural language",
    metric: siteConfig.claims.aiStatusBadge,
    description:
      "Ask procurement, stock velocity, production, and finance questions across 12 BEE modules.",
    gradient: "from-[#03265e] to-[#0284e7]",
    Icon: Cpu,
  },
  {
    tag: "LVORA SI",
    title: "Clinical summaries & patient clarity in seconds",
    metric: siteConfig.claims.aiStatusBadge,
    description:
      "Structured consultation summaries and follow-up insights integrated inside LVORA.",
    gradient: "from-[#21104a] to-[#635bff]",
    Icon: Activity,
  },
];

const FAQ_ITEMS = [
  {
    question: "What is SIEME Intelligence?",
    answer:
      "SIEME Intelligence connects personal consumer hardware (SIEME Watch, SIEME Audio, SIEME Drive) with context-aware software modules (BEE SI and LVORA SI) so your devices and business suites operate naturally together.",
  },
  {
    question: "Which devices are included in the SIEME Intelligence ecosystem?",
    answer:
      "The consumer hardware lineup includes SIEME Watch (health, fitness, and lifestyle), SIEME Audio (immersive sound and smart assistance), and SIEME Drive (connected navigation, mobility, and cabin diagnostics).",
  },
  {
    question: "How do BEE SI and LVORA SI work with Business Solutions?",
    answer:
      "BEE SI delivers natural-language operational forecasting and inventory queries inside BEE Enterprise ERP, while LVORA SI structures consultation summaries and follow-up insights inside LVORA Healthcare. Both SI modules are currently in development.",
  },
  {
    question: "How can I join the waitlist or book an SI briefing?",
    answer: `You can join the waitlist for SIEME Watch, Audio, or Drive or request a briefing via our contact page, or email our team directly at ${siteConfig.contact.email}.`,
  },
];

function TypingPrompt({ text }: { text: string }) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const prefersReducedMotion = getPrefersReducedMotion();
  const isInView = useElementInView(containerRef, {
    once: true,
    threshold: 0.25,
    disabled: prefersReducedMotion,
  });
  const [displayed, setDisplayed] = useState(text);

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return;

    let index = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const typeNext = () => {
      index += 1;
      setDisplayed(text.slice(0, index));
      if (index < text.length) {
        timeoutId = setTimeout(typeNext, 34);
      } else {
        timeoutId = setTimeout(() => {
          index = 0;
          setDisplayed("");
          timeoutId = setTimeout(typeNext, 320);
        }, 3000);
      }
    };

    timeoutId = setTimeout(() => {
      setDisplayed("");
      timeoutId = setTimeout(typeNext, 120);
    }, 80);

    return () => clearTimeout(timeoutId);
  }, [isInView, prefersReducedMotion, text]);

  return (
    <p
      ref={containerRef}
      aria-label={text}
      className="mt-1.5 text-xs sm:text-sm text-zinc-900 font-mono min-h-[2.25rem]"
    >
      &ldquo;{displayed}
      <span
        aria-hidden="true"
        className="inline-block w-[2px] h-[1em] align-middle bg-zinc-900 ml-0.5 animate-pulse"
      />
      &rdquo;
    </p>
  );
}

function DeckCardVisual({ type }: { type: DeckCardConfig["visualType"] }) {
  if (type === "core") {
    const layers = [
      {
        name: "SIEME Intelligence",
        sub: "Watch · Audio · Drive · Contextual SI",
        color: "from-[#1d4ed8] via-[#2563eb] to-[#0284c7]",
      },
      {
        name: "SPACE Workspace OS",
        sub: "Meetings · HR · Team Alignment",
        color: "from-[#0f766e] via-[#0d9488] to-[#14b8a6]",
      },
      {
        name: "BEE Enterprise ERP",
        sub: "12 Integrated Modules · Real-Time Ops",
        color: "from-[#831843] via-[#be185d] to-[#db2777]",
      },
      {
        name: "LVORA Healthcare",
        sub: "Clinical Management · Cloud Core",
        color: "from-[#4c1d95] via-[#6d28d9] to-[#7c3aed]",
      },
    ];
    return (
      <div className="relative w-full max-w-md mx-auto pt-3 pb-4 pr-4">
        <div className="space-y-1.5">
          {layers.map((layer) => (
            <div
              key={layer.name}
              className={cn(
                "rounded-xl bg-gradient-to-r px-4 py-2.5 text-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45)] border border-white/25 flex items-center justify-between gap-3",
                layer.color
              )}
            >
              <div>
                <div className="text-[11px] font-bold tracking-tight">
                  {layer.name}
                </div>
                <div className="text-[9px] text-white/80">{layer.sub}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-white/75" />
                <span className="h-1.5 w-6 rounded-full bg-white/30" />
              </div>
            </div>
          ))}
        </div>
        {/* Glossy white platform base bar matching Image 1 */}
        <div className="mt-1.5 rounded-xl bg-white/95 text-[#032d60] px-4 py-2 shadow-md flex items-center justify-between text-[9px] font-mono">
          <span className="font-bold">SIEME Cloud Backbone</span>
          <span className="text-slate-500">LVORA · SPACE · BEE · SI</span>
        </div>
        {/* Floating square badge on bottom-right matching Image 1 */}
        <div className="absolute -bottom-1 right-0 w-20 h-20 rounded-xl bg-gradient-to-br from-[#0f172a] to-[#1e293b] border-2 border-white/85 shadow-xl p-2 flex flex-col justify-between text-white">
          <span className="text-[8px] font-mono uppercase text-sky-300">
            Unified
          </span>
          <span className="text-xs font-bold leading-tight">
            {siteConfig.claims.reliabilityValue} Uptime
          </span>
          <span className="text-[8px] text-slate-300">4 Divisions</span>
        </div>
      </div>
    );
  }

  if (type === "watch") {
    const tiles = [
      { label: "Health", Icon: Activity, tone: "bg-[#ffedd5] text-[#c2410c]" },
      { label: "Fitness", Icon: Sparkles, tone: "bg-[#e0f2fe] text-[#0369a1]" },
      { label: "Lifestyle", Icon: Watch, tone: "bg-[#ede9fe] text-[#6d28d9]" },
      { label: "Sync", Icon: Waves, tone: "bg-[#dcfce7] text-[#15803d]" },
    ];
    return (
      <div className="w-full max-w-md mx-auto flex flex-col items-center justify-center space-y-5 py-2">
        <div className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white">
          SIEME <span className="text-sky-300 font-light">Watch</span>
        </div>

        <div className="grid grid-cols-4 gap-3 w-full">
          {tiles.map((tile) => {
            const TIcon = tile.Icon;
            return (
              <div key={tile.label} className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white/14 backdrop-blur-md border border-white/25 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] flex items-center justify-center">
                  <span
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shadow-xs",
                      tile.tone
                    )}
                  >
                    <TIcon className="w-5 h-5" aria-hidden="true" />
                  </span>
                </div>
                <span className="text-[10px] font-medium text-sky-100/90">
                  {tile.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === "audio") {
    return (
      <div className="relative w-full max-w-md mx-auto">
        <svg
          aria-hidden="true"
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          className="absolute -left-4 top-1/3 z-10 drop-shadow-md"
        >
          <path d="M16 0L20 12L32 16L20 20L16 32L12 20L0 16L12 12L16 0Z" fill="#fde047" />
        </svg>

        <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-4 sm:p-5 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.4)] space-y-3">
          <div className="flex items-end justify-end gap-2">
            <div className="rounded-2xl rounded-br-xs bg-white text-[#032d60] px-3.5 py-2 text-[11px] leading-snug max-w-[80%] shadow-xs">
              Join the SPACE design review and isolate background room noise.
            </div>
            <span className="w-6 h-6 rounded-full bg-amber-400 text-[#032d60] text-[9px] font-bold flex items-center justify-center shrink-0">
              ME
            </span>
          </div>

          <div className="flex items-end gap-2">
            <span className="w-6 h-6 rounded-full bg-white text-[#015cc6] flex items-center justify-center shrink-0">
              <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <div className="rounded-2xl rounded-bl-xs bg-[#4338ca] text-white px-3.5 py-2 text-[11px] leading-snug max-w-[82%] shadow-xs">
              Adaptive voice isolation active. Connected to SPACE Standup with spatial clarity.
            </div>
          </div>

          <div className="flex items-end justify-end gap-2">
            <div className="rounded-2xl rounded-br-xs bg-white text-[#032d60] px-3.5 py-2 text-[11px] font-medium shadow-xs">
              Sounds crystal clear — stay hands-free.
            </div>
            <span className="w-6 h-6 rounded-full bg-amber-400 text-[#032d60] text-[9px] font-bold flex items-center justify-center shrink-0">
              ME
            </span>
          </div>

          <div className="text-center text-[10px] font-mono text-sky-100/80 pt-1">
            Spatial Audio Core &middot; Waitlist Open
          </div>
        </div>
      </div>
    );
  }

  if (type === "drive") {
    return (
      <div className="relative w-full max-w-md mx-auto py-2">
        <div className="w-[74%] rounded-2xl bg-white/95 text-[#032d60] p-4 shadow-xl border border-white space-y-3">
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span className="w-5 h-5 rounded-full bg-[#0a6b62] text-white flex items-center justify-center">
              <Car className="w-3 h-3" aria-hidden="true" />
            </span>
            <span>Connected Cabin</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-slate-50 p-2">
              <div className="text-[9px] text-slate-500">Routes</div>
              <div className="text-xs font-bold">Live</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <div className="text-[9px] text-slate-500">Cabin</div>
              <div className="text-xs font-bold">Synced</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <div className="text-[9px] text-slate-500">Audio</div>
              <div className="text-xs font-bold">Paired</div>
            </div>
          </div>
          <div className="flex items-end gap-1.5 h-10 pt-1">
            {[45, 70, 55, 85, 65, 92, 78].map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-t-sm bg-gradient-to-t from-[#0a6b62] to-[#34d399]"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>

        <div className="w-[68%] ml-auto -mt-12 relative z-10 rounded-xl bg-white text-[#032d60] p-3.5 shadow-2xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span>Vehicle Diagnostics</span>
            <span className="rounded bg-emerald-50 text-emerald-700 px-1.5 py-0.5 text-[9px]">
              Ready
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[9px] text-slate-600 bg-slate-50 rounded-lg p-2">
            <div>Navigation</div>
            <div>Battery</div>
            <div>Clinic Link</div>
          </div>
        </div>

        <div className="mt-2 mx-auto w-fit rounded-lg bg-white/95 text-[#032d60] px-3 py-1.5 text-[10px] font-medium shadow-lg flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-teal-500" />
          <span>Route updated for Clinic Branch B</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-md mx-auto py-1">
      <div className="w-[64%] rounded-2xl bg-white/95 text-[#032d60] p-4 shadow-xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="w-6 h-6 rounded-md bg-[#42339e] text-white flex items-center justify-center">
            <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span>BEE &amp; LVORA SI</span>
        </div>

        <div className="space-y-1.5">
          <div className="text-[10px] text-slate-500">Operational Readiness</div>
          <div className="text-xs font-semibold">Predictive Forecasting</div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-4/5 rounded-full bg-[#4f46e5]" />
          </div>
        </div>

        <div className="rounded-xl bg-indigo-50/80 border border-indigo-100 p-2.5">
          <div className="text-[10px] font-mono text-indigo-900">
            Status: {siteConfig.claims.aiStatusBadge}
          </div>
          <div className="text-[9px] text-slate-600 mt-0.5">
            ERP + Clinical context unified
          </div>
        </div>
      </div>

      <div className="w-[58%] ml-auto -mt-28 relative z-10 rounded-xl bg-white text-[#032d60] p-3.5 shadow-2xl border border-indigo-100 space-y-2">
        <div className="text-[10px] font-bold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#4f46e5]" aria-hidden="true" />
          <span>Suggested SI Prompts</span>
        </div>
        <div className="rounded-lg bg-slate-50 p-2 text-[10px] font-mono text-slate-800">
          &ldquo;Which items run out next week?&rdquo;
        </div>
        <div className="rounded-lg bg-slate-50 p-2 text-[10px] font-mono text-slate-800">
          &ldquo;Summarize today&apos;s notes.&rdquo;
        </div>
        <div className="flex justify-end">
          <span className="rounded-md bg-[#032d60] text-white px-2.5 py-1 text-[9px] font-semibold">
            {siteConfig.claims.aiStatusBadge}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function IntelligenceShowcase() {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [selectedIntelId, setSelectedIntelId] = useState<string>("smart-watches");
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [deepDiveTab, setDeepDiveTab] = useState<"hardware" | "si" | "suite">(
    "hardware"
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const prefersReduced = getPrefersReducedMotion();
  const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardInnerRefs = useRef<(HTMLElement | null)[]>([]);
  const tabHeaderRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardBodyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const saddleRef = useRef<HTMLDivElement>(null);
  const saddleInView = useElementInView(saddleRef, {
    once: true,
    threshold: 0.2,
    disabled: prefersReduced,
  });

  const activeIntel =
    INTELLIGENCE_MODULES.find((item) => item.id === selectedIntelId) ||
    INTELLIGENCE_MODULES[0];

  useEffect(() => {
    if (prefersReduced) return;

    let rafId = 0;

    const updateDeck = () => {
      rafId = 0;
      const wrappers = cardWrapperRefs.current;
      let currentActive = 0;

      wrappers.forEach((wrapper, idx) => {
        if (!wrapper) return;
        const rect = wrapper.getBoundingClientRect();
        const stickyTop = 76 + idx * 38;
        if (rect.top <= stickyTop + 72) {
          currentActive = idx;
        }
      });

      setActiveCardIndex((prev) =>
        prev === currentActive ? prev : currentActive
      );

      // Smooth pyramid scaling + cross-fade between big body and compact 1-line peeking tab header
      cardInnerRefs.current.forEach((cardEl, idx) => {
        if (!cardEl) return;
        const nextWrapper = wrappers[idx + 1];
        const tabHeaderEl = tabHeaderRefs.current[idx];
        const bodyEl = cardBodyRefs.current[idx];

        if (!nextWrapper) {
          cardEl.style.transform = "scale(1)";
          cardEl.style.filter = "brightness(1)";
          if (tabHeaderEl) tabHeaderEl.style.opacity = "0";
          if (bodyEl) bodyEl.style.opacity = "1";
          return;
        }

        const nextRect = nextWrapper.getBoundingClientRect();
        const cardRect = cardEl.getBoundingClientRect();
        const overlapStart = cardRect.bottom;
        const overlapEnd = 76 + (idx + 1) * 38;
        const rawProgress =
          (overlapStart - nextRect.top) / Math.max(1, overlapStart - overlapEnd);
        const clamped = Math.max(0, Math.min(1, rawProgress));
        const depthBehind = Math.max(0, currentActive - idx);
        const targetScale =
          1 - Math.min(depthBehind, 4) * 0.032 - clamped * 0.012;
        const brightness = 1 - clamped * 0.08;
        cardEl.style.transform = `scale(${Math.max(0.86, targetScale).toFixed(4)})`;
        cardEl.style.filter = `brightness(${brightness.toFixed(3)})`;

        // Cross-fade into compact 1-line peeking header as soon as next card starts covering this card
        const tabOpacity = Math.min(1, Math.max(0, (clamped - 0.12) / 0.4));
        const bodyOpacity = Math.max(0, 1 - Math.max(0, (clamped - 0.05) / 0.35));
        if (tabHeaderEl) tabHeaderEl.style.opacity = tabOpacity.toFixed(3);
        if (bodyEl) bodyEl.style.opacity = bodyOpacity.toFixed(3);
      });
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateDeck);
      }
    };

    updateDeck();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [prefersReduced]);

  const scrollToDeckCard = (index: number) => {
    const wrapper = cardWrapperRefs.current[index];
    if (!wrapper) return;
    const targetTop =
      window.scrollY + wrapper.getBoundingClientRect().top - (76 + index * 38);
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <div className="bg-[#cfe5fe] text-[#032d60]">
      {/* 1. ROYAL BLUE TOP BAND + CURVED SKY-BLUE DOME + TWO-TONE HEADLINE (f_00) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0155b8] to-[#0176d3] pt-10 sm:pt-14">
        <div
          aria-hidden="true"
          className="relative mx-auto h-14 sm:h-20 w-[136%] -ml-[18%] rounded-t-[100%] bg-gradient-to-b from-[#eaf4ff] to-[#d9ecff]"
        />
        <div className="bg-gradient-to-b from-[#d9ecff] to-[#cfe5fe] px-6 sm:px-8 lg:px-12 pb-10 sm:pb-12 pt-1 text-center">
          <div className="max-w-3xl mx-auto space-y-4">
            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] tracking-[-0.03em] font-bold text-[#032d60]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              <span className="block">SIEME powers the</span>
              <span className="block text-[#0176d3]">
                Intelligence across every device.
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-sm sm:text-base text-[#1e3a5f] max-w-2xl mx-auto leading-relaxed"
            >
              SIEME Intelligence unites Watch, Audio, Drive, BEE SI, and LVORA
              SI inside clear guardrails you control — so teams and individuals
              focus on decisions that matter most.
            </motion.p>
          </div>
        </div>
      </section>

      {/* 2. SKY-BLUE BACKDROP + UNBOXED LEFT STEPPER + STACKING PYRAMID CARD DECK (Image 1 -> Image 5) */}
      <section
        id="intelligence-deck"
        aria-label="SIEME Intelligence Stacked Showcase"
        className="relative bg-gradient-to-b from-[#cfe5fe] via-[#b7daff] to-[#a9d2ff] px-4 sm:px-6 lg:px-10 pt-2 pb-16 md:pb-24"
      >
        <div className="max-w-[1220px] mx-auto flex flex-col lg:flex-row gap-6 lg:gap-10 items-start">
          {/* Unboxed Centered Left Sticky Rail — active pill has icon, inactive items are clean text (exact match to Images 2-5) */}
          <aside className="hidden lg:block w-44 shrink-0 sticky top-1/2 -translate-y-1/2 self-start">
            <nav aria-label="Intelligence deck sections" className="space-y-1.5">
              {DECK_CARDS.map((card, idx) => {
                const isActive = activeCardIndex === idx;
                const Icon = card.Icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => scrollToDeckCard(idx)}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-3.5 py-2 rounded-full text-left text-xs transition-all duration-200 cursor-pointer",
                      isActive
                        ? "bg-white text-[#032d60] font-semibold shadow-[0_6px_18px_-4px_rgba(3,45,96,0.18)]"
                        : "text-[#032d60]/80 hover:text-[#032d60] font-semibold"
                    )}
                  >
                    {isActive && (
                      <Icon
                        className="w-4 h-4 shrink-0 text-[#0176d3]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{card.navLabel}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Mobile Quick Pill Navigation */}
          <div className="lg:hidden w-full flex flex-wrap gap-2 pb-1">
            {DECK_CARDS.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                onClick={() => scrollToDeckCard(idx)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer",
                  activeCardIndex === idx
                    ? "bg-white text-[#032d60] font-semibold shadow-sm"
                    : "bg-white/50 text-[#032d60]"
                )}
              >
                {card.navLabel}
              </button>
            ))}
          </div>

          {/* Stacked Sticky Card Deck (cross-fades smoothly into 38px compact peeking bar as next card overlaps) */}
          <div className="flex-1 w-full max-w-[920px]">
            {DECK_CARDS.map((card, idx) => {
              const Icon = card.Icon;
              const stickyTop = 76 + idx * 38;
              return (
                <div
                  key={card.id}
                  ref={(el) => {
                    cardWrapperRefs.current[idx] = el;
                  }}
                  style={
                    prefersReduced
                      ? undefined
                      : {
                        position: "sticky",
                        top: `${stickyTop}px`,
                        zIndex: idx + 1,
                      }
                  }
                  className={cn(
                    "w-full",
                    idx < DECK_CARDS.length - 1 ? "mb-10 lg:mb-[22vh]" : "mb-4"
                  )}
                >
                  <article
                    ref={(el) => {
                      cardInnerRefs.current[idx] = el;
                    }}
                    style={{ backgroundImage: card.gradientStyle }}
                    className="relative rounded-[20px] lg:rounded-[22px] text-white shadow-[0_24px_60px_-15px_rgba(3,45,96,0.42)] overflow-hidden transition-transform duration-150 ease-out origin-top will-change-transform"
                  >
                    {/* Compact 38px Peeking Tab Bar (invisible when frontmost, fades in cleanly when covered) */}
                    <div
                      ref={(el) => {
                        tabHeaderRefs.current[idx] = el;
                      }}
                      style={{ opacity: 0 }}
                      className="pointer-events-none absolute inset-x-0 top-0 h-[38px] px-6 sm:px-8 flex items-center justify-between gap-4 z-20"
                    >
                      <span className="text-[12px] sm:text-[13px] font-semibold text-white truncate">
                        {card.shortTabTitle}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95 shrink-0">
                        <span>{card.badgeTitle}</span>
                        <Icon className="w-3.5 h-3.5 text-sky-200" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Full Active Card Content (fades cleanly out as next card slides over) */}
                    <div
                      ref={(el) => {
                        cardBodyRefs.current[idx] = el;
                      }}
                      className="px-6 sm:px-10 lg:px-12 pt-8 sm:pt-9 pb-8 sm:pb-10"
                    >
                      <div className="flex items-start justify-between gap-4 mb-6">
                        <h2
                          className="text-2xl sm:text-3xl lg:text-[2.1rem] leading-[1.12] tracking-[-0.025em] font-bold text-white max-w-md"
                          style={{ fontFamily: "var(--font-sans)" }}
                        >
                          {card.headline}
                        </h2>

                        <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
                          <div className="text-right hidden sm:block leading-tight">
                            <div className="text-xs font-bold text-white">
                              {card.badgeTitle}
                            </div>
                            <div className="text-[10px] text-sky-100/80">
                              {card.badgeSubtitle}
                            </div>
                          </div>
                          <span className="w-8 h-8 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center text-white">
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[250px] lg:min-h-[275px]">
                        <div className="lg:col-span-5 space-y-6">
                          <p className="text-sm sm:text-[15px] text-sky-100/90 leading-relaxed">
                            {card.description}
                          </p>
                          <div>
                            <Link
                              to={card.ctaHref}
                              className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-sky-50 text-[#032d60] px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                            >
                              <span>{card.ctaLabel}</span>
                              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>

                        <div className="lg:col-span-7">
                          <DeckCardVisual type={card.visualType} />
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. OPEN PLATFORM HEADER + DEEP ROYAL BLUE CONSOLE CONTAINER (f_07 -> f_11) */}
      <section
        id="sieme-intelligence"
        className="bg-gradient-to-b from-[#a9d2ff] via-[#c7e1ff] to-[#d9ecff] pt-6 pb-16 px-4 sm:px-6 lg:px-10 scroll-mt-24"
      >
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <h2
            className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[#032d60]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            SIEME is open to every human, device, and platform
          </h2>
          <p className="text-sm sm:text-base text-[#1e3a5f] leading-relaxed">
            When you build on SIEME, you&apos;re connected to your business
            suites, personal hardware, and workflows — unified from the start.
          </p>
        </div>

        {/* Deep Blue Showcase Block matching f_08..f_11 */}
        <div className="max-w-6xl mx-auto rounded-[28px] lg:rounded-[32px] bg-gradient-to-b from-[#0155b8] via-[#042d78] to-[#031d52] text-white p-6 sm:p-10 lg:p-14 shadow-[0_28px_70px_-24px_rgba(3,45,96,0.55)] space-y-14">
          {/* Interactive Device & SI Console (f_08 top) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold text-sky-300">
                SIEME Intelligence &middot; {activeIntel.category}
              </p>

              <h3
                className="text-3xl sm:text-4xl leading-[1.1] tracking-[-0.03em] font-bold text-white"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Bring SIEME to every device and experience
              </h3>

              <p className="text-sm text-sky-100/85 leading-relaxed">
                Unite Watch, Audio, Drive, BEE SI, and LVORA SI so your
                hardware and enterprise operations respond naturally in context.
              </p>

              <div
                role="tablist"
                aria-label="SIEME Intelligence Devices and Modules"
                className="flex flex-wrap gap-2"
              >
                {INTELLIGENCE_MODULES.map((item) => {
                  const active = item.id === activeIntel.id;
                  const Icon = item.Icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedIntelId(item.id)}
                      className={cn(
                        "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer",
                        active
                          ? "bg-white text-[#032d60] border-white font-semibold"
                          : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to={`/contact?topic=${encodeURIComponent(`Waitlist: ${activeIntel.label}`)}#schedule-demo`}
                  onClick={() =>
                    trackEvent("intelligence_waitlist_click", {
                      item: activeIntel.label,
                    })
                  }
                  className="inline-flex items-center justify-center rounded-full bg-white hover:bg-sky-50 text-[#032d60] px-6 py-2.5 text-sm font-semibold transition-colors"
                >
                  Join waitlist
                </Link>
                <Link
                  to="/contact?topic=SIEME%20Intelligence#schedule-demo"
                  className="inline-flex items-center gap-1 text-sm font-medium text-sky-200 hover:text-white transition-colors"
                >
                  <span>Book SI briefing</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-white text-[#111111] p-6 sm:p-8 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.45)] space-y-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-zinc-100 border border-zinc-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-800">
                    <activeIntel.Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeIntel.label}</span>
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {activeIntel.pillars.join(" · ")}
                  </span>
                </div>

                <div>
                  <h4
                    className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#111111]"
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    {activeIntel.headline}
                  </h4>
                  <p className="mt-2 text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-lg">
                    {activeIntel.description}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-[#fafafa] p-4 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-600">
                    <span>{activeIntel.promptTitle}</span>
                    <span>{activeIntel.status}</span>
                  </div>
                  <TypingPrompt key={activeIntel.id} text={activeIntel.prompt} />
                </div>
              </div>
            </div>
          </div>

          {/* Pill Strip 1 (f_08 middle) */}
          <div className="space-y-5 text-center">
            <h3
              className="text-lg sm:text-xl font-bold text-white"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Integrate across your SIEME devices &amp; suites
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {ECOSYSTEM_PILLS.map(({ label, Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/6 px-4 py-2 text-xs font-medium text-white"
                >
                  <Icon className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* 3-Column Feature Strip (f_08 bottom) */}
          <div
            id="hardware-ecosystem"
            className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2 scroll-mt-24"
          >
            {[
              {
                eyebrow: "/CONNECT",
                title: "Sync across every surface",
                body: "SIEME Watch, Audio, and Drive stay natively aligned with LVORA, SPACE, and BEE without third-party friction.",
              },
              {
                eyebrow: "<OPERATE>",
                title: "Work anywhere life moves",
                body: "Transition smoothly between clinic consultations, enterprise floor ops, and connected cabin commutes.",
              },
              {
                eyebrow: "{GOVERN}",
                title: "Built-in reliability & trust",
                body: "Engineered around clear permissions, enterprise-grade dependability, and transparent control.",
              },
            ].map((col) => (
              <div key={col.eyebrow} className="space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-300">
                  {col.eyebrow}
                </div>
                <h4
                  className="text-base sm:text-lg font-bold text-white"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  {col.title}
                </h4>
                <p className="text-xs sm:text-sm text-sky-100/80 leading-relaxed">
                  {col.body}
                </p>
              </div>
            ))}
          </div>

          {/* Quote Card 1 (f_09) */}
          <div className="rounded-2xl bg-white/6 border border-white/10 p-7 sm:p-10 space-y-5">
            <div className="text-3xl font-serif leading-none text-white/90">&ldquo;</div>
            <p className="text-base sm:text-xl font-medium text-white leading-relaxed max-w-4xl">
              Every SIEME creation is an expression of precision, elegance, and
              purpose — designed so your hardware and software suites handle the
              complexity quietly in the background.
            </p>
            <div className="space-y-3 pt-1">
              <div className="text-xs text-sky-200/85">
                <strong className="text-white block">SIEME Engineering</strong>
                Intelligent Luxury | SaaS &amp; Hardware
              </div>
              <Link
                to="/about"
                className="inline-flex items-center rounded-full bg-white/15 hover:bg-white/25 px-4 py-2 text-xs font-medium text-white transition-colors"
              >
                Read our story
              </Link>
            </div>
          </div>

          {/* Split Feature 2: Everything your intelligence needs in one place (f_10) */}
          <div
            id="platform-si"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-4 scroll-mt-24"
          >
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold text-sky-300">
                SIEME Business &amp; Device Hub
              </p>
              <h3
                className="text-3xl sm:text-4xl leading-[1.1] tracking-[-0.03em] font-bold text-white"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Everything your intelligence needs in one place
              </h3>
              <p className="text-sm text-sky-100/85 leading-relaxed">
                Unite LVORA healthcare workflows, SPACE collaboration, BEE ERP,
                and SIEME consumer hardware into one coherent experience.
              </p>
              <div>
                <Link
                  to="/business-solutions"
                  className="inline-flex items-center justify-center rounded-full bg-white hover:bg-sky-50 text-[#032d60] px-6 py-2.5 text-sm font-semibold transition-colors"
                >
                  Explore Business Solutions
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-white text-[#032d60] p-5 sm:p-6 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.45)] space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold">SIEME Ecosystem Hub</span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {siteConfig.claims.reliabilityValue} Platform Reliability
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { name: "LVORA", sub: "Healthcare Suite" },
                    { name: "SPACE", sub: "Workspace OS" },
                    { name: "BEE ERP", sub: "12 Modules" },
                    { name: "SIEME Watch", sub: "Waitlist Open" },
                    { name: "SIEME Audio", sub: "Waitlist Open" },
                    { name: "SIEME Drive", sub: "Waitlist Open" },
                  ].map((tile) => (
                    <div
                      key={tile.name}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="text-xs font-bold text-[#032d60]">
                        {tile.name}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {tile.sub}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Pill Strip 2 + Second Quote Card (f_10 -> f_11) */}
          <div className="space-y-6 pt-2">
            <h3
              className="text-center text-lg sm:text-xl font-bold text-white"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Connect the platforms you rely on with SIEME Intelligence
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {PLATFORM_PILLS.map(({ label, Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/6 px-4 py-2 text-xs font-medium text-white"
                >
                  <Icon className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  <span>{label}</span>
                </span>
              ))}
            </div>

            <div className="rounded-2xl bg-white/6 border border-white/10 p-7 sm:p-10 space-y-4">
              <div className="text-3xl font-serif leading-none text-white/90">&ldquo;</div>
              <p className="text-sm sm:text-lg font-medium text-white leading-relaxed max-w-4xl">
                At SIEME, we envision a future where the world&apos;s finest
                technology is not reserved for a privileged few — it is
                experienced by everyone. Coherence across clinics, teams, and
                personal devices turns innovation into an everyday reality.
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-sky-200/85">
                  <strong className="text-white block">SIEME Vision</strong>
                  Intelligence Democratized. Luxury Elevated.
                </div>
                <Link
                  to="/business-solutions"
                  className="inline-flex items-center rounded-full bg-white/15 hover:bg-white/25 px-4 py-2 text-xs font-medium text-white transition-colors"
                >
                  Explore Business Solutions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DRIVEN BY OUR VALUES CARD + DARK ARCH TRANSITION (f_11 -> f_12) */}
      <section className="bg-gradient-to-b from-[#d9ecff] to-[#cfe5fe] pt-4">
        <div className="px-4 sm:px-6 lg:px-10 max-w-6xl mx-auto pb-12">
          <div className="rounded-[24px] lg:rounded-[28px] bg-gradient-to-br from-[#0155b8] via-[#0169d4] to-[#0176d3] text-white p-7 sm:p-12 shadow-[0_24px_60px_-20px_rgba(3,45,96,0.4)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold text-sky-200">
                Driven by our values
              </p>
              <h2
                className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08] text-white"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                We believe values create value
              </h2>
              <p className="text-sm text-sky-100/90 leading-relaxed">
                Our core principles guide everything we engineer — making
                intelligent hardware and software accessible, trustworthy, and
                refined.
              </p>
              <div className="pt-1">
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center rounded-full bg-white hover:bg-sky-50 text-[#032d60] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
                >
                  See what drives us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CORE_VALUES.map((val) => (
                <div
                  key={val.title}
                  className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xs p-5 space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <ShieldCheck className="w-4 h-4 text-sky-200" aria-hidden="true" />
                    <span>{val.title}</span>
                  </div>
                  <p className="text-xs text-sky-100/85 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dark Navy Band curving smoothly down into Sky-Blue Spotlight Marquee (f_12) */}
        <div className="bg-[#032d60] text-white pt-10">
          <div className="px-6 text-center max-w-2xl mx-auto space-y-4 pb-10">
            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
              We focus on lasting reliability, transparent engineering, and
              human-centered intelligence across every SIEME division.
            </p>
            <Link
              to="/contact?topic=SIEME%20Intelligence#schedule-demo"
              className="inline-flex items-center justify-center rounded-full bg-white hover:bg-sky-50 text-[#032d60] px-5 py-2 text-xs font-semibold transition-colors"
            >
              Connect with SIEME
            </Link>
          </div>
          <div
            aria-hidden="true"
            className="h-12 sm:h-16 w-[136%] -ml-[18%] rounded-t-[100%] bg-[#b7daff]"
          />
        </div>
      </section>

      {/* 5. SPOTLIGHT MARQUEE + PAUSE BUTTON + TRUST CARD OVER BLUE (f_12 -> f_13) */}
      <section className="bg-gradient-to-b from-[#b7daff] to-[#9cc8ff] pt-4 pb-0">
        <div className="px-6 text-center max-w-3xl mx-auto space-y-3 mb-10">
          <h2
            className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[#032d60]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Meet the modules powering{" "}
            <span className="text-[#0176d3]">SIEME Intelligence</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#1e3a5f]">
            Hardware devices and contextual SI built to work naturally together.
          </p>
        </div>

        <div className="relative overflow-hidden py-2">
          <div
            style={{ "--duration": "40s" } as React.CSSProperties}
            className="flex overflow-hidden [--gap:1.25rem] gap-[var(--gap)]"
          >
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy > 0 ? true : undefined}
                style={{
                  animationPlayState:
                    prefersReduced || marqueePaused ? "paused" : "running",
                }}
                className={cn(
                  "flex shrink-0 items-stretch gap-[var(--gap)]",
                  !prefersReduced && "animate-canopy-x"
                )}
              >
                {DIVISION_SPOTLIGHTS.map((card, i) => {
                  const Icon = card.Icon;
                  return (
                    <article
                      key={`${copy}-${card.tag}-${i}`}
                      className={cn(
                        "w-[280px] sm:w-[340px] shrink-0 rounded-2xl bg-gradient-to-br text-white p-6 flex flex-col justify-between gap-5 shadow-[0_18px_40px_-18px_rgba(3,45,96,0.45)] border border-white/15",
                        card.gradient
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-sky-200">
                          {card.tag}
                        </span>
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium">
                          {card.metric}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <Icon className="w-5 h-5 text-sky-200" aria-hidden="true" />
                        <h3
                          className="text-lg font-bold leading-snug"
                          style={{ fontFamily: "var(--font-sans)" }}
                        >
                          {card.title}
                        </h3>
                        <p className="text-xs text-sky-100/85 leading-relaxed">
                          {card.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center mt-5 mb-14">
          <button
            type="button"
            onClick={() => setMarqueePaused((p) => !p)}
            aria-label={
              marqueePaused ? "Play device marquee" : "Pause device marquee"
            }
            className="inline-flex items-center gap-2 rounded-full bg-white text-[#032d60] px-4 py-2 text-xs font-semibold shadow-sm hover:bg-sky-50 transition-colors cursor-pointer"
          >
            {marqueePaused ? (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>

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
                  !prefersReduced && "animate-float-slow"
                )}
              >
                <svg
                  width="92"
                  height="84"
                  viewBox="0 0 92 84"
                  fill="none"
                  className="drop-shadow-[0_12px_18px_rgba(3,45,96,0.25)]"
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
                  !prefersReduced && "animate-float-slow-reverse"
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
              <div className="relative px-6 sm:px-14 pt-16 pb-16 sm:pt-20 sm:pb-20">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 1000 520"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_24px_60px_rgba(3,45,96,0.22)]"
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

                <div className="relative z-10 text-center space-y-8">
                  <h2
                    className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.12] text-[#032d60]"
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    SIEME engineered across{" "}
                    <span className="text-[#0176d3] block sm:inline">
                      4 Divisions &amp; {siteConfig.claims.reliabilityValue} Reliability
                    </span>
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-center max-w-3xl mx-auto text-left">
                    {/* Left Award/Badge Blue Showcase Tile */}
                    <div className="md:col-span-5 rounded-2xl bg-gradient-to-br from-[#0284e7] via-[#0169d4] to-[#003d99] p-4 shadow-[0_18px_36px_-12px_rgba(1,84,184,0.55)] space-y-3 relative overflow-hidden">
                      <div className="rounded-xl bg-white p-3 shadow-sm border border-sky-100 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[9px] font-mono uppercase tracking-wider text-slate-500">
                            Platform Standard
                          </div>
                          <div className="text-base font-extrabold text-[#032d60]">
                            {siteConfig.claims.reliabilityValue} Uptime
                          </div>
                        </div>
                        <span className="w-7 h-7 rounded-lg bg-[#0176d3] text-white flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="rounded-xl bg-white p-3 shadow-sm border border-sky-100 flex items-center justify-between gap-2 ml-4">
                        <div>
                          <div className="text-[9px] font-mono uppercase tracking-wider text-slate-500">
                            Unified Stack
                          </div>
                          <div className="text-base font-extrabold text-[#032d60]">
                            4 Divisions
                          </div>
                        </div>
                        <span className="w-7 h-7 rounded-lg bg-[#032d60] text-white flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                    </div>

                    {/* Right Copy + CTA */}
                    <div className="md:col-span-7 space-y-5">
                      <p className="text-xs sm:text-sm text-[#1e3a5f] leading-relaxed">
                        Uniting LVORA healthcare, SPACE workspace collaboration,
                        BEE enterprise ERP, and connected SIEME Intelligence
                        hardware on one cohesive standard — engineered for
                        clinics, teams, and everyday ownership.
                      </p>
                      <Link
                        to="/business-solutions"
                        className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-sky-50 text-[#032d60] border border-sky-200 px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                      >
                        <span>Explore Business Solutions</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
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
      <section className="relative overflow-hidden bg-gradient-to-b from-[#745bf7] via-[#8e6cf8] to-[#a27bfa] text-white pt-24">
        {/* Floating Golden Sparkle (Left) */}
        <svg
          aria-hidden="true"
          width="34"
          height="34"
          viewBox="0 0 34 34"
          fill="none"
          className={cn(
            "pointer-events-none hidden sm:block absolute top-14 left-[14%] drop-shadow-md",
            !prefersReduced && "animate-float-slow"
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
            !prefersReduced && "animate-float-slow-reverse"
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
            "pointer-events-none hidden md:block absolute top-6 right-[11%] drop-shadow-[0_22px_28px_rgba(3,45,96,0.35)]",
            !prefersReduced && "animate-float-slow-reverse"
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
            !prefersReduced && "animate-float-slow"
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
            !prefersReduced && "animate-float-slow-reverse"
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
      <section className="bg-white px-6 sm:px-8 lg:px-12 py-12 md:py-16">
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
