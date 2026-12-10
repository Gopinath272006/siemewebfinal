import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useInRouterContext } from "react-router-dom";
import { isEntryHeld, whenEntryReleased } from "@/lib/entry-gate";
import { HERO_SKY_IMAGE, HERO_SKYLINE_IMAGE } from "@/lib/hero-assets";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import {
  ArrowDownToLine,
  Car,
  Code2,
  Cpu,
  Database,
  Globe,
  Headphones,
  Layers,
  LayoutGrid,
  Loader2,
  MessageSquare,
  Smartphone,
  Sparkles,
  User,
  Watch,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getIsConstrainedDevice } from "@/hooks/use-in-view-safe";

/**
 * Props for the SIEME landing scroll-storytelling component.
 */
export interface FlooLandingScrollProps {
  /** Additional CSS classes applied to the outer wrapper. */
  className?: string;
  /**
   * "window" integrates into normal document scroll (used on Home),
   * while "container" scrolls inside its own 100vh viewport box (used in standalone demos).
   */
  scrollMode?: "window" | "container";
  /** Renders the internal floating showcase navbar when used outside the main site header. */
  showInternalNav?: boolean;
  /** Reserved top offset in px for a fixed site navbar in window scroll mode. */
  headerOffset?: number;
}

const DESIGN_WIDTH = 1440;
const DESIGN_HEIGHT = 1036;
const STORY_SCROLL_PX = 2400;
const INTRO_DURATION_S = 2.6;
const SPLIT_PROGRESS = 0.74;

const UNSPLASH_ASSETS = {
  // Serene daylight blue sky & clouds for the main hero backdrop
  sky: HERO_SKY_IMAGE,
  // Modern architectural glass horizon for hero bottom silhouette
  architectureFg: HERO_SKYLINE_IMAGE,
  // Studio portrait avatars for live workspace chat nodes
  avatarOne:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
  avatarTwo:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
  avatarThree:
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80",
} as const;

interface TabItem {
  id: string;
  label: string;
  sublabel: string;
  eyebrow: string;
  heading: string;
  description: string;
  stackTags: string[];
  specs: { label: string; value: string }[];
  ctaLabel: string;
  ctaTo: string;
}

const TABS: TabItem[] = [
  {
    id: "services-saas",
    label: "Services & SaaS",
    sublabel: "Web, Apps, LVORA, BEE",
    eyebrow: "01 // CLOUD & ENTERPRISE STACK",
    heading: "Services & SaaS",
    description:
      "Websites, mobile apps, and enterprise SaaS suites built for real scale — from LVORA healthcare and SPACE workspaces to BEE ERP.",
    stackTags: ["LVORA Cloud", "SPACE OS", "BEE ERP"],
    specs: [
      { label: "Sync Latency", value: "12.4ms" },
      { label: "Architecture", value: "Multi-tenant" },
      { label: "Security", value: "Zero-Trust TLS" },
    ],
    ctaLabel: "Explore platforms",
    ctaTo: "/products",
  },
  {
    id: "smart-hardware",
    label: "Smart Hardware",
    sublabel: "Watch, Audio, Drive",
    eyebrow: "02 // CONNECTED DEVICE ECOSYSTEM",
    heading: "Smart Hardware",
    description:
      "Precision consumer devices engineered to work naturally together — SIEME Watch, Audio, Drive, and personal SIEME Intelligence.",
    stackTags: ["Biometric Core", "Spatial DSP", "Cabin OS"],
    specs: [
      { label: "Device Link", value: "Ultra-Low Power" },
      { label: "Audio Engine", value: "Spatial Voice" },
      { label: "Continuity", value: "Live Handoff" },
    ],
    ctaLabel: "Join waitlist",
    ctaTo: "/contact?topic=INTELLIGENT%20CONSUMER%20PRODUCTS#schedule-demo",
  },
  {
    id: "web-apps",
    label: "Web & Apps",
    sublabel: "Custom studio",
    eyebrow: "03 // FULL-STACK PRODUCT STUDIO",
    heading: "Web & Apps",
    description:
      "Full-stack websites, cross-platform mobile apps, and multi-tenant SaaS architectures crafted with luxury minimalism.",
    stackTags: ["React · TypeScript", "iOS · Android", "Edge APIs"],
    specs: [
      { label: "Delivery", value: "CI/CD Edge" },
      { label: "Runtime", value: "Sub-50ms TTFB" },
      { label: "Design System", value: "WCAG 2.2 AA" },
    ],
    ctaLabel: "Start a project",
    ctaTo: "/contact?topic=Web%20%26%20App%20Development#schedule-demo",
  },
  {
    id: "sieme-intelligence",
    label: "SIEME SI",
    sublabel: "Personal & ERP",
    eyebrow: "04 // CONTEXTUAL INTELLIGENCE",
    heading: "SIEME Intelligence",
    description:
      "Personal and enterprise intelligence woven across Watch, Audio, Drive, and cloud workflows — quiet, fast, and context-aware.",
    stackTags: ["BEE SI Engine", "LVORA SI Core", "Private Context"],
    specs: [
      { label: "Inference", value: "Hybrid Edge" },
      { label: "Data Isolation", value: "Tenant-Scoped" },
      { label: "Orchestration", value: "Multi-Modal" },
    ],
    ctaLabel: "Book SI demo",
    ctaTo: "/contact?topic=SIEME%20Intelligence#schedule-demo",
  },
];

const ECOSYSTEM_TILES = [
  { name: "SIEME Watch", meta: "Health & Fitness", Icon: Watch },
  { name: "SIEME Audio", meta: "Spatial & Voice Core", Icon: Headphones },
  { name: "SIEME Drive", meta: "Connected Mobility", Icon: Car },
  { name: "SIEME Intelligence", meta: "Personal Core", Icon: Sparkles },
  { name: "Web & Apps", meta: "Custom Studio", Icon: Code2 },
  { name: "Enterprise SaaS", meta: "LVORA · SPACE · BEE", Icon: Layers },
] as const;

const COMPONENT_CSS = `
.fld {
  --ink: #111111;
  --btn: #0a45ff;
  --btn-hover: #0035db;
  --olive: #94a3b8;
  --olive-d: #0a45ff;
  --green: #0176d3;
  --red: #032d60;
  --blue: #0a45ff;
  --blue-bg: #eef4ff;
  --sieme-accent: #0a45ff;
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
  letter-spacing: -0.01em;
  background: #ffffff;
}
.fld * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.fld::-webkit-scrollbar {
  display: none;
}
.fld-container {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: none;
  overscroll-behavior: contain;
}
.fld-window {
  position: relative;
  width: 100%;
  background: transparent;
}
.fld-stage-outer {
  position: relative;
  width: 100%;
  overflow: hidden;
  overflow: clip;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  background: #ffffff;
  z-index: 2;
}
.fld-container .fld-stage-outer {
  position: sticky;
  top: 0;
}
.fld-canvas {
  position: relative;
  width: 1440px;
  height: 1036px;
  flex-shrink: 0;
  transform-origin: top center;
  overflow: hidden;
}
.fld .serif {
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-weight: 600;
  letter-spacing: -0.032em;
}
.fld .mono {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 10px;
  color: #3d4450;
  letter-spacing: 0;
}
.fld .hero {
  position: absolute;
  left: 16px;
  right: 16px;
  top: 16px;
  height: 1000px;
  border-radius: 38px;
  overflow: hidden;
  background: #c3dceb;
  z-index: 2;
}
.fld .scene {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 1000px;
  transform-origin: 50% 100%;
}
.fld .sky {
  position: absolute;
  left: -2px;
  right: -2px;
  top: 0;
  height: 1001px;
  pointer-events: none;
  background-color: #c5dfee;
}
.fld .sky img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 28%;
  filter: brightness(1.12) saturate(0.76) contrast(0.94);
}
.fld .sky::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(241, 247, 251, 0.56) 0%,
    rgba(218, 235, 245, 0.34) 48%,
    rgba(191, 218, 233, 0.42) 100%
  );
}
.fld .skyline-fg {
  position: absolute;
  left: -2px;
  right: -2px;
  top: 730px;
  height: 271px;
  z-index: 3;
  pointer-events: none;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.88) 14%, #000 32%);
  mask-image: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.88) 14%, #000 32%);
}
.fld .skyline-fg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 72%;
  filter: brightness(0.68) contrast(1.06) saturate(0.72);
}
.fld .skyline-fg::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(22, 38, 54, 0.12) 0%,
    rgba(12, 22, 34, 0.62) 100%
  );
}
.fld .nav {
  position: absolute;
  inset: 0 0 auto 0;
  height: 110px;
  z-index: 5;
}
.fld .logo {
  position: absolute;
  left: 44px;
  top: 39px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #121212;
  text-decoration: none;
}
.fld .logo .tile {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #121212;
  color: #fafafa;
  box-shadow: 0 1px 2px rgba(10, 20, 30, 0.12);
}
.fld .logo .wm {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.04em;
  color: #121212;
  line-height: 1;
}
.fld .logo .wm small {
  font-size: 13px;
  font-weight: 500;
  color: #4a4a4a;
  letter-spacing: -0.02em;
}
.fld .pill {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: max-content;
  top: 26px;
  height: 56px;
  padding: 4px;
  display: flex;
  gap: 5px;
  background: #fff;
  border-radius: 13px;
  box-shadow: 0 1px 2px rgba(20, 30, 40, 0.06);
}
.fld .pb {
  width: 46px;
  height: 48px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #151515;
  background: transparent;
  border: 0;
  cursor: pointer;
  transition: background 0.2s;
}
.fld .pb:hover {
  background: #f4f7ff;
}
.fld .pb.on {
  background: #0a45ff;
  color: #fff;
}
.fld .pb.soft {
  background: #f4f7ff;
}
.fld .wl {
  position: absolute;
  right: 40px;
  top: 30px;
  width: 125px;
  height: 48px;
  border-radius: 7px;
  background: #fff;
  display: grid;
  place-items: center;
  font-size: 12.5px;
  font-weight: 500;
  color: #151515;
  box-shadow: 0 1px 2px rgba(20, 30, 40, 0.05);
  cursor: pointer;
  text-decoration: none;
}
.fld .badge {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: max-content;
  top: 177px;
  height: 29px;
  padding: 0 9px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: #fff;
  border-radius: 4px;
  font-size: 10.5px;
  color: #161616;
  white-space: nowrap;
  z-index: 4;
}
.fld .badge .mk {
  width: 14px;
  height: 14px;
  background: var(--sieme-accent);
  color: #fff;
  display: grid;
  place-items: center;
  border-radius: 2px;
}
.fld .h1 {
  position: absolute;
  left: 0;
  right: 0;
  top: 239px;
  text-align: center;
  font-size: 74px;
  line-height: 78px;
  color: #111;
  z-index: 4;
}
.fld .h1 span,
.fld .h2 span {
  display: block;
}
.fld .cta {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  top: 496px;
  width: 168px;
  height: 54px;
  border-radius: 9999px;
  background: var(--btn);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 10px 24px -8px rgba(10, 69, 255, 0.45);
  z-index: 4;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.2s, transform 0.2s;
}
.fld .cta:hover {
  background: var(--btn-hover);
  transform: translateY(-1px);
}
.fld .h2 {
  position: absolute;
  left: 0;
  right: 0;
  top: 198px;
  text-align: center;
  font-size: 50px;
  line-height: 51px;
  color: #121212;
  z-index: 4;
  opacity: 0;
  pointer-events: none;
}
.fld .crm {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  top: 629px;
  width: 686px;
  height: 380px;
  border-radius: 27px;
  background: rgba(244, 245, 245, 0.97);
  z-index: 2;
  box-shadow: 0 20px 50px -30px rgba(30, 50, 70, 0.35);
}
.fld .who {
  position: absolute;
  left: 27px;
  top: 26px;
  height: 40px;
  border-radius: 22px;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px 0 7px;
}
.fld .who-mark {
  width: 25px;
  height: 25px;
  border-radius: 7px;
  background: #0b0b0f;
  color: #fafafa;
  display: grid;
  place-items: center;
}
.fld .who b {
  display: block;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.15;
  color: #141414;
}
.fld .who small {
  display: block;
  font-size: 8.5px;
  color: #5c5c5c;
  line-height: 1.15;
}
.fld .board {
  position: absolute;
  right: 42px;
  top: 40px;
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 25px;
  letter-spacing: -0.03em;
  color: #141414;
}
.fld .board em {
  font-style: normal;
  color: #5c5c5c;
}
.fld .sc {
  position: absolute;
  background: #fdfdfd;
  border-radius: 12px;
}
.fld .s1 {
  left: 27px;
  top: 98px;
  width: 235px;
  height: 97px;
}
.fld .s2 {
  left: 27px;
  top: 199px;
  width: 235px;
  height: 140px;
}
.fld .sc .lb {
  position: absolute;
  left: 11px;
  top: 11px;
  font-size: 12px;
  color: #5c5c5c;
}
.fld .sc .ct {
  position: absolute;
  right: 11px;
  top: 11px;
  font-size: 12px;
  color: #5c5c5c;
}
.fld .num {
  position: absolute;
  top: 46px;
  font-size: 31px;
  line-height: 1;
  letter-spacing: -0.04em;
}
.fld .num small {
  display: block;
  font-size: 8.5px;
  letter-spacing: 0;
  margin-top: 3px;
}
.fld .n1 {
  left: 11px;
  color: var(--green);
}
.fld .n2 {
  left: 88px;
  color: #141414;
}
.fld .n3 {
  left: 166px;
  color: var(--red);
}
.fld .big {
  position: absolute;
  left: 11px;
  top: 48px;
  font-size: 31px;
  color: var(--green);
  letter-spacing: -0.04em;
}
.fld .big-meta {
  position: absolute;
  left: 11px;
  top: 94px;
  font-size: 10px;
  color: #5c5c5c;
  letter-spacing: -0.01em;
}
.fld .avs {
  position: absolute;
  left: 276px;
  top: 98px;
  width: 57px;
  height: 240px;
  background: #fdfdfd;
  border-radius: 12px;
}
.fld .avs .av-node {
  position: absolute;
  left: 16px;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  background: #262626 center/cover;
  display: grid;
  place-items: center;
  color: #fff;
}
.fld .chat {
  position: absolute;
  left: 344px;
  top: 98px;
  width: 299px;
  height: 240px;
  background: #fdfdfd;
  border-radius: 12px;
}
.fld .msg {
  position: absolute;
  background: #f4f4f4;
  border-radius: 9px;
  padding: 9px 11px;
}
.fld .msg .t {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 600;
  color: #141414;
}
.fld .msg .t span {
  font-weight: 400;
  color: #5c5c5c;
  font-size: 8.5px;
}
.fld .msg p {
  font-size: 10px;
  margin-top: 5px;
  color: #262626;
}
.fld .msg p b {
  font-weight: 500;
  color: #2e48d8;
}
.fld .lookup {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 19px;
  padding: 0 7px;
  border-radius: 9px;
  background: #f4f7fc;
  color: #2b4c8c;
  font-size: 8.5px;
  box-shadow: 0 0 0 1px #dce6f7;
  white-space: nowrap;
}
.fld .found {
  position: absolute;
  font-size: 10px;
  color: #363636;
  background: #fff;
  border-radius: 9px;
  padding: 9px 11px;
  line-height: 1.35;
}
.fld .found p {
  overflow: hidden;
}
.fld .found p + p {
  margin-top: 12px;
}
.fld .cur {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 6;
  pointer-events: none;
  opacity: 0;
}
.fld .cur svg {
  width: 16px;
  height: 16px;
  display: block;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.18));
}
.fld .cur span {
  position: absolute;
  left: 13px;
  top: 13px;
  height: 19px;
  padding: 0 7px;
  border-radius: 6px;
  background: var(--sieme-accent);
  color: #fff;
  font-size: 9.5px;
  font-weight: 500;
  display: flex;
  align-items: center;
  white-space: nowrap;
}
.fld .hint {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  top: 930px;
  width: 22px;
  height: 34px;
  border: 2px solid rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  z-index: 5;
  opacity: 0;
  pointer-events: none;
}
.fld .hint i {
  position: absolute;
  left: 50%;
  top: 7px;
  width: 3px;
  height: 7px;
  margin-left: -1.5px;
  border-radius: 2px;
  background: #fff;
  animation: wheel 1.6s cubic-bezier(0.5, 0, 0.3, 1) infinite;
}
@keyframes wheel {
  0% { transform: translateY(0); opacity: 0; }
  25% { opacity: 1; }
  70% { transform: translateY(9px); opacity: 0; }
  100% { opacity: 0; }
}
.fld.still .hint i {
  animation: none;
  opacity: 1;
}
.fld .panel {
  position: absolute;
  left: 16px;
  top: 415px;
  width: calc(50% - 23px);
  height: 601px;
  border-radius: 34px;
  background: #fafafa;
  border: 1px solid #ececec;
  z-index: 1;
  opacity: 0;
}
.fld .tabs {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 92px;
  padding: 0 20px;
  border-bottom: 1.5px solid #ececec;
  display: grid;
  grid-template-columns: 1.12fr 1.04fr 0.92fr 0.92fr;
}
.fld .tab-slot {
  position: relative;
  height: 100%;
}
.fld .tab {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 34px 10px 0 13px;
  cursor: pointer;
  background: transparent;
  border: 0;
  text-align: left;
}
.fld .tab b {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: #141414;
  transition: color 0.25s;
}
.fld .tab small {
  display: block;
  margin-top: 6px;
  font-size: 10.5px;
  color: #575757;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fld .tab.off b {
  color: #6b6b6b;
  font-weight: 400;
}
.fld .bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1.5px;
  height: 2px;
  overflow: hidden;
}
.fld .bar i {
  position: absolute;
  inset: 0 auto 0 0;
  width: 0;
  background: var(--olive-d);
}
.fld .copy {
  position: absolute;
  left: 33px;
  right: 33px;
  top: 136px;
  bottom: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.fld .copy-eyebrow {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #0176d3;
  margin-bottom: 12px;
}
.fld .copy h3 {
  font-size: 52px;
  line-height: 1.02;
  letter-spacing: -0.03em;
  color: #111;
}
.fld .copy-desc {
  margin-top: 18px;
  font-size: 14.5px;
  line-height: 22px;
  color: #3f3f46;
  letter-spacing: -0.005em;
  max-width: 440px;
}
.fld .copy-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
}
.fld .copy-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #e6e6e4;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 11px;
  color: #18181b;
}
.fld .copy-tag-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0a45ff;
}
.fld .copy-cta {
  margin-top: 26px;
  width: fit-content;
  height: 48px;
  padding: 0 26px;
  border-radius: 9999px;
  background: var(--btn);
  color: #fff;
  display: inline-grid;
  place-items: center;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  text-decoration: none;
  box-shadow: 0 10px 24px -8px rgba(10, 69, 255, 0.45);
  transition: background 0.2s, transform 0.2s;
}
.fld .copy-cta:hover {
  background: var(--btn-hover);
  transform: translateY(-1px);
}
.fld .copy-specs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid #e8e8e6;
}
.fld .copy-spec-label {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6b7280;
}
.fld .copy-spec-value {
  margin-top: 4px;
  font-size: 14px;
  font-weight: 600;
  color: #111;
  letter-spacing: -0.02em;
}
.fld .pic {
  position: absolute;
  right: 16px;
  top: 415px;
  width: calc(50% - 23px);
  height: 601px;
  border-radius: 38px;
  overflow: hidden;
  z-index: 1;
  background: #090d16;
  border: 1px solid rgba(148, 163, 184, 0.14);
  opacity: 0;
}
.fld .rock,
.fld .rockfg {
  position: absolute;
  left: 0;
  right: 0;
  width: 100%;
  transform-origin: 50% 100%;
  pointer-events: none;
}
.fld .rock {
  top: 0;
  height: 601px;
  background:
    radial-gradient(62% 52% at 82% 14%, rgba(10, 69, 255, 0.34) 0%, transparent 70%),
    radial-gradient(56% 50% at 18% 88%, rgba(1, 118, 211, 0.24) 0%, transparent 72%),
    linear-gradient(160deg, #040a26 0%, #071547 58%, #030b2e 100%);
}
.fld .tech-grid-layer {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(148, 163, 184, 0.07) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(148, 163, 184, 0.07) 1px, transparent 1px);
  background-size: 32px 32px;
  -webkit-mask-image: radial-gradient(80% 78% at 50% 45%, #000 30%, transparent 100%);
  mask-image: radial-gradient(80% 78% at 50% 45%, #000 30%, transparent 100%);
}
.fld .tech-dots-layer {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px);
  background-size: 32px 32px;
  opacity: 0.45;
  -webkit-mask-image: radial-gradient(75% 70% at 50% 45%, #000 20%, transparent 100%);
  mask-image: radial-gradient(75% 70% at 50% 45%, #000 20%, transparent 100%);
}
.fld .pic-topbar {
  position: absolute;
  top: 26px;
  left: 28px;
  right: 28px;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
}
.fld .pic-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 10px;
  color: #e2e8f0;
  letter-spacing: 0.04em;
}
.fld .pic-badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #60a5fa;
  box-shadow: 0 0 8px rgba(96, 165, 250, 0.85);
}
.fld .pic-meta {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 10px;
  color: #94a3b8;
  letter-spacing: 0.05em;
}
.fld .rockfg {
  top: 460px;
  height: 141px;
  z-index: 1;
  background: linear-gradient(180deg, transparent 0%, rgba(9, 13, 22, 0.72) 60%, rgba(9, 13, 22, 0.96) 100%);
}
.fld .pic-telemetry {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  top: 468px;
  width: 416px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  z-index: 3;
}
.fld .pic-tele-card {
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px);
  padding: 12px 14px;
}
.fld .pic-tele-card span {
  display: block;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 9.5px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
}
.fld .pic-tele-card b {
  display: block;
  margin-top: 5px;
  font-size: 13px;
  font-weight: 600;
  color: #f8fafc;
}
.fld .glass {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  top: 82px;
  width: 351px;
  height: 345px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(16px);
  z-index: 2;
  box-shadow: 0 28px 64px -20px rgba(0, 0, 0, 0.55);
}
.fld.fld-constrained .pic-tele-card,
.fld.fld-constrained .glass {
  backdrop-filter: none;
}
.fld .glass-modules {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 18px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.fld .glass-mod {
  border-radius: 9px;
  background: #f5f7fb;
  border: 1px solid #e6ecf7;
  padding: 7px 9px;
}
.fld .glass-mod b {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 600;
  color: #141414;
}
.fld .glass-mod b i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #0a45ff;
  display: inline-block;
}
.fld .glass-mod small {
  display: block;
  margin-top: 2px;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 8.5px;
  color: #526075;
}
.fld .ch {
  position: absolute;
  left: 20px;
  top: 23px;
  height: 41px;
  padding: 0 7px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f9f9f9;
  border-radius: 9px;
  box-shadow: 0 0 0 1px #f1f1f1;
}
.fld .ch span {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  color: #161616;
}
.fld .ch span.on {
  background: #0a45ff;
  color: #fff;
}
.fld .gav {
  position: absolute;
  left: 22px;
  top: 89px;
  width: 31px;
  height: 31px;
  border-radius: 50%;
  background: #ddd center/cover;
  box-shadow: 0 0 0 2px #fff;
}
.fld .gav::after {
  content: "";
  position: absolute;
  right: -1px;
  top: 1px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #7cc36a;
  box-shadow: 0 0 0 1.5px #fff;
}
.fld .ints {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  top: 92px;
  width: 416px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  z-index: 2;
}
.fld .int {
  height: 68px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.94);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 13px;
  box-shadow: 0 1px 2px rgba(30, 50, 80, 0.05);
}
.fld .int .ic {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: var(--blue-bg);
  color: var(--blue);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.fld .int b {
  display: block;
  font-size: 13.5px;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: #141414;
}
.fld .int small {
  display: block;
  font-size: 12px;
  color: #575757;
  margin-top: 2px;
}
.fld .wire {
  position: absolute;
  left: 50%;
  margin-left: -0.75px;
  top: 316px;
  width: 1.5px;
  height: 35px;
  background: linear-gradient(rgba(255, 255, 255, 0.92), rgba(10, 69, 255, 0.85));
  z-index: 2;
  transform-origin: 50% 0;
}
.fld .si-hub {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  top: 351px;
  width: 171px;
  height: 53px;
  border-radius: 11px;
  padding: 2px;
  background: linear-gradient(90deg, #0a45ff, #0176d3);
  z-index: 2;
}
.fld .si-hub-box {
  height: 100%;
  border-radius: 9px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.fld .si-hub-box span {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  color: #151515;
}
.fld .si-hub-box span.cl {
  color: var(--sieme-accent);
}
`;

function clamp(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function progress(t: number, start: number, end: number): number {
  return clamp((t - start) / (end - start));
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function applyBlurMotion(
  el: HTMLElement | null,
  k: number,
  maxBlur: number,
  dy = 0,
  opacityScale = 1,
  skipBlur = false
) {
  if (!el) return;
  el.style.opacity = (k * opacityScale).toFixed(3);
  if (!skipBlur) {
    el.style.filter = `blur(${((1 - k) * maxBlur).toFixed(2)}px)`;
  }
  el.style.transform = `translateY(${((1 - k) * 10 + dy).toFixed(2)}px)`;
}

function applyLineReveal(el: HTMLElement | null, k: number, skipBlur = false) {
  if (!el) return;
  el.style.opacity = k.toFixed(3);
  el.style.maxHeight = `${(k * 40).toFixed(1)}px`;
  el.style.marginTop = el.previousElementSibling ? `${(k * 12).toFixed(1)}px` : "0";
  if (!skipBlur) {
    el.style.filter = `blur(${((1 - k) * 4).toFixed(2)}px)`;
  }
}

function SmartLink({
  to,
  className,
  style,
  children,
}: {
  to: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const inRouter = useInRouterContext();
  if (inRouter && to.startsWith("/")) {
    return (
      <Link to={to} className={className} style={style}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} className={className} style={style}>
      {children}
    </a>
  );
}

export function FlooLandingScroll({
  className = "",
  scrollMode = "window",
  showInternalNav = false,
  headerOffset = 64,
}: FlooLandingScrollProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const stageOuterRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const h1Line0Ref = useRef<HTMLSpanElement>(null);
  const h1Line1Ref = useRef<HTMLSpanElement>(null);
  const h1Line2Ref = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const crmRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<SVGSVGElement>(null);
  const fps1Ref = useRef<HTMLParagraphElement>(null);
  const fps2Ref = useRef<HTMLParagraphElement>(null);
  const h2Ref = useRef<HTMLHeadingElement>(null);
  const h2Line0Ref = useRef<HTMLSpanElement>(null);
  const h2Line1Ref = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bar0Ref = useRef<HTMLElement>(null);
  const bar1Ref = useRef<HTMLElement>(null);
  const bar2Ref = useRef<HTMLElement>(null);
  const bar3Ref = useRef<HTMLElement>(null);
  const copyARef = useRef<HTMLDivElement>(null);
  const copyBRef = useRef<HTMLDivElement>(null);
  const copyManualRef = useRef<HTMLDivElement>(null);
  const picRef = useRef<HTMLDivElement>(null);
  const rockRef = useRef<HTMLDivElement>(null);
  const rockFgRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const gmsgRef = useRef<HTMLDivElement>(null);
  const glookRef = useRef<HTMLDivElement>(null);
  const spin2Ref = useRef<SVGSVGElement>(null);
  const gfoundRef = useRef<HTMLDivElement>(null);
  const gfs1Ref = useRef<HTMLParagraphElement>(null);
  const gfs2Ref = useRef<HTMLParagraphElement>(null);
  const intRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wireRef = useRef<HTMLDivElement>(null);
  const siHubRef = useRef<HTMLDivElement>(null);
  const telemetryRef = useRef<HTMLDivElement>(null);
  const manualRightRef = useRef<HTMLDivElement>(null);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const isConstrained = getIsConstrainedDevice();
  const [mobileTab, setMobileTab] = useState<number>(0);
  const [manualTab, setManualTab] = useState<number | null>(null);
  const manualTabRef = useRef<number | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    manualTabRef.current = manualTab;
    wakeRef.current?.();
  }, [manualTab]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const getScrollMetrics = useCallback(() => {
    const outer = outerRef.current;
    const stageOuter = stageOuterRef.current;
    if (!outer || !stageOuter) return { progress: 0, maxScroll: 1 };

    if (scrollMode === "container") {
      const maxScroll = Math.max(1, outer.scrollHeight - outer.clientHeight);
      return {
        progress: clamp(outer.scrollTop / maxScroll),
        maxScroll,
      };
    }

    const rect = outer.getBoundingClientRect();
    const stageHeight = stageOuter.offsetHeight || window.innerHeight - headerOffset;
    const maxScroll = Math.max(1, outer.offsetHeight - stageHeight);
    return {
      progress: clamp((headerOffset - rect.top) / maxScroll),
      maxScroll,
    };
  }, [headerOffset, scrollMode]);

  const scrollToStoryProgress = useCallback(
    (targetProgress: number) => {
      const outer = outerRef.current;
      const stageOuter = stageOuterRef.current;
      if (!outer || !stageOuter) return;

      if (scrollMode === "container") {
        const maxScroll = Math.max(1, outer.scrollHeight - outer.clientHeight);
        outer.scrollTo({ top: targetProgress * maxScroll, behavior: "smooth" });
        return;
      }

      const stageHeight = stageOuter.offsetHeight || window.innerHeight - headerOffset;
      const maxScroll = Math.max(1, outer.offsetHeight - stageHeight);
      const docTop = outer.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top: Math.max(0, docTop + targetProgress * maxScroll),
        behavior: "smooth",
      });
    },
    [headerOffset, scrollMode]
  );

  useEffect(() => {
    if (isMobile) return;

    const outer = outerRef.current;
    const stageOuter = stageOuterRef.current;
    const canvas = canvasRef.current;
    if (!outer || !stageOuter || !canvas) return;

    const effectiveOffset = scrollMode === "window" ? headerOffset : 0;

    const syncPinPosition = () => {
      if (scrollMode !== "window") {
        stageOuter.style.position = "sticky";
        stageOuter.style.top = "0px";
        stageOuter.style.left = "";
        stageOuter.style.right = "";
        return;
      }

      const rect = outer.getBoundingClientRect();
      const stageH = stageOuter.offsetHeight;
      const maxTravel = Math.max(0, outer.offsetHeight - stageH);

      if (rect.top >= effectiveOffset) {
        stageOuter.style.position = "relative";
        stageOuter.style.top = "0px";
        stageOuter.style.left = "";
        stageOuter.style.right = "";
      } else if (rect.bottom <= effectiveOffset + stageH) {
        stageOuter.style.position = "absolute";
        stageOuter.style.top = `${maxTravel}px`;
        stageOuter.style.left = "0";
        stageOuter.style.right = "0";
      } else {
        stageOuter.style.position = "fixed";
        stageOuter.style.top = `${effectiveOffset}px`;
        stageOuter.style.left = "0";
        stageOuter.style.right = "0";
      }
    };

    const fit = () => {
      const availableW = Math.max(320, outer.clientWidth || window.innerWidth);
      const availableH = Math.max(420, window.innerHeight - effectiveOffset);
      const z = Math.min(availableW / DESIGN_WIDTH, availableH / DESIGN_HEIGHT) || 1;
      const logicalW = Math.max(DESIGN_WIDTH, availableW / z);
      const scaledH = Math.round(DESIGN_HEIGHT * z);

      canvas.style.width = `${logicalW.toFixed(2)}px`;
      canvas.style.transform = `scale(${z.toFixed(5)})`;
      canvas.style.marginTop = "0px";

      if (scrollMode === "window") {
        stageOuter.style.height = `${scaledH}px`;
        outer.style.height = `${scaledH + STORY_SCROLL_PX}px`;
      } else {
        stageOuter.style.height = `${availableH}px`;
        canvas.style.marginTop = `${Math.max(0, (availableH - scaledH) / 2)}px`;
        outer.style.height = "100vh";
      }
      syncPinPosition();
    };

    fit();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    ro?.observe(outer);
    window.addEventListener("resize", fit);

    const renderFrame = (t: number, s: number) => {
      const hero = heroRef.current;
      const scene = sceneRef.current;
      const nav = navRef.current;
      const logo = logoRef.current;
      const crm = crmRef.current;
      const cur = curRef.current;
      const spin = spinRef.current;
      const hint = hintRef.current;
      const h2 = h2Ref.current;
      const pic = picRef.current;
      const panel = panelRef.current;
      const tabs = tabsRef.current;
      const copyA = copyARef.current;
      const copyB = copyBRef.current;
      const copyManual = copyManualRef.current;
      const glass = glassRef.current;
      const gfound = gfoundRef.current;
      const spin2 = spin2Ref.current;
      const wire = wireRef.current;
      const siHub = siHubRef.current;
      const bar0 = bar0Ref.current;
      const bar1 = bar1Ref.current;
      const bar2 = bar2Ref.current;
      const bar3 = bar3Ref.current;
      const rock = rockRef.current;
      const rockFg = rockFgRef.current;
      const telemetry = telemetryRef.current;
      const manualRight = manualRightRef.current;

      // 1. Load: sky opens, badge, Newsreader headline line by line, CTA, card rises behind skyline
      const grow = easeOutCubic(progress(t, 0.1, 0.9));
      const collapse = easeInOutCubic(progress(s, 0.2, 0.32));
      if (hero) {
        hero.style.height = `${Math.max(0, 1000 * grow - 636 * collapse).toFixed(1)}px`;
      }
      if (nav) {
        nav.style.opacity = easeOutCubic(progress(t, 0.72, 1)).toFixed(3);
      }
      if (logo) {
        logo.style.transform = `scale(${(0.86 + 0.14 * easeOutCubic(progress(t, 0.72, 1.15))).toFixed(3)})`;
      }

      // 2. Scroll 1: copy lifts away, card climbs out of horizon while SIEME agent replies
      const out = 1 - easeInOutCubic(progress(s, 0.015, 0.1));
      const lift = -110 * easeInOutCubic(progress(s, 0, 0.12));
      applyBlurMotion(badgeRef.current, easeOutCubic(progress(t, 0.95, 1.3)), 14, lift * 1.2, out, isConstrained);
      applyBlurMotion(h1Line0Ref.current, easeOutCubic(progress(t, 1.1, 1.65)), 14, lift, out, isConstrained);
      applyBlurMotion(h1Line1Ref.current, easeOutCubic(progress(t, 1.32, 1.87)), 14, lift * 0.9, out, isConstrained);
      applyBlurMotion(h1Line2Ref.current, easeOutCubic(progress(t, 1.55, 2.1)), 14, lift * 0.8, out, isConstrained);
      applyBlurMotion(ctaRef.current, easeOutCubic(progress(t, 1.85, 2.25)), 14, lift * 0.7, out, isConstrained);

      const up = easeOutCubic(progress(t, 1.3, 2.05));
      const climb = easeInOutCubic(progress(s, 0.02, 0.13));
      const sink = easeInOutCubic(progress(s, 0.17, 0.24));
      if (crm) {
        crm.style.transform = `translateY(${(150 * (1 - up) - 330 * climb + 390 * sink).toFixed(1)}px) scale(${(1 + climb * 0.04).toFixed(4)})`;
        crm.style.opacity = (up * (1 - progress(s, 0.2, 0.25))).toFixed(3);
      }
      if (scene) {
        scene.style.transform = `scale(${(1 + 0.045 * climb * (1 - collapse)).toFixed(4)})`;
      }
      applyLineReveal(fps1Ref.current, easeOutCubic(progress(s, 0.07, 0.1)), isConstrained);
      applyLineReveal(fps2Ref.current, easeOutCubic(progress(s, 0.1, 0.13)), isConstrained);
      if (spin) {
        spin.style.transform = `rotate(${(s * 2400).toFixed(0)}deg)`;
      }

      const ck = easeInOutCubic(progress(s, 0.05, 0.16));
      if (cur) {
        cur.style.opacity = (easeOutCubic(progress(s, 0.04, 0.07)) * (1 - progress(s, 0.17, 0.2))).toFixed(3);
        cur.style.transform = `translate(${(646 - 78 * ck).toFixed(1)}px, ${(62 + 266 * ck).toFixed(1)}px)`;
      }
      if (hint) {
        hint.style.opacity = (progress(t, 2.2, 2.6) * (1 - progress(s, 0, 0.015))).toFixed(3);
      }

      // 3. Scroll 2: hero folds into header band, second headline arrives
      if (h2) {
        h2.style.opacity = s > 0.27 ? "1" : "0";
      }
      applyBlurMotion(h2Line0Ref.current, easeOutCubic(progress(s, 0.28, 0.33)), 14, 0, 1, isConstrained);
      applyBlurMotion(h2Line1Ref.current, easeOutCubic(progress(s, 0.3, 0.35)), 14, 0, 1, isConstrained);

      const pk = easeOutCubic(progress(s, 0.32, 0.4));
      if (pic) {
        pic.style.opacity = pk.toFixed(3);
        if (!isConstrained) {
          pic.style.filter = `blur(${((1 - pk) * 10).toFixed(2)}px) brightness(${(1 + (1 - pk) * 0.25).toFixed(3)})`;
        }
      }
      if (panel) {
        panel.style.opacity = pk.toFixed(3);
      }
      if (tabs) {
        tabs.style.opacity = easeOutCubic(progress(s, 0.32, 0.38)).toFixed(3);
      }

      // 4. Scroll 3 & 4: Services & SaaS tab -> Smart Hardware tab
      const activeManual = manualTabRef.current;
      const isManualDetail = activeManual !== null && activeManual >= 2;
      const sw = easeInOutCubic(progress(s, SPLIT_PROGRESS - 0.035, SPLIT_PROGRESS + 0.035));
      const ak = easeOutCubic(progress(s, 0.33, 0.4));

      if (copyA) {
        copyA.style.opacity = isManualDetail ? "0" : (ak * (1 - sw)).toFixed(3);
        copyA.style.pointerEvents = !isManualDetail && sw <= 0.5 ? "auto" : "none";
        copyA.style.transform = `translateY(${((1 - ak) * 10 - sw * 14).toFixed(1)}px)`;
        if (!isConstrained) {
          copyA.style.filter = `blur(${((1 - ak) * 6 + sw * 8).toFixed(2)}px)`;
        }
      }
      if (copyB) {
        copyB.style.opacity = isManualDetail ? "0" : sw.toFixed(3);
        copyB.style.pointerEvents = !isManualDetail && sw > 0.5 ? "auto" : "none";
        copyB.style.transform = `translateY(${((1 - sw) * 14).toFixed(1)}px)`;
        if (!isConstrained) {
          copyB.style.filter = `blur(${((1 - sw) * 8).toFixed(2)}px)`;
        }
      }
      if (copyManual) {
        copyManual.style.opacity = isManualDetail ? "1" : "0";
        copyManual.style.pointerEvents = isManualDetail ? "auto" : "none";
        copyManual.style.transform = isManualDetail ? "translateY(0)" : "translateY(10px)";
      }

      const activeTabIdx = isManualDetail ? activeManual : sw > 0.5 ? 1 : 0;
      tabRefs.current.forEach((tabEl, idx) => {
        if (!tabEl) return;
        tabEl.classList.toggle("off", idx !== activeTabIdx);
        tabEl.setAttribute("aria-selected", idx === activeTabIdx ? "true" : "false");
      });

      const gk = easeOutCubic(progress(s, 0.32, 0.4));
      const go = isManualDetail ? 0 : 1 - sw;
      if (glass) {
        glass.style.opacity = (gk * go).toFixed(3);
        glass.style.transform = `translateY(${((1 - gk) * 14).toFixed(1)}px) scale(${(0.97 + gk * 0.03 - sw * 0.03).toFixed(4)})`;
        if (!isConstrained) {
          glass.style.filter = `blur(${((1 - gk) * 6 + sw * 8).toFixed(2)}px)`;
        }
      }
      if (telemetry) {
        telemetry.style.opacity = (gk * go).toFixed(3);
        telemetry.style.transform = `translateY(${((1 - gk) * 12).toFixed(1)}px)`;
      }
      applyBlurMotion(gmsgRef.current, easeOutCubic(progress(s, 0.34, 0.41)), 6, -2, 1, isConstrained);
      applyBlurMotion(glookRef.current, easeOutCubic(progress(s, 0.38, 0.44)), 6, -4, 1, isConstrained);
      const fk = easeOutCubic(progress(s, 0.42, 0.48));
      if (gfound) {
        gfound.style.opacity = fk.toFixed(3);
        gfound.style.transform = `translateY(${((1 - fk) * 8).toFixed(1)}px)`;
      }
      applyLineReveal(gfs1Ref.current, easeOutCubic(progress(s, 0.39, 0.44)), isConstrained);
      applyLineReveal(gfs2Ref.current, easeOutCubic(progress(s, 0.42, 0.47)), isConstrained);
      if (spin2) {
        spin2.style.transform = `rotate(${(s * 2400).toFixed(0)}deg)`;
      }

      intRefs.current.forEach((el, i) => {
        if (!el) return;
        const k = isManualDetail
          ? 0
          : easeOutCubic(progress(s, SPLIT_PROGRESS + 0.01 + i * 0.016, SPLIT_PROGRESS + 0.07 + i * 0.016));
        el.style.opacity = k.toFixed(3);
        el.style.transform = `translateY(${((1 - k) * 14).toFixed(1)}px) scale(${(0.96 + k * 0.04).toFixed(4)})`;
        if (!isConstrained) {
          el.style.filter = `blur(${((1 - k) * 6).toFixed(2)}px)`;
        }
      });

      const wk = isManualDetail ? 0 : easeOutCubic(progress(s, 0.82, 0.88));
      if (wire) {
        wire.style.opacity = wk.toFixed(3);
        wire.style.transform = `scaleY(${wk.toFixed(3)})`;
      }
      const mk = isManualDetail ? 0 : easeOutCubic(progress(s, 0.85, 0.92));
      if (siHub) {
        siHub.style.opacity = mk.toFixed(3);
        siHub.style.transform = `translateY(${((1 - mk) * 10).toFixed(1)}px)`;
        if (!isConstrained) {
          siHub.style.filter = `blur(${((1 - mk) * 6).toFixed(2)}px)`;
        }
      }

      if (manualRight) {
        manualRight.style.opacity = isManualDetail ? "1" : "0";
        manualRight.style.pointerEvents = isManualDetail ? "auto" : "none";
      }

      if (bar0) {
        bar0.style.width = isManualDetail ? "0%" : `${(progress(s, 0.34, SPLIT_PROGRESS) * 100).toFixed(2)}%`;
        bar0.style.background = sw > 0.5 ? "var(--olive)" : "var(--olive-d)";
      }
      if (bar1) {
        bar1.style.width = isManualDetail ? "0%" : `${(progress(s, SPLIT_PROGRESS, 1) * 100).toFixed(2)}%`;
      }
      if (bar2) {
        bar2.style.width = activeManual === 2 ? "100%" : "0%";
      }
      if (bar3) {
        bar3.style.width = activeManual === 3 ? "100%" : "0%";
      }

      const rz = `scale(${(1 + 0.04 * progress(s, 0.4, 1)).toFixed(4)})`;
      if (rock) rock.style.transform = rz;
      if (rockFg) rockFg.style.transform = rz;
    };

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isWebdriver = typeof navigator !== "undefined" && navigator.webdriver;

    if (reducedMotion || isWebdriver) {
      outer.classList.add("still");
      const syncStatic = () => {
        syncPinPosition();
        const { progress: pNow } = getScrollMetrics();
        scrollProgressRef.current = pNow;
        renderFrame(9, pNow);
      };
      syncStatic();
      wakeRef.current = syncStatic;
      const target = scrollMode === "container" ? outer : window;
      target.addEventListener("scroll", syncStatic, { passive: true });
      return () => {
        wakeRef.current = null;
        target.removeEventListener("scroll", syncStatic);
        ro?.disconnect();
        window.removeEventListener("resize", fit);
      };
    }

    let startTime = performance.now();
    let targetS = getScrollMetrics().progress;
    let currentS = targetS;
    let rafId = 0;
    let lastDrawTime = 0;
    const minFrameMs = isConstrained ? 32 : 0;
    const lerpFactor = isConstrained ? 0.24 : 0.12;

    const tick = (now: number) => {
      if (minFrameMs > 0 && now - lastDrawTime < minFrameMs) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastDrawTime = now;

      syncPinPosition();
      const held = isEntryHeld();
      const elapsed = held ? 0 : (now - startTime) / 1000;
      targetS = getScrollMetrics().progress;
      scrollProgressRef.current = targetS;
      currentS += (targetS - currentS) * lerpFactor;
      if (Math.abs(targetS - currentS) < 0.0003) currentS = targetS;

      renderFrame(elapsed, currentS);

      if ((!held && elapsed < INTRO_DURATION_S) || currentS !== targetS) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      syncPinPosition();
      const nextS = getScrollMetrics().progress;
      if (manualTabRef.current !== null && Math.abs(nextS - scrollProgressRef.current) > 0.03) {
        setManualTab(null);
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    wakeRef.current = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scrollTarget = scrollMode === "container" ? outer : window;
    scrollTarget.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);

    // Hold the intro at its first frame while the entry loader covers the page,
    // then play it as the curtain lifts.
    renderFrame(0, currentS);
    const stopWaitingForEntry = whenEntryReleased(() => {
      startTime = performance.now();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    });

    return () => {
      stopWaitingForEntry();
      wakeRef.current = null;
      cancelAnimationFrame(rafId);
      scrollTarget.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      ro?.disconnect();
      window.removeEventListener("resize", fit);
      outer.style.height = "";
      stageOuter.style.height = "";
      stageOuter.style.position = "";
      stageOuter.style.top = "";
      stageOuter.style.left = "";
      stageOuter.style.right = "";
    };
  }, [getScrollMetrics, headerOffset, isConstrained, isMobile, scrollMode]);

  const handleTabSelect = (index: number) => {
    if (index === 0) {
      setManualTab(null);
      scrollToStoryProgress(0.66);
      return;
    }
    if (index === 1) {
      setManualTab(null);
      scrollToStoryProgress(1);
      return;
    }
    setManualTab(index);
    if (scrollProgressRef.current < 0.45) {
      scrollToStoryProgress(0.56);
    }
  };

  const activeManualInfo = TABS[manualTab ?? 2];

  // Mobile responsive view (< 768px) preserving the exact calm monochrome editorial aesthetic
  if (isMobile) {
    const currentTab = TABS[mobileTab] || TABS[0];
    return (
      <section
        key="hero-mobile"
        id="hero"
        aria-label="SIEME Landing"
        className={cn("w-full bg-white px-3.5 py-4 space-y-4", className)}
      >
        <div className="relative overflow-hidden rounded-[28px] bg-[#c5dfee]">
          <img
            src={UNSPLASH_ASSETS.sky}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover brightness-110 saturate-75"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-white/55 via-sky-50/30 to-slate-900/25"
          />

          <div className="relative z-10 px-5 pt-10 pb-8 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 h-7 rounded-full bg-white text-[11px] text-[#111111] shadow-xs">
              <span className="font-semibold">SIEME</span>
              <span className="w-3.5 h-3.5 rounded-full bg-[#0a45ff] text-white grid place-items-center">
                <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] text-[#0176d3] font-semibold">SaaS · Apps · Hardware</span>
            </div>

            <h1
              className="mt-6 text-[40px] leading-[1.05] font-semibold tracking-[-0.032em] text-[#111111]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              <span className="block">Intelligence</span>
              <span className="block">Democratized.</span>
              <span className="block text-[#0176d3]">Luxury Elevated.</span>
            </h1>

            <div className="mt-7 flex justify-center">
              <SmartLink
                to="/contact#schedule-demo"
                className="inline-grid place-items-center px-7 h-12 rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors"
              >
                Book a demo
              </SmartLink>
            </div>

            <div className="mt-8 rounded-[22px] bg-[#f8faff]/95 p-4 text-left shadow-lg border border-white/60 space-y-3">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 border border-zinc-200/80">
                  <span className="w-5 h-5 rounded-md bg-[#0a45ff] text-white grid place-items-center">
                    <Cpu className="w-3 h-3" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#111111]">SIEME Studio</span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#0176d3] font-semibold">Ecosystem</span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-white p-3 text-center border border-zinc-100">
                <div>
                  <div className="text-xl font-semibold text-[#0176d3]">12</div>
                  <div className="text-[10px] text-zinc-600">web &amp; apps</div>
                </div>
                <div>
                  <div className="text-xl font-semibold text-[#111111]">10</div>
                  <div className="text-[10px] text-zinc-600">SaaS live</div>
                </div>
                <div>
                  <div className="text-xl font-semibold text-[#0a45ff]">4</div>
                  <div className="text-[10px] text-zinc-600">hardware</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] bg-[#f8faff] border border-zinc-200 p-5 space-y-5">
          <h2
            className="text-center text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#111111]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            One ecosystem.{" "}
            <span className="text-[#0176d3]">Many possibilities.</span>
          </h2>

          <div
            role="tablist"
            aria-label="SIEME Platforms"
            className="grid grid-cols-2 gap-2 border-b border-zinc-200 pb-3"
          >
            {TABS.map((tab, idx) => {
              const active = mobileTab === idx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMobileTab(idx)}
                  className={cn(
                    "p-2.5 rounded-xl text-left transition cursor-pointer border",
                    active
                      ? "bg-[#0a45ff] text-white border-[#0a45ff] shadow-[0_8px_20px_-6px_rgba(10,69,255,0.45)]"
                      : "bg-white text-[#111111] border-zinc-200 hover:border-[#0a45ff]/40"
                  )}
                >
                  <span className="block text-xs font-semibold">{tab.label}</span>
                  <span
                    className={cn(
                      "block text-[10px] mt-0.5 truncate",
                      active ? "text-blue-100" : "text-zinc-600"
                    )}
                  >
                    {tab.sublabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            <div className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#0176d3]">
              {currentTab.eyebrow}
            </div>
            <h3
              className="text-3xl font-semibold tracking-[-0.025em] text-[#111111]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {currentTab.heading}
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600">{currentTab.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {currentTab.stackTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-zinc-200 font-mono text-[10px] text-[#111111]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0a45ff]" aria-hidden="true" />
                  {tag}
                </span>
              ))}
            </div>
            <SmartLink
              to={currentTab.ctaTo}
              className="inline-grid place-items-center h-11 px-6 rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors"
            >
              {currentTab.ctaLabel}
            </SmartLink>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            {ECOSYSTEM_TILES.map(({ name, meta, Icon }) => (
              <div key={name} className="rounded-xl bg-white border border-zinc-200/80 p-3 flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-[#0a45ff]/[0.08] text-[#0176d3] grid place-items-center shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#111111] truncate">{name}</div>
                  <div className="text-[10px] text-zinc-600 truncate">{meta}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      key="hero-desktop"
      id="hero"
      aria-label="SIEME Landing"
      ref={outerRef}
      className={cn(
        "fld",
        isConstrained && "fld-constrained",
        scrollMode === "container" ? "fld-container" : "fld-window",
        className
      )}
    >
      <style>{COMPONENT_CSS}</style>

      <div ref={stageOuterRef} className="fld-stage-outer">
        <div ref={canvasRef} className="fld-canvas">
          <section className="hero" ref={heroRef}>
            <div className="scene" ref={sceneRef}>
              <div className="sky">
                <img src={UNSPLASH_ASSETS.sky} alt="" aria-hidden="true" />
              </div>

              {/* Floating Workspace Card */}
              <div className="crm" ref={crmRef}>
                <div className="who">
                  <span className="who-mark" aria-hidden="true">
                    <Cpu className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <b>SIEME Studio</b>
                    <small>tech &amp; hardware</small>
                  </div>
                </div>

                <div className="board">
                  <em>Stack:</em>SIEME
                  <ArrowDownToLine className="w-3 h-3 text-[#141414]" aria-hidden="true" />
                </div>

                <div className="sc s1">
                  <span className="lb">Services</span>
                  <span className="ct">23</span>
                  <div className="num n1">
                    12<small>web &amp; apps</small>
                  </div>
                  <div className="num n2">
                    10<small>SaaS live</small>
                  </div>
                  <div className="num n3">
                    1<small>in beta</small>
                  </div>
                </div>

                <div className="sc s2">
                  <span className="lb">SIEME Intelligence</span>
                  <span className="ct">today</span>
                  <div className="big">1 284</div>
                  <div className="big-meta">Watch · Audio · Drive · SI</div>
                </div>

                <div className="avs" aria-hidden="true">
                  <i
                    className="av-node"
                    style={{ top: 15, backgroundImage: `url(${UNSPLASH_ASSETS.avatarOne})` }}
                  />
                  <i className="av-node" style={{ top: 53, background: "var(--sieme-accent)" }}>
                    <Sparkles className="w-3 h-3" />
                  </i>
                  <i className="av-node" style={{ top: 91, background: "#032d60" }}>
                    <Cpu className="w-3 h-3" />
                  </i>
                  <i
                    className="av-node"
                    style={{ top: 129, backgroundImage: `url(${UNSPLASH_ASSETS.avatarTwo})` }}
                  />
                </div>

                <div className="chat">
                  <div className="msg" style={{ left: 14, top: 15, width: 268 }}>
                    <div className="t">
                      Aarav <span>#sieme-os</span>
                      <MessageSquare className="w-2.5 h-2.5 ml-auto text-[#7c8596]" aria-hidden="true" />
                    </div>
                    <p>
                      <b>@sieme</b> sync web app, SaaS &amp; hardware?
                    </p>
                  </div>

                  <div className="lookup" style={{ right: 17, top: 72 }}>
                    <Loader2 ref={spinRef} className="w-2.5 h-2.5 text-[#3b82f6]" aria-hidden="true" />
                    SIEME orchestrating
                  </div>

                  <div className="found" style={{ left: 56, top: 100, width: 226 }}>
                    <p>Done ✓</p>
                    <p ref={fps1Ref}>Web, mobile app &amp; BEE SaaS deployed.</p>
                    <p ref={fps2Ref}>Watch, Audio &amp; Drive stay synced live.</p>
                  </div>
                </div>

                <div className="cur" ref={curRef} aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path
                      d="M2 1.5l11.5 6.2-5.2 1.3-2.4 4.9z"
                      fill="#0a45ff"
                      stroke="#fff"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>SIEME</span>
                </div>
              </div>

              {/* Architectural glass skyline foreground cutout */}
              <div className="skyline-fg">
                <img src={UNSPLASH_ASSETS.architectureFg} alt="" aria-hidden="true" />
              </div>
            </div>

            {showInternalNav && (
              <nav className="nav" ref={navRef} aria-label="Showcase navigation">
                <SmartLink to="/" className="logo">
                  <span ref={logoRef} className="inline-flex items-center gap-2.5">
                    <span className="tile" aria-hidden="true">
                      <Cpu className="w-4 h-4" />
                    </span>
                    <span className="wm">
                      SIEME<small>.tech</small>
                    </span>
                  </span>
                </SmartLink>

                <div className="pill">
                  <button
                    type="button"
                    className="pb on"
                    aria-label="Services and SaaS"
                    onClick={() => handleTabSelect(0)}
                  >
                    <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="pb"
                    aria-label="Smart Hardware"
                    onClick={() => handleTabSelect(1)}
                  >
                    <Watch className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="pb"
                    aria-label="Web and Apps"
                    onClick={() => handleTabSelect(2)}
                  >
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="pb"
                    aria-label="SIEME Intelligence"
                    onClick={() => handleTabSelect(3)}
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="pb soft"
                    aria-label="Account"
                    onClick={() => handleTabSelect(0)}
                  >
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <SmartLink to="/contact#schedule-demo" className="wl">
                  Book a demo
                </SmartLink>
              </nav>
            )}

            <div
              className="badge"
              ref={badgeRef}
              style={{ top: showInternalNav ? 177 : 148 }}
            >
              SIEME Ecosystem
              <span className="mk" aria-hidden="true">
                <Sparkles className="w-2.5 h-2.5" />
              </span>
              <span className="mono">Web · Apps · SaaS · Hardware</span>
            </div>

            <h1
              className="h1 serif"
              style={{ top: showInternalNav ? 239 : 210 }}
            >
              <span ref={h1Line0Ref}>Intelligence</span>
              <span ref={h1Line1Ref}>Democratized.</span>
              <span ref={h1Line2Ref} style={{ color: "#0176d3" }}>Luxury Elevated.</span>
            </h1>

            <div
              ref={ctaRef}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: showInternalNav ? 496 : 468,
                zIndex: 4,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SmartLink
                to="/contact#schedule-demo"
                className="cta"
                style={{ position: "static", margin: 0 }}
              >
                Book a demo
              </SmartLink>
            </div>

            <div className="hint" ref={hintRef} aria-hidden="true">
              <i />
            </div>

            <h2 className="h2 serif" ref={h2Ref}>
              <span ref={h2Line0Ref}>One ecosystem.</span>
              <span ref={h2Line1Ref} style={{ color: "#0176d3" }}>Many possibilities.</span>
            </h2>
          </section>

          <section className="panel" ref={panelRef}>
            <div className="tabs" ref={tabsRef} role="tablist" aria-label="SIEME Platform Capabilities">
              {TABS.map((tab, idx) => (
                <div key={tab.id} className="tab-slot">
                  <button
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={idx === 0}
                    onClick={() => handleTabSelect(idx)}
                    className={cn("tab", idx !== 0 && "off")}
                  >
                    <b>{tab.label}</b>
                    <small>{tab.sublabel}</small>
                  </button>
                  <div className="bar">
                    <i
                      ref={
                        idx === 0
                          ? bar0Ref
                          : idx === 1
                            ? bar1Ref
                            : idx === 2
                              ? bar2Ref
                              : bar3Ref
                      }
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="copy" ref={copyARef}>
              <div>
                <div className="copy-eyebrow">{TABS[0].eyebrow}</div>
                <h3 className="serif">{TABS[0].heading}</h3>
                <p className="copy-desc">{TABS[0].description}</p>
                <div className="copy-tags">
                  {TABS[0].stackTags.map((tag) => (
                    <span key={tag} className="copy-tag">
                      <span className="copy-tag-dot" aria-hidden="true" />
                      {tag}
                    </span>
                  ))}
                </div>
                <SmartLink to={TABS[0].ctaTo} className="copy-cta">
                  {TABS[0].ctaLabel}
                </SmartLink>
              </div>
              <div className="copy-specs">
                {TABS[0].specs.map((spec) => (
                  <div key={spec.label}>
                    <div className="copy-spec-label">{spec.label}</div>
                    <div className="copy-spec-value">{spec.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="copy" ref={copyBRef} style={{ opacity: 0 }}>
              <div>
                <div className="copy-eyebrow">{TABS[1].eyebrow}</div>
                <h3 className="serif">{TABS[1].heading}</h3>
                <p className="copy-desc">{TABS[1].description}</p>
                <div className="copy-tags">
                  {TABS[1].stackTags.map((tag) => (
                    <span key={tag} className="copy-tag">
                      <span className="copy-tag-dot" aria-hidden="true" />
                      {tag}
                    </span>
                  ))}
                </div>
                <SmartLink to={TABS[1].ctaTo} className="copy-cta">
                  {TABS[1].ctaLabel}
                </SmartLink>
              </div>
              <div className="copy-specs">
                {TABS[1].specs.map((spec) => (
                  <div key={spec.label}>
                    <div className="copy-spec-label">{spec.label}</div>
                    <div className="copy-spec-value">{spec.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="copy" ref={copyManualRef} style={{ opacity: 0, pointerEvents: "none" }}>
              <div>
                <div className="copy-eyebrow">{activeManualInfo.eyebrow}</div>
                <h3 className="serif">{activeManualInfo.heading}</h3>
                <p className="copy-desc">{activeManualInfo.description}</p>
                <div className="copy-tags">
                  {activeManualInfo.stackTags.map((tag) => (
                    <span key={tag} className="copy-tag">
                      <span className="copy-tag-dot" aria-hidden="true" />
                      {tag}
                    </span>
                  ))}
                </div>
                <SmartLink to={activeManualInfo.ctaTo} className="copy-cta">
                  {activeManualInfo.ctaLabel}
                </SmartLink>
              </div>
              <div className="copy-specs">
                {activeManualInfo.specs.map((spec) => (
                  <div key={spec.label}>
                    <div className="copy-spec-label">{spec.label}</div>
                    <div className="copy-spec-value">{spec.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="pic" ref={picRef}>
            <div className="rock" ref={rockRef} aria-hidden="true">
              <div className="tech-grid-layer" />
              <div className="tech-dots-layer" />
              <svg
                viewBox="0 0 680 600"
                fill="none"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  opacity: 0.16,
                  pointerEvents: "none",
                }}
              >
                <circle cx="340" cy="260" r="150" stroke="#60a5fa" strokeWidth="1" strokeDasharray="4 6" />
                <circle cx="340" cy="260" r="230" stroke="#94a3b8" strokeWidth="0.8" />
                <circle cx="340" cy="260" r="310" stroke="#60a5fa" strokeWidth="0.6" strokeDasharray="2 8" />
              </svg>
            </div>

            <div className="pic-topbar" aria-hidden="true">
              <span className="pic-badge">
                <span className="pic-badge-dot" />
                SIEME CLOUD OS
              </span>
              <span className="pic-meta">EDGE-SYNC // 12.4ms</span>
            </div>

            <div className="glass" ref={glassRef}>
              <div className="ch" aria-hidden="true">
                <span className="on">
                  <Globe className="w-3 h-3" />
                </span>
                <span>
                  <Smartphone className="w-3 h-3" />
                </span>
                <span>
                  <Layers className="w-3 h-3" />
                </span>
                <span>
                  <Database className="w-3 h-3" />
                </span>
                <span>
                  <Sparkles className="w-3 h-3" />
                </span>
              </div>

              <span
                className="gav"
                aria-hidden="true"
                style={{ backgroundImage: `url(${UNSPLASH_ASSETS.avatarThree})` }}
              />

              <div
                className="msg"
                ref={gmsgRef}
                style={{ left: 58, top: 89, width: 269, background: "#f4f6fa" }}
              >
                <div className="t">
                  Meera <span>#saas-suite</span>
                  <MessageSquare className="w-2.5 h-2.5 ml-auto text-[#7c8596]" aria-hidden="true" />
                </div>
                <p>
                  <b>@sieme</b> deploy our web app, LVORA &amp; BEE sync.
                </p>
              </div>

              <div className="lookup" ref={glookRef} style={{ right: 24, top: 145 }}>
                <Loader2 ref={spin2Ref} className="w-2.5 h-2.5 text-[#3b82f6]" aria-hidden="true" />
                Provisioning 3 cloud modules
              </div>

              <div
                className="found"
                ref={gfoundRef}
                style={{ left: 103, top: 174, width: 224, background: "#f8faff", boxShadow: "0 0 0 1px #e5edfa" }}
              >
                <p>Done ✓</p>
                <p ref={gfs1Ref}>Web portal, SPACE &amp; BEE live on cloud.</p>
                <p ref={gfs2Ref}>Pair Watch, Audio &amp; Drive next?</p>
              </div>

              <div className="glass-modules" aria-hidden="true">
                <div className="glass-mod">
                  <b><i />LVORA</b>
                  <small>11ms · Cloud</small>
                </div>
                <div className="glass-mod">
                  <b><i />SPACE</b>
                  <small>12ms · Live</small>
                </div>
                <div className="glass-mod">
                  <b><i />BEE</b>
                  <small>Synced · ERP</small>
                </div>
              </div>
            </div>

            <div className="pic-telemetry" ref={telemetryRef} aria-hidden="true">
              <div className="pic-tele-card">
                <span>API Gateway</span>
                <b>99.99% SLA</b>
              </div>
              <div className="pic-tele-card">
                <span>Encryption</span>
                <b>TLS 1.3</b>
              </div>
              <div className="pic-tele-card">
                <span>Edge Mesh</span>
                <b>Active</b>
              </div>
            </div>

            <div>
              <div className="ints">
                {ECOSYSTEM_TILES.map(({ name, meta, Icon }, i) => (
                  <div
                    key={name}
                    ref={(el) => {
                      intRefs.current[i] = el;
                    }}
                    className="int"
                    style={{ opacity: 0 }}
                  >
                    <span className="ic" aria-hidden="true">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <b>{name}</b>
                      <small>{meta}</small>
                    </div>
                  </div>
                ))}
              </div>

              <div className="wire" ref={wireRef} style={{ opacity: 0 }} />

              <div className="si-hub" ref={siHubRef} style={{ opacity: 0 }}>
                <div className="si-hub-box">
                  <span className="cl" aria-hidden="true">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <span aria-hidden="true">
                    <Cpu className="w-5 h-5" />
                  </span>
                  <span aria-hidden="true">
                    <Watch className="w-5 h-5" />
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive detail panel for Tabs 2 & 3 */}
            <div
              ref={manualRightRef}
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 40,
                opacity: 0,
                pointerEvents: "none",
                transition: "opacity 0.25s ease",
              }}
            >
              <div
                style={{
                  width: 390,
                  borderRadius: 24,
                  background: "rgba(255, 255, 255, 0.94)",
                  border: "1px solid rgba(255, 255, 255, 0.72)",
                  backdropFilter: isConstrained ? undefined : "blur(16px)",
                  padding: 20,
                  boxShadow: "0 28px 64px -20px rgba(0, 0, 0, 0.55)",
                }}
              >
                <div
                  style={{
                    height: 92,
                    borderRadius: 12,
                    overflow: "hidden",
                    marginBottom: 14,
                    padding: "14px 16px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    background:
                      manualTab === 2
                        ? "radial-gradient(80% 100% at 90% 10%, rgba(59, 130, 246, 0.28), transparent 70%), #0f172a"
                        : "radial-gradient(80% 100% at 90% 10%, rgba(217, 119, 87, 0.26), transparent 70%), #111827",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                      fontSize: 10,
                      color: "#94a3b8",
                    }}
                  >
                    <span>
                      {manualTab === 2 ? "sieme-studio // build" : "sieme-core-si // runtime"}
                    </span>
                    <span
                      style={{
                        padding: "2px 7px",
                        borderRadius: 999,
                        background: "rgba(96, 165, 250, 0.16)",
                        color: "#93c5fd",
                      }}
                    >
                      {manualTab === 2 ? "PROD · 12ms" : "INFERENCE · LIVE"}
                    </span>
                  </div>
                  <div style={{ color: "#f8fafc", fontSize: 14, fontWeight: 500 }}>
                    {manualTab === 2
                      ? "Full-Stack Web, Mobile & SaaS Pipeline"
                      : "Contextual Intelligence Across Cloud & Devices"}
                  </div>
                </div>
                {manualTab === 2 ? (
                  <div style={{ display: "grid", gap: 8 }}>
                    <div className="int" style={{ height: 56, background: "#f8fafc" }}>
                      <span className="ic" aria-hidden="true">
                        <Globe className="w-4 h-4" />
                      </span>
                      <div>
                        <b>Websites &amp; Portals</b>
                        <small>Bespoke React &amp; cloud delivery</small>
                      </div>
                    </div>
                    <div className="int" style={{ height: 56, background: "#f8fafc" }}>
                      <span className="ic" aria-hidden="true">
                        <Smartphone className="w-4 h-4" />
                      </span>
                      <div>
                        <b>Mobile &amp; Web Apps</b>
                        <small>iOS, Android &amp; Watch companion</small>
                      </div>
                    </div>
                    <div className="int" style={{ height: 56, background: "#f8fafc" }}>
                      <span className="ic" aria-hidden="true">
                        <Database className="w-4 h-4" />
                      </span>
                      <div>
                        <b>SaaS Platforms</b>
                        <small>LVORA · SPACE · BEE architecture</small>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: 8 }}>
                    <div className="msg" style={{ position: "static", background: "#f4f6fa" }}>
                      <div className="t">BEE SI</div>
                      <p>&ldquo;Which items reorder next week?&rdquo;</p>
                    </div>
                    <div className="msg" style={{ position: "static", background: "#f4f6fa" }}>
                      <div className="t">LVORA SI</div>
                      <p>&ldquo;Summarize today&rsquo;s patient consultations.&rdquo;</p>
                    </div>
                    <div className="msg" style={{ position: "static", background: "#f4f6fa" }}>
                      <div className="t">Personal SI</div>
                      <p>Synced quietly across Watch, Audio &amp; Drive.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="rockfg" ref={rockFgRef} aria-hidden="true" />
          </section>
        </div>
      </div>
    </section>
  );
}

export default FlooLandingScroll;
