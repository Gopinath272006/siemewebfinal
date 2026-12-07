"use client";

import * as React from "react";
import { useState } from "react";
import { Star } from "lucide-react";
import { getPrefersReducedMotion } from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

export interface TestimonialItem {
  name: string;
  handle: string;
  description: string;
  image?: string;
  tag?: string;
  eyebrow?: string;
}

export interface AnimatedTestimonialsProps {
  data: TestimonialItem[];
  className?: string;
  cardClassName?: string;
  rows?: 1 | 2;
  durationSeconds?: number;
  pauseOnHover?: boolean;
  fadeEdges?: boolean;
  fadeColor?: string;
  showStars?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "SI";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function TestimonialCard({
  item,
  cardClassName,
  showStars,
}: {
  item: TestimonialItem;
  cardClassName?: string;
  showStars?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const badgeText = item.tag || getInitials(item.name);

  return (
    <article
      className={cn(
        "w-[290px] sm:w-[350px] lg:w-[380px] shrink-0 rounded-2xl border border-zinc-200/90 bg-white p-6 flex flex-col justify-between gap-4 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.08)] transition-colors duration-300 hover:border-zinc-300",
        cardClassName
      )}
    >
      <div className="space-y-3">
        {(showStars || item.eyebrow) && (
          <div className="flex items-center justify-between gap-2">
            {showStars && (
              <div
                className="flex items-center gap-0.5 text-[#111111]"
                aria-hidden="true"
              >
                {[0, 1, 2, 3, 4].map((starIdx) => (
                  <Star key={starIdx} className="w-3.5 h-3.5 fill-[#111111]" />
                ))}
              </div>
            )}
            {item.eyebrow && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 truncate">
                {item.eyebrow}
              </span>
            )}
          </div>
        )}

        <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
          {item.description}
        </p>
      </div>

      <div className="flex items-center gap-3 pt-1">
        {item.image && !imgFailed ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-9 h-9 rounded-full object-cover border border-zinc-200 bg-zinc-100 shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-full bg-[#111111] text-white text-[10px] font-mono font-semibold flex items-center justify-center shrink-0"
          >
            {badgeText}
          </span>
        )}
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#111111] truncate">
            {item.name}
          </div>
          <div className="text-[11px] text-zinc-500 truncate">{item.handle}</div>
        </div>
      </div>
    </article>
  );
}

function CanopyRow({
  items,
  reverse = false,
  durationSeconds = 36,
  pauseOnHover = true,
  cardClassName,
  showStars,
}: {
  items: TestimonialItem[];
  reverse?: boolean;
  durationSeconds?: number;
  pauseOnHover?: boolean;
  cardClassName?: string;
  showStars?: boolean;
}) {
  const trackStyle: React.CSSProperties = reverse
    ? { animationDirection: "reverse" }
    : {};

  return (
    <div
      style={{ "--duration": `${durationSeconds}s` } as React.CSSProperties}
      className="group/canopy flex overflow-hidden p-1.5 [--gap:1.25rem] gap-[var(--gap)]"
    >
      {[0, 1].map((copyIndex) => (
        <div
          key={copyIndex}
          aria-hidden={copyIndex > 0 ? true : undefined}
          style={trackStyle}
          className={cn(
            "flex shrink-0 items-stretch gap-[var(--gap)] animate-canopy-x",
            pauseOnHover &&
              "group-hover/canopy:[animation-play-state:paused] group-focus-within/canopy:[animation-play-state:paused]"
          )}
        >
          {items.map((item, idx) => (
            <TestimonialCard
              key={`${copyIndex}-${item.name}-${idx}`}
              item={item}
              cardClassName={cardClassName}
              showStars={showStars}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function AnimatedTestimonials({
  data,
  className,
  cardClassName,
  rows = 2,
  durationSeconds = 38,
  pauseOnHover = true,
  fadeEdges = true,
  showStars = false,
}: AnimatedTestimonialsProps) {
  const prefersReduced = getPrefersReducedMotion();

  if (!data || data.length === 0) {
    return null;
  }

  if (prefersReduced) {
    return (
      <div
        className={cn(
          "max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
          className
        )}
      >
        {data.map((item, idx) => (
          <TestimonialCard
            key={`${item.name}-${idx}`}
            item={item}
            cardClassName={cn("w-full sm:w-full lg:w-full", cardClassName)}
            showStars={showStars}
          />
        ))}
      </div>
    );
  }

  const splitAt = Math.ceil(data.length / 2);
  const rotatedData = [...data.slice(splitAt), ...data.slice(0, splitAt)];

  return (
    <div className={cn("relative w-full overflow-hidden py-2", className)}>
      {fadeEdges && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 lg:w-36 bg-gradient-to-r from-white via-white/80 to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 lg:w-36 bg-gradient-to-l from-white via-white/80 to-transparent z-10"
          />
        </>
      )}

      <div className="space-y-4">
        <CanopyRow
          items={data}
          durationSeconds={durationSeconds}
          pauseOnHover={pauseOnHover}
          cardClassName={cardClassName}
          showStars={showStars}
        />

        {rows === 2 && (
          <CanopyRow
            items={rotatedData}
            reverse
            durationSeconds={durationSeconds + 4}
            pauseOnHover={pauseOnHover}
            cardClassName={cardClassName}
            showStars={showStars}
          />
        )}
      </div>
    </div>
  );
}
