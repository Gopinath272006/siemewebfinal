"use client";

import * as React from "react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, type Transition, type Variants } from "framer-motion";
import {
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

interface TextProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  reverse?: boolean;
  transition?: Transition;
  splitBy?: "words" | "characters" | "lines" | string;
  staggerDuration?: number;
  staggerFrom?: "first" | "last" | "center" | "random" | number;
  containerClassName?: string;
  wordLevelClassName?: string;
  elementLevelClassName?: string;
  onClick?: () => void;
  onStart?: () => void;
  onComplete?: () => void;
  autoStart?: boolean;
  triggerOnView?: boolean;
}

export interface VerticalCutRevealRef {
  startAnimation: () => void;
  reset: () => void;
}

interface WordObject {
  characters: string[];
  needsSpace: boolean;
}

function splitIntoCharacters(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), ({ segment }) => segment);
  }
  return Array.from(text);
}

function extractText(children: React.ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(extractText).join("");
  }
  return "";
}

const VerticalCutReveal = forwardRef<VerticalCutRevealRef, TextProps>(
  (
    {
      children,
      reverse = false,
      transition = {
        type: "spring",
        stiffness: 190,
        damping: 22,
      },
      splitBy = "words",
      staggerDuration = 0.2,
      staggerFrom = "first",
      containerClassName,
      wordLevelClassName,
      elementLevelClassName,
      onClick,
      onStart,
      onComplete,
      autoStart = true,
      triggerOnView = false,
      className,
      ...props
    },
    ref
  ) => {
    const containerRef = useRef<HTMLSpanElement>(null);
    const text = extractText(children);
    const prefersReducedMotion = getPrefersReducedMotion();

    const isInView = useElementInView(containerRef, {
      once: true,
      threshold: 0.15,
      disabled: !triggerOnView || prefersReducedMotion,
    });

    const [manualTrigger, setManualTrigger] = useState<boolean | null>(null);

    const startAnimation = useCallback(() => {
      setManualTrigger(true);
      onStart?.();
    }, [onStart]);

    useImperativeHandle(ref, () => ({
      startAnimation,
      reset: () => setManualTrigger(false),
    }));

    const isAnimating =
      prefersReducedMotion ||
      (manualTrigger !== null
        ? manualTrigger
        : triggerOnView
          ? isInView
          : autoStart);

    useEffect(() => {
      if (isAnimating && manualTrigger === null && !prefersReducedMotion) {
        onStart?.();
      }
    }, [isAnimating, manualTrigger, prefersReducedMotion, onStart]);

    const elements = useMemo(() => {
      const words = text.split(" ");
      if (splitBy === "characters") {
        return words.map((word, i) => ({
          characters: splitIntoCharacters(word),
          needsSpace: i !== words.length - 1,
        }));
      }
      if (splitBy === "words") return words;
      if (splitBy === "lines") return text.split("\n");
      return text.split(splitBy);
    }, [text, splitBy]);

    const totalCount = useMemo(() => {
      if (splitBy === "characters") {
        return (elements as WordObject[]).reduce(
          (acc, word) => acc + word.characters.length + (word.needsSpace ? 1 : 0),
          0
        );
      }
      return elements.length;
    }, [elements, splitBy]);

    const getStaggerDelay = useCallback(
      (index: number) => {
        if (staggerFrom === "first") return index * staggerDuration;
        if (staggerFrom === "last")
          return (totalCount - 1 - index) * staggerDuration;
        if (staggerFrom === "center") {
          const center = Math.floor(totalCount / 2);
          return Math.abs(center - index) * staggerDuration;
        }
        if (staggerFrom === "random") {
          const pseudoRandomIndex = (index * 7 + 3) % Math.max(totalCount, 1);
          return Math.abs(pseudoRandomIndex - index) * staggerDuration;
        }
        return Math.abs(staggerFrom - index) * staggerDuration;
      },
      [totalCount, staggerFrom, staggerDuration]
    );

    const baseDelay =
      transition &&
      "delay" in transition &&
      typeof transition.delay === "number"
        ? transition.delay
        : 0;

    const variants: Variants = {
      hidden: { y: reverse ? "-100%" : "100%" },
      visible: (i: number) => ({
        y: 0,
        transition: {
          ...transition,
          delay: baseDelay + getStaggerDelay(i),
        },
      }),
    };

    const normalizedWords: WordObject[] =
      splitBy === "characters"
        ? (elements as WordObject[])
        : (elements as string[]).map((el, i) => ({
            characters: [el],
            needsSpace: i !== elements.length - 1,
          }));

    return (
      <span
        className={cn(
          containerClassName,
          className,
          "flex flex-wrap whitespace-pre-wrap",
          splitBy === "lines" && "flex-col"
        )}
        onClick={onClick}
        ref={containerRef}
        {...props}
      >
        <span className="sr-only">{text}</span>

        {normalizedWords.map((wordObj, wordIndex, array) => {
          const previousCharsCount = array
            .slice(0, wordIndex)
            .reduce((sum, word) => sum + word.characters.length, 0);

          return (
            <span
              key={wordIndex}
              aria-hidden="true"
              className={cn("inline-flex overflow-hidden", wordLevelClassName)}
            >
              {wordObj.characters.map((char, charIndex) => (
                <span
                  className={cn(
                    elementLevelClassName,
                    "whitespace-pre-wrap relative"
                  )}
                  key={charIndex}
                >
                  <motion.span
                    custom={previousCharsCount + charIndex}
                    initial={prefersReducedMotion ? false : "hidden"}
                    animate={isAnimating ? "visible" : "hidden"}
                    variants={variants}
                    onAnimationComplete={
                      wordIndex === normalizedWords.length - 1 &&
                      charIndex === wordObj.characters.length - 1
                        ? onComplete
                        : undefined
                    }
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                </span>
              ))}
              {wordObj.needsSpace && <span className="whitespace-pre"> </span>}
            </span>
          );
        })}
      </span>
    );
  }
);

VerticalCutReveal.displayName = "VerticalCutReveal";

export { VerticalCutReveal };
