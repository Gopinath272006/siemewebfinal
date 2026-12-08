"use client";

import * as React from "react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

export interface CTAProps {
  id?: string;
  className?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

/**
 * Ambient-halo enterprise CTA card matching cta-01 with sliding circular arrow
 * button and viewport-synchronized entrance animation.
 */
export function CTA01({
  id,
  className,
  title = "Let\u2019s build smarter experiences together",
  description = "Discover how LVORA, SPACE, BEE, and INTELLIGENT CONSUMER PRODUCTS can help organizations innovate and grow.",
  ctaLabel = "Schedule demo",
  ctaHref = "/contact#schedule-demo",
}: CTAProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = getPrefersReducedMotion();
  const isInView = useElementInView(ref, {
    once: true,
    threshold: 0.15,
    disabled: prefersReducedMotion,
  });

  const isExternal = /^https?:\/\//i.test(ctaHref);

  const buttonClasses =
    "relative text-sm font-semibold rounded-full h-12 p-1 ps-6 pe-14 group transition-all duration-500 hover:ps-14 hover:pe-6 w-fit overflow-hidden bg-[#0a45ff] hover:bg-[#0035db] text-white cursor-pointer shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)]";

  const puckSpan = (
    <span
      aria-hidden="true"
      className="absolute right-1 w-10 h-10 bg-white text-[#0a45ff] rounded-full flex items-center justify-center transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45"
    >
      <ArrowUpRight size={16} />
    </span>
  );

  return (
    <section
      id={id}
      aria-label="Schedule a SIEME demo"
      className={cn("bg-white", className)}
    >
      <div className="sm:py-16 py-10">
        <div className="max-w-7xl mx-auto sm:px-12 px-4">
          <div
            ref={ref}
            className={cn(
              "relative isolate overflow-hidden min-h-96 flex items-center justify-center px-6 py-14 sm:py-16 border border-zinc-200 rounded-3xl bg-[#f8faff]",
              "before:content-[''] before:absolute before:w-full before:h-4/5 before:bg-[radial-gradient(ellipse_at_center,rgba(10,69,255,0.10)_0%,rgba(255,255,255,0.65)_48%,rgba(1,118,211,0.12)_76%,transparent_100%)] before:rounded-full before:top-20 before:-z-10"
            )}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { y: 20, opacity: 0 }}
              animate={
                prefersReducedMotion || isInView
                  ? { y: 0, opacity: 1 }
                  : { y: 20, opacity: 0 }
              }
              transition={{
                duration: 0.85,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col gap-6 items-center mx-auto"
            >
              <div className="flex flex-col gap-3 items-center text-center">
                <h2
                  className="text-3xl sm:text-4xl md:text-5xl leading-[1.06] font-semibold tracking-[-0.032em] text-[#111111]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  {title}
                </h2>
                <p className="max-w-2xl mx-auto text-sm sm:text-base text-zinc-600 leading-relaxed">
                  {description}
                </p>
              </div>

              <Button asChild className={buttonClasses}>
                {isExternal ? (
                  <a href={ctaHref} target="_blank" rel="noopener noreferrer">
                    <span className="relative z-10 transition-all duration-500">
                      {ctaLabel}
                    </span>
                    {puckSpan}
                  </a>
                ) : (
                  <Link to={ctaHref}>
                    <span className="relative z-10 transition-all duration-500">
                      {ctaLabel}
                    </span>
                    {puckSpan}
                  </Link>
                )}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CTA01;
