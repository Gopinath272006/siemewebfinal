"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getIsConstrainedDevice, getPrefersReducedMotion } from "@/hooks/use-in-view-safe";
import { SIEME_LETTER_GROUPS } from "@/lib/sieme-logo-paths";
import { holdEntry, releaseEntry } from "@/lib/entry-gate";
import { HERO_IMAGE_URLS } from "@/lib/hero-assets";

export interface SiemeEntryLoaderProps {
  /** Override automated/reduced-motion bypass when testing or demoing the preloader. */
  forceShow?: boolean;
  /** Optional callback fired once the curtain wipe clears the viewport. */
  onComplete?: () => void;
}

/** The logo ignition needs this long to finish before the curtain may lift. */
const MIN_INTRO_MS = 2550;
/** Never hold visitors longer than this, even if hero imagery is still loading. */
const MAX_INTRO_MS = 4500;

/** Resolves once the image is downloaded and decoded (or has failed). */
function preloadImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(() => resolve(), () => resolve());
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = url;
  });
}

const INITIAL_CURTAIN_PATH = "M0 0 L1440 0 L1440 1000 Q720 1000 0 1000 Z";
const ARCHED_CURTAIN_PATH = "M0 0 L1440 0 L1440 1000 Q720 650 0 1000 Z";
const RELEASE_CURTAIN_PATH = "M0 0 L1440 0 L1440 1000 Q720 840 0 1000 Z";

function shouldRenderPreloaderOnBoot(forceShow: boolean): boolean {
  if (forceShow) return true;
  if (typeof window === "undefined") return false;
  if (getPrefersReducedMotion()) return false;
  if (window.location.pathname === "/intelligence") return false;

  const params = new URLSearchParams(window.location.search);
  if (params.get("entry") === "1") return true;

  if (typeof navigator !== "undefined" && navigator.webdriver) {
    return false;
  }

  return window.location.pathname === "/";
}

/**
 * Full-screen MNC entry preloader on a gallery-white surface featuring a slow
 * sequential prism-to-obsidian ignition across the SIEME SVG logo followed by
 * a deliberate arched curtain upward reveal.
 */
export function SiemeEntryLoader({
  forceShow = false,
  onComplete,
}: SiemeEntryLoaderProps) {
  const [visible, setVisible] = useState(() => {
    const show = shouldRenderPreloaderOnBoot(forceShow);
    // Hold the page's own intro animations until the curtain lifts.
    if (show) holdEntry();
    return show;
  });
  const [phase, setPhase] = useState<"intro" | "exiting">("intro");

  useEffect(() => {
    if (!visible) return;

    let cancelled = false;
    let minElapsed = false;
    // Only the home page has hero imagery worth waiting for.
    let assetsReady = window.location.pathname !== "/";

    const exit = () => {
      if (!cancelled) setPhase("exiting");
    };
    const exitWhenReady = () => {
      if (minElapsed && assetsReady) exit();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") exit();
    };
    window.addEventListener("keydown", handleKeyDown);

    if (!assetsReady) {
      Promise.all(HERO_IMAGE_URLS.map(preloadImage)).then(() => {
        assetsReady = true;
        exitWhenReady();
      });
    }

    const minTimer = window.setTimeout(() => {
      minElapsed = true;
      exitWhenReady();
    }, MIN_INTRO_MS);
    const maxTimer = window.setTimeout(exit, MAX_INTRO_MS);

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [visible]);

  // Let the page start its intro as the curtain begins to lift. The max timer
  // above guarantees this always happens.
  useEffect(() => {
    if (phase === "exiting") releaseEntry();
  }, [phase]);

  if (!visible) return null;

  const isExiting = phase === "exiting";

  return (
    <motion.div
      role="status"
      aria-label="Loading SIEME"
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
      className={`fixed inset-0 z-[100] flex items-center justify-center ${
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Pure gallery-white curtain surface with arched bottom wipe */}
      <svg
        viewBox="0 0 1440 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute left-0 top-0 w-full h-[116vh] block drop-shadow-[0_14px_34px_rgba(15,23,42,0.14)]"
      >
        <motion.path
          fill="#fdfdfd"
          initial={{ d: INITIAL_CURTAIN_PATH }}
          animate={
            isExiting
              ? {
                  d: [
                    INITIAL_CURTAIN_PATH,
                    ARCHED_CURTAIN_PATH,
                    RELEASE_CURTAIN_PATH,
                  ],
                }
              : { d: INITIAL_CURTAIN_PATH }
          }
          transition={{
            duration: 1.3,
            times: [0, 0.52, 1],
            ease: [0.76, 0, 0.24, 1],
          }}
        />
      </svg>

      {/* Centered SIEME Logo with slow sequential prism-to-obsidian ignition */}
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
        className="relative z-10 flex flex-col items-center gap-4 px-6 select-none"
      >
        <svg
          viewBox="140 0 1045 185"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="SIEME"
          className="w-[210px] sm:w-[270px] md:w-[320px] h-auto overflow-visible"
        >
          {/* Ghost architectural base outlines visible against crisp white */}
          <g aria-hidden="true">
            {SIEME_LETTER_GROUPS.flatMap((group) =>
              group.paths.map((seg, idx) => (
                <path
                  key={`base-${group.letter}-${idx}`}
                  d={seg.d}
                  fill="rgba(20, 20, 20, 0.08)"
                  stroke="rgba(20, 20, 20, 0.08)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              ))
            )}
          </g>

          {/* Slow sequential letter shimmer (violet -> amber glint -> deep obsidian #141414) */}
          {SIEME_LETTER_GROUPS.map((group, letterIdx) => (
            <motion.g
              key={`lit-${group.letter}`}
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
                  key={`glow-${group.letter}-${pathIdx}`}
                  d={seg.d}
                  strokeWidth="3"
                  strokeLinejoin="round"
                  initial={{
                    fill: "#7c3aed",
                    stroke: "#7c3aed",
                  }}
                  animate={{
                    fill: ["#7c3aed", "#eab308", "#141414", "#141414"],
                    stroke: ["#7c3aed", "#eab308", "#141414", "#141414"],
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
          initial={
            getIsConstrainedDevice()
              ? { opacity: 0 }
              : { opacity: 0, filter: "blur(6px)" }
          }
          animate={
            getIsConstrainedDevice()
              ? { opacity: 0.72 }
              : { opacity: 0.72, filter: "blur(0px)" }
          }
          transition={{ duration: 0.75, delay: 1.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-[9.5px] sm:text-[10.5px] font-sans uppercase tracking-[0.42em] text-neutral-600 text-center"
        >
          Intelligence Democratized
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

export default SiemeEntryLoader;
