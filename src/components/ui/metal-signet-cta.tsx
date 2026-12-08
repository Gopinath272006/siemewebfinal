"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useInRouterContext } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Rotate3d } from "lucide-react";
import type * as ThreeNS from "three";
import { getIsConstrainedDevice } from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

/* A closing call to action or hero showcase with the brand mark as a real
   object: extruded, bevelled metal that turns slowly on its own and can be
   turned by hand. After a swipe the speed runs out into the idle turn and
   the tilt settles.

   Swap the mark: pass any SVG with filled shapes as `symbol`, for example
   the file of your own logo. It is centred and sized to the box whatever its
   viewBox, holes stay holes. Stroked icons have no area to extrude, outline
   their strokes first (Object to Path, Outline Stroke).

   `finish` picks the metal: polished silver, bead blasted black or anodized
   in any `color`. A switch under the mark flips between that metal and
   black; with black the box turns light, because black on black vanishes.

   three.js loads with import() only when the box comes near the screen.
   Until then, and for good without WebGL, the flat mark stands in the same
   place, so nothing jumps when the canvas takes over. With reduced motion
   the mark rests and only turns while it is dragged.

   Needs: npm i three framer-motion lucide-react */

export type MetalSignetFinish = "polished" | "black" | "anodized";
export type MetalSignetTheme = "monochrome" | "sieme";
export type MetalSignetVariant = "cta" | "hero";
export type MetalSignetLayout = "card" | "fullscreen";

export type MetalSignetCtaProps = {
  /** Optional section id. */
  id?: string;
  /** Optional className for outer section. */
  className?: string;
  /** Render semantic h1 when used as a page hero, or h2 when used as a CTA. */
  as?: "h1" | "h2";
  /** Layout density tuned for a closing CTA or top-of-page Hero. */
  variant?: MetalSignetVariant;
  /** Framed rounded card or full-bleed edge-to-edge full-screen section. */
  layout?: MetalSignetLayout;
  /** Palette preset: neutral monochrome or SIEME Intelligence royal/sky-blue. */
  theme?: MetalSignetTheme;
  /** Show or hide the finish switcher and drag hint below the 3D mark. */
  showControls?: boolean;
  /** Optional custom background layers rendered behind content in fullscreen/card mode. */
  backdrop?: ReactNode;
  /** SVG markup with filled shapes. */
  symbol?: string;
  finish?: MetalSignetFinish;
  /** Optional explicit list of selectable finishes for the switcher. */
  finishes?: MetalSignetFinish[];
  /** Tint of the anodized finish. */
  color?: string;
  /** Thickness relative to the mark's width, 0.02 to 0.2. */
  depth?: number;
  tone?: "dark" | "light";
  /** Accessible name of the mark. */
  label?: string;
  kicker?: string;
  headline?: string;
  accent?: string;
  body?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  facts?: string[];
};

// A four pointed star with drawn in sides: the long concave faces carry the
// reflections, the points catch the light as it turns.
const DEFAULT_SYMBOL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><path d="M80 0C86 52 108 74 160 80C108 86 86 108 80 160C74 108 52 86 0 80C52 74 74 52 80 0Z"/></svg>`;

const EASE = [0.22, 1, 0.36, 1] as const;

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
)}")`;

// Rest pose: turned a little away and tipped back, so the bevels catch light
// from the first frame on.
const REST_TILT = -0.16;
const REST_TURN = -0.55;
// About one turn in 24 s.
const IDLE_SPEED = 0.26;
const DRAG_GAIN = 0.01;
const MAX_TILT = 1.1;

const LOOK_NAME: Record<MetalSignetFinish, string> = {
  polished: "Chrome",
  black: "Black",
  anodized: "Anodized",
};

// Small metal chips for the switch. Empty means: use the anodized colour.
const SWATCH: Record<MetalSignetFinish, string> = {
  polished: "linear-gradient(135deg, #f7f8f9 0%, #9da2a8 48%, #eceef0 62%, #6f747a 100%)",
  black: "linear-gradient(135deg, #5a5d62 0%, #2a2c30 55%, #121315 100%)",
  anodized: "",
};

const FLAT_COLOR: Record<MetalSignetTheme, Record<MetalSignetFinish, string>> = {
  monochrome: {
    polished: "#a9aaac",
    black: "#303033",
    anodized: "",
  },
  sieme: {
    polished: "#64748b",
    black: "#181c24",
    anodized: "",
  },
};

type PaletteTokens = {
  outerBg: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  ink: string;
  kicker: string;
  accent: string;
  body: string;
  facts: string;
  primaryBg: string;
  primaryText: string;
  secondaryText: string;
  switchTrackBg: string;
  switchTrackBorder: string;
  switchActiveBg: string;
  switchActiveBorder: string;
  switchActiveShadow: string;
  switchInactiveText: string;
  hintText: string;
  spotlight: string;
  grainOpacity: number;
  grainBlend: "screen" | "multiply";
};

function getPalette(theme: MetalSignetTheme, dark: boolean, isFullscreen: boolean): PaletteTokens {
  if (theme === "sieme") {
    if (dark) {
      return {
        outerBg: isFullscreen ? "bg-[#031d52]" : "bg-gradient-to-b from-[#eaf4ff] via-[#d9ecff] to-[#cfe5fe]",
        cardBg: "#031d52",
        cardBorder: isFullscreen ? "none" : "1px solid rgba(125, 211, 252, 0.2)",
        cardShadow: isFullscreen ? "none" : "0 28px 70px -24px rgba(3, 45, 96, 0.55)",
        ink: "#ffffff",
        kicker: "#7dd3fc",
        accent: "#7dd3fc",
        body: "rgba(224, 242, 254, 0.88)",
        facts: "rgba(186, 230, 253, 0.8)",
        primaryBg: "#ffffff",
        primaryText: "#032d60",
        secondaryText: "#e0f2fe",
        switchTrackBg: "rgba(255, 255, 255, 0.08)",
        switchTrackBorder: "1px solid rgba(186, 230, 253, 0.16)",
        switchActiveBg: "rgba(1, 118, 211, 0.48)",
        switchActiveBorder: "1px solid rgba(125, 211, 252, 0.38)",
        switchActiveShadow: "0 4px 14px -4px rgba(1, 118, 211, 0.5)",
        switchInactiveText: "rgba(224, 242, 254, 0.78)",
        hintText: "rgba(186, 230, 253, 0.78)",
        spotlight:
          "radial-gradient(58% 72% at 78% 42%, rgba(1, 118, 211, 0.44), transparent 72%), radial-gradient(46% 56% at 14% 88%, rgba(1, 85, 184, 0.28), transparent 70%)",
        grainOpacity: 0.14,
        grainBlend: "screen",
      };
    }

    return {
      outerBg: isFullscreen ? "bg-white" : "bg-gradient-to-b from-[#eaf4ff] via-[#d9ecff] to-[#cfe5fe]",
      cardBg: isFullscreen ? "#ffffff" : "#f2f8ff",
      cardBorder: isFullscreen ? "none" : "1px solid rgba(1, 118, 211, 0.18)",
      cardShadow: isFullscreen ? "none" : "0 24px 60px -20px rgba(3, 45, 96, 0.18)",
      ink: "#032d60",
      kicker: "#0169d4",
      accent: "#0176d3",
      body: "#1e3a5f",
      facts: "rgba(3, 45, 96, 0.74)",
      primaryBg: "#032d60",
      primaryText: "#ffffff",
      secondaryText: "#032d60",
      switchTrackBg: "rgba(1, 118, 211, 0.06)",
      switchTrackBorder: "1px solid rgba(3, 45, 96, 0.1)",
      switchActiveBg: "#ffffff",
      switchActiveBorder: "1px solid rgba(1, 118, 211, 0.2)",
      switchActiveShadow: "0 3px 10px -2px rgba(3, 45, 96, 0.14)",
      switchInactiveText: "rgba(3, 45, 96, 0.7)",
      hintText: "rgba(3, 45, 96, 0.66)",
      spotlight: isFullscreen
        ? "none"
        : "radial-gradient(58% 72% at 78% 42%, rgba(255, 255, 255, 0.92), transparent 72%), radial-gradient(44% 56% at 14% 88%, rgba(183, 218, 255, 0.55), transparent 70%)",
      grainOpacity: isFullscreen ? 0 : 0.08,
      grainBlend: "multiply",
    };
  }

  if (dark) {
    return {
      outerBg: isFullscreen ? "bg-[#040a26]" : "bg-[#f2f2f4]",
      cardBg: isFullscreen ? "#040a26" : "#0c0c0e",
      cardBorder: isFullscreen ? "none" : "1px solid rgba(255, 255, 255, 0.06)",
      cardShadow: "none",
      ink: isFullscreen ? "#ffffff" : "#f4f4f2",
      kicker: isFullscreen ? "rgba(255, 255, 255, 0.88)" : "rgba(244, 244, 242, 0.72)",
      accent: isFullscreen ? "#ffffff" : "#a8adb5",
      body: isFullscreen ? "rgba(255, 255, 255, 0.86)" : "rgba(244, 244, 242, 0.76)",
      facts: isFullscreen ? "rgba(255, 255, 255, 0.82)" : "rgba(244, 244, 242, 0.68)",
      primaryBg: isFullscreen ? "#ffffff" : "#f4f4f2",
      primaryText: isFullscreen ? "#040a26" : "#111113",
      secondaryText: isFullscreen ? "#ffffff" : "#f4f4f2",
      switchTrackBg: "rgba(255, 255, 255, 0.06)",
      switchTrackBorder: "1px solid transparent",
      switchActiveBg: "rgba(255, 255, 255, 0.1)",
      switchActiveBorder: "1px solid transparent",
      switchActiveShadow: "none",
      switchInactiveText: "rgba(244, 244, 242, 0.7)",
      hintText: "rgba(244, 244, 242, 0.66)",
      spotlight: isFullscreen ? "none" : "radial-gradient(55% 70% at 78% 40%, rgba(255,255,255,0.07), transparent 70%)",
      grainOpacity: isFullscreen ? 0 : 0.2,
      grainBlend: "screen",
    };
  }

  return {
    outerBg: isFullscreen ? "bg-white" : "bg-[#f2f2f4]",
    cardBg: isFullscreen ? "#ffffff" : "#e6e6e3",
    cardBorder: isFullscreen ? "none" : "1px solid rgba(17, 17, 19, 0.08)",
    cardShadow: "none",
    ink: "#111111",
    kicker: "#52525b",
    accent: "#111111",
    body: "#52525b",
    facts: "#52525b",
    primaryBg: "#111111",
    primaryText: "#ffffff",
    secondaryText: "#111111",
    switchTrackBg: "rgba(17, 17, 19, 0.06)",
    switchTrackBorder: "1px solid transparent",
    switchActiveBg: "#ffffff",
    switchActiveBorder: "1px solid transparent",
    switchActiveShadow: "none",
    switchInactiveText: "rgba(17, 17, 19, 0.68)",
    hintText: "rgba(17, 17, 19, 0.66)",
    spotlight: isFullscreen
      ? "none"
      : "radial-gradient(55% 70% at 78% 40%, rgba(255,255,255,0.55), transparent 70%)",
    grainOpacity: isFullscreen ? 0 : 0.12,
    grainBlend: "multiply",
  };
}

function ActionLink({
  href,
  className,
  style,
  children,
}: {
  href: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const inRouter = useInRouterContext();
  const isInternalRoute = inRouter && href.startsWith("/");
  if (isInternalRoute) {
    return (
      <Link to={href} className={className} style={style}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} style={style}>
      {children}
    </a>
  );
}

export function MetalSignetCta({
  id,
  className,
  as = "h2",
  variant = "cta",
  layout = "card",
  theme = "monochrome",
  showControls = true,
  backdrop,
  symbol = DEFAULT_SYMBOL,
  finish = "polished",
  finishes,
  color = "#c2577a",
  depth = 0.07,
  tone = "dark",
  label = "SIEME Intelligence mark",
  kicker = "SIEME · Intelligence",
  headline = "Intelligence,",
  accent = "Made Personal.",
  body = "SIEME Intelligence connects your hardware and enterprise platforms into one seamless experience.",
  primary = { label: "Schedule demo", href: "/contact#schedule-demo" },
  secondary = { label: "Explore ecosystem", href: "/business-solutions" },
  facts = ["LVORA · SPACE · BEE", "Watch · Audio · Drive", "Enterprise Reliability"],
}: MetalSignetCtaProps) {
  const reduce = !!useReducedMotion();
  const pillId = useId();
  // The switch under the mark: the chosen metal and black. Black on a dark
  // box would vanish, so with black the box turns light.
  const [look, setLook] = useState<MetalSignetFinish>(finish);
  const looks: MetalSignetFinish[] =
    finishes && finishes.length > 0
      ? finishes
      : finish === "black"
        ? ["polished", "black"]
        : [finish, "black"];
  const isFullscreen = layout === "fullscreen";
  const dark = look === "black" ? false : tone === "dark";
  const palette = getPalette(theme, dark, isFullscreen);
  const isHero = variant === "hero" || isFullscreen;
  const HeadingTag = as === "h1" ? motion.h1 : motion.h2;

  // Same props in every render, only the values change: dropping them once
  // the motion setting arrives would leave the server's opacity 0 behind.
  const canObserveInView = typeof IntersectionObserver !== "undefined";
  const reveal = (i: number) =>
    isHero || !canObserveInView
      ? {
          initial: reduce ? (false as const) : { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: reduce ? { duration: 0 } : { duration: 0.8, ease: EASE, delay: 0.08 * i },
        }
      : {
          initial: reduce ? (false as const) : { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: reduce ? { duration: 0 } : { duration: 0.8, ease: EASE, delay: 0.08 * i },
        };

  return (
    <section
      id={id}
      className={cn(
        "font-body relative overflow-hidden",
        palette.outerBg,
        isFullscreen
          ? "min-h-[calc(100svh-4rem)] w-full flex items-center px-5 pt-8 pb-16 sm:px-8 sm:pt-12 sm:pb-20 md:px-12 md:pt-14 md:pb-20 lg:px-16"
          : isHero
            ? "px-3 pt-4 pb-8 sm:px-6 sm:pt-6 sm:pb-12 md:pt-8 md:pb-14 lg:px-10"
            : "px-3 py-16 sm:px-6 md:py-24",
        className,
      )}
      style={isFullscreen ? { backgroundColor: palette.cardBg, color: palette.ink } : undefined}
    >
      {backdrop}
      <style>{`
        .msc-roll { display: inline-flex; overflow: hidden; }
        .msc-roll > span { position: relative; display: inline-block; white-space: pre; transition: transform 520ms cubic-bezier(0.22,1,0.36,1); transition-delay: calc(var(--i) * 18ms); }
        .msc-roll > span::after { content: attr(data-c); position: absolute; left: 0; top: 100%; }
        .msc-primary:hover .msc-roll > span, .msc-primary:focus-visible .msc-roll > span { transform: translateY(-100%); }
        .msc-secondary .msc-arrow { transition: transform 420ms cubic-bezier(0.22,1,0.36,1); }
        .msc-secondary:hover .msc-arrow, .msc-secondary:focus-visible .msc-arrow { transform: translate(3px,-3px); }
        .msc-secondary .msc-line { transform: scaleX(0.35); transform-origin: left; transition: transform 520ms cubic-bezier(0.22,1,0.36,1), opacity 300ms; opacity: 0.55; }
        .msc-secondary:hover .msc-line, .msc-secondary:focus-visible .msc-line { transform: scaleX(1); opacity: 1; }
        .msc-flat svg { width: 100%; height: 100%; display: block; }
        .msc-tone { transition: color 700ms cubic-bezier(0.22,1,0.36,1), background-color 700ms cubic-bezier(0.22,1,0.36,1), border-color 700ms cubic-bezier(0.22,1,0.36,1); }
        .msc-look { position: relative; display: inline-flex; align-items: center; gap: 8px; padding: 7px 12px 7px 8px; border-radius: 7px; font-size: 12.5px; transition: color 300ms; cursor: pointer; }
        .msc-look:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
        .msc-flat svg * { fill: currentColor; stroke: none; }
        @media (prefers-reduced-motion: reduce) {
          .msc-roll > span, .msc-secondary .msc-arrow, .msc-secondary .msc-line, .msc-tone { transition: none; }
        }
      `}</style>

      <div
        className={cn(
          "msc-tone relative mx-auto w-full",
          isFullscreen
            ? "max-w-[1320px]"
            : cn(
                "overflow-hidden",
                theme === "sieme"
                  ? "max-w-[1220px] rounded-[22px] sm:rounded-[26px] lg:rounded-[30px]"
                  : "max-w-[1240px] rounded-[16px] md:rounded-[20px]",
              ),
        )}
        style={
          isFullscreen
            ? { color: palette.ink }
            : {
                backgroundColor: palette.cardBg,
                border: palette.cardBorder,
                boxShadow: palette.cardShadow,
                color: palette.ink,
              }
        }
      >
        {!isFullscreen && palette.grainOpacity > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 md:[background-size:110px_110px]"
            style={{
              backgroundImage: GRAIN,
              opacity: palette.grainOpacity,
              mixBlendMode: palette.grainBlend,
            }}
          />
        )}
        {!isFullscreen && palette.spotlight !== "none" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{ background: palette.spotlight }}
          />
        )}

        <div
          className={cn(
            "relative grid items-center",
            isFullscreen
              ? "gap-8 py-2 sm:gap-10 md:grid-cols-[1.08fr_0.92fr] md:gap-10 lg:gap-14"
              : isHero
                ? "gap-6 px-5 py-7 sm:gap-8 sm:px-10 sm:py-12 md:grid-cols-[1.1fr_0.9fr] md:gap-8 md:px-12 md:py-16 lg:px-16 lg:py-20"
                : "gap-10 px-6 py-14 sm:px-10 md:grid-cols-[1.08fr_0.92fr] md:gap-6 md:px-16 md:py-24 lg:px-20",
          )}
        >
          <div className="order-2 md:order-1">
            {isFullscreen && theme === "monochrome" ? (
              <motion.div
                {...reveal(0)}
                className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] msc-tone"
                style={{ color: palette.kicker }}
              >
                <span
                  className="mt-[0.42em] h-1.5 w-1.5 shrink-0 self-start rounded-full"
                  style={{ backgroundColor: palette.ink }}
                  aria-hidden="true"
                />
                <span>{kicker}</span>
              </motion.div>
            ) : (
              <motion.p
                {...reveal(0)}
                className="text-xs sm:text-[13px] font-medium tracking-[0.02em] msc-tone"
                style={{ color: palette.kicker }}
              >
                {kicker}
              </motion.p>
            )}
            <HeadingTag
              {...reveal(1)}
              className={cn(
                "font-display",
                isFullscreen && theme === "monochrome"
                  ? "mt-3 sm:mt-4 max-w-[18ch] text-4xl sm:text-5xl lg:text-[3.5rem] xl:text-[3.75rem] font-semibold leading-[1.06] tracking-[-0.035em]"
                  : theme === "sieme"
                    ? isFullscreen
                      ? "mt-3 sm:mt-4 max-w-[19ch] text-[2.2rem] font-bold leading-[1.04] tracking-[-0.032em] sm:text-5xl lg:text-[3.75rem] xl:text-[4.25rem]"
                      : "mt-3 sm:mt-4 max-w-[20ch] text-[2rem] font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl lg:text-[3.5rem] xl:text-[3.75rem]"
                    : "mt-5 max-w-[13ch] text-[2.6rem] font-medium leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-[4.5rem]",
              )}
              style={
                theme === "sieme" || (isFullscreen && theme === "monochrome")
                  ? { fontFamily: "var(--font-sans)" }
                  : undefined
              }
            >
              {headline}{" "}
              <span
                className={cn("msc-tone", isHero && "block mt-0.5")}
                style={{ color: palette.accent }}
              >
                {accent}
              </span>
            </HeadingTag>
            <motion.p
              {...reveal(2)}
              className={cn(
                "max-w-[44ch] leading-relaxed msc-tone",
                isHero ? "mt-3.5 sm:mt-5 text-sm sm:text-base" : "mt-6 text-base md:text-[17px]",
              )}
              style={{ color: palette.body }}
            >
              {body}
            </motion.p>

            <motion.div
              {...reveal(3)}
              className={cn("flex flex-wrap items-center gap-x-6 gap-y-4 sm:gap-x-7", isHero ? "mt-5 sm:mt-8" : "mt-9")}
            >
              <ActionLink
                href={primary.href}
                className={cn(
                  "msc-primary msc-tone inline-flex items-center px-5 py-3 text-[13.5px] sm:text-[14px] font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2",
                  theme === "sieme" || isFullscreen ? "rounded-full shadow-sm" : "rounded-[8px]",
                )}
                style={{
                  backgroundColor: palette.primaryBg,
                  color: palette.primaryText,
                  outlineColor: palette.ink,
                }}
              >
                <span className="sr-only">{primary.label}</span>
                <span className="msc-roll" aria-hidden="true">
                  {Array.from(primary.label).map((c, i) => (
                    <span key={i} data-c={c} style={{ "--i": i } as CSSProperties}>
                      {c}
                    </span>
                  ))}
                </span>
              </ActionLink>
              <ActionLink
                href={secondary.href}
                className="msc-secondary msc-tone relative inline-flex items-center gap-1.5 pb-1 text-[13.5px] sm:text-[14px] font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{
                  color: palette.secondaryText,
                  outlineColor: palette.ink,
                }}
              >
                {secondary.label}
                <ArrowUpRight className="msc-arrow h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="msc-line absolute inset-x-0 bottom-0 h-px bg-current"
                />
              </ActionLink>
            </motion.div>

            {facts.length > 0 && (
              <motion.ul
                {...reveal(4)}
                className={cn(
                  "flex flex-wrap gap-x-5 gap-y-2 text-[12px] sm:text-[13px] msc-tone",
                  isHero ? "mt-6 sm:mt-9" : "mt-12",
                )}
                style={{ color: palette.facts }}
              >
                {facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </motion.ul>
            )}
          </div>

          <div className="order-1 relative flex flex-col items-center md:order-2">
            {isFullscreen && !dark && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 sm:-inset-10 rounded-full"
                style={{
                  background:
                    theme === "monochrome"
                      ? "radial-gradient(closest-side, rgba(24, 24, 27, 0.045) 0%, rgba(24, 24, 27, 0.015) 55%, transparent 100%)"
                      : "radial-gradient(closest-side, rgba(207, 229, 254, 0.55) 0%, rgba(234, 244, 255, 0.25) 55%, transparent 100%)",
                }}
              />
            )}
            <TurningSignet
              key={`${symbol}|${color}|${depth}|${reduce ? "1" : "0"}|${!dark ? "L" : "D"}|${theme}`}
              symbol={symbol}
              finish={look}
              theme={theme}
              color={color}
              depth={depth}
              label={label}
              reduce={reduce}
              variant={variant}
              layout={layout}
              lightBackdrop={!dark}
              neutralStudio={theme === "monochrome"}
            />
            {isFullscreen && !dark && (
              <div
                aria-hidden="true"
                className="pointer-events-none -mt-3 mb-1 h-4 w-32 sm:w-44 md:w-52 rounded-full opacity-70"
                style={{
                  background:
                    theme === "monochrome"
                      ? "radial-gradient(closest-side, rgba(17, 17, 17, 0.14), rgba(17, 17, 17, 0.04) 55%, transparent 100%)"
                      : "radial-gradient(closest-side, rgba(3, 45, 96, 0.14), rgba(3, 45, 96, 0.04) 55%, transparent 100%)",
                }}
              />
            )}
            {showControls && (
              <>
                <div
                  role="radiogroup"
                  aria-label="Finish"
                  className="msc-tone mt-4 inline-flex gap-1 rounded-[9px] p-1 md:mt-6"
                  style={{
                    backgroundColor: palette.switchTrackBg,
                    border: palette.switchTrackBorder,
                  }}
                >
                  {looks.map((f) => {
                    const on = look === f;
                    return (
                      <button
                        key={f}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setLook(f)}
                        className="msc-look"
                        style={{
                          color: on ? palette.ink : palette.switchInactiveText,
                        }}
                      >
                        {on && (
                          <motion.span
                            layoutId={`msc-look-pill-${pillId}`}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-[7px]"
                            style={{
                              backgroundColor: palette.switchActiveBg,
                              border: palette.switchActiveBorder,
                              boxShadow: palette.switchActiveShadow,
                            }}
                            transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE }}
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className="relative h-3.5 w-3.5 rounded-full"
                          style={{ background: SWATCH[f] === "" ? color : SWATCH[f] }}
                        />
                        <span className="relative font-medium">{LOOK_NAME[f]}</span>
                      </button>
                    );
                  })}
                </div>
                <p
                  className="msc-tone mt-2.5 inline-flex items-center gap-1.5 text-[12px]"
                  style={{ color: palette.hintText }}
                >
                  <Rotate3d className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  Drag to turn
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function TurningSignet({
  symbol,
  finish,
  theme,
  color,
  depth,
  label,
  reduce,
  variant,
  layout,
  lightBackdrop,
  neutralStudio,
}: {
  symbol: string;
  finish: MetalSignetFinish;
  theme: MetalSignetTheme;
  color: string;
  depth: number;
  label: string;
  reduce: boolean;
  variant: MetalSignetVariant;
  layout: MetalSignetLayout;
  lightBackdrop: boolean;
  neutralStudio: boolean;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const sceneRef = useRef<Scene | null>(null);
  const finishRef = useRef(finish);

  useEffect(() => {
    finishRef.current = finish;
    sceneRef.current?.setFinish(finish);
  }, [finish]);

  useEffect(() => {
    const box = boxRef.current;
    const stage = stageRef.current;
    if (!box || !stage) return;
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }

    let cancelled = false;
    let idleHandle: number | null = null;
    let rafHandle: number | null = null;
    const constrained = getIsConstrainedDevice();

    const hasWebGL = () => {
      try {
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2");
        if (!gl) return false;
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return true;
      } catch {
        return false;
      }
    };

    const start = async () => {
      if (cancelled || !hasWebGL()) return;
      const [THREE, { SVGLoader }, { toCreasedNormals }] = await Promise.all([
        import("three"),
        import("three/addons/loaders/SVGLoader.js"),
        import("three/addons/utils/BufferGeometryUtils.js"),
      ]);
      if (cancelled) return;
      try {
        sceneRef.current = buildScene(THREE, SVGLoader, toCreasedNormals, box, stage, {
          symbol,
          finish: finishRef.current,
          color,
          depth: Math.max(0.02, Math.min(0.2, depth)),
          reduce,
          constrained,
          lightBackdrop,
          neutralStudio,
          onReady: () => {
            if (!cancelled) setReady(true);
          },
        });
      } catch (error) {
        console.warn("MetalSignetCta: could not build the mark", error);
      }
    };

    const scheduleStart = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === "function") {
        idleHandle = win.requestIdleCallback(() => void start(), { timeout: 200 });
      } else {
        rafHandle = requestAnimationFrame(() => void start());
      }
    };

    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        scheduleStart();
      },
      { rootMargin: "250px 0px" },
    );
    near.observe(box);

    return () => {
      cancelled = true;
      near.disconnect();
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleHandle !== null && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleHandle);
      }
      if (rafHandle !== null) {
        cancelAnimationFrame(rafHandle);
      }
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [symbol, color, depth, reduce, lightBackdrop, neutralStudio]);

  const flatFallbackColor = FLAT_COLOR[theme][finish] || color;

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={label}
      className={cn(
        "relative aspect-square select-none",
        layout === "fullscreen"
          ? "w-[min(54vw,200px)] sm:w-[min(42vw,260px)] md:w-[min(35vw,340px)] lg:w-[min(33vw,420px)] xl:w-[440px]"
          : variant === "hero"
            ? "w-[min(48vw,185px)] sm:w-[min(42vw,240px)] md:w-[min(32vw,310px)] lg:w-[min(30vw,360px)]"
            : "w-[min(62vw,240px)] md:w-[min(34vw,380px)]",
      )}
    >
      <div
        aria-hidden="true"
        className="msc-flat absolute inset-[12.5%] transition-opacity duration-500 motion-reduce:transition-none"
        style={{ color: flatFallbackColor, opacity: ready ? 0 : 1 }}
        dangerouslySetInnerHTML={{ __html: symbol }}
      />
      <div
        ref={stageRef}
        className="absolute inset-0 cursor-grab transition-opacity duration-500 active:cursor-grabbing motion-reduce:transition-none"
        style={{ opacity: ready ? 1 : 0, touchAction: "pan-y" }}
      />
    </div>
  );
}

type SVGLoaderClass = typeof import("three/addons/loaders/SVGLoader.js").SVGLoader;
type CreaseFn = typeof import("three/addons/utils/BufferGeometryUtils.js").toCreasedNormals;

type Scene = { dispose: () => void; setFinish: (f: MetalSignetFinish) => void };

function buildScene(
  THREE: typeof ThreeNS,
  SVGLoader: SVGLoaderClass,
  toCreasedNormals: CreaseFn,
  box: HTMLDivElement,
  stage: HTMLDivElement,
  opts: {
    symbol: string;
    finish: MetalSignetFinish;
    color: string;
    depth: number;
    reduce: boolean;
    constrained: boolean;
    lightBackdrop: boolean;
    neutralStudio: boolean;
    onReady: () => void;
  },
): Scene {
  const { constrained } = opts;
  // Parse first: a mark without shapes leaves the flat stand-in in place.
  const parsed = new SVGLoader().parse(opts.symbol);
  const filled = parsed.paths.filter((p) => {
    const style = p.userData?.style as { fill?: string } | undefined;
    return style?.fill !== "none";
  });
  const shapes = (filled.length ? filled : parsed.paths).flatMap((p) => SVGLoader.createShapes(p));
  if (!shapes.length) throw new Error("no filled shapes in symbol");

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: !constrained,
    powerPreference: constrained ? "low-power" : "default",
  });
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, constrained ? 1.25 : 1.75),
  );
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  canvas.style.touchAction = "pan-y";
  stage.append(canvas);

  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item);
    return item;
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  // The mark is 2.9 units across and fills about three quarters of the
  // square, which leaves room for the corners when it is tipped by hand.
  camera.position.set(0, 0, 6.3);

  // Polished metal shows nothing but its surroundings, so it gets a small
  // photo studio to reflect: soft boxes of unequal size with feathered edges.
  const env = keep(
    makeStudio(THREE, renderer, opts.lightBackdrop, opts.neutralStudio, constrained),
  );
  scene.environment = env.texture;

  // Black and anodized need some direct light for their bevels and walls.
  const lights = new THREE.Group();
  scene.add(lights);
  const addLight = (c: number, intensity: number, x: number, y: number, z: number) => {
    const l = new THREE.DirectionalLight(c, intensity);
    l.position.set(x, y, z);
    lights.add(l);
  };
  addLight(0xfffaf5, 2.4, -3.5, 4.5, 3);
  addLight(0xe6efff, 1.65, 4, 1.2, -1.8);
  addLight(0xffffff, 0.62, -1, -3, 2);
  addLight(0xffffff, 0.9, -3, 2, -3);

  // Surface maps. At this size 256 to 512 px already resolve below a pixel.
  let seed = 9821;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
  const anisotropy = Math.min(constrained ? 2 : 4, renderer.capabilities.getMaxAnisotropy());
  const toTexture = (c: HTMLCanvasElement, srgb = false) => {
    const t = keep(new THREE.CanvasTexture(c));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = anisotropy;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  // Fine directional grain, like long machining marks.
  const streakMap = (size: number, fn: (row: number, streak: number, noise: number) => number) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      const row = rnd() - 0.5;
      let streak = row;
      for (let x = 0; x < size; x++) {
        streak = 0.987 * streak + 0.013 * (rnd() - 0.5);
        const v = Math.max(0, Math.min(255, fn(row, streak, rnd() - 0.5)));
        const i = (y * size + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return toTexture(c);
  };
  // Irregular micro pits for the bead blasted black: relief and a faint
  // albedo change, not glitter.
  const beadMaps = (size: number) => {
    const k = size / 1024;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (rnd() - 0.5) * 42;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const dots = Math.round(23500 * k * k);
    for (let i = 0; i < dots; i++) {
      const x = rnd() * size;
      const y = rnd() * size;
      const r = Math.max(0.5, (0.55 + Math.pow(rnd(), 1.7) * 2.15) * k);
      const v = Math.floor(30 + rnd() * 195);
      ctx.fillStyle = `rgba(${v},${v},${v},${0.28 + rnd() * 0.54})`;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.68 + rnd() * 0.55), rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const albedo = document.createElement("canvas");
    albedo.width = albedo.height = size;
    const actx = albedo.getContext("2d")!;
    const a = actx.createImageData(size, size);
    const h = ctx.getImageData(0, 0, size, size).data;
    for (let i = 0; i < a.data.length; i += 4) {
      const v = Math.max(153, Math.min(255, 219 + (h[i] - 128) * 0.65));
      a.data[i] = a.data[i + 1] = a.data[i + 2] = v;
      a.data[i + 3] = 255;
    }
    actx.putImageData(a, 0, 0);
    return { height: toTexture(c), albedo: toTexture(albedo, true) };
  };

  const physical = (p: ThreeNS.MeshPhysicalMaterialParameters) =>
    keep(new THREE.MeshPhysicalMaterial(p));

  // Lazily create textures and physical materials per finish so pages without a
  // switcher (like /intelligence) never build unused procedural canvas maps.
  const streakSize = constrained ? 128 : 256;
  const beadSize = constrained ? 256 : 512;
  let microTex: ThreeNS.CanvasTexture | null = null;
  let roughTex: ThreeNS.CanvasTexture | null = null;
  let beadCache: { height: ThreeNS.CanvasTexture; albedo: ThreeNS.CanvasTexture } | null = null;
  const getStreakMaps = () => {
    if (!microTex) microTex = streakMap(streakSize, (r, s, n) => 128 + 2 * r + 2 * s + 14 * n);
    if (!roughTex) roughTex = streakMap(streakSize, (r, s, n) => 235 + 3 * r + 3 * s + 11 * n);
    return { micro: microTex, rough: roughTex };
  };
  const getBeadMaps = () => {
    if (!beadCache) beadCache = beadMaps(beadSize);
    return beadCache;
  };
  const tint = new THREE.Color(opts.color);
  const finishCache: Partial<Record<MetalSignetFinish, ThreeNS.Material[]>> = {};
  const getFinishMaterial = (f: MetalSignetFinish): ThreeNS.Material[] => {
    const cached = finishCache[f];
    if (cached) return cached;
    if (f === "black") {
      const bead = getBeadMaps();
      finishCache.black = [
        physical({
          color: 0x303236,
          map: bead.albedo,
          metalness: 0.38,
          roughness: 0.57,
          bumpMap: bead.height,
          bumpScale: 0.009,
          envMapIntensity: 1.05,
          specularIntensity: 0.78,
        }),
        physical({
          color: 0x45484d,
          map: bead.albedo,
          metalness: 0.45,
          roughness: 0.48,
          bumpMap: bead.height,
          bumpScale: 0.008,
          envMapIntensity: 1.12,
          specularIntensity: 0.85,
        }),
      ];
      return finishCache.black;
    }
    const { micro, rough } = getStreakMaps();
    if (f === "anodized") {
      finishCache.anodized = [
        physical({
          color: tint,
          metalness: 1,
          roughness: 0.3,
          roughnessMap: rough,
          bumpMap: micro,
          bumpScale: 0.0003,
          envMapIntensity: 1.15,
        }),
        physical({
          color: tint.clone().lerp(new THREE.Color(0xffffff), 0.12),
          metalness: 1,
          roughness: 0.26,
          roughnessMap: rough,
          bumpMap: micro,
          bumpScale: 0.0003,
          envMapIntensity: 1.2,
        }),
      ];
      return finishCache.anodized;
    }
    finishCache.polished = [
      physical({
        color: opts.lightBackdrop ? 0xe4e9f0 : 0xf2f3f4,
        metalness: 1,
        roughness: opts.lightBackdrop ? 0.13 : 0.115,
        roughnessMap: rough,
        bumpMap: micro,
        bumpScale: 0.0002,
        envMapIntensity: opts.lightBackdrop ? 1.15 : 1.06,
      }),
      physical({
        color: opts.lightBackdrop ? 0xcad3df : 0xe9ebed,
        metalness: 1,
        roughness: opts.lightBackdrop ? 0.155 : 0.14,
        roughnessMap: rough,
        bumpMap: micro,
        bumpScale: 0.00022,
        envMapIntensity: opts.lightBackdrop ? 1.2 : 1.08,
      }),
    ];
    return finishCache.polished;
  };

  // Measure the mark in its own units, whatever the viewBox, then extrude
  // with depth and bevel in proportion to its size.
  const bounds = new THREE.Box2();
  for (const shape of shapes) {
    for (const p of shape.getPoints(8)) bounds.expandByPoint(p);
  }
  const size = Math.max(bounds.max.x - bounds.min.x, bounds.max.y - bounds.min.y) || 1;
  const cx = (bounds.min.x + bounds.max.x) / 2;
  const cy = (bounds.min.y + bounds.max.y) / 2;
  const thickness = size * opts.depth;
  const bevel = size * 0.0045;
  const unit = 2.9 / size;

  const model = new THREE.Group();
  scene.add(model);
  const meshes: ThreeNS.Mesh[] = [];
  for (const shape of shapes) {
    // Fine curve steps, then normals that stay smooth along a curved wall
    // and break only at real edges. Flat normals per step showed every
    // segment of a curve as a visible stripe of light.
    const geo = keep(
      toCreasedNormals(
        new THREE.ExtrudeGeometry(shape, {
          depth: thickness,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel * 0.88,
          bevelSegments: constrained ? 4 : 7,
          curveSegments: constrained ? 40 : 64,
          steps: 1,
        }),
        Math.PI / 5,
      ),
    );
    geo.translate(-cx, -cy, -thickness / 2);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / size, uv.getY(i) / size);
    uv.needsUpdate = true;
    geo.scale(unit, unit, unit);
    // SVG y points down.
    geo.rotateX(Math.PI);
    const mesh = new THREE.Mesh(geo, getFinishMaterial(opts.finish));
    meshes.push(mesh);
    model.add(mesh);
  }

  // ---- Motion -------------------------------------------------------------
  const idleSpeed = opts.reduce ? 0 : IDLE_SPEED;
  let tilt = REST_TILT;
  let turn = REST_TURN;
  let targetTilt = tilt;
  let targetTurn = turn;
  let speed = idleSpeed;
  let dragging = false;
  let dragSpeed = 0;
  let lastX = 0;
  let lastY = 0;
  let lastMoveAt = 0;
  model.rotation.set(tilt, turn, 0);

  let onScreen = true;
  let running = false;
  let last = 0;
  let lastRender = 0;

  const settled = () =>
    !dragging &&
    speed === 0 &&
    Math.abs(targetTilt - tilt) < 1e-4 &&
    Math.abs(targetTurn - turn) < 1e-4 &&
    Math.abs(REST_TILT - targetTilt) < 1e-4;

  const frame = (now: number) => {
    // Throttle idle turntable on constrained hardware to ~30fps to save GPU/battery.
    if (constrained && !dragging && now - lastRender < 32) {
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.08);
    last = now;
    lastRender = now;
    if (!dragging) {
      speed += (idleSpeed - speed) * (1 - Math.exp(-dt * 1.8));
      if (Math.abs(speed - idleSpeed) < 1e-4) speed = idleSpeed;
      targetTurn += speed * dt;
      targetTilt += (REST_TILT - targetTilt) * (1 - Math.exp(-dt * 2.4));
    }
    const follow = 1 - Math.exp(-dt * 11);
    tilt += (targetTilt - tilt) * follow;
    turn += (targetTurn - turn) * follow;
    model.rotation.set(tilt, turn, 0);
    renderer.render(scene, camera);
    if (settled()) stop();
  };

  function run() {
    if (running || !onScreen || document.hidden) return;
    running = true;
    last = performance.now();
    lastRender = 0;
    renderer.setAnimationLoop(frame);
  }
  function stop() {
    if (!running) return;
    running = false;
    renderer.setAnimationLoop(null);
  }
  const renderOnce = () => renderer.render(scene, camera);

  const resize = () => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderOnce();
  };
  const sizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  sizeObserver?.observe(box);
  resize();

  const seen = new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    if (onScreen) run();
    else stop();
  });
  seen.observe(box);
  const onVisibility = () => (document.hidden ? stop() : run());
  document.addEventListener("visibilitychange", onVisibility);

  // ---- Drag -----------------------------------------------------------------
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true;
    dragSpeed = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    lastMoveAt = performance.now();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* dragging works without capture */
    }
    run();
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = (e.clientX - lastX) * DRAG_GAIN;
    const dy = (e.clientY - lastY) * DRAG_GAIN;
    targetTurn += dx;
    // Touch only gets here for horizontal swipes (pan-y), so tilting is a
    // mouse thing in practice.
    targetTilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, targetTilt + dy));
    const dtMove = Math.max((now - lastMoveAt) / 1000, 1 / 240);
    // Smoothed, so one jittery last event does not decide the throw.
    dragSpeed = dragSpeed * 0.6 + (dx / dtMove) * 0.4;
    lastX = e.clientX;
    lastY = e.clientY;
    lastMoveAt = now;
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    // A pause before letting go means no throw.
    const idleFor = (performance.now() - lastMoveAt) / 1000;
    const throwSpeed = idleFor > 0.12 ? 0 : dragSpeed;
    speed = opts.reduce ? 0 : Math.max(-6, Math.min(6, throwSpeed));
    run();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("lostpointercapture", onUp);

  const setFinish = (f: MetalSignetFinish) => {
    // Black and anodized need direct light; on white canvas, chrome also benefits from subtle rim definition.
    lights.visible = opts.lightBackdrop || f !== "polished";
    const mat = getFinishMaterial(f);
    for (const m of meshes) m.material = mat;
    renderOnce();
  };
  setFinish(opts.finish);
  opts.onReady();
  run();

  const dispose = () => {
    stop();
    sizeObserver?.disconnect();
    seen.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("lostpointercapture", onUp);
    for (const d of disposables) d.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
  return { dispose, setFinish };
}

/** Renders the studio once into an equirectangular target and turns it into
 *  a prefiltered environment map. */
function makeStudio(
  THREE: typeof ThreeNS,
  renderer: ThreeNS.WebGLRenderer,
  lightBackdrop = false,
  neutralStudio = false,
  constrained = false,
) {
  const width = constrained ? 512 : 768;
  const target = new THREE.WebGLRenderTarget(width, width / 2, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  });
  target.texture.mapping = THREE.EquirectangularReflectionMapping;
  target.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const ambientLow = lightBackdrop
    ? neutralStudio
      ? "vec3(.082,.084,.088)"
      : "vec3(.075,.092,.122)"
    : "vec3(.055,.059,.066)";
  const ambientHigh = lightBackdrop
    ? neutralStudio
      ? "vec3(.155,.158,.164)"
      : "vec3(.145,.168,.205)"
    : "vec3(.10,.105,.112)";
  const keyCenter = lightBackdrop ? "vec3(-.58,.46,.78)" : "vec3(-.65,.42,.84)";
  const keyHalf = lightBackdrop ? "vec2(.35,.58)" : "vec2(.47,.64)";
  const keyColor = lightBackdrop
    ? neutralStudio
      ? "vec3(2.3,2.32,2.35)"
      : "vec3(2.25,2.30,2.38)"
    : "vec3(3.15,3.18,3.2)";
  const stripColor = lightBackdrop
    ? neutralStudio
      ? "vec3(2.5,2.52,2.55)"
      : "vec3(2.45,2.50,2.58)"
    : "vec3(2.9,2.94,3.0)";
  const shader = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 vUv;
const float PI=3.141592653589793;
// A rounded rectangular diffuser seen from the centre, with a soft edge.
float softbox(vec3 d,vec3 n,vec2 halfSize,float roll,float feather){
  n=normalize(n);float facing=dot(d,n);if(facing<=0.)return 0.;
  vec3 u=normalize(cross(vec3(0.,1.,0.),n));vec3 v=cross(n,u);
  vec2 p=vec2(dot(d,u),dot(d,v))/facing;
  float c=cos(roll),s=sin(roll);p=mat2(c,-s,s,c)*p;
  vec2 q=abs(p)-(halfSize-vec2(feather));
  float dist=length(max(q,0.))+min(max(q.x,q.y),0.)-feather;
  float edge=1.-smoothstep(-feather*.6,feather*.8,dist);
  float falloff=1.-.25*dot(p/halfSize,p/halfSize);
  return edge*clamp(falloff,.55,1.);
}
void main(){
  float phi=(vUv.x-.5)*2.*PI;float lat=(vUv.y-.5)*PI;
  vec3 d=vec3(cos(phi)*cos(lat),sin(lat),sin(phi)*cos(lat));
  vec3 l=${ambientLow}+${ambientHigh}*smoothstep(-.9,.8,d.y);
  // Broad key, a narrow strip, overhead diffuser, side and rear bounce.
  l+=${keyColor}*softbox(d,${keyCenter},${keyHalf},-.22,.075);
  l+=${stripColor}*softbox(d,vec3(.72,.22,.67),vec2(.16,.62),.33,.034);
  l+=vec3(1.5,1.52,1.55)*softbox(d,vec3(.14,.98,.12),vec2(.82,.36),.18,.12);
  l+=vec3(.85,.88,.91)*softbox(d,vec3(-.96,-.22,-.18),vec2(.38,.50),.21,.14);
  l+=vec3(2.6,2.62,2.66)*softbox(d,vec3(.45,.29,-.9),vec2(.43,.61),-.24,.06);
  l+=vec3(1.6,1.63,1.65)*softbox(d,vec3(-.54,.16,-.85),vec2(.14,.65),.48,.04);
  l+=vec3(.37,.39,.42)*softbox(d,vec3(.2,-.86,.46),vec2(.82,.40),-.1,.19);
  gl_FragColor=vec4(l,1.);
}`,
  });
  const room = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shader);
  quad.frustumCulled = false;
  room.add(quad);
  const previous = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(room, new THREE.Camera());
  renderer.setRenderTarget(previous);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromEquirectangular(target.texture);
  pmrem.dispose();
  quad.geometry.dispose();
  shader.dispose();
  target.dispose();
  return envMap;
}

export default MetalSignetCta;
