"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import type { ReactNode } from "react";

interface SmoothScrollProviderProps {
  children: ReactNode;
}

const ScrollToTopContext = createContext<() => void>(() => {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
});

export function useScrollToTop(): () => void {
  return useContext(ScrollToTopContext);
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const [isIdle, setIsIdle] = useState(false);
  const scrollToTop = useCallback(() => {
    // Reset both the browser position and Lenis's animated target/momentum.
    lenisRef.current?.resize();
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const idleTimeout = setTimeout(() => setIsIdle(true), 100);
    return () => clearTimeout(idleTimeout);
  }, []);

  useEffect(() => {
    if (!isIdle) return;

    let animationId: number;
    let cancelled = false;
    let lenis: Lenis | null = null;

    import("lenis").then((mod) => {
      if (cancelled) return;
      const Lenis = mod.default;
      lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        touchMultiplier: 2,
      });

      lenisRef.current = lenis;

      function raf(time: number) {
        lenis?.raf(time);
        animationId = requestAnimationFrame(raf);
      }

      animationId = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      if (animationId) cancelAnimationFrame(animationId);
      if (lenis) lenis.destroy();
      lenisRef.current = null;
    };
  }, [isIdle]);

  return <ScrollToTopContext.Provider value={scrollToTop}>{children}</ScrollToTopContext.Provider>;
}
