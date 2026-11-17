"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useScrollToTop } from "./SmoothScrollProvider";

export function RouteScrollReset(): null {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const currentUrl = search ? `${pathname}?${search}` : pathname;
  const previousUrlRef = useRef<string | null>(null);
  const historyUrlRef = useRef<string | null>(null);
  const scrollToTop = useScrollToTop();

  useEffect(() => {
    const handleHistoryNavigation = () => {
      historyUrlRef.current = window.location.pathname + window.location.search;
    };
    window.addEventListener("popstate", handleHistoryNavigation);
    return () => window.removeEventListener("popstate", handleHistoryNavigation);
  }, []);

  useLayoutEffect(() => {
    const previousUrl = previousUrlRef.current;
    previousUrlRef.current = currentUrl;

    // Keep initial-load restoration, Back/Forward positions, and anchor navigation.
    const isHistoryNavigation = historyUrlRef.current === window.location.pathname + window.location.search;
    historyUrlRef.current = null;
    if (previousUrl === null || previousUrl === currentUrl || isHistoryNavigation || window.location.hash) return;

    scrollToTop();
    // Reapply after route layout and any mobile-menu scroll-lock cleanup.
    const frame = requestAnimationFrame(scrollToTop);
    return () => cancelAnimationFrame(frame);
  }, [currentUrl, scrollToTop]);

  return null;
}
