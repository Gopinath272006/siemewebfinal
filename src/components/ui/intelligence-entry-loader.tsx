"use client";

import * as React from "react";
import { useEffect, useId, useState } from "react";
import { motion } from "framer-motion";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
} from "@/hooks/use-in-view-safe";
import { SIEME_LETTER_GROUPS } from "@/lib/sieme-logo-paths";

export interface IntelligenceEntryLoaderProps {
  /** Override automated/reduced-motion bypass when testing or demoing the preloader. */
  forceShow?: boolean;
  /** Optional callback fired once the curtain wipe clears the viewport. */
  onComplete?: () => void;
}

// Normalized objectBoundingBox curtain wipe paths so the background photo keeps
// natural object-cover proportions on every screen ratio without stretching.
const INITIAL_CURTAIN_CLIP = "M0 0 L1 0 L1 1 Q0.5 1 0 1 Z";
const ARCHED_CURTAIN_CLIP = "M0 0 L1 0 L1 1 Q0.5 0.65 0 1 Z";
const RELEASE_CURTAIN_CLIP = "M0 0 L1 0 L1 1 Q0.5 0.84 0 1 Z";

function shouldRenderIntelligenceEntryOnBoot(forceShow: boolean): boolean {
  if (forceShow) return true;
  if (typeof window === "undefined") return false;
  if (getPrefersReducedMotion()) return false;

  const params = new URLSearchParams(window.location.search);
  if (params.get("entry") === "1" || params.get("intel-entry") === "1") {
    return window.location.pathname === "/intelligence";
  }

  if (typeof navigator !== "undefined" && navigator.webdriver) {
    return false;
  }

  return window.location.pathname === "/intelligence";
}

/**
 * Full-screen SIEME Intelligence entry preloader using the royal-blue radial
 * studio bloom background, a sculpted 3D Chrome 4-pointed star, and the same
 * sequential SIEME SVG wordmark ignition before an arched curtain wipe reveals
 * the /intelligence hero underneath.
 */
export function IntelligenceEntryLoader({
  forceShow = false,
  onComplete,
}: IntelligenceEntryLoaderProps) {
  const rawClipId = useId();
  const clipId = `intel-curtain-${rawClipId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const [visible, setVisible] = useState(() =>
    shouldRenderIntelligenceEntryOnBoot(forceShow)
  );
  const [phase, setPhase] = useState<"intro" | "exiting">("intro");

  useEffect(() => {
    if (!visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPhase("exiting");
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    const exitTimer = window.setTimeout(() => {
      setPhase("exiting");
    }, 2750);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(exitTimer);
    };
  }, [visible]);

  if (!visible) return null;

  const isConstrained = getIsConstrainedDevice();
  const isExiting = phase === "exiting";

  return (
    <motion.div
      role="status"
      aria-label="Loading SIEME Intelligence"
      aria-live="polite"
      data-phase={phase}
      initial={{ y: "0%" }}
      animate={isExiting ? { y: "-120%" } : { y: "0%" }}
      transition={{
        duration: 1.3,
        ease: [0.76, 0, 0.24, 1],
      }}
      onAnimationComplete={() => {
        if (isExiting) {
          setVisible(false);
          onComplete?.();
        }
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center ${isExiting ? "pointer-events-none" : "pointer-events-auto"
        }`}
    >
      {/* Hidden SVG clipPath synced to Framer Motion's arched curtain wipe */}
      {!isConstrained && (
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          className="pointer-events-none absolute"
        >
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <motion.path
                initial={{ d: INITIAL_CURTAIN_CLIP }}
                animate={
                  isExiting
                    ? {
                      d: [
                        INITIAL_CURTAIN_CLIP,
                        ARCHED_CURTAIN_CLIP,
                        RELEASE_CURTAIN_CLIP,
                      ],
                    }
                    : { d: INITIAL_CURTAIN_CLIP }
                }
                transition={{
                  duration: 1.3,
                  times: [0, 0.52, 1],
                  ease: [0.76, 0, 0.24, 1],
                }}
              />
            </clipPath>
          </defs>
        </svg>
      )}

      {/* Fullscreen royal-blue bloom backdrop image clipped by the arched curtain */}
      <div
        aria-hidden="true"
        className={`absolute left-0 top-0 h-[116vh] w-full overflow-hidden bg-[#040a26] ${
          isConstrained ? "" : "drop-shadow-[0_18px_42px_rgba(3,12,48,0.55)]"
        }`}
        style={
          isConstrained
            ? undefined
            : {
                clipPath: `url(#${clipId})`,
                WebkitClipPath: `url(#${clipId})`,
              }
        }
      >
        <img
          src="/intelligence-entry-bg.jpg"
          alt=""
          className="h-full w-full object-cover object-center select-none"
        />
        {/* Soft vignette for crisp legibility around the chrome lockup */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_44%,rgba(10,69,255,0.16)_0%,rgba(2,8,34,0.34)_100%)]" />
      </div>

      {/* Centered Chrome Star + Sequential SIEME Wordmark Lockup */}
      <motion.div
        animate={
          isExiting
            ? { y: [0, -34, -90], opacity: [1, 1, 0] }
            : { y: 0, opacity: 1 }
        }
        transition={{
          duration: 1.05,
          times: [0, 0.45, 1],
          ease: [0.76, 0, 0.24, 1],
        }}
        className="relative z-10 flex flex-col items-center gap-5 px-6 select-none"
      >
        {/* Sculpted 3D-faceted Chrome 4-Pointed Star matching the Intelligence emblem */}
        <div className="[perspective:900px]" aria-hidden="true">
          <motion.div
            initial={{ opacity: 0, scale: 0.72, rotateY: -36, rotateX: 12 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateY: [-28, 12, -16],
              rotateX: [10, 4, 8],
            }}
            transition={{
              opacity: { duration: 0.5, ease: "easeOut" },
              scale: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
              rotateY: { duration: 2.55, ease: "easeInOut" },
              rotateX: { duration: 2.55, ease: "easeInOut" },
            }}
            style={{ transformStyle: "preserve-3d" }}
            className="relative flex items-center justify-center"
          >
            {/* Soft blue-silver ambient glow behind the rotating star */}
            <div className="pointer-events-none absolute inset-0 rounded-full bg-blue-400/25 blur-2xl scale-125" />

            <svg
              viewBox="0 0 160 160"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative w-[92px] h-[92px] sm:w-[114px] sm:h-[114px] drop-shadow-[0_22px_40px_rgba(3,18,64,0.6)] overflow-visible"
            >
              <defs>
                <linearGradient id="intelStarExtrude" x1="16" y1="24" x2="144" y2="148" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#cbd5e1" />
                  <stop offset="48%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
                <linearGradient id="intelStarFace" x1="22" y1="20" x2="138" y2="140" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#cbd5e1" />
                  <stop offset="32%" stopColor="#f8fafc" />
                  <stop offset="56%" stopColor="#e2e8f0" />
                  <stop offset="82%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#64748b" />
                </linearGradient>
                <radialGradient id="intelStarSpecular" cx="58%" cy="42%" r="48%" gradientUnits="objectBoundingBox">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#f1f5f9" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#64748b" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="intelStarBevel" x1="80" y1="0" x2="80" y2="160" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#cbd5e1" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              {/* Machined 3D extrusion side depth matching the Three.js star */}
              <path
                transform="translate(-4.5, 2.2)"
                d="M80 2C86 52 108 74 158 80C108 86 86 108 80 158C74 108 52 86 2 80C52 74 74 52 80 2Z"
                fill="url(#intelStarExtrude)"
              />

              {/* Smooth brushed-chrome primary star body */}
              <path
                d="M80 2C86 52 108 74 158 80C108 86 86 108 80 158C74 108 52 86 2 80C52 74 74 52 80 2Z"
                fill="url(#intelStarFace)"
              />

              {/* Soft key-light specular reflection across crown */}
              <path
                d="M80 2C86 52 108 74 158 80C108 86 86 108 80 158C74 108 52 86 2 80C52 74 74 52 80 2Z"
                fill="url(#intelStarSpecular)"
              />

              {/* Crisp chrome bevel rim */}
              <path
                d="M80 2C86 52 108 74 158 80C108 86 86 108 80 158C74 108 52 86 2 80C52 74 74 52 80 2Z"
                stroke="url(#intelStarBevel)"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </div>

        {/* Main lockup: Sequential SIEME SVG + Intelligence */}
        <div
          role="img"
          aria-label="SIEME Intelligence"
          className="flex flex-nowrap items-center justify-center gap-2.5 sm:gap-3.5 drop-shadow-[0_10px_28px_rgba(3,12,48,0.45)]"
        >
          <svg
            viewBox="140 0 1045 185"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-[138px] sm:w-[190px] md:w-[225px] h-auto shrink-0 overflow-visible"
          >
            {/* Ghost architectural base outlines visible against deep royal blue */}
            <g aria-hidden="true">
              {SIEME_LETTER_GROUPS.flatMap((group) =>
                group.paths.map((seg, idx) => (
                  <path
                    key={`intel-base-${group.letter}-${idx}`}
                    d={seg.d}
                    fill="rgba(255, 255, 255, 0.14)"
                    stroke="rgba(255, 255, 255, 0.18)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                ))
              )}
            </g>

            {/* Slow sequential letter ignition: sapphire sky -> ice chrome -> crisp pure white */}
            {SIEME_LETTER_GROUPS.map((group, letterIdx) => (
              <motion.g
                key={`intel-lit-${group.letter}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 1] }}
                transition={{
                  duration: 0.92,
                  delay: 0.3 + letterIdx * 0.22,
                  times: [0, 0.25, 0.65, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {group.paths.map((seg, pathIdx) => (
                  <motion.path
                    key={`intel-glow-${group.letter}-${pathIdx}`}
                    d={seg.d}
                    strokeWidth="3"
                    strokeLinejoin="round"
                    initial={{
                      fill: "#38bdf8",
                      stroke: "#38bdf8",
                    }}
                    animate={{
                      fill: ["#38bdf8", "#bae6fd", "#ffffff", "#ffffff"],
                      stroke: ["#38bdf8", "#bae6fd", "#ffffff", "#ffffff"],
                    }}
                    transition={{
                      duration: 0.92,
                      delay: 0.3 + letterIdx * 0.22,
                      times: [0, 0.3, 0.68, 1],
                      ease: "easeOut",
                    }}
                  />
                ))}
              </motion.g>
            ))}
          </svg>

          <motion.span
            initial={isConstrained ? { opacity: 0, x: -10 } : { opacity: 0, x: -10, filter: "blur(6px)" }}
            animate={isConstrained ? { opacity: 1, x: 0 } : { opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.72,
              delay: 1.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-[30px] sm:text-[42px] md:text-[49px] leading-none font-light tracking-[-0.028em] text-white whitespace-nowrap translate-y-[0.5px]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Intelligence
          </motion.span>
        </div>

        <motion.span
          initial={isConstrained ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)" }}
          animate={isConstrained ? { opacity: 0.9 } : { opacity: 0.9, filter: "blur(0px)" }}
          transition={{ duration: 0.7, delay: 1.55, ease: [0.22, 1, 0.36, 1] }}
          className="text-[12px] sm:text-[13px] font-sans lowercase tracking-[0.28em] text-blue-100/90 text-center"
        >
          the signature
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

export default IntelligenceEntryLoader;
