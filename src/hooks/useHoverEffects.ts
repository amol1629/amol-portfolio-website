"use client";

import { useMediaQuery } from "./useMediaQuery";
import { useReducedMotion } from "./useReducedMotion";

/** Card hover motion is reserved for desktop-sized screens with a precise hovering pointer. */
export function useHoverEffects(): boolean {
  const supportsHover = useMediaQuery("(min-width: 768px) and (hover: hover) and (pointer: fine)");
  const prefersReducedMotion = useReducedMotion();
  return supportsHover && !prefersReducedMotion;
}
