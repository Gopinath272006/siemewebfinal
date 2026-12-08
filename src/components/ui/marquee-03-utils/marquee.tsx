"use client";

import * as React from "react";
import { getIsConstrainedDevice } from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional class name override for track container. */
  className?: string;
  /** Reverse scroll direction. */
  reverse?: boolean;
  /** Pause CSS keyframes on pointer hover. */
  pauseOnHover?: boolean;
  /** Card items to marquee. */
  children: React.ReactNode;
  /** Scroll vertically instead of horizontally. */
  vertical?: boolean;
  /** Number of duplicated groups to ensure seamless infinite loop. */
  repeat?: number;
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}: MarqueeProps) {
  const isConstrained = getIsConstrainedDevice();
  const effectiveRepeat = isConstrained ? Math.min(repeat, 2) : repeat;

  return (
    <div
      {...props}
      className={cn(
        "group flex overflow-hidden p-2 [--duration:40s] [--gap:1rem] [gap:var(--gap)]",
        {
          "flex-row": !vertical,
          "flex-col": vertical,
        },
        className
      )}
    >
      {Array.from({ length: effectiveRepeat }).map((_, i) => (
        <div
          key={i}
          aria-hidden={i > 0 ? true : undefined}
          className={cn("flex shrink-0 justify-around [gap:var(--gap)]", {
            "animate-marquee flex-row": !vertical,
            "animate-marquee-vertical flex-col": vertical,
            "group-hover:[animation-play-state:paused]": pauseOnHover,
            "[animation-direction:reverse]": reverse,
          })}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
