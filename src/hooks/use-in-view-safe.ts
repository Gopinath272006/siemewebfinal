import { useEffect, useState, type RefObject } from "react";

export function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
