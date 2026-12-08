"use client";

import * as React from "react";
import {
  motion,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";

const MOTION_COMPONENTS = {
  div: motion.div,
  span: motion.span,
  a: motion.a,
  figure: motion.figure,
  button: motion.button,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  li: motion.li,
} as const;

export type TimelineTag = keyof typeof MOTION_COMPONENTS;

export type TimelineContentProps<T extends TimelineTag = "div"> = {
  as?: T;
  animationNum: number;
  timelineRef: React.RefObject<HTMLElement | null>;
  customVariants?: Variants;
  once?: boolean;
  amount?: number;
  className?: string;
  children?: React.ReactNode;
} & Omit<
  HTMLMotionProps<T>,
  "as" | "custom" | "variants" | "initial" | "animate" | "className" | "children"
>;

const COMPACT_VARIANTS: Variants = {
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    transition: {
      delay: Math.min(i, 6) * 0.04,
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
  hidden: {
    y: 12,
    opacity: 0,
  },
};

const DEFAULT_VARIANTS: Variants = {
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      delay: i * 0.08,
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
  hidden: {
    filter: "blur(10px)",
    y: 16,
    opacity: 0,
  },
};

/**
 * Scroll-synchronized motion container that reveals elements sequentially as
 * the referenced timeline container enters the viewport.
 */
export function TimelineContent<T extends TimelineTag = "div">({
  as,
  animationNum,
  timelineRef,
  customVariants,
  once = true,
  amount = 0.08,
  className,
  children,
  ...rest
}: TimelineContentProps<T>) {
  const tag = (as ?? "div") as T;
  const MotionTag = MOTION_COMPONENTS[tag] as React.ComponentType<
    HTMLMotionProps<T>
  >;

  const isConstrained = getIsConstrainedDevice();
  const prefersReducedMotion = getPrefersReducedMotion();
  const isVisible = useElementInView(timelineRef, {
    once,
    threshold: amount,
    disabled: prefersReducedMotion,
  });

  const variants = customVariants ?? (isConstrained ? COMPACT_VARIANTS : DEFAULT_VARIANTS);

  return (
    <MotionTag
      custom={animationNum}
      initial={prefersReducedMotion ? false : "hidden"}
      animate={isVisible ? "visible" : "hidden"}
      variants={variants}
      className={className}
      {...(rest as Omit<
        HTMLMotionProps<T>,
        "custom" | "variants" | "initial" | "animate" | "className" | "children"
      >)}
    >
      {children}
    </MotionTag>
  );
}
