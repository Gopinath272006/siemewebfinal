"use client";

import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";

interface CoreValueItem {
  num: string;
  keyWord: string;
  title: string;
  description: string;
}

interface StatementWord {
  text: string;
  anchorIndex?: number;
  lineIndex: number;
}

const CORE_VALUES: CoreValueItem[] = [
  {
    num: "01",
    keyWord: "innovation",
    title: "Innovation",
    description:
      "We continuously explore new frontiers in software, intelligent systems, and connected hardware.",
  },
  {
    num: "02",
    keyWord: "accessibility",
    title: "Accessibility",
    description:
      "Intelligent technology should be intuitive, useful, and within reach for everyone.",
  },
  {
    num: "03",
    keyWord: "quality",
    title: "Quality",
    description:
      "Every platform and product is engineered for reliability, precision, and scale.",
  },
  {
    num: "04",
    keyWord: "trust",
    title: "Trust",
    description:
      "We earn long-term partnerships through transparency, security, and consistency.",
  },
];

const STORY_INDEX = [
  {
    num: "01",
    title: "Enterprise SaaS",
    items: ["LVORA Healthcare", "BEE Operations", "Unified Cloud Core"],
  },
  {
    num: "02",
    title: "Workspace OS",
    items: ["SPACE Collaboration", "Team Alignment", "Workflow Velocity"],
  },
  {
    num: "03",
    title: "Our Product",
    items: ["SIEME Watch & Audio", "SIEME Drive", "Personal Intelligence"],
  },
];

const STATEMENT_LINES: { text: string; anchor?: { word: string; index: number } }[] = [
  {
    text: "We pursue innovation where possibilities become experiences,",
    anchor: { word: "innovation", index: 0 },
  },
  {
    text: "design for accessibility so everyone can benefit,",
    anchor: { word: "accessibility", index: 1 },
  },
  {
    text: "maintain quality as the standard in every solution we deliver,",
    anchor: { word: "quality", index: 2 },
  },
  {
    text: "and earn trust through every connection we create.",
    anchor: { word: "trust", index: 3 },
  },
];

const OUR_PROMISES = [
  "To democratize intelligence without diminishing luxury.",
  "To transform innovation into emotion.",
  "To turn precision into performance.",
  "To elevate the everyday into the extraordinary.",
] as const;

const STATEMENT_CARD_CLASS =
  "rounded-2xl border border-zinc-200 bg-white p-7 sm:p-9 transition-all duration-700 ease-out hover:border-[#0a45ff]/40 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(10,69,255,0.16)]";

function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

function seg(p: number, start: number, end: number): number {
  return clamp((p - start) / Math.max(0.0001, end - start));
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export default function AboutStoryShowcase() {
  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < 1024 || getPrefersReducedMotion();
  });

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const whoWeAreRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const anchorRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const targetSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const colLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const valuesHeadRef = useRef<HTMLDivElement>(null);
  const valueCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const valueNumRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const closingRef = useRef<HTMLParagraphElement>(null);
  const deltasRef = useRef<{ dx: number; dy: number }[]>([
    { dx: 0, dy: 0 },
    { dx: 0, dy: 0 },
    { dx: 0, dy: 0 },
    { dx: 0, dy: 0 },
  ]);

  const prefersReducedMotion = getPrefersReducedMotion();
  const whoWeAreInView = useElementInView(whoWeAreRef, {
    once: true,
    threshold: 0.12,
    disabled: prefersReducedMotion,
  });

  const parsedLines = useMemo(() => {
    let globalCounter = 0;
    return STATEMENT_LINES.map((line, lineIndex) => {
      const tokens = line.text.split(" ");
      return tokens.map((token) => {
        const clean = token.replace(/[^a-zA-Z]/g, "").toLowerCase();
        const isAnchor = line.anchor && clean === line.anchor.word;
        const wordItem: StatementWord & { globalIndex: number } = {
          text: token,
          lineIndex,
          anchorIndex: isAnchor ? line.anchor?.index : undefined,
          globalIndex: globalCounter++,
        };
        return wordItem;
      });
    });
  }, []);

  const totalWords = useMemo(
    () => parsedLines.reduce((acc, line) => acc + line.length, 0),
    [parsedLines]
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mqWidth = window.matchMedia("(max-width: 1023px)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsCompact(mqWidth.matches || mqMotion.matches);
    update();
    mqWidth.addEventListener("change", update);
    mqMotion.addEventListener("change", update);
    return () => {
      mqWidth.removeEventListener("change", update);
      mqMotion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (isCompact) return;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const measureDeltas = () => {
      for (let i = 0; i < 4; i++) {
        const src = anchorRefs.current[i];
        const tgt = targetSlotRefs.current[i];
        if (!src || !tgt) continue;
        const prevTransform = src.style.transform;
        src.style.transform = "none";
        const sRect = src.getBoundingClientRect();
        const tRect = tgt.getBoundingClientRect();
        src.style.transform = prevTransform;
        deltasRef.current[i] = {
          dx: tRect.left - sRect.left,
          dy: tRect.top - sRect.top,
        };
      }
    };

    const renderFrame = (p: number) => {
      // Phase 1 (0.00 -> 0.30): Word-by-word illumination
      // Phase 2 (0.30 -> 0.50): Non-anchors fade, 4 anchors glide to 4 columns, vertical hairlines grow
      // Phase 3 (0.52 -> 0.64): Column anchors glide upward out, hairlines remain
      // Phase 4 (0.62 -> 0.92): Core Values 01-04 roll in + bottom statement illuminates
      const nonAnchorFade = 1 - easeInOutCubic(seg(p, 0.28, 0.37));
      const morphT = easeInOutCubic(seg(p, 0.34, 0.50));
      const columnsExit = easeInOutCubic(seg(p, 0.54, 0.64));
      const lineGrow = easeOutCubic(seg(p, 0.42, 0.56));
      const valuesTitleIn = easeOutCubic(seg(p, 0.62, 0.72));
      const valuesIn = easeOutCubic(seg(p, 0.64, 0.78));
      const closingIn = easeOutCubic(seg(p, 0.78, 0.90));

      if (eyebrowRef.current) {
        const ebFade = 1 - easeInOutCubic(seg(p, 0.30, 0.38));
        eyebrowRef.current.style.opacity = ebFade.toFixed(3);
      }

      if (p <= 0.44) {
        wordRefs.current.forEach((el, idx) => {
          if (!el) return;
          const wordStart = (idx / Math.max(1, totalWords)) * 0.24;
          const wordLit = easeOutCubic(seg(p, wordStart, wordStart + 0.04));
          const r = Math.round(147 + (255 - 147) * wordLit);
          const g = Math.round(178 + (255 - 178) * wordLit);
          const b = 255;
          el.style.color = `rgb(${r}, ${g}, ${b})`;
          el.style.opacity = nonAnchorFade.toFixed(3);
        });
      } else if (wordRefs.current[0] && wordRefs.current[0].style.opacity !== "0") {
        wordRefs.current.forEach((el) => {
          if (el) el.style.opacity = "0";
        });
      }

      anchorRefs.current.forEach((el, idx) => {
        if (!el) return;
        const delta = deltasRef.current[idx] || { dx: 0, dy: 0 };
        const tx = delta.dx * morphT;
        const ty = delta.dy * morphT - 64 * columnsExit;
        const scale = 1 + 0.05 * morphT;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.opacity = (1 - columnsExit).toFixed(3);
        el.style.color = "#ffffff";
      });

      colLineRefs.current.forEach((el, idx) => {
        if (!el) return;
        const staggered = easeOutCubic(seg(lineGrow, idx * 0.08, 0.75 + idx * 0.08));
        el.style.transform = `scaleY(${staggered.toFixed(4)})`;
        el.style.opacity = (0.14 * staggered).toFixed(3);
      });

      if (valuesHeadRef.current) {
        valuesHeadRef.current.style.opacity = valuesTitleIn.toFixed(3);
        valuesHeadRef.current.style.transform = `translateY(${((1 - valuesTitleIn) * 18).toFixed(1)}px)`;
      }

      valueCardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const cardT = easeOutCubic(seg(valuesIn, idx * 0.1, 0.68 + idx * 0.08));
        el.style.opacity = cardT.toFixed(3);
        el.style.transform = `translateY(${((1 - cardT) * 24).toFixed(1)}px)`;
      });

      valueNumRefs.current.forEach((el, idx) => {
        if (!el) return;
        const numT = easeOutCubic(seg(p, 0.62 + idx * 0.025, 0.76 + idx * 0.025));
        el.style.transform = `translateY(${((1 - numT) * 100).toFixed(1)}%)`;
        el.style.opacity = numT.toFixed(3);
      });

      if (closingRef.current) {
        closingRef.current.style.opacity = closingIn.toFixed(3);
        closingRef.current.style.transform = `translateY(${((1 - closingIn) * 20).toFixed(1)}px)`;
      }
    };

    const getScrollProgress = () => {
      const rect = track.getBoundingClientRect();
      const maxTravel = Math.max(1, track.offsetHeight - window.innerHeight);
      return clamp(-rect.top / maxTravel);
    };

    measureDeltas();
    document.fonts?.ready?.then(() => {
      measureDeltas();
      renderFrame(getScrollProgress());
    });

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureDeltas) : null;
    ro?.observe(stage);
    window.addEventListener("resize", measureDeltas);

    const isConstrained = getIsConstrainedDevice();
    let currentP = getScrollProgress();
    let targetP = currentP;
    let rafId = 0;
    let lastDraw = 0;
    const minFrameMs = isConstrained ? 32 : 0;
    const lerpFactor = isConstrained ? 0.24 : 0.14;

    const tick = (now: number) => {
      if (minFrameMs > 0 && now - lastDraw < minFrameMs) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastDraw = now;
      targetP = getScrollProgress();
      currentP += (targetP - currentP) * lerpFactor;
      if (Math.abs(targetP - currentP) < 0.0005) currentP = targetP;
      renderFrame(currentP);
      if (currentP !== targetP) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      targetP = getScrollProgress();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    renderFrame(currentP);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measureDeltas);
      ro?.disconnect();
    };
  }, [isCompact, totalWords]);

  return (
    <div
      className={`bg-white text-zinc-950${getIsConstrainedDevice() ? " about-constrained" : ""}`}
    >
      <style>{`
        @keyframes aboutPulseDot {
          0%, 100% { opacity: 0.45; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        .about-diagram-stroke {
          stroke-dasharray: 260;
          stroke-dashoffset: 260;
          transition: stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .about-in-view .about-diagram-stroke {
          stroke-dashoffset: 0;
        }
        .about-node-pulse {
          animation: aboutPulseDot 2.8s ease-in-out infinite;
          transform-origin: center;
        }
        .about-constrained .about-node-pulse {
          animation: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .about-diagram-stroke {
            stroke-dashoffset: 0 !important;
            transition: none !important;
          }
          .about-node-pulse {
            animation: none !important;
          }
        }
      `}</style>

      {/* SECTION 1: White Opening — SIEME · Our Story */}
      <section
        id="our-story"
        aria-label="SIEME Our Story"
        className="relative bg-white pt-12 pb-16 md:pt-20 md:pb-24 px-6 sm:px-10 lg:px-14 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-600 animate-fade-in-up">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0a45ff]" aria-hidden="true" />
              <span>SIEME · Our Story</span>
            </div>

            <h1
              className="mt-5 text-[clamp(2.25rem,5.2vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.032em] text-balance text-[#111111] animate-text-reveal"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Built around{" "}
              <span className="block sm:inline text-[#0176d3]">
                one simple belief.
              </span>
            </h1>

            <p className="mt-6 text-lg sm:text-2xl leading-[1.45] text-zinc-600 max-w-3xl font-normal tracking-[-0.015em] animate-fade-in-up pb-1">
              Technology becomes truly valuable when it makes life easier, more
              comfortable, safer, more joyful and more connected—without
              compromising on beauty.
            </p>

            <div className="mt-8">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white px-6 py-3 text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors group"
              >
                <span>Explore the ecosystem</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: White Sheet — Who we are.. */}
      <section
        ref={whoWeAreRef}
        aria-label="Who we are"
        className={`relative z-20 border-t border-zinc-200 bg-white text-zinc-950 px-6 sm:px-10 lg:px-14 pt-14 pb-20 md:pt-20 md:pb-24 ${
          whoWeAreInView ? "about-in-view" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-200 pb-10 transition-all duration-700 ease-out"
            style={{
              opacity: whoWeAreInView ? 1 : 0,
              transform: whoWeAreInView ? "translateY(0)" : "translateY(24px)",
            }}
          >
            <div className="space-y-4 max-w-3xl">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-600">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0a45ff]" aria-hidden="true" />
                <span>About Us</span>
              </div>
              <h2
                className="text-[clamp(2.1rem,4.5vw,3.5rem)] leading-[1.05] font-semibold text-[#111111] tracking-[-0.032em]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Who we <span className="text-[#0176d3]">are..</span>
              </h2>
              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">
                Our ecosystem brings together healthcare management, enterprise
                operations, workspace collaboration, and intelligent consumer
                products into one unified vision. Through LVORA, BEE, SPACE, and
                SIEME Intelligence, we create solutions designed to simplify
                complexity, improve efficiency, and deliver meaningful
                experiences.
              </p>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 shrink-0 px-6 py-3 rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition-colors w-fit"
            >
              <span>View all platforms</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Our Vision & Our Promise */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <article
              className={STATEMENT_CARD_CLASS}
              style={{
                opacity: whoWeAreInView ? 1 : 0,
                transform: whoWeAreInView ? "translateY(0)" : "translateY(28px)",
              }}
            >
              <h3
                className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-[-0.028em]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Our Vision
              </h3>
              <p className="mt-4 text-base sm:text-lg text-zinc-600 leading-relaxed">
                To become the world&apos;s most admired intelligent luxury
                technology brand, making exceptional innovation accessible to
                every individual while redefining what affordable premium truly
                means.
              </p>
            </article>

            <article
              className={STATEMENT_CARD_CLASS}
              style={{
                transitionDelay: "100ms",
                opacity: whoWeAreInView ? 1 : 0,
                transform: whoWeAreInView ? "translateY(0)" : "translateY(28px)",
              }}
            >
              <h3
                className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-[-0.028em]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Our Promise
              </h3>
              <ul className="mt-4 space-y-3">
                {OUR_PROMISES.map((promise) => (
                  <li
                    key={promise}
                    className="flex items-start gap-3 text-base text-zinc-600 leading-relaxed"
                  >
                    <span
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0a45ff]"
                      aria-hidden="true"
                    />
                    <span>{promise}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 3: Royal-Blue Bloom Stage — Word-by-Word Scrub -> 4-Column Core Values */}
      {isCompact ? (
        <section
          aria-label="Core Values and Philosophy"
          className="relative overflow-hidden bg-[#040a26] text-white rounded-t-[28px] md:rounded-t-[36px] px-6 sm:px-10 py-16 pb-24 space-y-14"
        >
          {/* Reference Royal-Blue Bloom Background Image */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <img
              src="/intelligence-entry-bg.jpg"
              alt=""
              className="w-full h-full object-cover object-center select-none"
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(4,10,38,0.12)_0%,rgba(2,8,34,0.56)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-[#030b2e]/85 via-[#030b2e]/40 to-transparent" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto space-y-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-blue-100">
                <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
                <span>Core Principles</span>
              </div>

              <p className="text-2xl sm:text-3xl leading-[1.35] text-white font-normal tracking-[-0.02em]">
                We pursue <em className="font-editorial italic text-sky-200">innovation</em> where
                possibilities become experiences, design for{" "}
                <em className="font-editorial italic text-sky-200">accessibility</em> so everyone
                can benefit, maintain <em className="font-editorial italic text-sky-200">quality</em> as
                the standard in every solution we deliver, and earn{" "}
                <em className="font-editorial italic text-sky-200">trust</em> through every
                connection we create.
              </p>
            </div>

            <div className="pt-8 border-t border-white/20 space-y-8">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-blue-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
                  <span>Principles</span>
                </div>
                <h2
                  className="mt-2 text-3xl sm:text-4xl font-semibold tracking-[-0.032em] text-white"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Core <span className="text-sky-300">values</span>
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-8">
                {CORE_VALUES.map((val) => (
                  <div
                    key={val.title}
                    className="border-t border-white/20 pt-5 space-y-2.5"
                  >
                    <div className="font-editorial text-4xl text-sky-200">
                      {val.num}
                    </div>
                    <h3
                      className="text-xl text-white font-semibold tracking-[-0.02em]"
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      {val.title}
                    </h3>
                    <p className="text-sm text-blue-100/90 leading-relaxed">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>

              <p
                className="pt-4 text-center text-2xl sm:text-3xl font-semibold text-white tracking-[-0.025em]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Built on precision, engineered for{" "}
                <span className="text-sky-300">everyone</span>.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section
          ref={trackRef}
          aria-label="Core Values and Philosophy"
          className="relative bg-[#040a26] text-white rounded-t-[32px] lg:rounded-t-[40px]"
          style={{ height: "330vh" }}
        >
          <div
            ref={stageRef}
            className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center px-8 lg:px-14 pt-20 pb-14"
          >
            {/* Reference Royal-Blue Bloom Background Image */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <img
                src="/intelligence-entry-bg.jpg"
                alt=""
                className="w-full h-full object-cover object-center select-none"
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(4,10,38,0.1)_0%,rgba(2,8,34,0.48)_100%)]" />
              <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-[#030b2e]/85 via-[#030b2e]/35 to-transparent" />
            </div>

            <div className="relative z-10 max-w-7xl w-full mx-auto h-full max-h-[680px] flex flex-col justify-center">
              {/* Vertical hairlines spanning the 4 columns */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-4 gap-8"
              >
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="relative h-full">
                    <div
                      ref={(el) => {
                        colLineRefs.current[idx] = el;
                      }}
                      className="absolute left-0 top-14 bottom-20 w-px bg-white origin-top"
                      style={{ transform: "scaleY(0)", opacity: 0 }}
                    />
                  </div>
                ))}
              </div>

              {/* Target alignment slots at top of the 4 columns */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-10 grid grid-cols-4 gap-8 opacity-0"
              >
                {CORE_VALUES.map((val, idx) => (
                  <div key={val.keyWord} className="pl-5">
                    <div
                      ref={(el) => {
                        targetSlotRefs.current[idx] = el;
                      }}
                      className="inline-block font-editorial italic text-[2rem] xl:text-[2.5rem] leading-[1.15]"
                    >
                      {val.keyWord}
                    </div>
                  </div>
                ))}
              </div>

              {/* Phase 1 & 2: Scroll-scrubbed statement + morphing anchor words */}
              <div className="relative z-10 grid grid-cols-12 items-start gap-6">
                <div
                  ref={eyebrowRef}
                  className="col-span-3 pt-3 inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
                  <span>Core Principles</span>
                </div>

                <div className="col-span-9">
                  <p className="text-[2rem] lg:text-[2.5rem] xl:text-[3rem] leading-[1.22] tracking-[-0.03em] font-normal">
                    {parsedLines.map((lineWords, lIdx) => (
                      <span key={lIdx} className="block">
                        {lineWords.map((wordObj, wIdx) => {
                          const isAnchor = wordObj.anchorIndex !== undefined;
                          if (isAnchor) {
                            return (
                              <React.Fragment key={`${lIdx}-${wIdx}`}>
                                <span
                                  ref={(el) => {
                                    anchorRefs.current[wordObj.anchorIndex!] = el;
                                  }}
                                  className="inline-block font-editorial italic text-white origin-top-left will-change-transform"
                                >
                                  {wordObj.text}
                                </span>
                                {wIdx < lineWords.length - 1 ? " " : ""}
                              </React.Fragment>
                            );
                          }
                          return (
                            <React.Fragment key={`${lIdx}-${wIdx}`}>
                              <span
                                ref={(el) => {
                                  wordRefs.current[wordObj.globalIndex] = el;
                                }}
                                className="inline-block transition-none"
                                style={{ color: "rgb(147, 178, 255)" }}
                              >
                                {wordObj.text}
                              </span>
                              {wIdx < lineWords.length - 1 ? " " : ""}
                            </React.Fragment>
                          );
                        })}
                      </span>
                    ))}
                  </p>
                </div>
              </div>

              {/* Phase 4: 4-Column Core Values Reveal + Closing Tagline */}
              <div className="pointer-events-none absolute inset-x-0 top-2 bottom-4 flex flex-col justify-between z-20">
                <div
                  ref={valuesHeadRef}
                  className="flex items-center gap-3 pl-1"
                  style={{ opacity: 0 }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-300" aria-hidden="true" />
                  <h2
                    className="font-mono text-xs uppercase tracking-[0.2em] text-blue-100 font-semibold"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    Core values
                  </h2>
                </div>

                <div className="grid grid-cols-4 gap-8 my-auto">
                  {CORE_VALUES.map((val, idx) => (
                    <div
                      key={val.title}
                      ref={(el) => {
                        valueCardRefs.current[idx] = el;
                      }}
                      className="pl-5 pr-2 space-y-5"
                      style={{ opacity: 0 }}
                    >
                      <div className="overflow-hidden">
                        <span
                          ref={(el) => {
                            valueNumRefs.current[idx] = el;
                          }}
                          className="block font-editorial text-5xl lg:text-6xl xl:text-[4.25rem] leading-none text-sky-200"
                          style={{ transform: "translateY(100%)", opacity: 0 }}
                        >
                          {val.num}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <h3
                          className="text-lg lg:text-xl font-semibold text-white tracking-[-0.02em]"
                          style={{ fontFamily: "var(--font-sans)" }}
                        >
                          {val.title}
                        </h3>
                        <p className="text-xs lg:text-sm text-blue-100/90 leading-relaxed">
                          {val.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <p
                  ref={closingRef}
                  className="text-center text-3xl lg:text-4xl xl:text-[2.75rem] font-semibold text-white tracking-[-0.03em]"
                  style={{ opacity: 0, fontFamily: "var(--font-sans)" }}
                >
                  Built on precision, engineered for{" "}
                  <span className="text-sky-300">everyone</span>.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: White Rounded-Top Strip Above Footer — Ecosystem Pillars */}
      <section
        aria-label="SIEME Ecosystem Pillars"
        className="relative z-30 -mt-10 bg-white text-zinc-950 rounded-t-[28px] md:rounded-t-[36px] shadow-[0_-24px_60px_-24px_rgba(0,0,0,0.28)] px-6 sm:px-10 lg:px-14 py-14 md:py-20"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {STORY_INDEX.map((col) => (
            <div key={col.num} className="space-y-4">
              <div className="font-mono text-xs font-semibold text-[#0176d3]">
                {col.num}
              </div>
              <h2
                className="text-xl sm:text-2xl font-semibold text-[#111111] tracking-[-0.025em]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {col.title}
              </h2>
              <ul className="space-y-1.5 text-sm text-zinc-600">
                {col.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
