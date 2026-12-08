import { useEffect, useState, type RefObject } from "react";

export function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Detects constrained/low-end hardware (low CPU core count, low memory,
 * Data Saver mode, or coarse-pointer small mobile screens) so expensive
 * WebGL/3D effects degrade smoothly without stalling frame rates.
 */
export function getIsConstrainedDevice(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return false;
  }
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) {
    return true;
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory > 0 && nav.deviceMemory <= 4) {
    return true;
  }
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(max-width: 767px) and (pointer: coarse)").matches
  ) {
    return true;
  }
  return false;
}

/**
 * Observes intersection of an element safely without crashing in SSR or jsdom
 * environments lacking IntersectionObserver.
 */
export function useElementInView(
  ref: RefObject<HTMLElement | null>,
  options: { once?: boolean; threshold?: number; disabled?: boolean } = {}
): boolean {
  const { once = true, threshold = 0.08, disabled = false } = options;
  const hasObserver = typeof IntersectionObserver !== "undefined";
  const [isIntersecting, setIsIntersecting] = useState(
    () => disabled || !hasObserver
  );

  useEffect(() => {
    if (disabled || !hasObserver) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsIntersecting(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setIsIntersecting(false);
        }
      },
      { threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, once, threshold, disabled, hasObserver]);

  return disabled || !hasObserver || isIntersecting;
}
